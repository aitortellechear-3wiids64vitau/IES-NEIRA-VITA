import React, { useEffect, useRef, useState } from 'react';
import {
  SANCTION_LABELS,
  SEVERITY_LABELS,
  validateParteSubmission,
} from '../game/incidents';
import { schoolAudio } from '../game/audio';
import type {
  FaultSeverity,
  SanctionType,
  SentParteRecord,
  StudentIncident,
} from '../game/types';

interface ParteDeskModalProps {
  incident: StudentIncident;
  queueRemaining: number;
  lastSentRecord: SentParteRecord | null;
  onSubmitParte: (payload: {
    severity: FaultSeverity;
    sanction: SanctionType;
    principalNotes: string;
    signatureDataUrl: string;
  }) => void;
  onNextStudent: () => void;
  onStandUp: () => void;
  onMinimize: () => void;
}

const QUICK_NOTE_CHIPS = [
  'Se comunica a la familia la conducta inapropiada durante la jornada escolar.',
  'El alumno reconoce los hechos y se compromete a reparar el daño ocasionado.',
  'Conducta reiterada que altera la convivencia del aula y el resto de compañeros.',
  'Se solicita colaboración familiar urgente para reforzar el respeto a las normas del centro.',
  'El estudiante ha pedido disculpas y asume la medida disciplinaria impuesta por Dirección.',
  'Hechos confirmados por testigos presenciales y personal de guardia del IES ADRIAN NEIRA.',
  'Incumplimiento grave de seguridad en instalaciones escolares; se advierte de reincidencia.',
  'Se adjunta comunicación oficial al domicilio con seguimiento semanal desde Tutoría.',
];

export const ParteDeskModal: React.FC<ParteDeskModalProps> = ({
  incident,
  queueRemaining,
  lastSentRecord,
  onSubmitParte,
  onNextStudent,
  onStandUp,
  onMinimize,
}) => {
  const [severity, setSeverity] = useState<FaultSeverity>(incident.recommendedSeverity);
  const [sanction, setSanction] = useState<SanctionType>(incident.recommendedSanction);
  const [principalNotes, setPrincipalNotes] = useState('');
  const [hasSignature, setHasSignature] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [showExcuse, setShowExcuse] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  // Reset form fields whenever a new student steps up to the desk
  useEffect(() => {
    setSeverity(incident.recommendedSeverity);
    setSanction(incident.recommendedSanction);
    setPrincipalNotes('');
    setHasSignature(false);
    setErrors([]);
    setShowExcuse(false);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [incident.id, incident.recommendedSeverity, incident.recommendedSanction]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getCanvasPoint(e);
    isDrawingRef.current = true;
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    setHasSignature(true);
    setErrors([]);
    schoolAudio.playPenScratch();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getCanvasPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
  };

  const handleClearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  const handleAutoSign = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    // Stylized cursive Director rubric stroke
    ctx.moveTo(26, 62);
    ctx.bezierCurveTo(44, 18, 62, 16, 56, 60);
    ctx.bezierCurveTo(68, 42, 82, 40, 88, 56);
    ctx.bezierCurveTo(96, 36, 114, 34, 122, 54);
    ctx.bezierCurveTo(136, 40, 152, 44, 166, 54);
    ctx.bezierCurveTo(180, 32, 198, 22, 212, 48);
    ctx.moveTo(22, 74);
    ctx.quadraticCurveTo(126, 64, 248, 70);
    ctx.stroke();
    setHasSignature(true);
    setErrors([]);
    schoolAudio.playPenScratch();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateParteSubmission({
      principalNotes,
      hasSignature,
      severity,
      sanction,
    });
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    const sigUrl = canvasRef.current ? canvasRef.current.toDataURL('image/png') : '';
    onSubmitParte({
      severity,
      sanction,
      principalNotes,
      signatureDataUrl: sigUrl,
    });
  };

  return (
    <div className="fixed inset-0 z-20 flex items-start sm:items-center justify-end pt-20 pb-4 px-4 sm:px-6 pointer-events-none">
      {/* Right-aligned document sheet leaving the Top HUD and 3D student on the left completely unobstructed */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Parte Disciplinario Oficial"
        className="pointer-events-auto w-full max-w-[610px] max-h-[calc(100vh-6.25rem)] overflow-y-auto rounded-lg shadow-2xl border-2 border-[#b8a58b] text-[#1c1917]"
        style={{ backgroundColor: '#f8f3e8' }}
      >
        {/* Official School Document Header */}
        <div className="px-5 py-3 border-b border-[#d6c9b4] flex items-center justify-between gap-4 bg-[#efe7d6]">
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-[#7f1d1d]">
              IES ADRIAN NEIRA · JEFATURA Y DIRECCIÓN
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#1c1917] leading-tight">
              Parte Disciplinario Oficial
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onStandUp}
              className="px-3 py-1.5 rounded text-xs font-semibold bg-[#292018] hover:bg-[#3f3126] text-[#faf6ee] transition-colors cursor-pointer whitespace-nowrap"
            >
              Salir del despacho
            </button>
            <button
              type="button"
              onClick={onMinimize}
              aria-label="Ocultar documento temporalmente"
              className="px-2.5 py-1.5 rounded text-xs font-medium border border-[#b8a58b] text-[#44403c] hover:bg-[#e5dac6] transition-colors cursor-pointer"
            >
              Ver despacho
            </button>
          </div>
        </div>

        {lastSentRecord ? (
          /* Post-Send Confirmation + Parent Reply Card */
          <div className="p-6 space-y-5">
            <div className="flex items-center justify-between gap-4 border-b border-[#d6c9b4] pb-4">
              <div>
                <div className="text-xs text-[#57534e]">
                  Expediente {lastSentRecord.expedienteNum} · {lastSentRecord.timestamp}
                </div>
                <h3 className="font-display text-xl font-bold text-[#1c1917] mt-0.5">
                  {lastSentRecord.studentName} ({lastSentRecord.course})
                </h3>
              </div>
              <div className="animate-stamp-slam border-4 border-[#991b1b] text-[#991b1b] px-3 py-1.5 font-bold text-xs tracking-wider uppercase rounded-sm shrink-0">
                FIRMADO Y ENVIADO
              </div>
            </div>

            <div className="space-y-2 text-sm text-[#292524]">
              <div>
                <span className="font-semibold">Resolución enviada a casa:</span>{' '}
                {SEVERITY_LABELS[lastSentRecord.severity]} — {SANCTION_LABELS[lastSentRecord.sanction]}
              </div>
              <div>
                <span className="font-semibold">Observaciones firmadas:</span> “{lastSentRecord.principalNotes}”
              </div>
            </div>

            {/* Parent's immediate home response */}
            <div className="p-4 rounded-md bg-[#ede5d4] border border-[#c9ba9e]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534e] mb-1.5">
                <span className="font-semibold text-[#1c1917]">
                  Respuesta recibida de {lastSentRecord.parentName} (Familia)
                </span>
                <span className="flex items-center gap-2 font-mono-tabular">
                  {lastSentRecord.parentReplyNumber !== undefined &&
                    lastSentRecord.totalParentReplies !== undefined && (
                      <span>
                        Respuesta #{lastSentRecord.parentReplyNumber.toLocaleString('es-ES')} /{' '}
                        {lastSentRecord.totalParentReplies.toLocaleString('es-ES')}
                      </span>
                    )}
                  <span>
                    · Criterio:{' '}
                    <strong className="text-[#7f1d1d]">
                      {lastSentRecord.fairnessRating === 'justo'
                        ? 'Sanción justa (+Orden)'
                        : lastSentRecord.fairnessRating === 'blando'
                          ? 'Algo blando'
                          : 'Bastante severo'}
                    </strong>
                  </span>
                </span>
              </div>
              <p
                data-testid="parent-reply-text"
                className="text-[15px] text-[#1c1917] leading-relaxed"
              >
                “{lastSentRecord.parentReply}”
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={onStandUp}
                className="px-4 py-2.5 rounded-md border border-[#a8967d] text-[#292524] hover:bg-[#e6dcc9] text-sm font-semibold transition-colors cursor-pointer"
              >
                Salir a recorrer el instituto
              </button>
              <button
                type="button"
                onClick={onNextStudent}
                className="px-5 py-2.5 rounded-md bg-[#991b1b] hover:bg-[#b91c1c] text-[#faf6ee] text-sm font-semibold shadow-sm transition-colors cursor-pointer"
              >
                Llamar al siguiente alumno ({queueRemaining} en espera)
              </button>
            </div>
          </div>
        ) : (
          /* Active Student Interview & Parte Form */
          <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-3.5">
            {/* Student & Family Metadata Row (Zero pills — clean unboxed typography) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pb-3 border-b border-[#d6c9b4] text-sm">
              <div>
                <div className="text-xs text-[#57534e]">Alumno/a</div>
                <div className="font-bold text-base text-[#1c1917]" data-testid="parte-student-name">
                  {incident.studentName}
                </div>
                <div className="text-xs text-[#57534e]">
                  {incident.course} · Lugar: {incident.location}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#57534e]">Destinatario en domicilio</div>
                <div className="font-semibold text-[#1c1917]">
                  {incident.parentName} ({incident.parentRelation})
                </div>
                <div className="text-xs text-[#57534e] font-mono-tabular">
                  Tel. {incident.parentPhone} · Notifica: {incident.reporterTeacher}
                </div>
              </div>
            </div>

            {/* Incident Report + Student Testimony */}
            <div className="space-y-3">
              <div className="p-3.5 rounded-md bg-[#efe7d6] border border-[#d6c9b4]">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <span className="text-xs font-semibold text-[#7f1d1d]" data-testid="parte-incident-title">
                    Informe del suceso — {incident.incidentTitle}
                  </span>
                  {incident.motiveNumber !== undefined && incident.totalMotives !== undefined && (
                    <span className="text-[11px] font-mono-tabular text-[#57534e]">
                      {incident.incidentCategory ? `${incident.incidentCategory} · ` : ''}
                      Motivo #{incident.motiveNumber.toLocaleString('es-ES')} / {incident.totalMotives.toLocaleString('es-ES')}
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#292524] leading-relaxed">
                  {incident.teacherReport}
                </p>
                <div className="text-xs text-[#57534e] mt-1.5">
                  Testigo: {incident.witnessNote}
                </div>
              </div>

              <div className="p-3.5 rounded-md bg-[#ffffff] border border-[#d6c9b4]">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-semibold text-[#44403c]">
                    Declaración de {incident.studentName.split(' ')[0]} frente a tu escritorio
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowExcuse((prev) => !prev)}
                    className="text-xs font-semibold text-[#991b1b] hover:underline cursor-pointer"
                  >
                    {showExcuse ? 'Ocultar excusa' : '¿Alguna excusa más?'}
                  </button>
                </div>
                <p className="text-sm text-[#1c1917] leading-relaxed">
                  “{incident.studentConfession}”
                </p>
                {showExcuse && (
                  <p className="text-sm text-[#57534e] italic mt-2 pt-2 border-t border-[#e7dfd0]">
                    “{incident.studentExcuse}”
                  </p>
                )}
              </div>
            </div>

            {/* Severity & Sanction Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#44403c] mb-1.5">
                  Calificación de la falta
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['leve', 'grave', 'muy_grave'] as FaultSeverity[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setSeverity(lvl)}
                      className={`py-2 px-2 rounded text-xs font-semibold border transition-colors cursor-pointer ${
                        severity === lvl
                          ? 'bg-[#7f1d1d] text-[#faf6ee] border-[#7f1d1d]'
                          : 'bg-white text-[#292524] border-[#cbbba4] hover:bg-[#efe7d6]'
                      }`}
                    >
                      {lvl === 'leve' ? 'Leve' : lvl === 'grave' ? 'Grave' : 'Muy grave'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="parte-sanction-select"
                  className="block text-xs font-semibold text-[#44403c] mb-1.5"
                >
                  Medida disciplinaria a aplicar
                </label>
                <select
                  id="parte-sanction-select"
                  value={sanction}
                  onChange={(e) => setSanction(e.target.value as SanctionType)}
                  className="w-full px-3 py-2 rounded bg-white border border-[#cbbba4] text-sm text-[#1c1917] focus:outline-2 focus:outline-[#991b1b]"
                >
                  {(Object.keys(SANCTION_LABELS) as SanctionType[]).map((key) => (
                    <option key={key} value={key}>
                      {SANCTION_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Written Remarks by Principal */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="parte-notes-input"
                  className="text-xs font-semibold text-[#44403c]"
                >
                  Motivo redactado por Dirección (se enviará a los padres)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const pick =
                      QUICK_NOTE_CHIPS[Math.floor(Math.random() * QUICK_NOTE_CHIPS.length)];
                    setPrincipalNotes(
                      `${incident.incidentTitle} en ${incident.location}. ${pick}`,
                    );
                    setErrors([]);
                  }}
                  className="text-xs font-semibold text-[#b45309] hover:underline cursor-pointer"
                >
                  Redactar plantilla
                </button>
              </div>
              <textarea
                id="parte-notes-input"
                rows={2}
                value={principalNotes}
                onChange={(e) => {
                  setPrincipalNotes(e.target.value);
                  if (errors.length) setErrors([]);
                }}
                placeholder="Escribe aquí lo ocurrido y la resolución para los padres..."
                className="w-full px-3 py-1.5 rounded bg-white border border-[#cbbba4] text-sm text-[#1c1917] placeholder:text-[#78716c] focus:outline-2 focus:outline-[#991b1b] resize-none"
              />
            </div>

            {/* Interactive Handwritten Signature Pad */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-semibold text-[#44403c]">
                  Firma del Director (dibuja con el ratón o usa firma rápida)
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleAutoSign}
                    className="text-xs font-semibold text-[#1e3a8a] hover:underline cursor-pointer"
                  >
                    Firma rápida
                  </button>
                  <button
                    type="button"
                    onClick={handleClearSignature}
                    className="text-xs text-[#57534e] hover:text-[#1c1917] cursor-pointer"
                  >
                    Borrar
                  </button>
                </div>
              </div>
              <div className="relative rounded bg-white border border-[#cbbba4] overflow-hidden">
                <canvas
                  ref={canvasRef}
                  width={540}
                  height={76}
                  data-testid="signature-canvas"
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="w-full h-[70px] cursor-crosshair touch-none block"
                />
                {!hasSignature && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-[#a8a29e]">
                    Firma aquí — Director/a del IES ADRIAN NEIRA
                  </div>
                )}
              </div>
            </div>

            {/* Validation feedback */}
            {errors.length > 0 && (
              <div
                role="alert"
                className="p-3 rounded bg-[#fee2e2] border border-[#f87171] text-xs text-[#991b1b] space-y-1"
              >
                {errors.map((err, i) => (
                  <div key={i}>{err}</div>
                ))}
              </div>
            )}

            {/* Submit & Send to Parents CTA */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="text-xs text-[#57534e]">
                Envío certificado al domicilio de {incident.parentName}
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-md bg-[#991b1b] hover:bg-[#b91c1c] active:scale-[0.98] text-[#faf6ee] text-sm font-semibold shadow-sm transition-all cursor-pointer whitespace-nowrap"
              >
                Firmar y enviar a los padres
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
