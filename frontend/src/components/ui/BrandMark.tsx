import React from 'react';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 36, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="VerdantPulse Logo"
    >
      <rect width="40" height="40" rx="12" fill="#123C2C" />
      <path
        d="M11 26.5C11 19.5 16.5 13 26.5 12C26.5 21 21 26.5 11 26.5Z"
        fill="#23865B"
      />
      <path
        d="M11 26.5C15.5 22 20 18.5 25.5 15"
        stroke="#DDF1E2"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M8 29.5H15L18 24.5L21.5 31L25 26H32"
        stroke="#48A66A"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
