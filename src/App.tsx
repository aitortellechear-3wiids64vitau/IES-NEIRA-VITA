import { useCallback, useEffect, useRef, useState } from 'react';
import { School3DEngine } from './game/schoolScene';
import {
  createSentParteRecord,
  generateStudentIncident,
} from './game/incidents';
import {
  advanceDialogue,
  createInitialDialogue,
  getProximityGreeting,
  getRoleLabel,
} from './game/dialogues';
import { schoolAudio } from './game/audio';
import { TitleScreen } from './components/TitleScreen';
import { GameHud, type OnlineHudSession } from './components/GameHud';
import { ParteDeskModal } from './components/ParteDeskModal';
import { DialogueModal } from './components/DialogueModal';
import { SchoolMapModal } from './components/SchoolMapModal';
import { ElevatorModal } from './components/ElevatorModal';
import { PauseModal } from './components/PauseModal';
import { MissionBoardModal } from './components/MissionBoardModal';
import { MissionStageModal } from './components/MissionStageModal';
import {
  resolveMissionStageChoice,
  startDirectorMission,
  type ActiveMissionState,
} from './game/directorMissions';
import { OnlineMultiplayerClient } from './game/onlineClient';
import {
  DEFAULT_DIRECTOR_APPEARANCE,
  MAX_ROOM_PLAYERS,
  type DirectorAppearance,
  type OnlineChatMessage,
  type OnlinePlayerState,
  type PlayerMovePayload,
  type ServerToClientMessage,
} from './game/onlineTypes';
import type {
  ActiveDialogue,
  DialogueOption,
  FaultSeverity,
  FloorIndex,
  GamePhase,
  HudSnapshot,
  NpcProfile,
  PlayMode,
  ProximityGreeting,
  SanctionType,
  SentParteRecord,
  StudentIncident,
} from './game/types';

function formatSchoolClock(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = Math.floor(totalMinutes % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function buildInitialQueue(): StudentIncident[] {
  return [
    generateStudentIncident(1),
    generateStudentIncident(2),
    generateStudentIncident(3),
    generateStudentIncident(4),
  ];
}

const INITIAL_HUD: HudSnapshot = {
  roomName: 'Despacho de Dirección',
  floorLabel: 'Planta Baja',
  floor: 0,
  playerX: -21,
  playerZ: -12.2,
  playerYaw: Math.PI,
  interactTarget: null,
  pointerLocked: false,
  soccerScoreRed: 0,
  soccerScoreBlue: 0,
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<School3DEngine | null>(null);

  const [phase, setPhase] = useState<GamePhase>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'playing';
    }
    return 'title';
  });

  const [playMode, setPlayMode] = useState<PlayMode>('desk');
  const [parteModalOpen, setParteModalOpen] = useState(true);
  const [mapOpen, setMapOpen] = useState(false);
  const [elevatorOpen, setElevatorOpen] = useState(false);
  const [missionBoardOpen, setMissionBoardOpen] = useState(false);
  const [missionStageOpen, setMissionStageOpen] = useState(false);
  const [activeDialogue, setActiveDialogue] = useState<ActiveDialogue | null>(null);
  const [activeMission, setActiveMission] = useState<ActiveMissionState | null>(null);
  const [completedMissionNumbers, setCompletedMissionNumbers] = useState<number[]>([]);
  const [directorXp, setDirectorXp] = useState(0);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [queue, setQueue] = useState<StudentIncident[]>(() => buildInitialQueue());
  const [sentPartes, setSentPartes] = useState<SentParteRecord[]>([]);
  const [lastSentRecord, setLastSentRecord] = useState<SentParteRecord | null>(null);
  const [citedNpcIds, setCitedNpcIds] = useState<string[]>([]);

  const [orderScore, setOrderScore] = useState(76);
  const [clockMinutes, setClockMinutes] = useState(9 * 60 + 15); // 09:15
  const [muted, setMuted] = useState(false);
  const [greeting, setGreeting] = useState<ProximityGreeting | null>(null);
  const [goalBanner, setGoalBanner] = useState<string | null>(null);

  // Online Multiplayer Private Room state (max 10 Directors!)
  const [onlineRoomCode, setOnlineRoomCode] = useState<string | null>(null);
  const [onlineSelfId, setOnlineSelfId] = useState<string | null>(null);
  const [onlineMaxPlayers, setOnlineMaxPlayers] = useState<number>(MAX_ROOM_PLAYERS);
  const [onlinePlayers, setOnlinePlayers] = useState<OnlinePlayerState[]>([]);
  const [onlineMessages, setOnlineMessages] = useState<OnlineChatMessage[]>([]);
  const [onlineDisconnectError, setOnlineDisconnectError] = useState<string | null>(null);
  const [localDirectorName, setLocalDirectorName] = useState<string>('Director');

  const onlineClientRef = useRef<OnlineMultiplayerClient | null>(null);
  const onlineRoomCodeRef = useRef<string | null>(null);
  const onlineSelfIdRef = useRef<string | null>(null);
  const pendingRoomJoinRef = useRef<{
    resolve: () => void;
    reject: (err: Error) => void;
  } | null>(null);
  const chatInputRef = useRef<HTMLInputElement | null>(null);
  const lastRemoteRosterSyncMsRef = useRef<number>(0);

  const greetingTimerRef = useRef<number | null>(null);
  const goalTimerRef = useRef<number | null>(null);
  const incidentCounterRef = useRef(5);
  const partesCountRef = useRef(0);
  const citedNpcIdsRef = useRef<string[]>([]);

  partesCountRef.current = sentPartes.length;
  citedNpcIdsRef.current = citedNpcIds;
  onlineRoomCodeRef.current = onlineRoomCode;
  onlineSelfIdRef.current = onlineSelfId;

  const currentIncident = queue[0] ?? null;

  // Mirror phase to document.body.dataset.state
  useEffect(() => {
    document.body.dataset.state = phase;
  }, [phase]);

  // Keep engine synced with current state
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setPhase(phase);
  }, [phase]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setPlayMode(playMode);
  }, [playMode]);

  const hasActiveModal =
    phase === 'playing' &&
    (mapOpen ||
      elevatorOpen ||
      missionBoardOpen ||
      missionStageOpen ||
      activeDialogue !== null ||
      (playMode === 'desk' && parteModalOpen));

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setUiBlocked(hasActiveModal);
  }, [hasActiveModal]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.updateOfficeStudent(currentIncident);
  }, [currentIncident]);

  // Freeze & rotate the spoken-to NPC so they stop and look directly at the Director!
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setTalkingNpc(activeDialogue?.npc.id ?? null);
  }, [activeDialogue]);

  // Keep latest mission snapshot in ref so the 1-second elapsedSeconds tick doesn't re-sync 3D beacon every second!
  const activeMissionRef = useRef<ActiveMissionState | null>(null);
  activeMissionRef.current = activeMission;

  // Sync dynamic 3D golden-cyan Objective Beacon ONLY when active mission, stage, or completion changes!
  const activeMissionId = activeMission?.mission.missionNumber ?? null;
  const activeMissionStageIdx = activeMission?.currentStageIndex ?? -1;
  const activeMissionCompleted = activeMission?.completed ?? false;
  useEffect(() => {
    const engine = engineRef.current;
    const missionState = activeMissionRef.current;
    if (!engine) return;
    if (!missionState || missionState.completed) {
      engine.setActiveMissionObjective(null);
      return;
    }
    const stage = missionState.mission.stages[missionState.currentStageIndex];
    if (!stage) {
      engine.setActiveMissionObjective(null);
      return;
    }
    engine.setActiveMissionObjective({
      x: stage.waypoint.x,
      z: stage.waypoint.z,
      floor: stage.waypoint.floor,
      label: `Misión ${missionState.mission.code}: ${stage.title}`,
      sublabel: `${stage.phaseLabel} · Pulsa E para intervenir`,
    });
  }, [activeMissionId, activeMissionStageIdx, activeMissionCompleted]);

  // Compute live Director activity label so teammates always see what you are doing!
  const currentActivityLabel = (() => {
    if (phase !== 'playing') return 'En pausa';
    if (playMode === 'desk' && parteModalOpen) {
      return currentIncident
        ? `✍️ Poniendo parte a ${currentIncident.studentName}`
        : '✍️ En el Despacho';
    }
    if (playMode === 'desk') return 'En el Despacho';
    if (playMode === 'drive') return '🚗 Conduciendo el coche';
    if (activeDialogue) return `🗣️ Hablando con ${activeDialogue.npc.name}`;
    if (missionStageOpen && activeMission) return `🎯 Misión ${activeMission.mission.code}`;
    if (missionBoardOpen) return '📋 Mirando Misiones';
    if (activeMission && !activeMission.completed) {
      return `🎯 En misión ${activeMission.mission.code}`;
    }
    if (hud.liveMatchHud) return '⚽ Viendo partido de fútbol';
    return 'Recorriendo el instituto';
  })();

  useEffect(() => {
    engineRef.current?.setLocalDirectorActivity(currentActivityLabel);
    if (onlineRoomCode && onlineClientRef.current) {
      onlineClientRef.current.sendActivity(currentActivityLabel, hud.roomName);
      if (onlineSelfId) {
        setOnlinePlayers((prev) =>
          prev.map((p) =>
            p.id === onlineSelfId
              ? { ...p, activity: currentActivityLabel, roomName: hud.roomName }
              : p,
          ),
        );
      }
    }
  }, [currentActivityLabel, hud.roomName, onlineRoomCode, onlineSelfId]);

  // Sync remote 3D Director avatars whenever roster updates
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (!onlineRoomCode) {
      engine.clearOnlinePlayers();
      return;
    }
    engine.syncOnlineRoster(onlinePlayers, onlineSelfId);
  }, [onlineRoomCode, onlinePlayers, onlineSelfId]);

  // Mount WebSocket multiplayer client handler once
  const handleServerMessageRef = useRef<(msg: ServerToClientMessage) => void>(() => {});
  handleServerMessageRef.current = (msg: ServerToClientMessage) => {
    switch (msg.type) {
      case 'room:joined': {
        const { selfId, room } = msg;
        const selfPlayer = room.players.find((p) => p.id === selfId);
        setOnlineRoomCode(room.code);
        setOnlineSelfId(selfId);
        setOnlineMaxPlayers(room.maxPlayers);
        setOnlinePlayers(room.players);
        setOnlineMessages(room.messages);
        setOnlineDisconnectError(null);
        setSentPartes(room.sentPartes);
        setOrderScore(room.orderScore);
        setClockMinutes(room.clockMinutes);
        if (room.sharedCitations.length > 0) {
          setQueue((prev) => {
            const existingIds = new Set(prev.map((q) => q.id));
            const extra = room.sharedCitations.filter((c) => !existingIds.has(c.id));
            return extra.length > 0 ? [...extra, ...prev] : prev;
          });
        }
        if (selfPlayer) {
          setLocalDirectorName(selfPlayer.name);
          engineRef.current?.setLocalDirectorProfile(selfPlayer.name, selfPlayer.avatar, true);
          engineRef.current?.teleportToCoords(
            selfPlayer.x,
            selfPlayer.y,
            selfPlayer.z,
            selfPlayer.yaw,
          );
        }
        engineRef.current?.syncOnlineRoster(room.players, selfId);
        document.body.dataset.state = 'playing';
        setPhase('playing');
        setPlayMode('roam');
        setParteModalOpen(false);
        setLastSentRecord(null);
        schoolAudio.playSchoolBell();
        if (pendingRoomJoinRef.current) {
          pendingRoomJoinRef.current.resolve();
          pendingRoomJoinRef.current = null;
        }
        break;
      }
      case 'room:error': {
        if (pendingRoomJoinRef.current) {
          pendingRoomJoinRef.current.reject(new Error(msg.message));
          pendingRoomJoinRef.current = null;
        } else {
          setOnlineMessages((prev) => [
            ...prev.slice(-59),
            {
              id: `err_${Date.now()}`,
              kind: 'system',
              senderName: 'Aviso',
              senderColor: '#fca5a5',
              text: msg.message,
              timestamp: formatSchoolClock(clockMinutes),
              createdAt: Date.now(),
            },
          ]);
        }
        break;
      }
      case 'player:joined': {
        setOnlinePlayers((prev) =>
          prev.some((p) => p.id === msg.player.id) ? prev : [...prev, msg.player],
        );
        setOnlineMessages((prev) =>
          prev.some((m) => m.id === msg.message.id) ? prev : [...prev.slice(-59), msg.message],
        );
        schoolAudio.playDialoguePop();
        break;
      }
      case 'player:left': {
        setOnlinePlayers((prev) =>
          prev
            .filter((p) => p.id !== msg.playerId)
            .map((p) => (msg.newHostId && p.id === msg.newHostId ? { ...p, isHost: true } : p)),
        );
        setOnlineMessages((prev) =>
          prev.some((m) => m.id === msg.message.id) ? prev : [...prev.slice(-59), msg.message],
        );
        break;
      }
      case 'player:moved': {
        engineRef.current?.applyRemotePlayerMove(msg.playerId, msg.payload);
        const nowMs = Date.now();
        if (nowMs - lastRemoteRosterSyncMsRef.current >= 250) {
          lastRemoteRosterSyncMsRef.current = nowMs;
          setOnlinePlayers((prev) =>
            prev.map((p) =>
              p.id === msg.playerId
                ? {
                    ...p,
                    x: msg.payload.x,
                    y: msg.payload.y,
                    z: msg.payload.z,
                    yaw: msg.payload.yaw,
                    floor: msg.payload.floor,
                    speedRatio: msg.payload.speedRatio,
                    playMode: msg.payload.playMode,
                    roomName: msg.payload.roomName,
                    activity: msg.payload.activity ?? p.activity,
                  }
                : p,
            ),
          );
        }
        break;
      }
      case 'player:updated': {
        engineRef.current?.applyRemotePlayerActivity(msg.playerId, msg.activity);
        setOnlinePlayers((prev) =>
          prev.map((p) =>
            p.id === msg.playerId
              ? {
                  ...p,
                  activity: msg.activity,
                  roomName: msg.roomName ?? p.roomName,
                }
              : p,
          ),
        );
        break;
      }
      case 'chat:message': {
        setOnlineMessages((prev) =>
          prev.some((m) => m.id === msg.message.id) ? prev : [...prev.slice(-59), msg.message],
        );
        if (msg.message.kind === 'chat' && msg.message.senderId) {
          if (msg.message.senderId === onlineSelfIdRef.current) {
            engineRef.current?.showLocalChatBubble(msg.message.text);
          } else {
            engineRef.current?.showRemoteChatBubble(msg.message.senderId, msg.message.text);
            schoolAudio.playDialoguePop();
          }
        }
        break;
      }
      case 'parte:added': {
        setSentPartes((prev) =>
          prev.some((r) => r.id === msg.record.id) ? prev : [msg.record, ...prev],
        );
        setOrderScore(msg.orderScore);
        setOnlineMessages((prev) =>
          prev.some((m) => m.id === msg.message.id) ? prev : [...prev.slice(-59), msg.message],
        );
        if (msg.authorId !== onlineSelfIdRef.current) {
          schoolAudio.playEnvelopeSent();
        }
        break;
      }
      case 'queue:cited': {
        setQueue((prev) =>
          prev.some((item) => item.id === msg.incident.id) ? prev : [msg.incident, ...prev],
        );
        setOnlineMessages((prev) =>
          prev.some((m) => m.id === msg.message.id) ? prev : [...prev.slice(-59), msg.message],
        );
        break;
      }
      case 'room:clock': {
        setClockMinutes(msg.clockMinutes);
        setOrderScore(msg.orderScore);
        break;
      }
      default:
        break;
    }
  };

  useEffect(() => {
    const client = new OnlineMultiplayerClient({
      onStatusChange: () => {},
      onMessage: (msg) => handleServerMessageRef.current(msg),
      onDisconnect: (reason) => {
        if (pendingRoomJoinRef.current) {
          pendingRoomJoinRef.current.reject(new Error(reason));
          pendingRoomJoinRef.current = null;
        }
        if (onlineRoomCodeRef.current) {
          setOnlineRoomCode(null);
          setOnlineSelfId(null);
          setOnlinePlayers([]);
          setOnlineMessages([]);
          engineRef.current?.clearOnlinePlayers();
          setOnlineDisconnectError(reason);
          setPhase('title');
        }
      },
    });
    onlineClientRef.current = client;
    return () => {
      client.disconnect(true);
      onlineClientRef.current = null;
    };
  }, []);

  // Real-time 1-second timer for active Director Mission (~5 min real-time gameplay)
  useEffect(() => {
    if (phase !== 'playing' || !activeMission || activeMission.completed) return;
    const timer = window.setInterval(() => {
      setActiveMission((prev) =>
        prev && !prev.completed ? { ...prev, elapsedSeconds: prev.elapsedSeconds + 1 } : prev,
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, activeMission?.mission.missionNumber, activeMission?.completed]);

  // Callbacks stored in ref so Three.js mounts ONCE cleanly
  const callbacksRef = useRef({
    onHudUpdate: (snapshot: HudSnapshot) => {
      setHud(snapshot);
    },
    onProximityGreeting: (npc: NpcProfile) => {
      const text = getProximityGreeting(npc, partesCountRef.current);
      setGreeting({
        id: Date.now() + Math.random(),
        npcName: npc.name,
        roleLabel: getRoleLabel(npc.role),
        text,
        isInsult: Boolean(npc.isRude || npc.role === 'gamberro'),
      });
      if (greetingTimerRef.current) window.clearTimeout(greetingTimerRef.current);
      greetingTimerRef.current = window.setTimeout(() => {
        setGreeting(null);
      }, 4500);
    },
    onInteractDesk: () => {
      setPlayMode('desk');
      setParteModalOpen(true);
      setLastSentRecord(null);
      schoolAudio.playDialoguePop();
    },
    onInteractElevator: () => {
      setElevatorOpen(true);
      schoolAudio.playDialoguePop();
    },
    onInteractCar: () => {
      setActiveDialogue(null);
      setElevatorOpen(false);
      setMapOpen(false);
      setPlayMode('drive');
      schoolAudio.playCarDoor();
      window.setTimeout(() => schoolAudio.playCarEngineStart(), 140);
    },
    onExitCar: () => {
      setPlayMode('roam');
      schoolAudio.playCarDoor();
    },
    onInteractNpc: (npc: NpcProfile) => {
      const alreadyCited = citedNpcIdsRef.current.includes(npc.id);
      setActiveDialogue(createInitialDialogue(npc, alreadyCited));
      schoolAudio.playDialoguePop();
    },
    onInteractMissionBoard: () => {
      setActiveDialogue(null);
      setElevatorOpen(false);
      setMapOpen(false);
      setMissionStageOpen(false);
      setMissionBoardOpen(true);
      schoolAudio.playDialoguePop();
    },
    onInteractMissionObjective: () => {
      setActiveDialogue(null);
      setElevatorOpen(false);
      setMapOpen(false);
      setMissionBoardOpen(false);
      setMissionStageOpen(true);
      schoolAudio.playDialoguePop();
    },
    onGoalScored: (team: 'rojo' | 'azul') => {
      const label =
        team === 'rojo'
          ? '¡GOL en el Patio! Marca el Equipo Rojo'
          : '¡GOL en el Patio! Marca el Equipo Azul';
      setGoalBanner(label);
      if (goalTimerRef.current) window.clearTimeout(goalTimerRef.current);
      goalTimerRef.current = window.setTimeout(() => setGoalBanner(null), 3200);
    },
    onLocalMoveSync: (payload: PlayerMovePayload) => {
      if (onlineRoomCodeRef.current && onlineClientRef.current) {
        onlineClientRef.current.sendMove(payload);
      }
    },
  });

  // Mount Three.js engine once
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;
    const engine = new School3DEngine(mount, {
      onHudUpdate: (s) => callbacksRef.current.onHudUpdate(s),
      onProximityGreeting: (npc) => callbacksRef.current.onProximityGreeting(npc),
      onInteractDesk: () => callbacksRef.current.onInteractDesk(),
      onInteractElevator: () => callbacksRef.current.onInteractElevator(),
      onInteractCar: () => callbacksRef.current.onInteractCar(),
      onExitCar: () => callbacksRef.current.onExitCar(),
      onInteractNpc: (npc) => callbacksRef.current.onInteractNpc(npc),
      onInteractMissionBoard: () => callbacksRef.current.onInteractMissionBoard(),
      onInteractMissionObjective: () => callbacksRef.current.onInteractMissionObjective(),
      onGoalScored: (team) => callbacksRef.current.onGoalScored(team),
      onLocalMoveSync: (payload) => callbacksRef.current.onLocalMoveSync(payload),
    });
    engineRef.current = engine;

    // Sync initial state immediately
    engine.setPhase(phase);
    engine.setPlayMode(playMode);
    engine.setUiBlocked(hasActiveModal);
    engine.updateOfficeStudent(queue[0] ?? null);

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // School clock & ambient new student queue arrival while playing (in online mode clock is server-synced!)
  useEffect(() => {
    if (phase !== 'playing') return;
    const clockInterval = onlineRoomCode
      ? null
      : window.setInterval(() => {
          setClockMinutes((m) => (m + 1) % (24 * 60));
        }, 3500);

    const queueInterval = window.setInterval(() => {
      setQueue((prev) => {
        if (prev.length >= 6) return prev;
        incidentCounterRef.current += 1;
        return [...prev, generateStudentIncident(incidentCounterRef.current)];
      });
    }, 28000);

    return () => {
      if (clockInterval !== null) window.clearInterval(clockInterval);
      window.clearInterval(queueInterval);
    };
  }, [phase, onlineRoomCode]);

  const handleStartSolo = useCallback(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    if (onlineRoomCodeRef.current) {
      onlineClientRef.current?.leaveRoom();
      setOnlineRoomCode(null);
      setOnlineSelfId(null);
      setOnlinePlayers([]);
      setOnlineMessages([]);
      engineRef.current?.clearOnlinePlayers();
    }
    setOnlineDisconnectError(null);
    setLocalDirectorName('Director');
    engineRef.current?.setLocalDirectorProfile('Director', DEFAULT_DIRECTOR_APPEARANCE, false);
    document.body.dataset.state = 'playing';
    setPhase('playing');
    setPlayMode('desk');
    setParteModalOpen(true);
    setLastSentRecord(null);
    schoolAudio.playSchoolBell();
  }, []);

  const handleCreateOnlineRoom = useCallback(
    async (name: string, avatar: DirectorAppearance) => {
      const client = onlineClientRef.current;
      if (!client) throw new Error('Cliente online no disponible.');
      setOnlineDisconnectError(null);
      await new Promise<void>((resolve, reject) => {
        const timeout = window.setTimeout(() => {
          if (pendingRoomJoinRef.current) {
            pendingRoomJoinRef.current = null;
            reject(new Error('Tiempo de espera agotado al crear la sala privada.'));
          }
        }, 9000);
        pendingRoomJoinRef.current = {
          resolve: () => {
            window.clearTimeout(timeout);
            resolve();
          },
          reject: (err) => {
            window.clearTimeout(timeout);
            reject(err);
          },
        };
        client.createRoom(name, avatar).catch((err) => {
          window.clearTimeout(timeout);
          pendingRoomJoinRef.current = null;
          reject(err instanceof Error ? err : new Error('Error al crear la sala.'));
        });
      });
    },
    [],
  );

  const handleJoinOnlineRoom = useCallback(
    async (code: string, name: string, avatar: DirectorAppearance) => {
      const client = onlineClientRef.current;
      if (!client) throw new Error('Cliente online no disponible.');
      setOnlineDisconnectError(null);
      await new Promise<void>((resolve, reject) => {
        const timeout = window.setTimeout(() => {
          if (pendingRoomJoinRef.current) {
            pendingRoomJoinRef.current = null;
            reject(new Error('Tiempo de espera agotado al unirte a la sala privada.'));
          }
        }, 9000);
        pendingRoomJoinRef.current = {
          resolve: () => {
            window.clearTimeout(timeout);
            resolve();
          },
          reject: (err) => {
            window.clearTimeout(timeout);
            reject(err);
          },
        };
        client.joinRoom(code, name, avatar).catch((err) => {
          window.clearTimeout(timeout);
          pendingRoomJoinRef.current = null;
          reject(err instanceof Error ? err : new Error('Error al unirte a la sala.'));
        });
      });
    },
    [],
  );

  const handleSendChat = useCallback((text: string) => {
    if (!onlineRoomCodeRef.current || !onlineClientRef.current) return;
    onlineClientRef.current.sendChat(text);
  }, []);

  const handleTeleportToTeammate = useCallback((teammate: OnlinePlayerState) => {
    setMapOpen(false);
    setElevatorOpen(false);
    setMissionBoardOpen(false);
    setMissionStageOpen(false);
    setActiveDialogue(null);
    setParteModalOpen(false);
    setPlayMode('roam');
    // Appear 1.8m beside the teammate facing them cleanly!
    const offsetX = teammate.x + Math.cos(teammate.yaw) * 1.8;
    const offsetZ = teammate.z - Math.sin(teammate.yaw) * 1.8;
    const faceYaw = Math.atan2(-(teammate.x - offsetX), -(teammate.z - offsetZ));
    engineRef.current?.teleportToCoords(offsetX, teammate.y, offsetZ, faceYaw);
    schoolAudio.playDialoguePop();
  }, []);

  const handleRestart = useCallback(() => {
    setQueue(buildInitialQueue());
    setSentPartes([]);
    setLastSentRecord(null);
    setCitedNpcIds([]);
    setOrderScore(76);
    setClockMinutes(9 * 60 + 15);
    setActiveDialogue(null);
    setMapOpen(false);
    setMissionBoardOpen(false);
    setMissionStageOpen(false);
    setActiveMission(null);
    setPlayMode('desk');
    setParteModalOpen(true);
    setPhase('playing');
    schoolAudio.playSchoolBell();
  }, []);

  const handleStartMission = useCallback((missionNumber: number) => {
    setMissionBoardOpen(false);
    setMissionStageOpen(false);
    setMapOpen(false);
    setActiveDialogue(null);
    setPlayMode('roam');
    setActiveMission((prev) => {
      if (prev && !prev.completed && prev.mission.missionNumber === missionNumber) {
        return prev;
      }
      const started = startDirectorMission(missionNumber);
      if (onlineRoomCodeRef.current) {
        onlineClientRef.current?.sendMissionEvent(
          `ha iniciado la misión ${started.mission.code}: ${started.mission.title}.`,
          0,
        );
      }
      return started;
    });
    schoolAudio.playSchoolBell();
  }, []);

  const handleCancelMission = useCallback(() => {
    setActiveMission(null);
    setMissionStageOpen(false);
    schoolAudio.playDialoguePop();
  }, []);

  const handleSelectMissionChoice = useCallback(
    (choiceId: 'a' | 'b' | 'c') => {
      if (!activeMission) {
        throw new Error('No active mission');
      }
      const { nextState, chosen, justCompletedMission } = resolveMissionStageChoice(
        activeMission,
        choiceId,
      );
      setActiveMission(nextState);
      if (chosen.orderBonus !== 0) {
        setOrderScore((prev) => Math.max(15, Math.min(100, prev + chosen.orderBonus)));
      }
      if (justCompletedMission) {
        const mNum = nextState.mission.missionNumber;
        setCompletedMissionNumbers((prev) => (prev.includes(mNum) ? prev : [...prev, mNum]));
        setDirectorXp((prev) => prev + nextState.mission.rewardXp);
        setOrderScore((prev) =>
          Math.max(15, Math.min(100, prev + nextState.mission.rewardOrder)),
        );
        if (onlineRoomCodeRef.current) {
          onlineClientRef.current?.sendMissionEvent(
            `ha completado la misión ${nextState.mission.code} (+${nextState.mission.rewardOrder}% orden).`,
            nextState.mission.rewardOrder,
          );
        }
        schoolAudio.playStampSlam();
      } else {
        schoolAudio.playDialoguePop();
      }
      return { chosen, justCompletedMission };
    },
    [activeMission],
  );

  const handleStandUp = useCallback(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    setParteModalOpen(false);
    setLastSentRecord(null);
    setPlayMode('roam');
    schoolAudio.playDialoguePop();
  }, []);

  const handleSubmitParte = useCallback(
    (payload: {
      severity: FaultSeverity;
      sanction: SanctionType;
      principalNotes: string;
      signatureDataUrl: string;
    }) => {
      if (!currentIncident) return;
      const nextIndex = sentPartes.length + 1;
      const signedLabel = onlineRoomCodeRef.current
        ? `Dir. ${localDirectorName}`
        : 'Dirección IES ADRIAN NEIRA';
      const { record, orderDelta } = createSentParteRecord({
        incident: currentIncident,
        expedienteIndex: nextIndex,
        severity: payload.severity,
        sanction: payload.sanction,
        principalNotes: payload.principalNotes,
        signedBy: signedLabel,
        signatureDataUrl: payload.signatureDataUrl,
        clockTime: formatSchoolClock(clockMinutes),
      });

      schoolAudio.playStampSlam();
      window.setTimeout(() => schoolAudio.playEnvelopeSent(), 260);

      setSentPartes((prev) => [record, ...prev]);
      setLastSentRecord(record);
      setOrderScore((prev) => Math.max(15, Math.min(100, prev + orderDelta)));
      if (onlineRoomCodeRef.current) {
        onlineClientRef.current?.sendParte(record, orderDelta);
      }
    },
    [currentIncident, sentPartes.length, clockMinutes, localDirectorName],
  );

  const handleNextStudent = useCallback(() => {
    setLastSentRecord(null);
    setQueue((prev) => {
      const remaining = prev.slice(1);
      if (remaining.length < 3) {
        incidentCounterRef.current += 1;
        remaining.push(generateStudentIncident(incidentCounterRef.current));
      }
      return remaining;
    });
    schoolAudio.playDialoguePop();
  }, []);

  const handleDialogueOption = useCallback(
    (action: DialogueOption['action']) => {
      if (!activeDialogue) return;
      const { next, shouldCiteToOffice, orderDelta } = advanceDialogue(
        activeDialogue,
        action,
        {
          partesSentCount: sentPartes.length,
          orderScore,
        },
      );
      schoolAudio.playDialoguePop();

      if (orderDelta !== 0) {
        setOrderScore((prev) => Math.max(15, Math.min(100, prev + orderDelta)));
      }

      if (shouldCiteToOffice) {
        const npc = activeDialogue.npc;
        setCitedNpcIds((prev) => (prev.includes(npc.id) ? prev : [...prev, npc.id]));
        incidentCounterRef.current += 1;
        const customIncident = generateStudentIncident(incidentCounterRef.current, {
          forcedStudentName: npc.name,
          forcedCourse: npc.courseOrDept,
          forcedLocation: hud.roomName,
          forcedHint:
            npc.misbehaviorHint ??
            'Alteración del orden observada directamente por el Director.',
          forcedColors: {
            skin: npc.skinColor,
            hair: npc.hairColor,
            shirt: npc.shirtColor,
            pants: npc.pantsColor,
          },
        });
        setQueue((prev) => [customIncident, ...prev]);
        if (onlineRoomCodeRef.current) {
          onlineClientRef.current?.sendCitation(customIncident);
        }
      }

      setActiveDialogue(next);
    },
    [activeDialogue, hud.roomName, sentPartes.length, orderScore],
  );

  const handleTeleport = useCallback((roomId: string) => {
    setMapOpen(false);
    setElevatorOpen(false);
    setMissionBoardOpen(false);
    setMissionStageOpen(false);
    setActiveDialogue(null);
    if (roomId === 'despacho') {
      setPlayMode('desk');
      setParteModalOpen(true);
      setLastSentRecord(null);
    } else {
      setPlayMode('roam');
      engineRef.current?.teleportToRoom(roomId);
    }
    schoolAudio.playDialoguePop();
  }, []);

  const handleRideElevator = useCallback((targetFloor: FloorIndex) => {
    setElevatorOpen(false);
    setMapOpen(false);
    setActiveDialogue(null);
    setPlayMode('roam');
    engineRef.current?.rideElevatorToFloor(targetFloor);
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      schoolAudio.setMuted(next);
      return next;
    });
  }, []);

  const handleOpenMissionBoard = useCallback(() => setMissionBoardOpen(true), []);
  const handleToggleMap = useCallback(() => setMapOpen((prev) => !prev), []);
  const handlePause = useCallback(() => setPhase('paused'), []);
  const handleOpenParte = useCallback(() => setParteModalOpen(true), []);
  const handleQuickInteract = useCallback(() => engineRef.current?.triggerInteract(), []);
  const handleExitCar = useCallback(() => callbacksRef.current.onExitCar(), []);
  const handleToggleCarCamera = useCallback(() => engineRef.current?.toggleCarCameraMode(), []);
  const handleToggleCameraPerspective = useCallback(
    () => engineRef.current?.toggleCameraPerspective(),
    [],
  );
  const handleHonkHorn = useCallback(() => engineRef.current?.honkCarHorn(), []);

  const handleReturnToTitle = useCallback(() => {
    if (onlineRoomCodeRef.current) {
      onlineClientRef.current?.leaveRoom();
      setOnlineRoomCode(null);
      setOnlineSelfId(null);
      setOnlinePlayers([]);
      setOnlineMessages([]);
      engineRef.current?.clearOnlinePlayers();
    }
    setMapOpen(false);
    setActiveDialogue(null);
    setPhase('title');
  }, []);

  // Global keyboard shortcuts (T Online Chat, Tab Map, M Mute, P/Esc Pause)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');

      if (isTyping) {
        if (e.code === 'Escape') {
          (target as HTMLElement).blur();
        }
        return;
      }

      if (phase === 'title') {
        return;
      }

      if (e.code === 'KeyT' && phase === 'playing' && onlineRoomCodeRef.current && !hasActiveModal) {
        e.preventDefault();
        chatInputRef.current?.focus();
        return;
      }

      if (e.code === 'Tab' && phase === 'playing') {
        e.preventDefault();
        setMapOpen((prev) => !prev);
        return;
      }

      if (e.code === 'KeyM' && phase === 'playing') {
        e.preventDefault();
        handleToggleMute();
        return;
      }

      if (e.code === 'KeyP') {
        e.preventDefault();
        setPhase((prev) => (prev === 'paused' ? 'playing' : 'paused'));
        return;
      }

      if (e.code === 'Escape') {
        if (missionStageOpen) {
          setMissionStageOpen(false);
        } else if (missionBoardOpen) {
          setMissionBoardOpen(false);
        } else if (elevatorOpen) {
          setElevatorOpen(false);
        } else if (mapOpen) {
          setMapOpen(false);
        } else if (activeDialogue) {
          setActiveDialogue(null);
        } else if (phase === 'paused') {
          setPhase('playing');
        } else if (phase === 'playing') {
          setPhase('paused');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    phase,
    hasActiveModal,
    mapOpen,
    elevatorOpen,
    missionBoardOpen,
    missionStageOpen,
    activeDialogue,
    handleToggleMute,
  ]);

  const onlineHudSession: OnlineHudSession | null =
    onlineRoomCode && onlineSelfId
      ? {
          roomCode: onlineRoomCode,
          maxPlayers: onlineMaxPlayers,
          selfId: onlineSelfId,
          players: onlinePlayers,
          messages: onlineMessages,
          onSendChat: handleSendChat,
          onTeleportToTeammate: handleTeleportToTeammate,
          chatInputRef,
        }
      : null;

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#1b1917]">
      {/* Isolated WebGL Canvas Container — never re-rendered by HUD updates */}
      <div ref={canvasMountRef} className="fixed inset-0 w-full h-full" />

      {/* Title Screen over live 3D courtyard flyover (3 Options: Solo / Create Private Room / Join Private Room) */}
      {phase === 'title' && (
        <TitleScreen
          onStartSolo={handleStartSolo}
          onCreateOnlineRoom={handleCreateOnlineRoom}
          onJoinOnlineRoom={handleJoinOnlineRoom}
          initialError={onlineDisconnectError}
        />
      )}

      {/* Active Gameplay HUD */}
      {phase !== 'title' && (
        <GameHud
          hud={hud}
          playMode={playMode}
          clockTime={formatSchoolClock(clockMinutes)}
          partesSentCount={sentPartes.length}
          queueLength={lastSentRecord ? Math.max(0, queue.length - 1) : queue.length}
          orderScore={orderScore}
          muted={muted}
          greeting={greeting}
          goalBanner={goalBanner}
          hasActiveModal={hasActiveModal}
          activeMission={activeMission}
          completedMissionsCount={completedMissionNumbers.length}
          onlineSession={onlineHudSession}
          onOpenMissionBoard={handleOpenMissionBoard}
          onCancelMission={handleCancelMission}
          onToggleMap={handleToggleMap}
          onToggleMute={handleToggleMute}
          onPause={handlePause}
          onStandUp={handleStandUp}
          onOpenParte={handleOpenParte}
          onQuickInteract={handleQuickInteract}
          onExitCar={handleExitCar}
          onToggleCarCamera={handleToggleCarCamera}
          onToggleCameraPerspective={handleToggleCameraPerspective}
          onHonkHorn={handleHonkHorn}
        />
      )}

      {/* Principal's Office Parte Disciplinario Modal */}
      {phase === 'playing' &&
        playMode === 'desk' &&
        parteModalOpen &&
        !mapOpen &&
        currentIncident && (
          <ParteDeskModal
            incident={currentIncident}
            queueRemaining={Math.max(0, queue.length - 1)}
            lastSentRecord={lastSentRecord}
            onSubmitParte={handleSubmitParte}
            onNextStudent={handleNextStudent}
            onStandUp={handleStandUp}
            onMinimize={() => setParteModalOpen(false)}
          />
        )}

      {/* Interactive NPC Dialogue Overlay */}
      {phase === 'playing' && activeDialogue && !mapOpen && !elevatorOpen && (
        <DialogueModal
          dialogue={activeDialogue}
          onSelectOption={handleDialogueOption}
        />
      )}

      {/* 20-Floor Walk-In Elevator Control Panel */}
      {phase === 'playing' && elevatorOpen && !mapOpen && (
        <ElevatorModal
          currentFloor={hud.floor}
          onSelectFloor={handleRideElevator}
          onClose={() => setElevatorOpen(false)}
        />
      )}

      {/* Centro de Misiones del Director (+5,400 Misiones Divertidas) */}
      {phase === 'playing' && missionBoardOpen && !mapOpen && (
        <MissionBoardModal
          activeMission={activeMission}
          completedMissionNumbers={completedMissionNumbers}
          directorXp={directorXp}
          onStartMission={handleStartMission}
          onCancelActiveMission={handleCancelMission}
          onClose={() => setMissionBoardOpen(false)}
        />
      )}

      {/* Interactive Director Mission Stage Encounter & Completion Dossier */}
      {phase === 'playing' && missionStageOpen && activeMission && !mapOpen && (
        <MissionStageModal
          activeMission={activeMission}
          directorXp={directorXp}
          onSelectChoice={handleSelectMissionChoice}
          onOpenBoard={() => {
            setMissionStageOpen(false);
            setMissionBoardOpen(true);
          }}
          onClose={() => {
            setMissionStageOpen(false);
            if (activeMission.completed) {
              setActiveMission(null);
            }
          }}
        />
      )}

      {/* 20-Floor School Map + Sent Partes Archive */}
      {phase === 'playing' && mapOpen && (
        <SchoolMapModal
          hud={hud}
          sentPartes={sentPartes}
          onTeleport={handleTeleport}
          onGoToDesk={() => handleTeleport('despacho')}
          onClose={() => setMapOpen(false)}
        />
      )}

      {/* Pause Modal */}
      {phase === 'paused' && (
        <PauseModal
          partesSent={sentPartes.length}
          queueLength={queue.length}
          orderScore={orderScore}
          onlineRoomCode={onlineRoomCode}
          onResume={() => setPhase('playing')}
          onRestart={handleRestart}
          onTitle={handleReturnToTitle}
        />
      )}
    </main>
  );
}
