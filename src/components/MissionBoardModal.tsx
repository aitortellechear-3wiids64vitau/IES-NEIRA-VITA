import React, { useMemo, useState } from 'react';
import {
  Compass,
  Dices,
  MapPin,
  Play,
  Search,
  Trophy,
  X,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import {
  computeDirectorRank,
  getDirectorMissionByNumber,
  MISSION_CATEGORIES,
  pickRandomMissionNumber,
  queryMissionCatalog,
  TOTAL_DIRECTOR_MISSIONS,
  type ActiveMissionState,
  type MissionCategoryId,
} from '../game/directorMissions';

interface MissionBoardModalProps {
  activeMission: ActiveMissionState | null;
  completedMissionNumbers: number[];
  directorXp: number;
  onStartMission: (missionNumber: number) => void;
  onCancelActiveMission: () => void;
  onClose: () => void;
}

export const MissionBoardModal: React.FC<MissionBoardModalProps> = ({
  activeMission,
  completedMissionNumbers,
  directorXp,
  onStartMission,
  onCancelActiveMission,
  onClose,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<MissionCategoryId | 'todas'>('todas');
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [selectedNumber, setSelectedNumber] = useState<number>(
    activeMission ? activeMission.mission.missionNumber : 1,
  );

  const completedSet = useMemo(
    () => new Set(completedMissionNumbers),
    [completedMissionNumbers],
  );
  const rank = useMemo(() => computeDirectorRank(directorXp), [directorXp]);

  const catalog = useMemo(
    () =>
      queryMissionCatalog({
        categoryId: selectedCategory,
        search: searchText,
        page,
        pageSize: 18,
      }),
    [selectedCategory, searchText, page],
  );

  const selectedMission = useMemo(
    () => getDirectorMissionByNumber(selectedNumber),
    [selectedNumber],
  );

  const handleCategoryChange = (cat: MissionCategoryId | 'todas') => {
    setSelectedCategory(cat);
    setPage(1);
    const preview = queryMissionCatalog({
      categoryId: cat,
      search: searchText,
      page: 1,
      pageSize: 1,
    });
    if (preview.items[0]) {
      setSelectedNumber(preview.items[0].missionNumber);
    }
  };

  const handleRandomPick = () => {
    const picked = pickRandomMissionNumber(selectedCategory, completedMissionNumbers);
    setSelectedNumber(picked);
  };

  const isSelectedActive =
    activeMission !== null &&
    !activeMission.completed &&
    activeMission.mission.missionNumber === selectedMission.missionNumber;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c0a09]/82 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Centro de Misiones del Director"
      data-testid="mission-board-modal"
    >
      <div className="flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-[#d4a359]/40 bg-[#1c1612] text-[#faf6ee] shadow-2xl">
        {/* Header Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d4a359]/25 bg-[#15110e] px-6 py-4">
          <div>
            <h2 className="font-serif text-2xl font-bold tracking-tight text-[#f5d08a]">
              Centro de Misiones del Director
            </h2>
            <p className="mt-0.5 text-sm text-[#cfc4b4] font-mono-tabular">
              {TOTAL_DIRECTOR_MISSIONS.toLocaleString('es-ES')} misiones divertidas · ~5 min reales cada una · 5 fases interactivas
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right font-mono-tabular">
              <div className="text-xs uppercase tracking-wider text-[#d4a359]">
                {rank.rankName}
              </div>
              <div className="text-sm text-[#e7ded0]">
                {completedMissionNumbers.length} completadas · {directorXp.toLocaleString('es-ES')} XP
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#d4a359]/30 bg-[#282019] text-[#faf6ee] transition hover:bg-[#382d23]"
              aria-label="Cerrar tablero de misiones"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Category Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#d4a359]/20 bg-[#191410] px-6 py-2.5">
          <button
            type="button"
            onClick={() => handleCategoryChange('todas')}
            className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              selectedCategory === 'todas'
                ? 'bg-[#d4a359] text-[#18130f]'
                : 'bg-[#261e18] text-[#d6cbba] hover:bg-[#342a21]'
            }`}
          >
            Todas ({TOTAL_DIRECTOR_MISSIONS.toLocaleString('es-ES')})
          </button>
          {MISSION_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                selectedCategory === cat.id
                  ? 'bg-[#d4a359] text-[#18130f]'
                  : 'bg-[#261e18] text-[#d6cbba] hover:bg-[#342a21]'
              }`}
            >
              {cat.shortLabel}
            </button>
          ))}
        </div>

        {/* Main 2-Column Workspace */}
        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
          {/* Left Column: Search + Paginated 5,400 Catalog */}
          <section className="flex min-h-0 flex-col border-b border-[#d4a359]/20 lg:col-span-5 lg:border-b-0 lg:border-r">
            <div className="flex items-center gap-2 border-b border-[#d4a359]/15 bg-[#191410] p-3">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#b8aa96]" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => {
                    setSearchText(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Buscar por tema o número (1–5400)..."
                  className="w-full rounded-lg border border-[#d4a359]/25 bg-[#120e0b] py-2 pl-9 pr-3 text-sm text-[#faf6ee] placeholder-[#8e816f] focus:border-[#d4a359] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleRandomPick}
                className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#d4a359]/40 bg-[#2b2219] px-3 py-2 text-xs font-semibold text-[#f5d08a] transition hover:bg-[#3b2e21]"
                title="Elegir una misión divertida al azar"
              >
                <Dices className="h-4 w-4" />
                Aleatoria
              </button>
            </div>

            <div className="flex items-center justify-between border-b border-[#d4a359]/10 px-4 py-2 text-xs text-[#b8aa96] font-mono-tabular">
              <span>{catalog.totalMatches.toLocaleString('es-ES')} misiones encontradas</span>
              <span>
                Página {catalog.page} de {catalog.totalPages}
              </span>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto divide-y divide-[#d4a359]/10">
              {catalog.items.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#b8aa96]">
                  No hay misiones que coincidan con esa búsqueda. Prueba con otra palabra o un número del 1 al 5400.
                </div>
              ) : (
                catalog.items.map((item) => {
                  const isSelected = item.missionNumber === selectedMission.missionNumber;
                  const isDone = completedSet.has(item.missionNumber);
                  return (
                    <button
                      key={item.missionNumber}
                      type="button"
                      onClick={() => setSelectedNumber(item.missionNumber)}
                      className={`flex w-full flex-col gap-1 px-4 py-3 text-left transition ${
                        isSelected
                          ? 'bg-[#33271c]'
                          : 'hover:bg-[#251d17]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-mono-tabular">
                        <span className="font-semibold text-[#d4a359]">
                          {item.code} · {item.categoryLabel}
                        </span>
                        <span className="text-[#b8aa96]">
                          {isDone ? 'Completada · ' : ''}
                          {item.difficulty} · {item.estimatedMinutesLabel}
                        </span>
                      </div>
                      <div className="line-clamp-2 text-sm font-medium text-[#faf6ee]">
                        {item.title}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Pagination Bar */}
            <div className="flex items-center justify-between border-t border-[#d4a359]/20 bg-[#15110e] px-4 py-2.5">
              <button
                type="button"
                disabled={catalog.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="flex items-center gap-1 rounded-md border border-[#d4a359]/25 px-2.5 py-1.5 text-xs font-semibold text-[#e7ded0] transition hover:bg-[#2a211a] disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" />
                Anterior
              </button>
              <span className="text-xs text-[#b8aa96] font-mono-tabular">
                {catalog.page} / {catalog.totalPages}
              </span>
              <button
                type="button"
                disabled={catalog.page >= catalog.totalPages}
                onClick={() => setPage((p) => Math.min(catalog.totalPages, p + 1))}
                className="flex items-center gap-1 rounded-md border border-[#d4a359]/25 px-2.5 py-1.5 text-xs font-semibold text-[#e7ded0] transition hover:bg-[#2a211a] disabled:opacity-35"
              >
                Siguiente
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </section>

          {/* Right Column: Detailed Mission Briefing Dossier with pinned footer CTA */}
          <section className="flex min-h-0 flex-col bg-[#211a14] lg:col-span-7">
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-6">
              <div className="border-b border-[#d4a359]/20 pb-4">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold uppercase tracking-wider text-[#d4a359] font-mono-tabular">
                  <span>{selectedMission.code}</span>
                  <span>·</span>
                  <span>{selectedMission.categoryLabel}</span>
                  <span>·</span>
                  <span>{selectedMission.difficulty}</span>
                  {completedSet.has(selectedMission.missionNumber) && (
                    <>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 text-[#4ade80]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Completada
                      </span>
                    </>
                  )}
                </div>

                <h3 className="mt-2 font-serif text-2xl font-bold leading-snug text-[#faf6ee]">
                  {selectedMission.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-[#dfd5c7]">
                  {selectedMission.synopsis}
                </p>

                <div className="mt-3.5 flex flex-wrap items-center gap-5 text-xs text-[#e7ded0] font-mono-tabular">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-[#d4a359]" />
                    Duración estimada: {selectedMission.estimatedMinutesLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Compass className="h-4 w-4 text-[#d4a359]" />
                    5 fases por el campus
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Trophy className="h-4 w-4 text-[#d4a359]" />
                    +{selectedMission.rewardXp} XP · +{selectedMission.rewardOrder} Orden
                  </span>
                </div>
              </div>

              {/* 5-Stage Route Itinerary */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#d4a359]">
                  Recorrido e hitos de la operación
                </h4>
                <ol className="mt-2.5 space-y-2">
                  {selectedMission.stages.map((stage) => (
                    <li
                      key={stage.stageIndex}
                      className="flex items-start gap-3 rounded-lg border border-[#d4a359]/15 bg-[#18130f] px-3.5 py-2"
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#2e241b] text-xs font-bold text-[#f5d08a] font-mono-tabular">
                        {stage.stageIndex + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-[#faf6ee]">
                          {stage.title}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#b8aa96]">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#d4a359]" />
                          <span>
                            {stage.waypoint.locationName}
                            {stage.waypoint.floor > 0 ? ` · ${stage.waypoint.floor}ª Planta` : ' · Planta Baja'}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Pinned Footer Action Controls — always visible without scrolling! */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#d4a359]/25 bg-[#18130f] px-6 py-3.5">
              {activeMission && !activeMission.completed ? (
                <button
                  type="button"
                  onClick={onCancelActiveMission}
                  className="rounded-lg border border-red-400/35 bg-red-950/40 px-4 py-2 text-sm font-semibold text-red-200 transition hover:bg-red-900/50 cursor-pointer"
                >
                  Cancelar misión actual ({activeMission.mission.code})
                </button>
              ) : (
                <span className="text-xs text-[#b8aa96]">
                  Sigue la baliza dorada 3D en el campus y pulsa E al llegar.
                </span>
              )}

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-[#d4a359]/30 bg-[#282019] px-4 py-2 text-sm font-semibold text-[#e7ded0] transition hover:bg-[#382d23] cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  type="button"
                  onClick={() => onStartMission(selectedMission.missionNumber)}
                  data-testid="start-director-mission-btn"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#d4a359] px-5 py-2 text-sm font-bold text-[#18130f] shadow-md transition hover:bg-[#e3b76d] cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {isSelectedActive ? 'Continuar misión' : 'Iniciar misión'}
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
