import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { OnlineRoomManager } from './src/game/onlineRooms.ts';
import type { ClientToServerMessage, ServerToClientMessage } from './src/game/onlineTypes.ts';

const PORT = Number(process.env.PORT) || 3000;
const distDir = path.resolve(process.cwd(), 'dist');
const distIndexPath = path.resolve(distDir, 'index.html');
const SHOULD_SERVE_DIST =
  process.env.NODE_ENV !== 'development' && fs.existsSync(distIndexPath);

interface ClientSocketMeta {
  id: string;
  ws: WebSocket;
  isAlive: boolean;
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');

  const roomManager = new OnlineRoomManager();
  const socketsById = new Map<string, ClientSocketMeta>();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, activeRooms: roomManager.getRoomCount() });
  });

  app.get('/api/rooms/:code', (req, res) => {
    const summary = roomManager.getRoomSummary(req.params.code);
    res.json(summary);
  });

  app.get('/api/crossplay', (_req, res) => {
    res.json({
      ok: true,
      wsPath: '/ws',
      platforms: ['web', 'psvita'],
      protocolVersion: 1,
      maxPlayersPerRoom: 10,
      activeRooms: roomManager.getRoomCount(),
    });
  });

  const server = http.createServer(app);

  // Attach authoritative multiplayer WebSocket server on /ws (same port 3000!)
  // perMessageDeflate: false ensures lightweight PS Vita C WebSocket clients read clean frames.
  const wss = new WebSocketServer({
    server,
    path: '/ws',
    maxPayload: 64 * 1024,
    perMessageDeflate: false,
  });

  const sendToSocket = (ws: WebSocket, msg: ServerToClientMessage): void => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  };

  const broadcastToRoom = (
    roomCode: string,
    msg: ServerToClientMessage,
    excludePlayerId?: string,
  ): void => {
    const payload = JSON.stringify(msg);
    const memberIds = roomManager.getRoomPlayerIds(roomCode);
    for (let i = 0; i < memberIds.length; i++) {
      const memberId = memberIds[i];
      if (excludePlayerId && memberId === excludePlayerId) continue;
      const client = socketsById.get(memberId);
      if (client && client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(payload);
      }
    }
  };

  wss.on('connection', (ws) => {
    const playerId = `dir_${crypto.randomBytes(6).toString('hex')}`;
    const meta: ClientSocketMeta = { id: playerId, ws, isAlive: true };
    socketsById.set(playerId, meta);

    ws.on('pong', () => {
      meta.isAlive = true;
    });

    ws.on('message', (rawBuf) => {
      let msg: ClientToServerMessage;
      try {
        msg = JSON.parse(rawBuf.toString('utf8')) as ClientToServerMessage;
      } catch {
        return;
      }
      if (!msg || typeof msg.type !== 'string') return;

      switch (msg.type) {
        case 'ping': {
          sendToSocket(ws, { type: 'pong' });
          break;
        }
        case 'room:create': {
          const result = roomManager.createRoom(
            playerId,
            msg.name,
            msg.avatar,
            Date.now(),
            msg.platform,
          );
          if (!result.ok) {
            sendToSocket(ws, {
              type: 'room:error',
              code: result.code,
              message: result.message,
            });
            return;
          }
          sendToSocket(ws, {
            type: 'room:joined',
            selfId: playerId,
            room: result.data.snapshot,
          });
          break;
        }
        case 'room:join': {
          const result = roomManager.joinRoom(
            msg.code,
            playerId,
            msg.name,
            msg.avatar,
            Date.now(),
            msg.platform,
          );
          if (!result.ok) {
            sendToSocket(ws, {
              type: 'room:error',
              code: result.code,
              message: result.message,
            });
            return;
          }
          sendToSocket(ws, {
            type: 'room:joined',
            selfId: playerId,
            room: result.data.snapshot,
          });
          broadcastToRoom(
            result.data.code,
            {
              type: 'player:joined',
              player: result.data.player,
              message: result.data.joinMessage,
            },
            playerId,
          );
          break;
        }
        case 'room:leave': {
          const left = roomManager.leaveRoom(playerId);
          if (left && !left.roomDeleted) {
            broadcastToRoom(left.code, {
              type: 'player:left',
              playerId: left.playerId,
              newHostId: left.newHostId,
              message: left.leaveMessage,
            });
          }
          break;
        }
        case 'player:move': {
          const moved = roomManager.updatePlayerTransform(playerId, msg.payload);
          if (moved) {
            broadcastToRoom(
              moved.code,
              {
                type: 'player:moved',
                playerId,
                payload: moved.payload,
              },
              playerId,
            );
          }
          break;
        }
        case 'player:activity': {
          const updated = roomManager.updatePlayerActivity(playerId, msg.activity, msg.roomName);
          if (updated) {
            broadcastToRoom(
              updated.code,
              {
                type: 'player:updated',
                playerId,
                activity: updated.activity,
                roomName: updated.roomName,
              },
              playerId,
            );
          }
          break;
        }
        case 'chat:send': {
          const res = roomManager.sendChat(playerId, msg.text);
          if (!res.ok) {
            sendToSocket(ws, {
              type: 'room:error',
              code: res.code,
              message: res.message,
            });
            return;
          }
          broadcastToRoom(res.data.code, {
            type: 'chat:message',
            message: res.data.message,
          });
          break;
        }
        case 'parte:submit': {
          const res = roomManager.recordSharedParte(playerId, msg.record, msg.orderDelta);
          if (res) {
            broadcastToRoom(res.code, {
              type: 'parte:added',
              record: res.record,
              orderScore: res.orderScore,
              authorId: playerId,
              message: res.actionMessage,
            });
          }
          break;
        }
        case 'queue:cite': {
          const res = roomManager.recordSharedCitation(playerId, msg.incident);
          if (res) {
            broadcastToRoom(res.code, {
              type: 'queue:cited',
              incident: res.incident,
              authorId: playerId,
              message: res.actionMessage,
            });
          }
          break;
        }
        case 'mission:event': {
          const res = roomManager.recordMissionEvent(playerId, msg.text, msg.orderDelta);
          if (res) {
            broadcastToRoom(res.code, {
              type: 'chat:message',
              message: res.actionMessage,
            });
          }
          break;
        }
        default:
          break;
      }
    });

    const cleanup = (): void => {
      socketsById.delete(playerId);
      const left = roomManager.leaveRoom(playerId);
      if (left && !left.roomDeleted) {
        broadcastToRoom(left.code, {
          type: 'player:left',
          playerId: left.playerId,
          newHostId: left.newHostId,
          message: left.leaveMessage,
        });
      }
    };

    ws.on('close', cleanup);
    ws.on('error', cleanup);
  });

  // Shared room school clock sync (every 3.5s)
  const clockInterval = setInterval(() => {
    const updates = roomManager.tickAllClocks();
    for (let i = 0; i < updates.length; i++) {
      const u = updates[i];
      broadcastToRoom(u.code, {
        type: 'room:clock',
        clockMinutes: u.clockMinutes,
        orderScore: u.orderScore,
      });
    }
  }, 3500);

  // Heartbeat to prune broken sockets cleanly
  const heartbeatInterval = setInterval(() => {
    for (const [id, meta] of socketsById.entries()) {
      if (!meta.isAlive) {
        socketsById.delete(id);
        meta.ws.terminate();
        continue;
      }
      meta.isAlive = false;
      meta.ws.ping();
    }
  }, 25000);

  wss.on('close', () => {
    clearInterval(clockInterval);
    clearInterval(heartbeatInterval);
  });

  if (!SHOULD_SERVE_DIST) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(distIndexPath);
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`IES ADRIAN NEIRA multiplayer server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
