import React, { useEffect, useRef, useState } from 'react';
import type { OnlineChatMessage, OnlinePlayerState } from '../game/onlineTypes';

interface OnlineTopChatBarProps {
  roomCode: string;
  maxPlayers: number;
  selfId: string;
  players: OnlinePlayerState[];
  messages: OnlineChatMessage[];
  onSendChat: (text: string) => void;
  onTeleportToTeammate: (player: OnlinePlayerState) => void;
  chatInputRef: React.RefObject<HTMLInputElement | null>;
}

export const OnlineTopChatBar: React.FC<OnlineTopChatBarProps> = ({
  roomCode,
  maxPlayers,
  selfId,
  players,
  messages,
  onSendChat,
  onTeleportToTeammate,
  chatInputRef,
}) => {
  const [draft, setDraft] = useState('');
  const [collapsed, setCollapsed] = useState(false);
  const [rosterOpen, setRosterOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!collapsed) {
      feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages.length, collapsed]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard?.writeText(roomCode);
    } catch {
      // Fallback visual confirmation still works even if clipboard permission is blocked in iframe
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    onSendChat(clean);
    setDraft('');
  };

  const visibleMessages = messages.slice(-24);

  return (
    <div
      data-testid="online-top-chat"
      className="pointer-events-auto relative w-full max-w-[470px] rounded-md border border-[#d4a359]/45 shadow-xl text-[#faf6ee]"
      style={{ backgroundColor: 'rgba(22, 18, 14, 0.90)' }}
    >
      {/* Top Room Header: Private Code + Copy + Online Directors Roster Toggle + Collapse */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 border-b border-[#d4a359]/25">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#4ade80]" aria-hidden="true" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#d4a359]">
            Sala Privada
          </span>
          <span
            data-testid="online-room-code-badge"
            className="rounded bg-[#0f0c09] px-2 py-0.5 font-mono-tabular text-xs font-bold tracking-[0.16em] text-[#fde047] border border-[#d4a359]/40"
          >
            {roomCode}
          </span>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              void handleCopyCode();
            }}
            className="rounded bg-[#342a21] hover:bg-[#493b2e] px-2 py-0.5 text-[11px] font-semibold text-[#faf6ee] transition-colors cursor-pointer"
          >
            {copied ? '¡Copiado!' : 'Copiar'}
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            tabIndex={-1}
            data-testid="btn-toggle-roster"
            onClick={(e) => {
              e.currentTarget.blur();
              setRosterOpen((prev) => !prev);
            }}
            className={`rounded px-2 py-0.5 text-[11px] font-semibold font-mono-tabular transition-colors cursor-pointer border ${
              rosterOpen
                ? 'bg-[#b45309] border-[#f59e0b] text-[#faf6ee]'
                : 'bg-[#2a221b] border-[#d4a359]/35 text-[#fde68a] hover:bg-[#3a2f25]'
            }`}
          >
            {players.length}/{maxPlayers} Directores
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              setCollapsed((prev) => !prev);
            }}
            aria-label={collapsed ? 'Mostrar chat de sala' : 'Ocultar chat de sala'}
            className="rounded bg-[#2a221b] hover:bg-[#3a2f25] px-2 py-0.5 text-[11px] font-semibold text-[#d6ccc0] cursor-pointer"
          >
            {collapsed ? 'Abrir Chat' : 'Minimizar'}
          </button>
        </div>
      </div>

      {/* Teammates Roster Popover: See what every Director is doing & teleport right next to them! */}
      {rosterOpen && (
        <div
          data-testid="online-roster-panel"
          className="border-b border-[#d4a359]/30 bg-[#17120e]/98 px-3 py-2 max-h-60 overflow-y-auto space-y-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#d4a359]">
              Directores conectados (Web + PS Vita)
            </div>
            <span className="text-[10px] font-mono-tabular text-[#a89f91]">
              WS /ws
            </span>
          </div>
          {players.map((p) => {
            const isSelf = p.id === selfId;
            const isVita = p.platform === 'psvita';
            return (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2 rounded bg-[#241d17] px-2.5 py-1.5 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 font-semibold text-[#faf6ee]">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/50"
                      style={{ backgroundColor: p.avatar.shirtColor }}
                    />
                    <span className="truncate">
                      {p.name}
                      {isSelf ? ' (Tú)' : ''}
                      {p.isHost ? ' ★' : ''}
                    </span>
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.2 text-[9px] font-mono-tabular uppercase tracking-wide border ${
                        isVita
                          ? 'bg-[#0c4a6e]/80 border-[#38bdf8]/50 text-[#bae6fd]'
                          : 'bg-[#292524] border-[#d4a359]/30 text-[#d6ccc0]'
                      }`}
                    >
                      {isVita ? 'PS Vita' : 'Web'}
                    </span>
                  </div>
                  <div className="truncate text-[11px] text-[#c7b9a5]">
                    {p.roomName} · <span className="text-[#fde68a]">{p.activity}</span>
                  </div>
                </div>
                {!isSelf && (
                  <button
                    type="button"
                    tabIndex={-1}
                    data-testid={`btn-join-teammate-${p.id}`}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setRosterOpen(false);
                      onTeleportToTeammate(p);
                    }}
                    className="shrink-0 rounded bg-[#b45309] hover:bg-[#c86010] px-2.5 py-1 text-[11px] font-semibold text-[#faf6ee] cursor-pointer"
                  >
                    Reunirme
                  </button>
                )}
              </div>
            );
          })}
          <div className="rounded border border-[#38bdf8]/25 bg-[#0f172a]/70 px-2.5 py-1.5 text-[10px] text-[#bae6fd] leading-relaxed">
            <span className="font-semibold text-[#7dd3fc]">Cross-Play PS Vita:</span> en tu PS Vita
            introduce host{' '}
            <span className="font-mono-tabular text-[#fde047]">
              {typeof window !== 'undefined' ? window.location.host : 'tu-ip:3000'}
            </span>{' '}
            y código <span className="font-mono-tabular font-bold text-[#fde047]">{roomCode}</span>.
          </div>
        </div>
      )}

      {/* Live Top Chat Feed + Input */}
      {!collapsed && (
        <>
          <div
            data-testid="online-chat-messages"
            className="max-h-[104px] overflow-y-auto px-3 py-1.5 space-y-1 text-xs leading-snug"
          >
            {visibleMessages.length === 0 ? (
              <div className="text-[#a89f91] italic">
                Escribe un mensaje para coordinarte con el resto de directores.
              </div>
            ) : (
              visibleMessages.map((msg) => (
                <div key={msg.id} className="break-words">
                  <span className="font-mono-tabular text-[10px] text-[#a89f91] mr-1.5">
                    {msg.timestamp}
                  </span>
                  {msg.kind === 'chat' ? (
                    <>
                      <span
                        className="inline-block h-2 w-2 rounded-full mr-1 align-middle"
                        style={{ backgroundColor: msg.senderColor }}
                      />
                      <span className="font-bold text-[#fde68a] mr-1">{msg.senderName}:</span>
                      <span className="text-[#faf6ee]">{msg.text}</span>
                    </>
                  ) : msg.kind === 'action' ? (
                    <span className="text-[#fcd34d]">
                      <strong className="font-semibold">{msg.senderName}</strong> {msg.text}
                    </span>
                  ) : (
                    <span className="text-[#86efac] font-medium">{msg.text}</span>
                  )}
                </div>
              ))
            )}
            <div ref={feedEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-1.5 border-t border-[#d4a359]/20 px-2.5 py-1.5"
          >
            <input
              ref={chatInputRef}
              type="text"
              data-testid="online-chat-input"
              maxLength={220}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Escribe en el chat de la sala... [T]"
              className="flex-1 min-w-0 rounded bg-[#120e0b] border border-[#d4a359]/35 px-2.5 py-1 text-xs text-[#faf6ee] placeholder:text-[#8c8173] focus:border-[#f59e0b] focus:outline-none"
            />
            <button
              type="submit"
              data-testid="online-chat-send"
              className="shrink-0 rounded bg-[#b45309] hover:bg-[#c86010] px-3 py-1 text-xs font-semibold text-[#faf6ee] transition-colors cursor-pointer"
            >
              Enviar
            </button>
          </form>
        </>
      )}
    </div>
  );
};
