import React from 'react';

interface PauseModalProps {
  partesSent: number;
  queueLength: number;
  orderScore: number;
  onlineRoomCode?: string | null;
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  partesSent,
  queueLength,
  orderScore,
  onlineRoomCode,
  onResume,
  onRestart,
  onTitle,
}) => {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(15, 12, 9, 0.8)' }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Juego en pausa"
        className="w-full max-w-md rounded-lg border-2 border-[#d4a359]/50 p-6 shadow-2xl text-[#faf6ee]"
        style={{ backgroundColor: '#1f1914' }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-semibold tracking-wider text-[#d4a359]">
            IES ADRIAN NEIRA
          </div>
          {onlineRoomCode && (
            <div className="rounded bg-[#120e0b] border border-[#d4a359]/45 px-2.5 py-0.5 font-mono-tabular text-xs font-bold tracking-widest text-[#fde047]">
              SALA {onlineRoomCode}
            </div>
          )}
        </div>
        <h2 className="font-display text-2xl font-bold mt-1">Jornada en Pausa</h2>

        <div className="grid grid-cols-3 gap-3 my-5 py-4 border-y border-[#d4a359]/20 text-center">
          <div>
            <div className="text-xs text-[#c7b9a5]">Partes</div>
            <div className="font-mono-tabular text-2xl font-bold text-[#faf6ee] mt-0.5">
              {partesSent}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#c7b9a5]">En cola</div>
            <div className="font-mono-tabular text-2xl font-bold text-[#f59e0b] mt-0.5">
              {queueLength}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#c7b9a5]">Orden</div>
            <div className="font-mono-tabular text-2xl font-bold text-[#86efac] mt-0.5">
              {Math.round(orderScore)}%
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-2.5 rounded-md bg-[#b45309] hover:bg-[#c86010] text-[#faf6ee] font-semibold text-sm transition-colors cursor-pointer"
          >
            Reanudar jornada
          </button>
          {!onlineRoomCode && (
            <button
              type="button"
              onClick={onRestart}
              className="w-full py-2.5 rounded-md bg-[#352b22] hover:bg-[#493b2e] text-[#faf6ee] font-medium text-sm transition-colors cursor-pointer"
            >
              Reiniciar jornada
            </button>
          )}
          <button
            type="button"
            onClick={onTitle}
            className="w-full py-2.5 rounded-md border border-[#d4a359]/30 hover:bg-[#2d241c] text-[#d6ccc0] font-medium text-sm transition-colors cursor-pointer"
          >
            {onlineRoomCode ? 'Salir de la sala privada' : 'Volver al título'}
          </button>
        </div>
      </div>
    </div>
  );
};
