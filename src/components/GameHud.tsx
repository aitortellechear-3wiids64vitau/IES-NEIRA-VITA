import React from 'react';
import {
  computeWaypointNavigation,
  formatMissionTimer,
  type ActiveMissionState,
} from '../game/directorMissions';
import { OnlineTopChatBar } from './OnlineTopChatBar';
import type { OnlineChatMessage, OnlinePlayerState } from '../game/onlineTypes';
import type { HudSnapshot, PlayMode, ProximityGreeting } from '../game/types';

export interface OnlineHudSession {
  roomCode: string;
  maxPlayers: number;
  selfId: string;
  players: OnlinePlayerState[];
  messages: OnlineChatMessage[];
  onSendChat: (text: string) => void;
  onTeleportToTeammate: (player: OnlinePlayerState) => void;
  chatInputRef: React.RefObject<HTMLInputElement | null>;
}

interface GameHudProps {
  hud: HudSnapshot;
  playMode: PlayMode;
  clockTime: string;
  partesSentCount: number;
  queueLength: number;
  orderScore: number;
  muted: boolean;
  greeting: ProximityGreeting | null;
  goalBanner: string | null;
  hasActiveModal: boolean;
  activeMission: ActiveMissionState | null;
  completedMissionsCount: number;
  onlineSession?: OnlineHudSession | null;
  onOpenMissionBoard: () => void;
  onCancelMission: () => void;
  onToggleMap: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onStandUp: () => void;
  onOpenParte: () => void;
  onQuickInteract: () => void;
  onExitCar: () => void;
  onToggleCarCamera: () => void;
  onToggleCameraPerspective: () => void;
  onHonkHorn: () => void;
}

export const GameHud: React.FC<GameHudProps> = React.memo(({
  hud,
  playMode,
  clockTime,
  partesSentCount,
  queueLength,
  orderScore,
  muted,
  greeting,
  goalBanner,
  hasActiveModal,
  activeMission,
  completedMissionsCount,
  onlineSession,
  onOpenMissionBoard,
  onCancelMission,
  onToggleMap,
  onToggleMute,
  onPause,
  onStandUp,
  onOpenParte,
  onQuickInteract,
  onExitCar,
  onToggleCarCamera,
  onToggleCameraPerspective,
  onHonkHorn,
}) => {
  const currentStage =
    activeMission && !activeMission.completed
      ? activeMission.mission.stages[activeMission.currentStageIndex]
      : null;
  const missionNav = currentStage
    ? computeWaypointNavigation(hud.playerX, hud.playerZ, hud.floor, currentStage.waypoint)
    : null;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-4 sm:p-5">
      {/* Top Perimeter Clusters */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-Left: Location plaque + optional Active Mission Tracker */}
        <div className="flex flex-col items-start gap-2.5">
          <div
            className="px-4 py-2.5 rounded-md border border-[#d4a359]/35 shadow-md"
            style={{ backgroundColor: 'rgba(28, 22, 18, 0.86)' }}
          >
            <div className="flex items-center gap-2.5 text-xs text-[#d4a359] font-medium">
              <span>{hud.floorLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular text-[#faf6ee]">{clockTime}</span>
              {completedMissionsCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular text-[#e7ded0]">
                    {completedMissionsCount} {completedMissionsCount === 1 ? 'misión' : 'misiones'}
                  </span>
                </>
              )}
            </div>
            <div
              className="font-display text-base sm:text-lg font-semibold text-[#faf6ee] leading-tight mt-0.5"
              data-testid="hud-room-name"
            >
              {hud.roomName}
            </div>
            {hud.liveMatchHud ? (
              <div
                data-testid="hud-live-football"
                className="mt-1.5 pt-1.5 border-t border-[#d4a359]/25 text-xs space-y-0.5"
              >
                <div className="flex items-center gap-2 font-mono-tabular text-[#faf6ee] font-semibold">
                  <span className="text-[#4ade80]">{String(hud.liveMatchHud.minute).padStart(2, '0')}&apos;</span>
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-sm border border-white/40"
                    style={{ backgroundColor: hud.liveMatchHud.teamAColor }}
                  />
                  <span>{hud.liveMatchHud.teamAName}</span>
                  <span className="px-1.5 py-0.5 rounded bg-[#0c0a09]/80 text-[#fde047] font-bold">
                    {hud.liveMatchHud.scoreA} - {hud.liveMatchHud.scoreB}
                  </span>
                  <span>{hud.liveMatchHud.teamBName}</span>
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-sm border border-white/40"
                    style={{ backgroundColor: hud.liveMatchHud.teamBColor }}
                  />
                </div>
                <div className="text-[11px] text-[#e2d9c8] truncate max-w-[320px]">
                  {hud.liveMatchHud.eventText}
                </div>
              </div>
            ) : (
              (hud.roomName.includes('Patio') ||
                hud.roomName.includes('Estadio') ||
                hud.roomName.includes('Fútbol')) && (
                <div className="text-xs text-[#cbd5e1] mt-1 font-mono-tabular">
                  Marcador Estadio: Rojo {hud.soccerScoreRed} - {hud.soccerScoreBlue} Azul
                </div>
              )
            )}
            {hud.roomName.includes('Centro de Misiones') && !hasActiveModal && (
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenMissionBoard();
                }}
                data-testid="hud-open-mission-board-btn"
                className="pointer-events-auto mt-2 inline-flex items-center gap-1.5 rounded bg-[#d4a359] px-3 py-1 text-xs font-bold text-[#18130f] hover:bg-[#e5b86e] transition-colors cursor-pointer"
              >
                Abrir Tablero de Misiones (+5.400)
              </button>
            )}
          </div>

          {currentStage && missionNav && activeMission && !hasActiveModal && (
            <div
              data-testid="active-mission-hud"
              className="pointer-events-auto max-w-sm px-4 py-3 rounded-md border border-[#d4a359]/50 shadow-lg"
              style={{ backgroundColor: 'rgba(24, 18, 14, 0.9)' }}
            >
              <div className="flex items-center justify-between gap-3 text-[11px] font-semibold uppercase tracking-wider text-[#d4a359] font-mono-tabular">
                <span>
                  {activeMission.mission.code} · {currentStage.phaseLabel}
                </span>
                <span className="text-[#faf6ee]">
                  {formatMissionTimer(activeMission.elapsedSeconds)} / ~05:00
                </span>
              </div>
              <div className="mt-1 text-sm font-semibold text-[#faf6ee] leading-snug">
                {currentStage.objectiveHud}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#cfc4b4] font-mono-tabular">
                <span className="text-[#f5d08a]">
                  Baliza 3D: {missionNav.distanceMeters} m · {missionNav.cardinalLabel}
                  {missionNav.floorDeltaLabel ? ` · ${missionNav.floorDeltaLabel}` : ''}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onOpenMissionBoard();
                    }}
                    className="text-xs font-semibold text-[#d4a359] hover:text-[#f5d08a] underline underline-offset-2 cursor-pointer"
                  >
                    Tablero
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onCancelMission();
                    }}
                    className="text-xs font-semibold text-[#b8aa96] hover:text-red-300 cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Top-Center: Live Online Private Room Chat & Teammates Bar */}
        {onlineSession && (
          <div className="flex-1 flex justify-center min-w-0 px-1">
            <OnlineTopChatBar
              roomCode={onlineSession.roomCode}
              maxPlayers={onlineSession.maxPlayers}
              selfId={onlineSession.selfId}
              players={onlineSession.players}
              messages={onlineSession.messages}
              onSendChat={onlineSession.onSendChat}
              onTeleportToTeammate={onlineSession.onTeleportToTeammate}
              chatInputRef={onlineSession.chatInputRef}
            />
          </div>
        )}

        {/* Top-Right: Tabular stats + compact square SVG utility buttons */}
        <div className="flex items-start gap-2.5 shrink-0">
          <div
            className="px-4 py-2 rounded-md border border-[#d4a359]/30 shadow-md flex items-center gap-5"
            style={{ backgroundColor: 'rgba(28, 22, 18, 0.86)' }}
          >
            <div>
              <div className="text-[11px] text-[#c7b9a5] leading-none">Partes</div>
              <div
                className="font-mono-tabular text-xl font-semibold text-[#faf6ee] leading-tight mt-0.5"
                data-testid="hud-partes-count"
              >
                {partesSentCount}
              </div>
            </div>
            <div className="w-px h-7 bg-[#d4a359]/25" />
            <div>
              <div className="text-[11px] text-[#c7b9a5] leading-none">En cola</div>
              <div
                className="font-mono-tabular text-xl font-semibold text-[#f59e0b] leading-tight mt-0.5"
                data-testid="hud-queue-count"
              >
                {queueLength}
              </div>
            </div>
            <div className="w-px h-7 bg-[#d4a359]/25 hidden sm:block" />
            <div className="hidden sm:block">
              <div className="text-[11px] text-[#c7b9a5] leading-none">Orden</div>
              <div className="font-mono-tabular text-xl font-semibold text-[#86efac] leading-tight mt-0.5">
                {Math.round(orderScore)}%
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMap();
              }}
              aria-label="Abrir mapa del instituto y archivo de partes"
              title="Mapa y Archivo [Tab]"
              className="w-11 h-11 rounded-md border border-[#d4a359]/35 flex items-center justify-center text-[#faf6ee] hover:bg-[#3a2d22] transition-colors cursor-pointer"
              style={{ backgroundColor: 'rgba(28, 22, 18, 0.88)' }}
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path d="M3 6.5 L9 4 L15 6.5 L21 4 L21 17.5 L15 20 L9 17.5 L3 20 Z" />
                <line x1="9" y1="4" x2="9" y2="17.5" />
                <line x1="15" y1="6.5" x2="15" y2="20" />
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
              title="Sonido [M]"
              className="w-11 h-11 rounded-md border border-[#d4a359]/35 flex items-center justify-center text-[#faf6ee] hover:bg-[#3a2d22] transition-colors cursor-pointer"
              style={{ backgroundColor: 'rgba(28, 22, 18, 0.88)' }}
            >
              {muted ? (
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <path d="M11 5 L6 9 H2 V15 H6 L11 19 Z" />
                  <line x1="22" y1="9" x2="16" y2="15" />
                  <line x1="16" y1="9" x2="22" y2="15" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <path d="M11 5 L6 9 H2 V15 H6 L11 19 Z" />
                  <path d="M15.5 8.5 A5 5 0 0 1 15.5 15.5" />
                  <path d="M18.5 5.5 A9 9 0 0 1 18.5 18.5" />
                </svg>
              )}
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              aria-label="Pausar juego"
              title="Pausa [P]"
              className="w-11 h-11 rounded-md border border-[#d4a359]/35 flex items-center justify-center text-[#faf6ee] hover:bg-[#3a2d22] transition-colors cursor-pointer"
              style={{ backgroundColor: 'rgba(28, 22, 18, 0.88)' }}
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Exact center crosshair when roaming and no modal is open */}
      {playMode === 'roam' && !hasActiveModal && (
        <div
          className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center"
          aria-hidden="true"
        >
          <div
            className={`w-2.5 h-2.5 rounded-full border transition-transform duration-150 ${
              hud.interactTarget
                ? 'border-[#f59e0b] bg-[#f59e0b]/40 scale-125'
                : 'border-[#faf6ee]/80 bg-transparent'
            }`}
          />
        </div>
      )}

      {/* Goal banner when a goal is scored in the courtyard */}
      {goalBanner && !hasActiveModal && (
        <div
          className={`fixed left-1/2 -translate-x-1/2 animate-toast-rise ${
            onlineSession ? 'top-48' : 'top-20'
          }`}
        >
          <div
            className="px-5 py-2 rounded-md border border-[#86efac]/50 text-[#faf6ee] text-sm font-semibold shadow-lg"
            style={{ backgroundColor: 'rgba(20, 62, 36, 0.92)' }}
          >
            {goalBanner}
          </div>
        </div>
      )}

      {/* Bottom Perimeter: Context prompt, proximity greeting, or Desk quick actions */}
      <div className="flex flex-col items-center gap-2.5 pb-1">
        {/* Spontaneous proximity greeting subtitle */}
        {greeting && playMode === 'roam' && !hasActiveModal && (
          <div
            key={greeting.id}
            data-testid="proximity-greeting"
            className={`animate-toast-rise max-w-xl px-4 py-2.5 rounded-md border shadow-lg text-center ${
              greeting.isInsult
                ? 'border-[#ef4444]/75'
                : 'border-[#d4a359]/35'
            }`}
            style={{
              backgroundColor: greeting.isInsult
                ? 'rgba(54, 16, 18, 0.94)'
                : 'rgba(26, 21, 17, 0.9)',
            }}
          >
            <div
              className={`text-xs font-medium ${
                greeting.isInsult ? 'text-[#fca5a5]' : 'text-[#d4a359]'
              }`}
            >
              {greeting.isInsult ? '¡FALTA DE RESPETO! · ' : ''}
              {greeting.npcName} · {greeting.roleLabel}
            </div>
            <div className="text-sm sm:text-[15px] text-[#faf6ee] mt-0.5">
              “{greeting.text}”
            </div>
          </div>
        )}

        {/* Contextual [E] interact prompt when roaming */}
        {playMode === 'roam' && !hasActiveModal && hud.interactTarget && (
          <button
            type="button"
            onClick={onQuickInteract}
            className="pointer-events-auto px-4 py-2 rounded-md border border-[#f59e0b]/60 text-[#faf6ee] hover:bg-[#3a2a1c] transition-colors shadow-lg flex items-center gap-3 cursor-pointer"
            style={{ backgroundColor: 'rgba(28, 22, 18, 0.92)' }}
          >
            <span className="font-mono-tabular text-xs font-bold px-2 py-0.5 rounded bg-[#b45309] text-[#faf6ee]">
              E
            </span>
            <span className="text-sm font-medium whitespace-nowrap">
              {hud.interactTarget.label}
            </span>
            <span className="text-xs text-[#c7b9a5] hidden sm:inline">
              · {hud.interactTarget.sublabel}
            </span>
          </button>
        )}

        {/* Desk Mode quick action bar when seated at desk and Parte paper is minimized */}
        {playMode === 'desk' && !hasActiveModal && (
          <div
            className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 px-4 py-2.5 rounded-md border border-[#d4a359]/35 shadow-lg"
            style={{ backgroundColor: 'rgba(28, 22, 18, 0.92)' }}
          >
            <button
              type="button"
              onClick={onOpenParte}
              className="px-4 py-2 rounded bg-[#991b1b] hover:bg-[#b91c1c] text-[#faf6ee] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Atender alumno y rellenar parte
            </button>
            <button
              type="button"
              onClick={onStandUp}
              className="px-4 py-2 rounded bg-[#3b3026] hover:bg-[#4e4033] text-[#faf6ee] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              Levantarse y recorrer el instituto
            </button>
          </div>
        )}

        {/* Driving Mode Dashboard HUD when driving the Principal's Car */}
        {playMode === 'drive' && !hasActiveModal && (
          <div className="flex flex-col items-center gap-2">
            <div
              data-testid="driving-hud"
              className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 px-4 py-2.5 rounded-md border border-[#d4a359]/55 shadow-xl"
              style={{ backgroundColor: 'rgba(24, 18, 14, 0.92)' }}
            >
              <div className="flex items-baseline gap-1.5 pr-2 border-r border-[#d4a359]/25">
                <span
                  data-testid="car-speed-kmh"
                  className="font-mono-tabular text-2xl font-bold text-[#facc15] leading-none"
                >
                  {hud.carSpeedKmh ?? 0}
                </span>
                <span className="text-xs font-medium text-[#c7b9a5]">km/h</span>
                <span
                  data-testid="car-gear"
                  className="ml-2 px-2 py-0.5 rounded bg-[#9f1239] text-[#faf6ee] font-mono-tabular text-xs font-bold"
                >
                  {hud.carGear ?? 'P'}
                </span>
              </div>

              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onHonkHorn();
                }}
                className="px-3 py-1.5 rounded bg-[#3b3026] hover:bg-[#4e4033] text-[#faf6ee] text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Claxon [H]
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleCarCamera();
                }}
                className="px-3 py-1.5 rounded bg-[#3b3026] hover:bg-[#4e4033] text-[#faf6ee] text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                {hud.carCameraMode === 'chase' ? 'Vista Cabina [C]' : 'Vista Exterior [C]'}
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onExitCar();
                }}
                className="px-3.5 py-1.5 rounded bg-[#b45309] hover:bg-[#c86010] text-[#faf6ee] text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Bajar del Coche [E]
              </button>
            </div>
            <div
              className="px-3.5 py-1 rounded text-xs text-[#f5efe6]"
              style={{ backgroundColor: 'rgba(24, 19, 15, 0.8)' }}
            >
              WASD Conducir · Shift Turbo · Espacio Freno · H Claxon · C Cámara · E Bajar del Coche
            </div>
          </div>
        )}

        {/* Subtle high-contrast flat navigation hint + 3rd/1st person camera toggle while roaming */}
        {playMode === 'roam' && !hasActiveModal && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div
              className="px-3.5 py-1 rounded text-xs text-[#f5efe6]"
              style={{ backgroundColor: 'rgba(24, 19, 15, 0.78)' }}
            >
              {hud.pointerLocked
                ? `WASD Caminar · Shift Correr · E Interactuar · V Cámara · ${onlineSession ? 'T Chat · ' : ''}Tab Mapa · Esc Soltar`
                : `WASD Caminar · Arrastra para mirar · E Interactuar · V Cámara · ${onlineSession ? 'T Chat · ' : ''}Tab Mapa`}
            </div>
            <button
              type="button"
              tabIndex={-1}
              data-testid="btn-toggle-camera"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleCameraPerspective();
              }}
              className="pointer-events-auto rounded border border-[#d4a359]/45 px-2.5 py-1 text-xs font-semibold text-[#fde68a] hover:bg-[#3a2d22] transition-colors cursor-pointer"
              style={{ backgroundColor: 'rgba(24, 19, 15, 0.85)' }}
            >
              {hud.cameraPerspective === 'first' ? 'Vista 1ª Persona [V]' : 'Vista 3ª Persona [V]'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
});

GameHud.displayName = 'GameHud';
