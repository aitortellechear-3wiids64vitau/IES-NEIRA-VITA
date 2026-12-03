import React, { useEffect, useRef } from 'react';
import type { ActiveDialogue, DialogueOption } from '../game/types';

interface DialogueModalProps {
  dialogue: ActiveDialogue;
  onSelectOption: (action: DialogueOption['action']) => void;
}

export const DialogueModal: React.FC<DialogueModalProps> = ({
  dialogue,
  onSelectOption,
}) => {
  const threadRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight;
    }
  }, [dialogue.turns.length]);

  return (
    <div className="fixed inset-x-0 bottom-5 z-20 flex justify-center px-4 pointer-events-none">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Conversación con ${dialogue.npc.name}`}
        className="pointer-events-auto w-full max-w-3xl rounded-lg border-2 border-[#d4a359]/60 shadow-2xl overflow-hidden flex flex-col max-h-[72vh]"
        style={{ backgroundColor: 'rgba(26, 21, 17, 0.97)' }}
      >
        {/* Header with NPC identity & personality */}
        <div className="px-5 py-3 border-b border-[#d4a359]/25 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div>
            <h3 className="font-display text-lg font-bold text-[#faf6ee] leading-tight">
              {dialogue.npc.name}
            </h3>
            <div className="text-xs text-[#d4a359] mt-0.5">
              {dialogue.subContext} · <span className="text-[#c7b9a5]">{dialogue.personalityLabel}</span>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="text-[#a89b8c] font-mono-tabular">
              Turno {dialogue.turnCount}
            </span>
            {dialogue.citedAlready && (
              <span className="font-semibold text-[#fca5a5]">
                Citado en Dirección
              </span>
            )}
          </div>
        </div>

        {/* Scrollable multi-turn conversation history */}
        <div
          ref={threadRef}
          className="px-5 py-3.5 overflow-y-auto space-y-3 flex-1 min-h-[110px] max-h-[34vh]"
          data-testid="dialogue-thread"
        >
          {dialogue.turns.map((turn, idx) => {
            const isDirector = turn.speaker === 'director';
            return (
              <div
                key={`${turn.speaker}-${idx}`}
                className={`flex flex-col ${isDirector ? 'items-end' : 'items-start'}`}
              >
                <span
                  className={`text-[10px] font-semibold uppercase tracking-wider mb-1 ${
                    isDirector ? 'text-[#d4a359]' : 'text-[#a89b8c]'
                  }`}
                >
                  {turn.name}
                </span>
                <div
                  data-testid={idx === dialogue.turns.length - 1 ? 'dialogue-line' : undefined}
                  className={`max-w-[90%] rounded-md px-3.5 py-2.5 text-[14.5px] leading-relaxed ${
                    isDirector
                      ? 'bg-[#3b2c1d] text-[#f5e7cf] border border-[#d4a359]/30'
                      : 'bg-[#282019] text-[#faf6ee] border border-[#d4a359]/15'
                  }`}
                >
                  {isDirector ? turn.text : `“${turn.text}”`}
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive conversational choices */}
        <div className="px-5 py-3 border-t border-[#d4a359]/20 bg-[#1e1813] shrink-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {dialogue.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectOption(opt.action)}
                className={`text-left px-3.5 py-2 rounded-md text-xs sm:text-[13px] font-medium transition-colors cursor-pointer ${
                  opt.action === 'cite_office'
                    ? 'bg-[#7f1d1d] hover:bg-[#991b1b] text-[#faf6ee]'
                    : opt.action === 'close'
                      ? 'bg-[#2c241d] hover:bg-[#3d3228] text-[#d6ccc0] sm:col-span-2 text-center'
                      : 'bg-[#352b22] hover:bg-[#4a3c2f] text-[#faf6ee]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
