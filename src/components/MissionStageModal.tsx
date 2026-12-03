import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  MapPin,
  Newspaper,
  Sparkles,
  ArrowRight,
  X,
} from 'lucide-react';
import {
  computeDirectorRank,
  formatMissionTimer,
  type ActiveMissionState,
  type MissionChoice,
} from '../game/directorMissions';

interface MissionStageModalProps {
  activeMission: ActiveMissionState;
  directorXp: number;
  onSelectChoice: (choiceId: 'a' | 'b' | 'c') => {
    chosen: MissionChoice;
    justCompletedMission: boolean;
  };
  onOpenBoard: () => void;
  onClose: () => void;
}

export const MissionStageModal: React.FC<MissionStageModalProps> = ({
  activeMission,
  directorXp,
  onSelectChoice,
  onOpenBoard,
  onClose,
}) => {
  const [resolvedOutcome, setResolvedOutcome] = useState<{
    chosen: MissionChoice;
    justCompletedMission: boolean;
    stageTitle: string;
    nextLocationName: string | null;
  } | null>(null);

  const mission = activeMission.mission;
  const stage = mission.stages[activeMission.currentStageIndex];
  const rank = computeDirectorRank(directorXp);

  const handlePick = (choiceId: 'a' | 'b' | 'c') => {
    const nextStage = mission.stages[activeMission.currentStageIndex + 1] ?? null;
    const result = onSelectChoice(choiceId);
    setResolvedOutcome({
      chosen: result.chosen,
      justCompletedMission: result.justCompletedMission,
      stageTitle: stage.title,
      nextLocationName: nextStage ? nextStage.waypoint.locationName : null,
    });
  };

  // Victory / Mission Complete Dossier View
  if (resolvedOutcome?.justCompletedMission || activeMission.completed) {
    const scoreRating =
      activeMission.pointsEarned >= 520
        ? 'Leyenda del Campus'
        : activeMission.pointsEarned >= 450
          ? 'Sobresaliente'
          : 'Notable';

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c0a09]/82 p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Misión completada"
        data-testid="mission-complete-modal"
      >
        <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-[#d4a359]/50 bg-[#1c1612] text-[#faf6ee] shadow-2xl">
          <div className="border-b border-[#d4a359]/25 bg-[#15110e] px-6 py-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#4ade80] font-mono-tabular">
                <CheckCircle2 className="h-4 w-4" />
                Misión completada · {mission.code}
              </div>
              <span className="text-xs font-semibold text-[#d4a359] font-mono-tabular">
                Tiempo: {formatMissionTimer(activeMission.elapsedSeconds)}
              </span>
            </div>
            <h2 className="mt-2 font-serif text-2xl font-bold text-[#f5d08a]">
              {mission.title}
            </h2>
          </div>

          <div className="space-y-5 p-6">
            {resolvedOutcome && (
              <p className="rounded-lg border border-[#d4a359]/20 bg-[#251d16] p-4 text-sm leading-relaxed text-[#ebe2d5]">
                {resolvedOutcome.chosen.outcomeText}
              </p>
            )}

            {/* Newspaper Headline Epilogue */}
            <div className="rounded-lg border border-[#d4a359]/30 bg-[#f7f1e3] p-5 text-[#1c1612]">
              <div className="flex items-center justify-between border-b border-[#1c1612]/20 pb-2 text-xs font-bold uppercase tracking-widest text-[#7c2d12]">
                <span className="inline-flex items-center gap-1.5">
                  <Newspaper className="h-4 w-4" />
                  El Diario de IES ADRIAN NEIRA
                </span>
                <span>Edición Especial</span>
              </div>
              <h3 className="mt-3 font-serif text-xl font-black leading-tight text-[#18130f]">
                {mission.newspaperHeadline}
              </h3>
              <p className="mt-1.5 text-sm text-[#42372d]">
                {mission.newspaperSubhead}
              </p>
            </div>

            {/* Score & Rank Summary */}
            <div className="grid grid-cols-3 gap-3 border-t border-[#d4a359]/20 pt-4 font-mono-tabular">
              <div>
                <div className="text-xs text-[#b8aa96]">Calificación</div>
                <div className="mt-0.5 text-sm font-bold text-[#f5d08a]">{scoreRating}</div>
              </div>
              <div>
                <div className="text-xs text-[#b8aa96]">Recompensa</div>
                <div className="mt-0.5 text-sm font-bold text-[#4ade80]">
                  +{mission.rewardXp} XP · +{mission.rewardOrder + activeMission.orderBonusEarned} Orden
                </div>
              </div>
              <div>
                <div className="text-xs text-[#b8aa96]">Rango Directivo</div>
                <div className="mt-0.5 text-sm font-bold text-[#faf6ee]">{rank.rankName}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#d4a359]/20 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#d4a359]/30 bg-[#282019] px-4 py-2.5 text-sm font-semibold text-[#e7ded0] transition hover:bg-[#382d23]"
              >
                Seguir explorando
              </button>
              <button
                type="button"
                onClick={onOpenBoard}
                className="inline-flex items-center gap-2 rounded-lg bg-[#d4a359] px-5 py-2.5 text-sm font-bold text-[#18130f] transition hover:bg-[#e3b76d]"
              >
                <Award className="h-4 w-4" />
                Elegir otra misión
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Mid-Mission Stage Encounter / Outcome View
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c0a09]/82 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Escena de misión del Director"
      data-testid="mission-stage-modal"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-[#d4a359]/45 bg-[#1c1612] text-[#faf6ee] shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-[#d4a359]/25 bg-[#15110e] px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold uppercase tracking-wider text-[#d4a359] font-mono-tabular">
              <span>{mission.code}</span>
              <span>·</span>
              <span>{stage.phaseLabel}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-[#cfc4b4]">
                <Clock className="h-3.5 w-3.5" />
                {formatMissionTimer(activeMission.elapsedSeconds)}
              </span>
            </div>
            <h2 className="mt-1.5 font-serif text-xl font-bold text-[#faf6ee]">
              {resolvedOutcome ? resolvedOutcome.stageTitle : stage.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#d4a359]/25 bg-[#261e17] text-[#e7ded0] transition hover:bg-[#382d23]"
            aria-label="Cerrar ventana"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="space-y-5 p-6">
          {!resolvedOutcome ? (
            <>
              <div className="flex items-center gap-2 text-xs text-[#cfc4b4]">
                <MapPin className="h-4 w-4 shrink-0 text-[#d4a359]" />
                <span>
                  {stage.waypoint.locationName} · Interviene con {stage.speakerName} ({stage.speakerRole})
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[#e8dfd2]">
                {stage.sceneNarrative}
              </p>

              <blockquote className="rounded-lg border border-[#d4a359]/25 bg-[#14100d] px-4 py-3.5 text-sm italic text-[#f5d08a]">
                <div className="mb-1 text-xs font-semibold not-italic uppercase tracking-wide text-[#b8aa96]">
                  {stage.speakerName}
                </div>
                {stage.speakerQuote}
              </blockquote>

              <div className="space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#d4a359]">
                  Decisión del Director
                </div>
                {stage.choices.map((choice) => (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => handlePick(choice.id)}
                    data-testid={`mission-choice-${choice.id}`}
                    className="flex w-full flex-col gap-1 rounded-lg border border-[#d4a359]/25 bg-[#251d16] px-4 py-3 text-left transition hover:border-[#d4a359] hover:bg-[#32271d]"
                  >
                    <span className="text-xs font-semibold uppercase tracking-wide text-[#d4a359]">
                      {choice.styleLabel}
                    </span>
                    <span className="text-sm font-medium text-[#faf6ee]">
                      {choice.text}
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-sm font-semibold text-[#4ade80]">
                <Sparkles className="h-4 w-4" />
                <span>
                  ¡Fase completada! +{resolvedOutcome.chosen.points} puntos · +{resolvedOutcome.chosen.orderBonus} Orden
                </span>
              </div>

              <p className="rounded-lg border border-[#d4a359]/25 bg-[#251d16] p-4 text-sm leading-relaxed text-[#faf6ee]">
                {resolvedOutcome.chosen.outcomeText}
              </p>

              {resolvedOutcome.nextLocationName && (
                <div className="flex items-center gap-2.5 rounded-lg border border-[#38bdf8]/25 bg-[#0f1722] px-4 py-3 text-sm text-[#e0f2fe]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#38bdf8]" />
                  <span>
                    Siguiente destino marcado con baliza 3D: <strong>{resolvedOutcome.nextLocationName}</strong>
                  </span>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  data-testid="mission-continue-btn"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#d4a359] px-5 py-2.5 text-sm font-bold text-[#18130f] transition hover:bg-[#e3b76d]"
                >
                  Continuar misión
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
