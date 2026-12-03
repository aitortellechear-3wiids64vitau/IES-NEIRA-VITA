import type { PlayMode, SentParteRecord, StudentIncident } from './types.ts';

export const MAX_ROOM_PLAYERS = 10;

export type PlayerPlatform = 'web' | 'psvita';

export interface DirectorAppearance {
  skinColor: string;
  hairColor: string;
  shirtColor: string;
  pantsColor: string;
  accentColor: string;
  hasGlasses: boolean;
  hasBackpack: boolean;
}

export interface DirectorOutfitPreset {
  id: string;
  label: string;
  avatar: DirectorAppearance;
}

export const DEFAULT_DIRECTOR_APPEARANCE: DirectorAppearance = {
  skinColor: '#f1c29b',
  hairColor: '#2c1e16',
  shirtColor: '#1e3a5f',
  pantsColor: '#1f2937',
  accentColor: '#d4a359',
  hasGlasses: true,
  hasBackpack: false,
};

export const DIRECTOR_SKIN_PALETTE = [
  '#fde2c4',
  '#f1c29b',
  '#e0a378',
  '#c68658',
  '#9c623d',
  '#6c4028',
];

export const DIRECTOR_HAIR_PALETTE = [
  '#1b1716',
  '#2c1e16',
  '#5a3921',
  '#9a6b35',
  '#c89b4b',
  '#8c2d19',
  '#9ca3af',
  '#e5e7eb',
];

export const DIRECTOR_SHIRT_PALETTE = [
  '#1e3a5f', // Azul marino director
  '#7f1d1d', // Burdeos académico
  '#14532d', // Verde británico
  '#312e81', // Índigo clásico
  '#1f2937', // Traje carbón
  '#9a3412', // Terracota
  '#0f766e', // Turquesa moderno
  '#6b21a8', // Púrpura elegante
  '#b45309', // Ocre dorado
  '#f8fafc', // Camisa blanca
];

export const DIRECTOR_PANTS_PALETTE = [
  '#1f2937',
  '#0f172a',
  '#3b2f2f',
  '#1e3a5f',
  '#44403c',
  '#374151',
  '#78716c',
  '#d6d3d1',
];

export const DIRECTOR_ACCENT_PALETTE = [
  '#d4a359', // Dorado IES
  '#dc2626', // Corbata roja
  '#2563eb', // Azul royal
  '#10b981', // Esmeralda
  '#f59e0b', // Ámbar
  '#e2e8f0', // Blanco perla
];

export const DIRECTOR_OUTFIT_PRESETS: DirectorOutfitPreset[] = [
  {
    id: 'clasico',
    label: 'Traje Clásico',
    avatar: {
      skinColor: '#f1c29b',
      hairColor: '#2c1e16',
      shirtColor: '#1e3a5f',
      pantsColor: '#1f2937',
      accentColor: '#d4a359',
      hasGlasses: true,
      hasBackpack: false,
    },
  },
  {
    id: 'burdeos',
    label: 'Blazer Burdeos',
    avatar: {
      skinColor: '#e0a378',
      hairColor: '#1b1716',
      shirtColor: '#7f1d1d',
      pantsColor: '#0f172a',
      accentColor: '#e2e8f0',
      hasGlasses: false,
      hasBackpack: false,
    },
  },
  {
    id: 'moderno',
    label: 'Estilo Campus',
    avatar: {
      skinColor: '#fde2c4',
      hairColor: '#9a6b35',
      shirtColor: '#0f766e',
      pantsColor: '#374151',
      accentColor: '#f59e0b',
      hasGlasses: false,
      hasBackpack: true,
    },
  },
  {
    id: 'veterano',
    label: 'Veterano IES',
    avatar: {
      skinColor: '#f1c29b',
      hairColor: '#9ca3af',
      shirtColor: '#14532d',
      pantsColor: '#44403c',
      accentColor: '#d4a359',
      hasGlasses: true,
      hasBackpack: false,
    },
  },
  {
    id: 'gala',
    label: 'Gala Dorada',
    avatar: {
      skinColor: '#c68658',
      hairColor: '#1b1716',
      shirtColor: '#1f2937',
      pantsColor: '#0f172a',
      accentColor: '#d4a359',
      hasGlasses: true,
      hasBackpack: false,
    },
  },
  {
    id: 'creativo',
    label: 'Creativo',
    avatar: {
      skinColor: '#9c623d',
      hairColor: '#2c1e16',
      shirtColor: '#6b21a8',
      pantsColor: '#1e3a5f',
      accentColor: '#10b981',
      hasGlasses: false,
      hasBackpack: true,
    },
  },
];

export interface OnlinePlayerState {
  id: string;
  name: string;
  isHost: boolean;
  platform?: PlayerPlatform;
  avatar: DirectorAppearance;
  x: number;
  y: number;
  z: number;
  yaw: number;
  floor: number;
  speedRatio: number;
  playMode: PlayMode;
  roomName: string;
  activity: string;
  lastChatText?: string;
  lastChatAt?: number;
}

export interface OnlineChatMessage {
  id: string;
  kind: 'chat' | 'system' | 'action';
  senderId?: string;
  senderName: string;
  senderColor: string;
  text: string;
  timestamp: string;
  createdAt: number;
}

export interface OnlineRoomSnapshot {
  code: string;
  maxPlayers: number;
  players: OnlinePlayerState[];
  messages: OnlineChatMessage[];
  sentPartes: SentParteRecord[];
  sharedCitations: StudentIncident[];
  orderScore: number;
  clockMinutes: number;
}

export interface PlayerMovePayload {
  x: number;
  y: number;
  z: number;
  yaw: number;
  floor: number;
  speedRatio: number;
  playMode: PlayMode;
  roomName: string;
  activity?: string;
}

export type ClientToServerMessage =
  | {
      type: 'room:create';
      name: string;
      avatar: DirectorAppearance;
      platform?: PlayerPlatform;
    }
  | {
      type: 'room:join';
      code: string;
      name: string;
      avatar: DirectorAppearance;
      platform?: PlayerPlatform;
    }
  | {
      type: 'room:leave';
    }
  | {
      type: 'player:move';
      payload: PlayerMovePayload;
    }
  | {
      type: 'player:activity';
      activity: string;
      roomName?: string;
    }
  | {
      type: 'chat:send';
      text: string;
    }
  | {
      type: 'parte:submit';
      record: SentParteRecord;
      orderDelta: number;
    }
  | {
      type: 'queue:cite';
      incident: StudentIncident;
    }
  | {
      type: 'mission:event';
      text: string;
      orderDelta?: number;
    }
  | {
      type: 'ping';
    };

export type ServerToClientMessage =
  | {
      type: 'room:joined';
      selfId: string;
      room: OnlineRoomSnapshot;
    }
  | {
      type: 'room:error';
      code: string;
      message: string;
    }
  | {
      type: 'player:joined';
      player: OnlinePlayerState;
      message: OnlineChatMessage;
    }
  | {
      type: 'player:left';
      playerId: string;
      newHostId: string | null;
      message: OnlineChatMessage;
    }
  | {
      type: 'player:moved';
      playerId: string;
      payload: PlayerMovePayload;
    }
  | {
      type: 'player:updated';
      playerId: string;
      activity: string;
      roomName?: string;
    }
  | {
      type: 'chat:message';
      message: OnlineChatMessage;
    }
  | {
      type: 'parte:added';
      record: SentParteRecord;
      orderScore: number;
      authorId: string;
      message: OnlineChatMessage;
    }
  | {
      type: 'queue:cited';
      incident: StudentIncident;
      authorId: string;
      message: OnlineChatMessage;
    }
  | {
      type: 'room:clock';
      clockMinutes: number;
      orderScore: number;
    }
  | {
      type: 'pong';
    };
