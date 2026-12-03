import type { SentParteRecord, StudentIncident } from './types';
import type {
  ClientToServerMessage,
  DirectorAppearance,
  PlayerMovePayload,
  ServerToClientMessage,
} from './onlineTypes';

export type OnlineConnectionStatus = 'disconnected' | 'connecting' | 'connected';

export interface OnlineClientHandlers {
  onStatusChange: (status: OnlineConnectionStatus) => void;
  onMessage: (msg: ServerToClientMessage) => void;
  onDisconnect: (reason: string) => void;
}

export class OnlineMultiplayerClient {
  private ws: WebSocket | null = null;
  private handlers: OnlineClientHandlers;
  private status: OnlineConnectionStatus = 'disconnected';
  private pendingQueue: ClientToServerMessage[] = [];
  private pingTimer: number | null = null;
  private intentionalClose = false;

  constructor(handlers: OnlineClientHandlers) {
    this.handlers = handlers;
  }

  private getWsUrl(): string {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}/ws`;
  }

  private setStatus(next: OnlineConnectionStatus): void {
    if (this.status !== next) {
      this.status = next;
      this.handlers.onStatusChange(next);
    }
  }

  public connect(): Promise<void> {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      return Promise.resolve();
    }
    this.disconnect(true);
    this.intentionalClose = false;
    this.setStatus('connecting');

    return new Promise<void>((resolve, reject) => {
      let settled = false;
      const ws = new WebSocket(this.getWsUrl());
      this.ws = ws;

      const connectTimeout = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          try {
            ws.close();
          } catch {
            // ignore
          }
          this.setStatus('disconnected');
          reject(new Error('No se pudo conectar con el servidor online.'));
        }
      }, 8000);

      ws.addEventListener('open', () => {
        window.clearTimeout(connectTimeout);
        this.setStatus('connected');
        this.startPing();
        // Flush any buffered messages
        while (this.pendingQueue.length > 0 && ws.readyState === WebSocket.OPEN) {
          const queued = this.pendingQueue.shift();
          if (queued) ws.send(JSON.stringify(queued));
        }
        if (!settled) {
          settled = true;
          resolve();
        }
      });

      ws.addEventListener('message', (event) => {
        if (typeof event.data !== 'string') return;
        try {
          const parsed = JSON.parse(event.data) as ServerToClientMessage;
          if (parsed && typeof parsed.type === 'string') {
            this.handlers.onMessage(parsed);
          }
        } catch {
          // Ignore malformed frame
        }
      });

      ws.addEventListener('close', () => {
        window.clearTimeout(connectTimeout);
        this.stopPing();
        const wasConnected = this.status === 'connected';
        this.setStatus('disconnected');
        if (!settled) {
          settled = true;
          reject(new Error('Conexión cerrada antes de entrar a la sala.'));
        } else if (!this.intentionalClose && wasConnected) {
          this.handlers.onDisconnect('Se perdió la conexión con la sala privada.');
        }
      });

      ws.addEventListener('error', () => {
        window.clearTimeout(connectTimeout);
        if (!settled) {
          settled = true;
          this.setStatus('disconnected');
          reject(new Error('Error de red al conectar con el servidor de salas.'));
        }
      });
    });
  }

  private startPing(): void {
    this.stopPing();
    this.pingTimer = window.setInterval(() => {
      this.send({ type: 'ping' });
    }, 20000);
  }

  private stopPing(): void {
    if (this.pingTimer !== null) {
      window.clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  public send(msg: ClientToServerMessage): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    } else if (this.ws && this.ws.readyState === WebSocket.CONNECTING) {
      if (this.pendingQueue.length < 16) {
        this.pendingQueue.push(msg);
      }
    }
  }

  public async createRoom(name: string, avatar: DirectorAppearance): Promise<void> {
    await this.connect();
    this.send({ type: 'room:create', name, avatar });
  }

  public async joinRoom(code: string, name: string, avatar: DirectorAppearance): Promise<void> {
    await this.connect();
    this.send({ type: 'room:join', code, name, avatar });
  }

  public leaveRoom(): void {
    this.send({ type: 'room:leave' });
    this.disconnect(true);
  }

  public sendMove(payload: PlayerMovePayload): void {
    this.send({ type: 'player:move', payload });
  }

  public sendActivity(activity: string, roomName?: string): void {
    this.send({ type: 'player:activity', activity, roomName });
  }

  public sendChat(text: string): void {
    this.send({ type: 'chat:send', text });
  }

  public sendParte(record: SentParteRecord, orderDelta: number): void {
    this.send({ type: 'parte:submit', record, orderDelta });
  }

  public sendCitation(incident: StudentIncident): void {
    this.send({ type: 'queue:cite', incident });
  }

  public sendMissionEvent(text: string, orderDelta?: number): void {
    this.send({ type: 'mission:event', text, orderDelta });
  }

  public disconnect(silent = false): void {
    this.intentionalClose = silent;
    this.stopPing();
    this.pendingQueue = [];
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
    this.setStatus('disconnected');
  }
}
