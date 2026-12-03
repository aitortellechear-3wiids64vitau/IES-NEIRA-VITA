import React from 'react';
import type { DirectorAppearance } from '../game/onlineTypes';

interface DirectorAvatarPreviewProps {
  name: string;
  avatar: DirectorAppearance;
}

export const DirectorAvatarPreview: React.FC<DirectorAvatarPreviewProps> = ({ name, avatar }) => {
  const displayName = name.trim() || 'Tu Director';

  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-[#d4a359]/30 bg-[#17120e]/90 p-4">
      {/* Live Nameplate Preview */}
      <div className="mb-2 inline-flex items-center gap-2 rounded-md border border-[#d4a359]/70 bg-[#1f1914] px-3 py-1 shadow-md max-w-[200px]">
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#faf6ee]/80"
          style={{ backgroundColor: avatar.shirtColor }}
        />
        <span className="truncate text-xs font-bold text-[#faf6ee]">{displayName}</span>
      </div>

      {/* Full-body Director SVG Preview */}
      <svg
        viewBox="0 0 160 210"
        className="h-44 w-36"
        role="img"
        aria-label={`Vista previa del director ${displayName}`}
      >
        {/* Ground shadow */}
        <ellipse cx="80" cy="196" rx="34" ry="8" fill="#000000" fillOpacity="0.4" />

        {/* Optional Backpack behind torso */}
        {avatar.hasBackpack && (
          <g>
            <rect
              x="44"
              y="76"
              width="72"
              height="48"
              rx="14"
              fill="#334155"
              stroke="#1e293b"
              strokeWidth="2"
            />
            <rect x="40" y="84" width="8" height="30" rx="4" fill={avatar.accentColor} />
            <rect x="112" y="84" width="8" height="30" rx="4" fill={avatar.accentColor} />
          </g>
        )}

        {/* Legs / Pants */}
        <rect x="59" y="128" width="17" height="54" rx="8" fill={avatar.pantsColor} />
        <rect x="84" y="128" width="17" height="54" rx="8" fill={avatar.pantsColor} />

        {/* Shoes */}
        <rect x="56" y="178" width="22" height="12" rx="5" fill="#1e2026" />
        <rect x="56" y="187" width="22" height="4" rx="2" fill="#e7e5e4" />
        <rect x="82" y="178" width="22" height="12" rx="5" fill="#1e2026" />
        <rect x="82" y="187" width="22" height="4" rx="2" fill="#e7e5e4" />

        {/* Arms */}
        <rect x="37" y="76" width="15" height="48" rx="7" fill={avatar.shirtColor} />
        <circle cx="44.5" cy="127" r="6.5" fill={avatar.skinColor} />
        <rect x="108" y="76" width="15" height="48" rx="7" fill={avatar.shirtColor} />
        <circle cx="115.5" cy="127" r="6.5" fill={avatar.skinColor} />

        {/* Sculpted Jacket / Shirt Torso */}
        <rect x="52" y="72" width="56" height="60" rx="14" fill={avatar.shirtColor} />
        {/* Belt */}
        <rect x="53" y="124" width="54" height="7" rx="3" fill="#1e2026" />
        <rect x="75" y="124" width="10" height="7" rx="2" fill="#d4a359" />

        {/* Collar & Tie / Accent */}
        <polygon points="71,72 80,84 89,72" fill="#f8fafc" />
        <polygon points="77,78 83,78 85,112 80,118 75,112" fill={avatar.accentColor} />

        {/* Golden Director Lapel Pin */}
        <circle cx="96" cy="92" r="3.6" fill="#facc15" stroke="#78350f" strokeWidth="1" />

        {/* Neck & Head */}
        <rect x="73" y="59" width="14" height="15" rx="5" fill={avatar.skinColor} />
        <ellipse cx="80" cy="43" rx="21" ry="23" fill={avatar.skinColor} />

        {/* Ears */}
        <ellipse cx="58" cy="44" rx="3.5" ry="6" fill={avatar.skinColor} />
        <ellipse cx="102" cy="44" rx="3.5" ry="6" fill={avatar.skinColor} />

        {/* Hair Crown */}
        <path
          d="M58 39 C58 19, 102 19, 102 39 C96 29, 64 29, 58 39 Z"
          fill={avatar.hairColor}
        />

        {/* Eyes & Smile */}
        <circle cx="72" cy="43" r="3" fill="#ffffff" />
        <circle cx="72" cy="43" r="1.8" fill="#111827" />
        <circle cx="88" cy="43" r="3" fill="#ffffff" />
        <circle cx="88" cy="43" r="1.8" fill="#111827" />
        <path
          d="M74 54 Q80 58 86 54"
          fill="none"
          stroke="#7c4a2d"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Optional Gold-Rim Glasses */}
        {avatar.hasGlasses && (
          <g stroke="#d4af37" strokeWidth="2" fill="#e0f2fe" fillOpacity="0.28">
            <circle cx="72" cy="43" r="6" />
            <circle cx="88" cy="43" r="6" />
            <line x1="78" y1="43" x2="82" y2="43" />
          </g>
        )}
      </svg>

      <div className="mt-1 text-[11px] font-medium text-[#c7b9a5] text-center">
        Vista 3ª Persona · Director IES
      </div>
    </div>
  );
};
