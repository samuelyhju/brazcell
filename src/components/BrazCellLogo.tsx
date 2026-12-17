import React from 'react';

interface BrazCellLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

export const BrazCellLogo: React.FC<BrazCellLogoProps> = ({
  variant = 'light',
  size = 'md',
}) => {
  const iconDimensions =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize =
    size === 'sm'
      ? 'text-lg'
      : size === 'lg'
        ? 'text-2xl'
        : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      {/* Vector icon inspired directly by the Braz Cell storefront sign */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconDimensions} shrink-0`}
        aria-hidden="true"
      >
        <rect
          x="10"
          y="6"
          width="36"
          height="52"
          rx="7"
          transform="rotate(-14 28 32)"
          fill="#1E54D7"
          stroke={variant === 'dark' ? '#FFFFFF' : '#0F172A'}
          strokeWidth="2.5"
        />
        <rect
          x="16"
          y="15"
          width="24"
          height="34"
          rx="3"
          transform="rotate(-14 28 32)"
          fill={variant === 'dark' ? '#0F131A' : '#FFFFFF'}
        />
        {/* Crossed precision tools inside phone */}
        <path
          d="M21 27L35 37M35 27L21 37"
          stroke="#1E54D7"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="21" cy="27" r="2.2" fill="#2B66F6" />
        <circle cx="35" cy="37" r="2.2" fill="#2B66F6" />
        {/* Signal arcs on top right */}
        <path
          d="M47 16C51 17 54 20 55 24"
          stroke="#2B66F6"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M48 10C55 11.5 59.5 16.5 61 23"
          stroke={variant === 'dark' ? '#93C5FD' : '#1E54D7'}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>

      <span
        className={`font-display font-extrabold tracking-tight ${textSize} ${
          variant === 'dark' ? 'text-white' : 'text-[#0F172A]'
        }`}
      >
        BRAZ <span className="text-[#1E54D7]">CELL</span>
      </span>
    </span>
  );
};
