import React, { useState } from 'react';
import { DirectorAvatarPreview } from './DirectorAvatarPreview';
import {
  DEFAULT_DIRECTOR_APPEARANCE,
  DIRECTOR_ACCENT_PALETTE,
  DIRECTOR_HAIR_PALETTE,
  DIRECTOR_OUTFIT_PRESETS,
  DIRECTOR_PANTS_PALETTE,
  DIRECTOR_SHIRT_PALETTE,
  DIRECTOR_SKIN_PALETTE,
  MAX_ROOM_PLAYERS,
  type DirectorAppearance,
} from '../game/onlineTypes';

type TitleStep = 'menu' | 'create' | 'join';

interface TitleScreenProps {
  onStartSolo: () => void;
  onCreateOnlineRoom: (name: string, avatar: DirectorAppearance) => Promise<void>;
  onJoinOnlineRoom: (code: string, name: string, avatar: DirectorAppearance) => Promise<void>;
  initialError?: string | null;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStartSolo,
  onCreateOnlineRoom,
  onJoinOnlineRoom,
  initialError,
}) => {
  const [step, setStep] = useState<TitleStep>('menu');
  const [playerName, setPlayerName] = useState('Director');
  const [roomCode, setRoomCode] = useState('');
  const [avatar, setAvatar] = useState<DirectorAppearance>(() => ({
    ...DEFAULT_DIRECTOR_APPEARANCE,
  }));
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError ?? null);

  const handleSubmitOnline = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = playerName.trim();
    if (cleanName.length < 2) {
      setErrorMsg('Escribe un nombre de personaje de al menos 2 caracteres.');
      return;
    }

    if (step === 'join') {
      const cleanCode = roomCode.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (cleanCode.length !== 6) {
        setErrorMsg('Introduce el código privado de 6 caracteres de la sala.');
        return;
      }
      setErrorMsg(null);
      setBusy(true);
      try {
        await onJoinOnlineRoom(cleanCode, cleanName, avatar);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'No se pudo unir a la sala.');
      } finally {
        setBusy(false);
      }
      return;
    }

    setErrorMsg(null);
    setBusy(true);
    try {
      await onCreateOnlineRoom(cleanName, avatar);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo crear la sala privada.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col justify-between pointer-events-none"
      style={{
        background:
          step === 'menu'
            ? 'linear-gradient(100deg, rgba(22,18,14,0.90) 0%, rgba(22,18,14,0.72) 42%, rgba(22,18,14,0.16) 72%, rgba(22,18,14,0.0) 100%)'
            : 'linear-gradient(100deg, rgba(16,13,10,0.88) 0%, rgba(16,13,10,0.76) 100%)',
      }}
    >
      <div className="flex-1 flex items-center px-6 sm:px-14 lg:px-20 overflow-y-auto py-6">
        {step === 'menu' ? (
          <div className="max-w-lg pointer-events-auto">
            {/* Bespoke inline SVG crest + institutional title lockup */}
            <div className="mb-5">
              <svg
                viewBox="0 0 472 116"
                className="w-full max-w-[460px] h-auto"
                role="img"
                aria-label="IES ADRIAN NEIRA — Director de Instituto"
              >
                <g transform="translate(4, 8)">
                  <path
                    d="M36 4 L68 14 L64 58 C62 74 50 86 36 94 C22 86 10 74 8 58 L4 14 Z"
                    fill="#292018"
                    stroke="#d4a359"
                    strokeWidth="3"
                  />
                  <path
                    d="M36 12 L60 20 L57 54 C55 66 46 76 36 83 C26 76 17 66 15 54 L12 20 Z"
                    fill="#7f1d1d"
                  />
                  <path
                    d="M21 44 Q28 39 36 44 Q44 39 51 44 L51 60 Q44 55 36 60 Q28 55 21 60 Z"
                    fill="#faf6ee"
                  />
                  <line x1="36" y1="44" x2="36" y2="60" stroke="#7f1d1d" strokeWidth="2" />
                  <path d="M36 22 L39 32 L36 36 L33 32 Z" fill="#f2d08a" />
                </g>
                <text
                  x="88"
                  y="40"
                  fill="#d4a359"
                  fontSize="13"
                  fontWeight="600"
                  letterSpacing="3.2"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  IES ADRIAN NEIRA
                </text>
                <text
                  x="86"
                  y="76"
                  fill="#faf6ee"
                  fontSize="36"
                  fontWeight="700"
                  fontFamily="Fraunces, Georgia, serif"
                >
                  El Director
                </text>
                <line
                  x1="88"
                  y1="88"
                  x2="454"
                  y2="88"
                  stroke="#d4a359"
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                />
                <text
                  x="88"
                  y="106"
                  fill="#d6ccc0"
                  fontSize="11"
                  fontWeight="500"
                  letterSpacing="0.55"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  MODO ONLINE 10 DIRECTORES · 3ª PERSONA · 20 PLANTAS
                </text>
              </svg>
            </div>

            <p className="text-[15px] leading-relaxed text-[#e7dfd3] max-w-md mb-6">
              Dirige el IES ADRIAN NEIRA en solitario o crea una sala privada online con hasta{' '}
              {MAX_ROOM_PLAYERS} directores en 3ª persona: personaliza tu personaje, pon partes a
              la vez, recorre las 20 plantas y chatea en directo.
            </p>

            {errorMsg && (
              <div
                role="alert"
                className="mb-4 rounded-md border border-red-400/50 bg-red-950/75 px-3.5 py-2.5 text-xs font-medium text-red-200"
              >
                {errorMsg}
              </div>
            )}

            {/* 3 Clear Start Options */}
            <div className="flex flex-col gap-3 max-w-sm">
              <button
                type="button"
                data-start="true"
                data-testid="btn-play-solo"
                onClick={onStartSolo}
                className="w-full px-6 py-3.5 rounded-md bg-[#b45309] hover:bg-[#c86010] active:scale-[0.99] text-[#faf6ee] font-semibold text-base tracking-tight shadow-lg transition-all duration-150 cursor-pointer flex items-center justify-between focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2d08a]"
              >
                <span>1. Jugar Individual (Solo)</span>
                <span className="text-xs font-normal text-[#fde68a]">Un jugador</span>
              </button>

              <button
                type="button"
                data-testid="btn-open-create-room"
                onClick={() => {
                  setErrorMsg(null);
                  setStep('create');
                }}
                className="w-full px-6 py-3.5 rounded-md bg-[#7f1d1d] hover:bg-[#991b1b] active:scale-[0.99] border border-[#d4a359]/45 text-[#faf6ee] font-semibold text-base tracking-tight shadow-lg transition-all duration-150 cursor-pointer flex items-center justify-between focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2d08a]"
              >
                <span>2. Crear Sala Privada</span>
                <span className="text-xs font-normal text-[#f5d08a]">
                  Código · Máx. {MAX_ROOM_PLAYERS}
                </span>
              </button>

              <button
                type="button"
                data-testid="btn-open-join-room"
                onClick={() => {
                  setErrorMsg(null);
                  setStep('join');
                }}
                className="w-full px-6 py-3.5 rounded-md bg-[#261f1a]/95 hover:bg-[#352b23] active:scale-[0.99] border border-[#d4a359]/50 text-[#faf6ee] font-semibold text-base tracking-tight shadow-lg transition-all duration-150 cursor-pointer flex items-center justify-between focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2d08a]"
              >
                <span>3. Unirse a Sala Privada</span>
                <span className="text-xs font-normal text-[#d6ccc0]">Con código</span>
              </button>
            </div>
          </div>
        ) : (
          /* Online Create / Join Room + Full Director Character & Clothing Customizer */
          <form
            onSubmit={handleSubmitOnline}
            className="pointer-events-auto mx-auto w-full max-w-3xl rounded-xl border-2 border-[#d4a359]/55 bg-[#1d1712]/96 p-5 sm:p-6 shadow-2xl text-[#faf6ee]"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#d4a359]/25 pb-4">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-widest text-[#d4a359]">
                  IES ADRIAN NEIRA · MODO ONLINE PRIVADO (MÁX. {MAX_ROOM_PLAYERS} DIRECTORES)
                </div>
                <h2 className="font-display text-2xl font-bold text-[#faf6ee] mt-0.5">
                  {step === 'create'
                    ? 'Crear Sala Privada y Personalizar Director'
                    : 'Unirse a Sala Privada y Personalizar Director'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setStep('menu');
                }}
                className="rounded-md border border-[#d4a359]/35 bg-[#2a221b] px-3.5 py-1.5 text-xs font-semibold text-[#e7dfd3] hover:bg-[#3a2f25] cursor-pointer"
              >
                ← Volver
              </button>
            </div>

            {errorMsg && (
              <div
                role="alert"
                data-testid="online-lobby-error"
                className="mt-4 rounded-md border border-red-400/60 bg-red-950/75 px-3.5 py-2.5 text-xs font-medium text-red-200"
              >
                {errorMsg}
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 md:grid-cols-[220px_1fr] gap-5">
              {/* Left Column: Live Avatar Preview & Outfit Presets */}
              <div className="flex flex-col gap-3">
                <DirectorAvatarPreview name={playerName} avatar={avatar} />
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#d4a359] mb-1.5">
                    Estilos Rápidos
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {DIRECTOR_OUTFIT_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setAvatar({ ...preset.avatar })}
                        className="rounded border border-[#d4a359]/30 bg-[#2a221b] hover:bg-[#3a2f25] px-2 py-1.5 text-[11px] font-medium text-[#f3ece0] transition-colors cursor-pointer text-left truncate"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Room Code (if joining), Character Name & Full Clothing Controls */}
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {step === 'join' && (
                    <div>
                      <label
                        htmlFor="online-room-code"
                        className="block text-xs font-semibold text-[#d4a359] mb-1"
                      >
                        Código de Sala Privada *
                      </label>
                      <input
                        id="online-room-code"
                        data-testid="input-room-code"
                        type="text"
                        maxLength={6}
                        value={roomCode}
                        onChange={(e) =>
                          setRoomCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
                        }
                        placeholder="Ej: K7M9P2"
                        className="w-full rounded-md border border-[#d4a359]/50 bg-[#120e0b] px-3 py-2 font-mono-tabular text-base font-bold uppercase tracking-[0.22em] text-[#fde68a] placeholder:text-[#78716c] focus:border-[#f59e0b] focus:outline-none"
                      />
                    </div>
                  )}

                  <div className={step === 'create' ? 'sm:col-span-2' : ''}>
                    <label
                      htmlFor="online-player-name"
                      className="block text-xs font-semibold text-[#d4a359] mb-1"
                    >
                      Nombre de tu personaje (aparece sobre tu cabeza) *
                    </label>
                    <input
                      id="online-player-name"
                      data-testid="input-player-name"
                      type="text"
                      maxLength={20}
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      placeholder="Ej: Dir. Adrián"
                      className="w-full rounded-md border border-[#d4a359]/45 bg-[#120e0b] px-3 py-2 text-sm font-medium text-[#faf6ee] placeholder:text-[#78716c] focus:border-[#f59e0b] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Color Pickers for Clothes & Appearance */}
                <div className="space-y-3 rounded-lg border border-[#d4a359]/25 bg-[#16110d]/85 p-3.5">
                  <ColorSwatchRow
                    label="Chaqueta / Camisa"
                    palette={DIRECTOR_SHIRT_PALETTE}
                    selected={avatar.shirtColor}
                    onSelect={(c) => setAvatar((prev) => ({ ...prev, shirtColor: c }))}
                  />
                  <ColorSwatchRow
                    label="Pantalón"
                    palette={DIRECTOR_PANTS_PALETTE}
                    selected={avatar.pantsColor}
                    onSelect={(c) => setAvatar((prev) => ({ ...prev, pantsColor: c }))}
                  />
                  <ColorSwatchRow
                    label="Corbata / Insignia"
                    palette={DIRECTOR_ACCENT_PALETTE}
                    selected={avatar.accentColor}
                    onSelect={(c) => setAvatar((prev) => ({ ...prev, accentColor: c }))}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <ColorSwatchRow
                      label="Tono de Piel"
                      palette={DIRECTOR_SKIN_PALETTE}
                      selected={avatar.skinColor}
                      onSelect={(c) => setAvatar((prev) => ({ ...prev, skinColor: c }))}
                    />
                    <ColorSwatchRow
                      label="Color de Pelo"
                      palette={DIRECTOR_HAIR_PALETTE}
                      selected={avatar.hairColor}
                      onSelect={(c) => setAvatar((prev) => ({ ...prev, hairColor: c }))}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1 border-t border-[#d4a359]/15">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-[#e7dfd3] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={avatar.hasGlasses}
                        onChange={(e) =>
                          setAvatar((prev) => ({ ...prev, hasGlasses: e.target.checked }))
                        }
                        className="h-4 w-4 accent-[#d4a359]"
                      />
                      Gafas de dirección
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-[#e7dfd3] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={avatar.hasBackpack}
                        onChange={(e) =>
                          setAvatar((prev) => ({ ...prev, hasBackpack: e.target.checked }))
                        }
                        className="h-4 w-4 accent-[#d4a359]"
                      />
                      Mochila / Maletín
                    </label>
                  </div>
                </div>

                {/* Submit Action */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="text-xs text-[#c7b9a5]">
                    {step === 'create'
                      ? 'Se generará un código privado de 6 letras y números para tus amigos.'
                      : 'Te unirás directamente como Director junto al resto de compañeros.'}
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    data-testid={step === 'create' ? 'btn-submit-create-room' : 'btn-submit-join-room'}
                    className="px-6 py-2.5 rounded-md bg-[#b45309] hover:bg-[#c86010] disabled:opacity-60 text-[#faf6ee] font-semibold text-sm shadow-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {busy
                      ? 'Conectando...'
                      : step === 'create'
                        ? 'Crear Sala y Entrar'
                        : 'Unirse a la Sala'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Single flat, borderless control-hint line in bottom safe margin */}
      <div className="px-6 sm:px-14 lg:px-20 pb-5 text-xs text-[#d6ccc0] tracking-wide">
        WASD Mover · Ratón Mirar · V 3ª/1ª Persona · E Interactuar · T Chat · Tab Mapa · Esc Pausa
      </div>
    </div>
  );
};

interface ColorSwatchRowProps {
  label: string;
  palette: string[];
  selected: string;
  onSelect: (hex: string) => void;
}

const ColorSwatchRow: React.FC<ColorSwatchRowProps> = ({
  label,
  palette,
  selected,
  onSelect,
}) => (
  <div>
    <div className="text-[11px] font-semibold text-[#c7b9a5] mb-1.5">{label}</div>
    <div className="flex flex-wrap items-center gap-1.5">
      {palette.map((hex) => {
        const isSelected = selected.toLowerCase() === hex.toLowerCase();
        return (
          <button
            key={hex}
            type="button"
            aria-label={`${label} ${hex}`}
            onClick={() => onSelect(hex)}
            className={`h-6 w-6 rounded-full border-2 transition-transform cursor-pointer ${
              isSelected
                ? 'scale-110 border-[#facc15] ring-2 ring-[#facc15]/50'
                : 'border-white/30 hover:scale-105'
            }`}
            style={{ backgroundColor: hex }}
          />
        );
      })}
    </div>
  </div>
);
