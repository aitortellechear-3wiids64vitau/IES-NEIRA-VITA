import crypto from 'node:crypto';
import type { PlayMode, SentParteRecord, StudentIncident } from './types.ts';
import {
  DEFAULT_DIRECTOR_APPEARANCE,
  MAX_ROOM_PLAYERS,
  type DirectorAppearance,
  type OnlineChatMessage,
  type OnlinePlayerState,
  type OnlineRoomSnapshot,
  type PlayerMovePayload,
  type PlayerPlatform,
} from './onlineTypes.ts';

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ROOM_CODE_LENGTH = 6;
const MAX_ACTIVE_ROOMS = 500;
const MAX_CHAT_HISTORY = 60;
const MAX_SENT_PARTES = 80;
const MAX_SHARED_CITATIONS = 24;
const CHAT_RATE_WINDOW_MS = 5000;
const CHAT_RATE_MAX_MSGS = 6;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

const VALID_PLAY_MODES: ReadonlySet<PlayMode> = new Set(['desk', 'roam', 'drive']);

interface RoomState {
  code: string;
  players: Map<string, OnlinePlayerState>;
  messages: OnlineChatMessage[];
  sentPartes: SentParteRecord[];
  sharedCitations: StudentIncident[];
  orderScore: number;
  clockMinutes: number;
  createdAt: number;
  chatRateMap: Map<string, number[]>;
}

function formatClockTime(clockMinutes: number): string {
  const h = Math.floor(clockMinutes / 60) % 24;
  const m = Math.floor(clockMinutes % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function sanitizePlatform(raw: unknown): PlayerPlatform {
  return raw === 'psvita' ? 'psvita' : 'web';
}

export function sanitizeHexColor(value: unknown, fallback: string): string {
  if (typeof value === 'string' && HEX_COLOR_RE.test(value.trim())) {
    return value.trim().toLowerCase();
  }
  return fallback;
}

export function sanitizeDirectorAppearance(input: unknown): DirectorAppearance {
  const raw = (input && typeof input === 'object' ? input : {}) as Partial<DirectorAppearance>;
  return {
    skinColor: sanitizeHexColor(raw.skinColor, DEFAULT_DIRECTOR_APPEARANCE.skinColor),
    hairColor: sanitizeHexColor(raw.hairColor, DEFAULT_DIRECTOR_APPEARANCE.hairColor),
    shirtColor: sanitizeHexColor(raw.shirtColor, DEFAULT_DIRECTOR_APPEARANCE.shirtColor),
    pantsColor: sanitizeHexColor(raw.pantsColor, DEFAULT_DIRECTOR_APPEARANCE.pantsColor),
    accentColor: sanitizeHexColor(raw.accentColor, DEFAULT_DIRECTOR_APPEARANCE.accentColor),
    hasGlasses: Boolean(raw.hasGlasses),
    hasBackpack: Boolean(raw.hasBackpack),
  };
}

export function sanitizePlayerName(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw
    .replace(/\s+/g, ' ')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, 20);
  return cleaned;
}

export function normalizeRoomCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, ROOM_CODE_LENGTH);
}

export function sanitizeShortText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/\s+/g, ' ')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function clampFinite(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

function computeStaggeredOfficeSpawn(slotIndex: number): { x: number; y: number; z: number; yaw: number } {
  // Spacious Mega 10x Despacho: stagger Directors cleanly side-by-side along the grand red carpet!
  const offsets: Array<[number, number]> = [
    [-19.2, -11.4],
    [-22.2, -10.2],
    [-16.8, -10.2],
    [-24.4, -12.0],
    [-19.2, -8.6],
    [-22.2, -8.6],
    [-16.8, -8.6],
    [-24.4, -8.6],
    [-26.6, -10.2],
    [-26.6, -12.0],
  ];
  const [x, z] = offsets[slotIndex % offsets.length];
  return { x, y: 0, z, yaw: Math.PI };
}

export type RoomActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: string; message: string };

export class OnlineRoomManager {
  private rooms = new Map<string, RoomState>();
  private playerToRoom = new Map<string, string>();
  private msgCounter = 1;

  private generateUniqueCode(): string {
    for (let attempt = 0; attempt < 40; attempt++) {
      const bytes = crypto.randomBytes(ROOM_CODE_LENGTH);
      let code = '';
      for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
        code += ROOM_CODE_ALPHABET[bytes[i] % ROOM_CODE_ALPHABET.length];
      }
      if (!this.rooms.has(code)) return code;
    }
    throw new Error('No se pudo generar un código de sala único.');
  }

  private createMessage(
    room: RoomState,
    kind: OnlineChatMessage['kind'],
    senderName: string,
    senderColor: string,
    text: string,
    senderId?: string,
    nowMs = Date.now(),
  ): OnlineChatMessage {
    const msg: OnlineChatMessage = {
      id: `msg_${room.code}_${this.msgCounter++}_${nowMs}`,
      kind,
      senderId,
      senderName,
      senderColor,
      text,
      timestamp: formatClockTime(room.clockMinutes),
      createdAt: nowMs,
    };
    room.messages.push(msg);
    if (room.messages.length > MAX_CHAT_HISTORY) {
      room.messages.splice(0, room.messages.length - MAX_CHAT_HISTORY);
    }
    return msg;
  }

  public getRoomCodeForPlayer(playerId: string): string | null {
    return this.playerToRoom.get(playerId) ?? null;
  }

  public getRoomPlayerIds(code: string): string[] {
    const room = this.rooms.get(code);
    if (!room) return [];
    return Array.from(room.players.keys());
  }

  public getRoomSummary(rawCode: string): { exists: boolean; playerCount: number; maxPlayers: number } {
    const code = normalizeRoomCode(rawCode);
    const room = this.rooms.get(code);
    return {
      exists: Boolean(room),
      playerCount: room ? room.players.size : 0,
      maxPlayers: MAX_ROOM_PLAYERS,
    };
  }

  public getRoomSnapshot(code: string): OnlineRoomSnapshot | null {
    const room = this.rooms.get(code);
    if (!room) return null;
    return {
      code: room.code,
      maxPlayers: MAX_ROOM_PLAYERS,
      players: Array.from(room.players.values()).map((p) => ({
        ...p,
        avatar: { ...p.avatar },
      })),
      messages: room.messages.slice(),
      sentPartes: room.sentPartes.slice(),
      sharedCitations: room.sharedCitations.slice(),
      orderScore: room.orderScore,
      clockMinutes: room.clockMinutes,
    };
  }

  public createRoom(
    playerId: string,
    rawName: unknown,
    rawAvatar: unknown,
    nowMs = Date.now(),
    rawPlatform?: unknown,
  ): RoomActionResult<{ code: string; player: OnlinePlayerState; snapshot: OnlineRoomSnapshot }> {
    const name = sanitizePlayerName(rawName);
    if (name.length < 2) {
      return {
        ok: false,
        code: 'INVALID_NAME',
        message: 'Escribe un nombre de director de al menos 2 caracteres.',
      };
    }

    if (this.rooms.size >= MAX_ACTIVE_ROOMS) {
      return {
        ok: false,
        code: 'SERVER_FULL',
        message: 'El servidor ha alcanzado el límite temporal de salas activas.',
      };
    }

    // Leave any previous room this socket belonged to
    if (this.playerToRoom.has(playerId)) {
      this.leaveRoom(playerId, nowMs);
    }

    const code = this.generateUniqueCode();
    const avatar = sanitizeDirectorAppearance(rawAvatar);
    const platform = sanitizePlatform(rawPlatform);
    const spawn = computeStaggeredOfficeSpawn(0);
    const player: OnlinePlayerState = {
      id: playerId,
      name,
      isHost: true,
      platform,
      avatar,
      x: spawn.x,
      y: spawn.y,
      z: spawn.z,
      yaw: spawn.yaw,
      floor: 0,
      speedRatio: 0,
      playMode: 'roam',
      roomName: 'Despacho de Dirección',
      activity: platform === 'psvita' ? 'Conectado desde PS Vita' : 'Recién llegado al instituto',
    };

    const room: RoomState = {
      code,
      players: new Map([[playerId, player]]),
      messages: [],
      sentPartes: [],
      sharedCitations: [],
      orderScore: 76,
      clockMinutes: 9 * 60 + 15,
      createdAt: nowMs,
      chatRateMap: new Map(),
    };

    const platformLabel = platform === 'psvita' ? ' [PS Vita]' : '';
    this.createMessage(
      room,
      'system',
      'IES ADRIAN NEIRA',
      '#d4a359',
      `${name}${platformLabel} ha creado la sala privada ${code}. Comparte el código para invitar hasta ${MAX_ROOM_PLAYERS} directores (Web + PS Vita).`,
      undefined,
      nowMs,
    );

    this.rooms.set(code, room);
    this.playerToRoom.set(playerId, code);

    return {
      ok: true,
      data: {
        code,
        player: { ...player, avatar: { ...player.avatar } },
        snapshot: this.getRoomSnapshot(code)!,
      },
    };
  }

  public joinRoom(
    rawCode: unknown,
    playerId: string,
    rawName: unknown,
    rawAvatar: unknown,
    nowMs = Date.now(),
    rawPlatform?: unknown,
  ): RoomActionResult<{
    code: string;
    player: OnlinePlayerState;
    snapshot: OnlineRoomSnapshot;
    joinMessage: OnlineChatMessage;
  }> {
    const code = normalizeRoomCode(rawCode);
    if (code.length !== ROOM_CODE_LENGTH) {
      return {
        ok: false,
        code: 'INVALID_CODE',
        message: 'Introduce un código de sala válido de 6 caracteres.',
      };
    }

    const name = sanitizePlayerName(rawName);
    if (name.length < 2) {
      return {
        ok: false,
        code: 'INVALID_NAME',
        message: 'Escribe un nombre de director de al menos 2 caracteres.',
      };
    }

    const room = this.rooms.get(code);
    if (!room) {
      return {
        ok: false,
        code: 'ROOM_NOT_FOUND',
        message: `No existe ninguna sala privada con el código ${code}.`,
      };
    }

    // If re-joining same room from same id, remove old entry first
    if (this.playerToRoom.has(playerId)) {
      this.leaveRoom(playerId, nowMs);
    }

    if (room.players.size >= MAX_ROOM_PLAYERS) {
      return {
        ok: false,
        code: 'ROOM_FULL',
        message: `La sala ${code} está llena (máximo ${MAX_ROOM_PLAYERS} directores).`,
      };
    }

    const avatar = sanitizeDirectorAppearance(rawAvatar);
    const platform = sanitizePlatform(rawPlatform);
    const spawn = computeStaggeredOfficeSpawn(room.players.size);
    const player: OnlinePlayerState = {
      id: playerId,
      name,
      isHost: room.players.size === 0,
      platform,
      avatar,
      x: spawn.x,
      y: spawn.y,
      z: spawn.z,
      yaw: spawn.yaw,
      floor: 0,
      speedRatio: 0,
      playMode: 'roam',
      roomName: 'Despacho de Dirección',
      activity: platform === 'psvita' ? 'Conectado desde PS Vita' : 'Recién llegado al instituto',
    };

    room.players.set(playerId, player);
    this.playerToRoom.set(playerId, code);

    const platformLabel = platform === 'psvita' ? ' [PS Vita]' : '';
    const joinMessage = this.createMessage(
      room,
      'system',
      'IES ADRIAN NEIRA',
      '#86efac',
      `${name}${platformLabel} se ha unido a la sala (${room.players.size}/${MAX_ROOM_PLAYERS} directores).`,
      undefined,
      nowMs,
    );

    return {
      ok: true,
      data: {
        code,
        player: { ...player, avatar: { ...player.avatar } },
        snapshot: this.getRoomSnapshot(code)!,
        joinMessage,
      },
    };
  }

  public leaveRoom(
    playerId: string,
    nowMs = Date.now(),
  ): {
    code: string;
    playerId: string;
    newHostId: string | null;
    leaveMessage: OnlineChatMessage;
    roomDeleted: boolean;
  } | null {
    const code = this.playerToRoom.get(playerId);
    if (!code) return null;
    this.playerToRoom.delete(playerId);

    const room = this.rooms.get(code);
    if (!room) return null;

    const existing = room.players.get(playerId);
    room.players.delete(playerId);
    room.chatRateMap.delete(playerId);

    if (room.players.size === 0) {
      this.rooms.delete(code);
      return {
        code,
        playerId,
        newHostId: null,
        leaveMessage: {
          id: `msg_${code}_${this.msgCounter++}_${nowMs}`,
          kind: 'system',
          senderName: 'IES ADRIAN NEIRA',
          senderColor: '#fca5a5',
          text: `${existing?.name ?? 'Un director'} ha salido de la sala.`,
          timestamp: formatClockTime(room.clockMinutes),
          createdAt: nowMs,
        },
        roomDeleted: true,
      };
    }

    let newHostId: string | null = null;
    if (existing?.isHost) {
      const nextHost = room.players.values().next().value;
      if (nextHost) {
        nextHost.isHost = true;
        newHostId = nextHost.id;
      }
    }

    const leaveMessage = this.createMessage(
      room,
      'system',
      'IES ADRIAN NEIRA',
      '#fca5a5',
      `${existing?.name ?? 'Un director'} ha salido de la sala (${room.players.size}/${MAX_ROOM_PLAYERS}).`,
      undefined,
      nowMs,
    );

    return {
      code,
      playerId,
      newHostId,
      leaveMessage,
      roomDeleted: false,
    };
  }

  public updatePlayerTransform(
    playerId: string,
    raw: unknown,
  ): { code: string; payload: PlayerMovePayload } | null {
    const code = this.playerToRoom.get(playerId);
    if (!code) return null;
    const room = this.rooms.get(code);
    const player = room?.players.get(playerId);
    if (!room || !player || !raw || typeof raw !== 'object') return null;

    const input = raw as Partial<PlayerMovePayload>;
    const playMode: PlayMode =
      typeof input.playMode === 'string' && VALID_PLAY_MODES.has(input.playMode as PlayMode)
        ? (input.playMode as PlayMode)
        : player.playMode;
    const roomName = sanitizeShortText(input.roomName, 64) || player.roomName;
    const activity =
      input.activity !== undefined
        ? sanitizeShortText(input.activity, 64) || player.activity
        : player.activity;

    const payload: PlayerMovePayload = {
      x: clampFinite(input.x, -420, 420, player.x),
      y: clampFinite(input.y, -2, 120, player.y),
      z: clampFinite(input.z, -240, 440, player.z),
      yaw: clampFinite(input.yaw, -Math.PI * 100, Math.PI * 100, player.yaw),
      floor: Math.round(clampFinite(input.floor, 0, 19, player.floor)),
      speedRatio: clampFinite(input.speedRatio, 0, 1.5, 0),
      playMode,
      roomName,
      activity,
    };

    player.x = payload.x;
    player.y = payload.y;
    player.z = payload.z;
    player.yaw = payload.yaw;
    player.floor = payload.floor;
    player.speedRatio = payload.speedRatio;
    player.playMode = payload.playMode;
    player.roomName = payload.roomName;
    player.activity = activity;

    return { code, payload };
  }

  public updatePlayerActivity(
    playerId: string,
    rawActivity: unknown,
    rawRoomName?: unknown,
  ): { code: string; activity: string; roomName?: string } | null {
    const code = this.playerToRoom.get(playerId);
    if (!code) return null;
    const room = this.rooms.get(code);
    const player = room?.players.get(playerId);
    if (!room || !player) return null;

    const activity = sanitizeShortText(rawActivity, 64);
    if (!activity) return null;
    player.activity = activity;
    const roomName = rawRoomName !== undefined ? sanitizeShortText(rawRoomName, 64) : undefined;
    if (roomName) {
      player.roomName = roomName;
    }
    return { code, activity, roomName };
  }

  public sendChat(
    playerId: string,
    rawText: unknown,
    nowMs = Date.now(),
  ): RoomActionResult<{ code: string; message: OnlineChatMessage }> {
    const code = this.playerToRoom.get(playerId);
    if (!code) {
      return { ok: false, code: 'NOT_IN_ROOM', message: 'No estás conectado a ninguna sala.' };
    }
    const room = this.rooms.get(code);
    const player = room?.players.get(playerId);
    if (!room || !player) {
      return { ok: false, code: 'NOT_IN_ROOM', message: 'Sala no encontrada.' };
    }

    const text = sanitizeShortText(rawText, 220);
    if (!text) {
      return { ok: false, code: 'EMPTY_MESSAGE', message: 'El mensaje está vacío.' };
    }

    // Per-player sliding-window rate limit to protect room chat from spam
    const stamps = (room.chatRateMap.get(playerId) ?? []).filter(
      (ts) => nowMs - ts < CHAT_RATE_WINDOW_MS,
    );
    if (stamps.length >= CHAT_RATE_MAX_MSGS) {
      return {
        ok: false,
        code: 'RATE_LIMITED',
        message: 'Espera un momento antes de enviar más mensajes.',
      };
    }
    stamps.push(nowMs);
    room.chatRateMap.set(playerId, stamps);

    player.lastChatText = text;
    player.lastChatAt = nowMs;

    const message = this.createMessage(
      room,
      'chat',
      player.name,
      player.avatar.shirtColor,
      text,
      player.id,
      nowMs,
    );

    return { ok: true, data: { code, message } };
  }

  public recordSharedParte(
    playerId: string,
    rawRecord: unknown,
    rawOrderDelta: unknown,
    nowMs = Date.now(),
  ): {
    code: string;
    record: SentParteRecord;
    orderScore: number;
    actionMessage: OnlineChatMessage;
  } | null {
    const code = this.playerToRoom.get(playerId);
    if (!code) return null;
    const room = this.rooms.get(code);
    const player = room?.players.get(playerId);
    if (!room || !player || !rawRecord || typeof rawRecord !== 'object') return null;

    const rec = rawRecord as SentParteRecord;
    const id = sanitizeShortText(rec.id, 64);
    const studentName = sanitizeShortText(rec.studentName, 64);
    const incidentTitle = sanitizeShortText(rec.incidentTitle, 140);
    if (!id || !studentName) return null;

    // Idempotency guard against duplicate broadcasts / retries
    if (room.sentPartes.some((existing) => existing.id === id)) {
      return null;
    }

    const cleanRecord: SentParteRecord = {
      ...rec,
      id,
      studentName,
      incidentTitle,
      signedBy: `Dir. ${player.name}`,
      principalNotes: sanitizeShortText(rec.principalNotes, 600),
      parentReply: sanitizeShortText(rec.parentReply, 600),
      signatureDataUrl:
        typeof rec.signatureDataUrl === 'string' && rec.signatureDataUrl.startsWith('data:image/')
          ? rec.signatureDataUrl.slice(0, 32000)
          : '',
    };

    const delta = clampFinite(rawOrderDelta, -15, 15, 0);
    room.orderScore = Math.max(15, Math.min(100, room.orderScore + delta));
    room.sentPartes.unshift(cleanRecord);
    if (room.sentPartes.length > MAX_SENT_PARTES) {
      room.sentPartes.length = MAX_SENT_PARTES;
    }

    player.activity = `✍️ Parte enviado a ${studentName}`;
    const actionMessage = this.createMessage(
      room,
      'action',
      player.name,
      '#f59e0b',
      `ha firmado y enviado un parte a ${studentName} (${cleanRecord.course}) · "${incidentTitle}".`,
      player.id,
      nowMs,
    );

    return {
      code,
      record: cleanRecord,
      orderScore: room.orderScore,
      actionMessage,
    };
  }

  public recordSharedCitation(
    playerId: string,
    rawIncident: unknown,
    nowMs = Date.now(),
  ): {
    code: string;
    incident: StudentIncident;
    actionMessage: OnlineChatMessage;
  } | null {
    const code = this.playerToRoom.get(playerId);
    if (!code) return null;
    const room = this.rooms.get(code);
    const player = room?.players.get(playerId);
    if (!room || !player || !rawIncident || typeof rawIncident !== 'object') return null;

    const inc = rawIncident as StudentIncident;
    const id = sanitizeShortText(inc.id, 64);
    const studentName = sanitizeShortText(inc.studentName, 64);
    if (!id || !studentName) return null;

    if (room.sharedCitations.some((existing) => existing.id === id)) {
      return null;
    }

    room.sharedCitations.unshift(inc);
    if (room.sharedCitations.length > MAX_SHARED_CITATIONS) {
      room.sharedCitations.length = MAX_SHARED_CITATIONS;
    }

    player.activity = `📋 Citó a ${studentName}`;
    const actionMessage = this.createMessage(
      room,
      'action',
      player.name,
      '#fb923c',
      `ha citado en el Despacho a ${studentName} (${sanitizeShortText(inc.location, 48)}).`,
      player.id,
      nowMs,
    );

    return { code, incident: inc, actionMessage };
  }

  public recordMissionEvent(
    playerId: string,
    rawText: unknown,
    rawOrderDelta?: unknown,
    nowMs = Date.now(),
  ): {
    code: string;
    orderScore: number;
    actionMessage: OnlineChatMessage;
  } | null {
    const code = this.playerToRoom.get(playerId);
    if (!code) return null;
    const room = this.rooms.get(code);
    const player = room?.players.get(playerId);
    if (!room || !player) return null;

    const text = sanitizeShortText(rawText, 180);
    if (!text) return null;

    const delta = clampFinite(rawOrderDelta, -10, 15, 0);
    room.orderScore = Math.max(15, Math.min(100, room.orderScore + delta));

    const actionMessage = this.createMessage(
      room,
      'action',
      player.name,
      '#38bdf8',
      text,
      player.id,
      nowMs,
    );

    return { code, orderScore: room.orderScore, actionMessage };
  }

  public tickAllClocks(): Array<{ code: string; clockMinutes: number; orderScore: number }> {
    const updates: Array<{ code: string; clockMinutes: number; orderScore: number }> = [];
    for (const room of this.rooms.values()) {
      room.clockMinutes = (room.clockMinutes + 1) % (24 * 60);
      updates.push({
        code: room.code,
        clockMinutes: room.clockMinutes,
        orderScore: room.orderScore,
      });
    }
    return updates;
  }

  public getRoomCount(): number {
    return this.rooms.size;
  }
}
