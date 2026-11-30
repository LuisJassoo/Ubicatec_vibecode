import React from 'react';
import type { DirectoryItem } from '../data/ubicatecData';

interface CustomCardVisualProps {
  variant: DirectoryItem['visualVariant'];
  title: string;
}

export const CustomCardVisual: React.FC<CustomCardVisualProps> = ({ variant, title }) => {
  switch (variant) {
    case 'cafe':
      return (
        <div
          className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-[#133b6b] via-[#1c4f8a] to-[#0f294a]"
          aria-label={`Ilustración editorial para ${title}`}
        >
          <svg viewBox="0 0 400 200" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
            <rect width="400" height="200" fill="none" />
            <circle cx="320" cy="48" r="52" fill="#ffffff" fillOpacity="0.08" />
            <circle cx="320" cy="48" r="30" fill="#f59e0b" fillOpacity="0.22" />
            <path d="M0 154 Q110 132 220 148 T400 140 L400 200 L0 200 Z" fill="#0b1d36" fillOpacity="0.55" />
            <rect x="44" y="54" width="144" height="96" rx="10" fill="#ffffff" fillOpacity="0.95" />
            <rect x="58" y="68" width="52" height="68" rx="4" fill="#dbeafe" />
            <path d="M132 108 H172 V124 C172 134 162 140 152 140 C142 140 132 134 132 124 Z" fill="#1e3a8a" />
            <path d="M172 112 H178 C182 112 184 115 184 119 C184 123 182 126 178 126 H172" stroke="#1e3a8a" strokeWidth="3" fill="none" />
            <path d="M144 96 Q148 86 144 78 M158 96 Q162 86 158 78" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <rect x="214" y="88" width="136" height="62" rx="8" fill="#1e40af" fillOpacity="0.45" stroke="#ffffff" strokeOpacity="0.2" />
            <line x1="230" y1="108" x2="310" y2="108" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="3" strokeLinecap="round" />
            <line x1="230" y1="122" x2="288" y2="122" stroke="#93c5fd" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
            <line x1="230" y1="136" x2="324" y2="136" stroke="#93c5fd" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'workshop':
      return (
        <div
          className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-[#162133] via-[#1f2f47] to-[#111827]"
          aria-label={`Ilustración editorial para ${title}`}
        >
          <svg viewBox="0 0 400 200" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <pattern id="grid-workshop" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="400" height="200" fill="url(#grid-workshop)" />
            <rect x="52" y="42" width="180" height="116" rx="8" fill="#0f172a" stroke="#60a5fa" strokeOpacity="0.45" strokeWidth="1.5" />
            <path d="M142 42 V92" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="4 3" />
            <polygon points="142,96 135,84 149,84" fill="#38bdf8" />
            <polygon points="92,138 142,102 192,138" fill="none" stroke="#f8fafc" strokeWidth="2" />
            <rect x="120" y="122" width="44" height="16" fill="#38bdf8" fillOpacity="0.25" stroke="#38bdf8" strokeWidth="1.5" />
            <rect x="254" y="54" width="96" height="92" rx="8" fill="#ffffff" fillOpacity="0.94" />
            <circle cx="302" cy="92" r="22" fill="none" stroke="#1e3a8a" strokeWidth="5" strokeDasharray="10 5" />
            <circle cx="302" cy="92" r="8" fill="#1e3a8a" />
            <rect x="274" y="126" width="56" height="6" rx="3" fill="#cbd5e1" />
          </svg>
        </div>
      );

    case 'project':
      return (
        <div
          className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-[#0d3b66] via-[#144c82] to-[#0a2342]"
          aria-label={`Ilustración editorial para ${title}`}
        >
          <svg viewBox="0 0 400 200" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
            <path d="M0 140 C80 100 160 165 240 115 C310 72 355 110 400 84" fill="none" stroke="#60a5fa" strokeOpacity="0.45" strokeWidth="2.5" />
            <path d="M0 165 C90 130 180 180 265 135 C325 102 365 130 400 114" fill="none" stroke="#93c5fd" strokeOpacity="0.3" strokeWidth="2" />
            <line x1="76" y1="68" x2="178" y2="108" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="2" />
            <line x1="178" y1="108" x2="274" y2="62" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="2" />
            <line x1="274" y1="62" x2="332" y2="126" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="2" />
            <line x1="178" y1="108" x2="148" y2="152" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2" />
            <circle cx="76" cy="68" r="12" fill="#ffffff" />
            <circle cx="76" cy="68" r="5" fill="#1d4ed8" />
            <circle cx="178" cy="108" r="16" fill="#ffffff" />
            <circle cx="178" cy="108" r="7" fill="#0284c7" />
            <circle cx="274" cy="62" r="13" fill="#ffffff" />
            <circle cx="274" cy="62" r="5" fill="#1d4ed8" />
            <circle cx="332" cy="126" r="10" fill="#93c5fd" />
            <circle cx="148" cy="152" r="9" fill="#93c5fd" />
          </svg>
        </div>
      );

    case 'bookstore':
      return (
        <div
          className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-[#1f2937] via-[#2b3a4f] to-[#111827]"
          aria-label={`Ilustración editorial para ${title}`}
        >
          <svg viewBox="0 0 400 200" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
            <rect x="48" y="144" width="304" height="10" rx="2" fill="#e2e8f0" fillOpacity="0.25" />
            <rect x="64" y="54" width="28" height="90" rx="3" fill="#ffffff" fillOpacity="0.92" />
            <rect x="96" y="42" width="32" height="102" rx="3" fill="#3b82f6" />
            <rect x="132" y="64" width="24" height="80" rx="3" fill="#93c5fd" />
            <rect x="160" y="48" width="34" height="96" rx="3" fill="#f8fafc" />
            <rect x="198" y="60" width="26" height="84" rx="3" fill="#1d4ed8" />
            <polygon points="242,144 268,52 296,60 270,144" fill="#f59e0b" />
            <rect x="308" y="68" width="34" height="76" rx="3" fill="#e2e8f0" />
            <line x1="104" y1="62" x2="120" y2="62" stroke="#ffffff" strokeWidth="3" />
            <line x1="168" y1="70" x2="186" y2="70" stroke="#1e293b" strokeWidth="3" />
          </svg>
        </div>
      );

    case 'event':
      return (
        <div
          className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-[#102a4c] via-[#1b467a] to-[#0f172a]"
          aria-label={`Ilustración editorial para ${title}`}
        >
          <svg viewBox="0 0 400 200" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
            <rect x="56" y="36" width="288" height="128" rx="12" fill="#ffffff" fillOpacity="0.96" />
            <rect x="56" y="36" width="288" height="36" rx="12" fill="#1d4ed8" />
            <rect x="56" y="58" width="288" height="14" fill="#1d4ed8" />
            <circle cx="104" cy="48" r="5" fill="#ffffff" />
            <circle cx="296" cy="48" r="5" fill="#ffffff" />
            <rect x="84" y="92" width="44" height="44" rx="6" fill="#dbeafe" />
            <rect x="144" y="92" width="44" height="44" rx="6" fill="#1e40af" />
            <rect x="204" y="92" width="44" height="44" rx="6" fill="#e2e8f0" />
            <rect x="264" y="92" width="44" height="44" rx="6" fill="#e2e8f0" />
            <path d="M156 114 L164 122 L178 106" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        </div>
      );

    case 'community':
      return (
        <div
          className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-[#123359] via-[#1b4b80] to-[#0d1f38]"
          aria-label={`Ilustración editorial para ${title}`}
        >
          <svg viewBox="0 0 400 200" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
            <circle cx="200" cy="100" r="68" fill="#ffffff" fillOpacity="0.06" />
            <circle cx="200" cy="100" r="46" fill="#ffffff" fillOpacity="0.09" />
            <circle cx="138" cy="84" r="18" fill="#93c5fd" />
            <path d="M108 142 C108 122 122 110 138 110 C154 110 168 122 168 142 Z" fill="#93c5fd" />
            <circle cx="262" cy="84" r="18" fill="#93c5fd" />
            <path d="M232 142 C232 122 246 110 262 110 C278 110 292 122 292 142 Z" fill="#93c5fd" />
            <circle cx="200" cy="74" r="22" fill="#ffffff" />
            <path d="M162 148 C162 122 178 106 200 106 C222 106 238 122 238 148 Z" fill="#ffffff" />
          </svg>
        </div>
      );

    case 'bistro':
      return (
        <div
          className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-[#13384a] via-[#1a5268] to-[#0e222e]"
          aria-label={`Ilustración editorial para ${title}`}
        >
          <svg viewBox="0 0 400 200" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
            <circle cx="200" cy="100" r="56" fill="#ffffff" fillOpacity="0.94" />
            <circle cx="200" cy="100" r="42" fill="#e2e8f0" />
            <circle cx="186" cy="96" r="14" fill="#16a34a" fillOpacity="0.85" />
            <circle cx="212" cy="90" r="12" fill="#f59e0b" fillOpacity="0.9" />
            <circle cx="204" cy="114" r="11" fill="#0f766e" fillOpacity="0.85" />
            <rect x="96" y="64" width="8" height="72" rx="4" fill="#cbd5e1" />
            <rect x="296" y="64" width="8" height="72" rx="4" fill="#cbd5e1" />
          </svg>
        </div>
      );

    case 'repair':
      return (
        <div
          className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-[#182230] via-[#263549] to-[#111827]"
          aria-label={`Ilustración editorial para ${title}`}
        >
          <svg viewBox="0 0 400 200" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
            <rect x="74" y="42" width="252" height="116" rx="10" fill="#0f172a" stroke="#94a3b8" strokeOpacity="0.35" />
            <rect x="94" y="62" width="120" height="76" rx="4" fill="#1e293b" />
            <path d="M114 98 L136 98 L148 78 L162 116 L174 98 L194 98" fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="266" cy="100" r="28" fill="#ffffff" fillOpacity="0.92" />
            <path d="M254 88 L278 112 M278 88 L254 112" stroke="#1e3a8a" strokeWidth="5" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'techstore':
    default:
      return (
        <div
          className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-[#172554] via-[#1e3a8a] to-[#0f172a]"
          aria-label={`Ilustración editorial para ${title}`}
        >
          <svg viewBox="0 0 400 200" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
            <rect x="130" y="54" width="140" height="92" rx="10" fill="#ffffff" fillOpacity="0.95" />
            <rect x="156" y="74" width="88" height="52" rx="4" fill="#1e3a8a" />
            <line x1="110" y1="76" x2="130" y2="76" stroke="#93c5fd" strokeWidth="4" strokeLinecap="round" />
            <line x1="110" y1="100" x2="130" y2="100" stroke="#93c5fd" strokeWidth="4" strokeLinecap="round" />
            <line x1="110" y1="124" x2="130" y2="124" stroke="#93c5fd" strokeWidth="4" strokeLinecap="round" />
            <line x1="270" y1="76" x2="290" y2="76" stroke="#93c5fd" strokeWidth="4" strokeLinecap="round" />
            <line x1="270" y1="100" x2="290" y2="100" stroke="#93c5fd" strokeWidth="4" strokeLinecap="round" />
            <line x1="270" y1="124" x2="290" y2="124" stroke="#93c5fd" strokeWidth="4" strokeLinecap="round" />
            <circle cx="200" cy="100" r="14" fill="#60a5fa" />
          </svg>
        </div>
      );
  }
};
