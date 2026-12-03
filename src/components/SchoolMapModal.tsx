import React, { useMemo, useState } from 'react';
import { SANCTION_LABELS, SEVERITY_LABELS } from '../game/incidents';
import {
  ALL_FLOORS,
  BASKETBALL_COURTS,
  CLASSROOM_SPECS,
  FOOTBALL_COURTS,
  SCHOOL_ROOMS,
  SWIMMING_POOLS,
  TENNIS_COURTS,
  TOTAL_STAFF_COUNT,
  TOTAL_STUDENTS_COUNT,
} from '../game/schoolLayout';
import type { FloorIndex, HudSnapshot, SentParteRecord } from '../game/types';

interface SchoolMapModalProps {
  hud: HudSnapshot;
  sentPartes: SentParteRecord[];
  onTeleport: (roomId: string) => void;
  onGoToDesk: () => void;
  onClose: () => void;
}

export const SchoolMapModal: React.FC<SchoolMapModalProps> = ({
  hud,
  sentPartes,
  onTeleport,
  onGoToDesk,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'mapa' | 'archivo'>('mapa');
  const [selectedFloor, setSelectedFloor] = useState<FloorIndex>(hud.floor);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length > 0) {
      return SCHOOL_ROOMS.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.shortName.toLowerCase().includes(q),
      ).slice(0, 36);
    }
    return SCHOOL_ROOMS.filter((r) => r.floor === selectedFloor);
  }, [selectedFloor, searchQuery]);

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(15, 12, 9, 0.78)' }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Plano de 20 Plantas y Archivo de Partes"
        className="w-full max-w-5xl max-h-[90vh] flex flex-col rounded-lg border-2 border-[#d4a359]/50 shadow-2xl overflow-hidden text-[#faf6ee]"
        style={{ backgroundColor: '#1f1914' }}
      >
        {/* Top Modal Header */}
        <div className="px-6 py-3.5 border-b border-[#d4a359]/25 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#faf6ee] leading-tight">
                IES ADRIAN NEIRA · 20 Plantas
              </h2>
              <div className="text-[11px] text-[#c7b9a5] mt-0.5 font-mono-tabular">
                {CLASSROOM_SPECS.length} aulas (A–Z) · Pasillos con giros · {TOTAL_STUDENTS_COUNT} alumnos · {TOTAL_STAFF_COUNT} profes · Parque 7× · Gimnasio 10× · Parking 7× ({FOOTBALL_COURTS.length}/{BASKETBALL_COURTS.length}/{TENNIS_COURTS.length} pistas)
              </div>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-md bg-[#2d241c]">
              <button
                type="button"
                onClick={() => setActiveTab('mapa')}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'mapa'
                    ? 'bg-[#b45309] text-[#faf6ee]'
                    : 'text-[#d6ccc0] hover:text-white'
                }`}
              >
                Ascensor y Plano (20 Plantas)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('archivo')}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'archivo'
                    ? 'bg-[#b45309] text-[#faf6ee]'
                    : 'text-[#d6ccc0] hover:text-white'
                }`}
              >
                Archivo de Partes ({sentPartes.length})
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onGoToDesk}
              className="px-3.5 py-2 rounded bg-[#991b1b] hover:bg-[#b91c1c] text-xs font-semibold text-[#faf6ee] cursor-pointer whitespace-nowrap"
            >
              Volver al Despacho
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded bg-[#352b22] hover:bg-[#493b2e] text-xs font-semibold text-[#faf6ee] cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto flex-1">
          {activeTab === 'mapa' ? (
            <div className="space-y-4">
              {/* Quick-jump Mega Campus Destinations + Classroom A-Z Search */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-[#d4a359]/15">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'parque_atracciones', label: 'Parque 7×' },
                    { id: 'pista_atletismo', label: 'Pista Atletismo' },
                    { id: 'parking_profesores', label: 'Parking 7× y Coche' },
                    { id: 'ascensor_central', label: 'Ascensor (20P)' },
                    { id: 'piscina_olimpica', label: 'Piscina Olímpica' },
                    { id: 'complejo_piscinas', label: '7 Piscinas' },
                    { id: 'gimnasio_gigante', label: 'Gimnasio 10×' },
                    { id: 'centro_misiones', label: 'Centro Misiones (+5.400)' },
                    { id: 'estadio_principal', label: 'Gran Estadio' },
                    { id: 'pabellon_espectaculos', label: 'Pabellón Espectáculos' },
                    { id: 'patio_futbol', label: '50 Fútbol' },
                    { id: 'patio_baloncesto', label: '35 Baloncesto' },
                    { id: 'patio_tenis', label: '45 Tenis' },
                    { id: 'bano_p0', label: 'Baños PB' },
                  ].map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => onTeleport(q.id)}
                      className="px-2.5 py-1.5 rounded text-xs font-semibold bg-[#34291f] hover:bg-[#4b3b2c] text-[#f5e7cf] border border-[#d4a359]/30 cursor-pointer"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar clase (ej. 2º Bach Z, Baños, 1º ESO M)..."
                  className="w-full sm:w-64 px-3 py-1.5 rounded bg-[#2a221b] border border-[#d4a359]/35 text-xs text-[#faf6ee] placeholder:text-[#9c8d7b] focus:outline-none focus:border-[#d4a359]"
                />
              </div>

              {/* 20-Floor Elevator Selector Grid */}
              {searchQuery.trim().length === 0 && (
                <div className="flex flex-wrap items-center gap-1 p-1.5 rounded-md bg-[#2d241c]">
                  {ALL_FLOORS.map((fl) => (
                    <button
                      key={fl}
                      type="button"
                      onClick={() => setSelectedFloor(fl)}
                      className={`px-2.5 py-1 rounded text-xs font-semibold font-mono-tabular transition-colors cursor-pointer ${
                        selectedFloor === fl
                          ? 'bg-[#d4a359] text-[#1c1917]'
                          : 'text-[#d6ccc0] hover:text-white hover:bg-[#3a2f24]'
                      }`}
                    >
                      {fl === 0 ? 'PB' : `${fl}ª`}
                    </button>
                  ))}
                </div>
              )}

              {/* Room Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {filteredRooms.map((room) => {
                  const isCurrent = hud.roomName === room.name;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => onTeleport(room.id)}
                      className={`text-left p-3.5 rounded-md border transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-[#3b2c1e] border-[#f59e0b]'
                          : 'bg-[#29211a] border-[#d4a359]/25 hover:bg-[#352a20] hover:border-[#d4a359]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-[#faf6ee]">
                          {room.name}
                        </span>
                        <span className="text-[11px] font-mono-tabular text-[#d4a359] shrink-0">
                          {room.floor === 0 ? 'PB' : `${room.floor}ª`}
                        </span>
                      </div>
                      <div className="text-xs text-[#c7b9a5] mt-1">
                        {room.category === 'direccion'
                          ? 'Despacho 10× con 36 alumnos sentados esperando en filas'
                          : room.category === 'atracciones'
                            ? 'Parque 7× NeiraLand: 2 Norias, 2 Montañas Rusas, 2 Torres Caída Libre, Péndulo, Carpa Circo y Casa del Terror'
                            : room.category === 'atletismo'
                              ? 'Pista olímpica de 8 calles, vallas, foso de longitud, salto de altura y grada'
                              : room.category === 'parking'
                                ? 'Mega Parking 7× con 360 coches de profesores y tu coche oficial listo para conducir por el patio'
                                : room.category === 'estadio'
                                  ? 'Estadio con 4 gradas grandes y los mejores jugadores'
                                  : room.category === 'pabellon'
                                    ? 'Escenario iluminado, conciertos y público en directo'
                                    : room.category === 'bano'
                                      ? 'Aseos de planta · Cuidado con alumnos gamberros'
                                      : room.category === 'patio'
                                        ? 'Complejo deportivo exterior en directo'
                                        : room.category === 'aula'
                                          ? 'Clase con profesorado y alumnos únicos'
                                          : 'Zona común del instituto'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {sentPartes.length === 0 ? (
                <div className="py-12 text-center text-[#c7b9a5] text-sm">
                  Todavía no has firmado ni enviado ningún parte disciplinario hoy. Vuelve al Despacho de Dirección para atender a la fila de alumnos.
                </div>
              ) : (
                sentPartes.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-4 rounded-md bg-[#2a221b] border border-[#d4a359]/25 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-semibold text-sm text-[#faf6ee]">
                        {rec.studentName} · {rec.course}
                      </div>
                      <div className="text-xs font-mono-tabular text-[#d4a359]">
                        {rec.expedienteNum} · {rec.timestamp} · {SEVERITY_LABELS[rec.severity]}
                      </div>
                    </div>
                    <div className="text-xs text-[#e7dfd3]">
                      <strong>Motivo:</strong> {rec.incidentTitle} — {rec.principalNotes}
                    </div>
                    <div className="text-xs text-[#c7b9a5]">
                      <strong>Sanción:</strong> {SANCTION_LABELS[rec.sanction]}
                    </div>
                    <div className="text-xs text-[#86efac] pt-1 border-t border-[#d4a359]/15">
                      <strong>Respuesta de {rec.parentName}:</strong> “{rec.parentReply}”
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
