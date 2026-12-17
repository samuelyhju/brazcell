import React, { useState } from 'react';
import { Smartphone } from 'lucide-react';

interface ProductImageRendererProps {
  imageUrl: string;
  alt: string;
  className?: string;
}

const StudioSvgArtwork: React.FC<{ variant: string; alt: string }> = ({
  variant,
  alt,
}) => {
  if (variant === 'svg:redmi-note-13') {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-[#ECEFF4] flex items-center justify-center p-6"
      >
        <svg viewBox="0 0 320 240" className="w-full h-full max-w-[260px]">
          <ellipse cx="160" cy="212" rx="74" ry="10" fill="#CBD5E1" opacity="0.7" />
          {/* Phone back & front */}
          <rect x="86" y="24" width="96" height="182" rx="16" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <rect x="94" y="34" width="42" height="54" rx="10" fill="#0F172A" />
          <circle cx="107" cy="48" r="8" fill="#334155" stroke="#64748B" strokeWidth="1.5" />
          <circle cx="107" cy="72" r="8" fill="#334155" stroke="#64748B" strokeWidth="1.5" />
          <circle cx="125" cy="59" r="5" fill="#475569" />
          <circle cx="125" cy="74" r="2.5" fill="#FDE68A" />
          {/* Front screen overlapping */}
          <rect x="138" y="30" width="98" height="180" rx="16" fill="#0F172A" stroke="#475569" strokeWidth="2" />
          <rect x="143" y="35" width="88" height="170" rx="12" fill="url(#redmiGrad)" />
          <circle cx="187" cy="43" r="2.2" fill="#0F172A" />
          <text x="187" y="102" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="700" fontFamily="Outfit, sans-serif">
            200MP
          </text>
          <text x="187" y="122" textAnchor="middle" fill="#BFDBFE" fontSize="9.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            AMOLED 120Hz · 5G
          </text>
          <defs>
            <linearGradient id="redmiGrad" x1="143" y1="35" x2="231" y2="205" gradientUnits="userSpaceOnUse">
              <stop stopColor="#0F172A" />
              <stop offset="0.55" stopColor="#1E3A8A" />
              <stop offset="1" stopColor="#1E54D7" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    );
  }

  if (variant === 'svg:macbook-air') {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-[#ECEFF4] flex items-center justify-center p-6"
      >
        <svg viewBox="0 0 320 240" className="w-full h-full max-w-[270px]">
          <ellipse cx="160" cy="202" rx="115" ry="9" fill="#CBD5E1" opacity="0.75" />
          {/* Display Lid */}
          <rect x="54" y="42" width="212" height="134" rx="10" fill="#1E293B" stroke="#94A3B8" strokeWidth="2.5" />
          <rect x="61" y="49" width="198" height="120" rx="5" fill="url(#macGrad)" />
          <rect x="148" y="49" width="24" height="5" rx="2" fill="#0F172A" />
          {/* Subtle screen window */}
          <rect x="86" y="72" width="148" height="76" rx="6" fill="#0F172A" opacity="0.55" stroke="#60A5FA" strokeWidth="0.8" />
          <text x="160" y="106" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="700" fontFamily="Outfit, sans-serif">
            MacBook Air M1
          </text>
          <text x="160" y="124" textAnchor="middle" fill="#93C5FD" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            Retina 13,3" · 256GB SSD
          </text>
          {/* Aluminum Base */}
          <path d="M30 178H290L278 194H42L30 178Z" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="132" y="178" width="56" height="4" rx="2" fill="#94A3B8" />
          <defs>
            <linearGradient id="macGrad" x1="61" y1="49" x2="259" y2="169" gradientUnits="userSpaceOnUse">
              <stop stopColor="#0F172A" />
              <stop offset="1" stopColor="#1E40AF" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    );
  }

  if (variant === 'svg:pc-office') {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-[#ECEFF4] flex items-center justify-center p-6"
      >
        <svg viewBox="0 0 320 240" className="w-full h-full max-w-[260px]">
          <ellipse cx="160" cy="208" rx="95" ry="9" fill="#CBD5E1" opacity="0.7" />
          {/* Tower Chassis */}
          <rect x="92" y="34" width="90" height="166" rx="8" fill="#171C26" stroke="#334155" strokeWidth="2" />
          <rect x="102" y="46" width="70" height="20" rx="3" fill="#0F131A" />
          <rect x="102" y="74" width="70" height="72" rx="4" fill="#1E293B" />
          {/* Cooling Mesh lines */}
          <line x1="110" y1="88" x2="164" y2="88" stroke="#334155" strokeWidth="2" />
          <line x1="110" y1="98" x2="164" y2="98" stroke="#334155" strokeWidth="2" />
          <line x1="110" y1="108" x2="164" y2="108" stroke="#334155" strokeWidth="2" />
          <line x1="110" y1="118" x2="164" y2="118" stroke="#334155" strokeWidth="2" />
          {/* Power Button Blue Ring */}
          <circle cx="137" cy="172" r="7" fill="#0F131A" stroke="#1E54D7" strokeWidth="2.5" />
          {/* Keyboard & Mouse silhouette beside tower */}
          <rect x="192" y="156" width="68" height="44" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="226" y="176" textAnchor="middle" fill="#0F172A" fontSize="10.5" fontWeight="700" fontFamily="Outfit, sans-serif">
            CORE i5
          </text>
          <text x="226" y="190" textAnchor="middle" fill="#1E54D7" fontSize="8.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            16GB · 512GB
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className="w-full h-full bg-[#ECEFF4] flex items-center justify-center p-6"
    >
      <svg viewBox="0 0 320 240" className="w-full h-full max-w-[260px]">
        <ellipse cx="160" cy="204" rx="95" ry="9" fill="#CBD5E1" opacity="0.7" />
        {/* 25W Turbo Charger */}
        <rect x="64" y="68" width="76" height="92" rx="12" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
        <rect x="86" y="160" width="8" height="22" rx="2" fill="#94A3B8" />
        <rect x="110" y="160" width="8" height="22" rx="2" fill="#94A3B8" />
        <text x="102" y="114" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700" fontFamily="Outfit, sans-serif">
          25W
        </text>
        <text x="102" y="130" textAnchor="middle" fill="#93C5FD" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
          USB-C PD
        </text>
        {/* TWS Charging Case + Earbuds */}
        <rect x="164" y="92" width="90" height="82" rx="20" fill="#0F172A" stroke="#334155" strokeWidth="2" />
        <line x1="166" y1="124" x2="252" y2="124" stroke="#334155" strokeWidth="1.5" />
        <circle cx="209" cy="144" r="3" fill="#1E54D7" />
        <rect x="182" y="54" width="18" height="34" rx="9" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
        <rect x="218" y="54" width="18" height="34" rx="9" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
      </svg>
    </div>
  );
};

export const ProductImageRenderer: React.FC<ProductImageRendererProps> = ({
  imageUrl,
  alt,
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);

  if (imageUrl.startsWith('svg:')) {
    return <StudioSvgArtwork variant={imageUrl} alt={alt} />;
  }

  if (hasError || !imageUrl) {
    return (
      <div className="w-full h-full bg-[#ECEFF4] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-xl bg-white border border-[#E2E7F0] flex items-center justify-center mb-2 text-[#1E54D7]">
          <Smartphone className="w-6 h-6" />
        </div>
        <span className="text-xs font-medium text-[#475569] line-clamp-2 max-w-[180px]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};
