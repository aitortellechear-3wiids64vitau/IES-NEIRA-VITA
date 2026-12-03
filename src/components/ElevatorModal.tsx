import React from 'react';
import { ALL_FLOORS, CLASSROOM_SPECS } from '../game/schoolLayout';
import type { FloorIndex } from '../game/types';

interface ElevatorModalProps {
  currentFloor: FloorIndex;
  onSelectFloor: (floor: FloorIndex) => void;
  onClose: () => void;
}

function getFloorSummary(floor: FloorIndex): string {
  if (floor === 0) {
    return 'Dirección 10× · Vestíbulo · Parque 7× · Gimnasio 10× · Parking 7× · Piscinas · Patio';
  }
  const rooms = CLASSROOM_SPECS.filter((c) => c.floor === floor);
  if (rooms.length === 0) return `Planta ${floor} · Baños`;
  const first = rooms[0].shortName;
  const last = rooms[rooms.length - 1].shortName;
  return `${first} – ${last} · Baños ${floor}ª${floor === 19 ? ' · Ático Mirador' : ''}`;
}

export const ElevatorModal: React.FC<ElevatorModalProps> = ({
  currentFloor,
  onSelectFloor,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(12, 11, 10, 0.78)' }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Panel de Ascensor de 20 Plantas"
        className="w-full max-w-2xl rounded-lg border-2 border-[#d4a359]/65 shadow-2xl overflow-hidden text-[#faf6ee]"
        style={{ backgroundColor: '#1d1c1b' }}
      >
        {/* Metallic Brushed-Steel Elevator Header + Digital Floor Display */}
        <div
          className="px-6 py-4 border-b border-[#d4a359]/30 flex items-center justify-between gap-4"
          style={{ backgroundColor: '#272523' }}
        >
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d4a359]">
              IES ADRIAN NEIRA · ASCENSOR CENTRAL
            </div>
            <h2 className="font-display text-xl font-bold text-[#faf6ee] mt-0.5">
              Selecciona planta de destino
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="px-3.5 py-2 rounded border border-[#f59e0b]/40 text-right"
              style={{ backgroundColor: '#0e0d0c' }}
            >
              <div className="text-[10px] uppercase tracking-wider text-[#a8a29e]">
                Planta actual
              </div>
              <div
                className="font-mono-tabular text-xl font-bold text-[#f59e0b] leading-none mt-0.5"
                data-testid="elevator-current-floor"
              >
                {currentFloor === 0 ? 'PB' : `${currentFloor}ª`}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded bg-[#3a3531] hover:bg-[#4e4741] text-xs font-semibold text-[#faf6ee] cursor-pointer"
            >
              Salir
            </button>
          </div>
        </div>

        {/* 20-Floor Tactile Elevator Button Panel (PB through 19ª) */}
        <div className="p-5">
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
            {ALL_FLOORS.map((fl) => {
              const isCurrent = fl === currentFloor;
              const label = fl === 0 ? 'PB' : `${fl}ª`;
              return (
                <button
                  key={fl}
                  type="button"
                  onClick={() => onSelectFloor(fl)}
                  aria-label={`Ir a ${fl === 0 ? 'Planta Baja' : `${fl}ª Planta`}`}
                  className={`group flex flex-col items-center justify-center py-3 px-2 rounded-md border transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[#b45309] border-[#fbbf24] text-[#fffbeb] shadow-md'
                      : 'bg-[#2a2826] border-[#d4a359]/30 text-[#faf6ee] hover:bg-[#3b352f] hover:border-[#f59e0b]'
                  }`}
                >
                  <span className="font-mono-tabular text-lg font-bold leading-none">
                    {label}
                  </span>
                  <span
                    className={`text-[10px] mt-1 truncate max-w-full ${
                      isCurrent ? 'text-[#fef3c7]' : 'text-[#a89f94]'
                    }`}
                  >
                    {fl === 0 ? 'Patio / Dir.' : fl === 19 ? 'Ático' : 'Aulas A–Z'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Current Floor Directory Line */}
          <div
            className="mt-4 px-4 py-2.5 rounded border border-[#d4a359]/25 text-xs text-[#e7dfd5] flex flex-wrap items-center justify-between gap-2"
            style={{ backgroundColor: '#151413' }}
          >
            <span>
              <strong className="text-[#d4a359]">
                {currentFloor === 0 ? 'Planta Baja:' : `${currentFloor}ª Planta:`}
              </strong>{' '}
              {getFloorSummary(currentFloor)}
            </span>
            <span className="text-[#9c9286]">[Esc] Cerrar panel</span>
          </div>
        </div>
      </div>
    </div>
  );
};
