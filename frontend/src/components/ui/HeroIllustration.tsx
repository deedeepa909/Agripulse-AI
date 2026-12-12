import React from 'react';

export const HeroIllustration: React.FC = () => {
  return (
    <svg
      viewBox="0 0 520 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-auto w-full drop-shadow-sm"
      aria-label="Agricultural market analytics visual"
    >
      {/* Background Card */}
      <rect x="16" y="16" width="488" height="348" rx="28" fill="#FFFFFF" stroke="#DDF1E2" strokeWidth="2" />
      <rect x="36" y="36" width="448" height="308" rx="20" fill="#F2F8F2" />

      {/* Rolling terraced green hills */}
      <path
        d="M36 250C115 215 190 265 275 232C350 202 415 225 484 198V344H36V250Z"
        fill="#DDF1E2"
      />
      <path
        d="M36 282C130 250 220 295 315 262C385 238 438 258 484 242V344H36V282Z"
        fill="#8BAF91"
        fillOpacity="0.45"
      />
      <path
        d="M36 310C150 288 265 322 365 292C418 276 452 290 484 282V344H36V310Z"
        fill="#23865B"
        fillOpacity="0.22"
      />

      {/* Analytical Grid Lines */}
      <line x1="68" y1="90" x2="452" y2="90" stroke="#8BAF91" strokeOpacity="0.25" strokeDasharray="4 4" />
      <line x1="68" y1="140" x2="452" y2="140" stroke="#8BAF91" strokeOpacity="0.25" strokeDasharray="4 4" />
      <line x1="68" y1="190" x2="452" y2="190" stroke="#8BAF91" strokeOpacity="0.25" strokeDasharray="4 4" />

      {/* Mandi Arrival Bars */}
      <rect x="86" y="168" width="22" height="58" rx="6" fill="#8BAF91" fillOpacity="0.6" />
      <rect x="134" y="148" width="22" height="78" rx="6" fill="#48A66A" fillOpacity="0.7" />
      <rect x="182" y="158" width="22" height="68" rx="6" fill="#8BAF91" fillOpacity="0.6" />
      <rect x="230" y="128" width="22" height="98" rx="6" fill="#23865B" fillOpacity="0.8" />
      <rect x="278" y="140" width="22" height="86" rx="6" fill="#48A66A" fillOpacity="0.75" />
      <rect x="326" y="112" width="22" height="114" rx="6" fill="#185C43" />
      <rect x="374" y="124" width="22" height="102" rx="6" fill="#23865B" />

      {/* Price Pulse Curve */}
      <path
        d="M78 164C112 154 140 132 178 142C216 152 246 106 286 112C326 118 354 88 398 92C418 94 434 84 446 76"
        stroke="#123C2C"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="178" cy="142" r="5" fill="#FFFFFF" stroke="#123C2C" strokeWidth="3" />
      <circle cx="286" cy="112" r="5" fill="#FFFFFF" stroke="#123C2C" strokeWidth="3" />
      <circle cx="398" cy="92" r="6" fill="#48A66A" stroke="#123C2C" strokeWidth="3" />

      {/* Floating Crop Leaf Emblem */}
      <g transform="translate(64, 52)">
        <rect width="128" height="34" rx="17" fill="#123C2C" />
        <circle cx="18" cy="17" r="6" fill="#48A66A" />
        <rect x="32" y="13" width="76" height="8" rx="4" fill="#DDF1E2" />
      </g>

      {/* Floating Price Callout */}
      <g transform="translate(332, 48)">
        <rect width="132" height="42" rx="14" fill="#FFFFFF" stroke="#8BAF91" strokeOpacity="0.5" />
        <circle cx="22" cy="21" r="8" fill="#DDF1E2" />
        <path d="M19 21L21.5 23.5L25.5 18.5" stroke="#185C43" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="38" y="13" width="52" height="6" rx="3" fill="#123C2C" />
        <rect x="38" y="24" width="74" height="5" rx="2.5" fill="#48A66A" />
      </g>
    </svg>
  );
};
