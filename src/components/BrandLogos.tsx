import React, { useState } from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  onDark?: boolean;
}

/**
 * Official Transportes Bertolini Ltda. (TBL) mark using the user's PNG on light surfaces
 * and high-contrast vector mark on dark navy splash screens (with SVG fallback).
 */
export const TblLogo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  onDark = false,
}) => {
  const [imgError, setImgError] = useState(false);

  const dimensions =
    size === 'sm'
      ? 'h-10 w-auto'
      : size === 'lg'
        ? 'h-24 w-auto'
        : 'h-16 w-auto';

  if (!onDark && !imgError) {
    return (
      <img
        src="/assets/aistudio/image_d4952cd3.png"
        alt="TBL Transportes Bertolini Ltda."
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${dimensions} object-contain select-none ${className}`}
      />
    );
  }

  const subtitleColor = onDark ? '#e6f1fb' : '#0f1f33';
  const strokeOutline = onDark ? 'rgba(255,255,255,0.28)' : 'none';

  return (
    <svg
      viewBox="0 0 280 118"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${dimensions} select-none ${className}`}
      role="img"
      aria-label="TBL Transportes Bertolini Ltda."
    >
      <defs>
        <pattern
          id="tblStripes"
          width="8"
          height="6"
          patternUnits="userSpaceOnUse"
        >
          <rect width="8" height="3.2" fill="#2474b5" />
          <rect y="3.2" width="8" height="2.8" fill="#5daee2" />
        </pattern>
        <linearGradient id="tblOrbitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e6ba8" />
          <stop offset="55%" stopColor="#3fa5d6" />
          <stop offset="100%" stopColor="#84c356" />
        </linearGradient>
        <radialGradient id="tblCoreGrad" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#fff7d1" />
          <stop offset="70%" stopColor="#e8df9e" />
          <stop offset="100%" stopColor="#7eb852" />
        </radialGradient>
      </defs>

      {/* Stylized italic TBL block letters with horizontal corporate striping */}
      <g transform="skewX(-12) translate(22, 6)">
        {/* T */}
        <path
          d="M6 10 H62 L58 24 H39 L30 68 H14 L23 24 H2 L6 10 Z"
          fill="url(#tblStripes)"
          stroke={strokeOutline}
          strokeWidth="0.8"
        />
        {/* B */}
        <path
          d="M68 10 H112 C125 10 132 17 130 27 C128 34 123 38 117 39 C125 41 129 47 127 56 C125 65 116 68 102 68 H58 L68 10 Z M82 23 L79 34 H99 C105 34 109 32 110 28 C111 24 108 23 102 23 H82 Z M76 45 L73 56 H96 C103 56 107 54 108 50 C109 46 105 45 98 45 H76 Z"
          fill="url(#tblStripes)"
          stroke={strokeOutline}
          strokeWidth="0.8"
        />
        {/* L */}
        <path
          d="M140 10 H156 L147 54 H178 L175 68 H129 L140 10 Z"
          fill="url(#tblStripes)"
          stroke={strokeOutline}
          strokeWidth="0.8"
        />
      </g>

      {/* Stylized river oval / vortex emblem on the right */}
      <g transform="translate(212, 66)">
        <ellipse
          cx="0"
          cy="0"
          rx="52"
          ry="21"
          stroke="#7ac2e8"
          strokeWidth="2.5"
          fill="none"
          opacity="0.7"
        />
        <ellipse
          cx="0"
          cy="0"
          rx="42"
          ry="16.5"
          stroke="url(#tblOrbitGrad)"
          strokeWidth="4.5"
          fill="none"
        />
        <ellipse
          cx="0"
          cy="0"
          rx="31"
          ry="12.5"
          fill="url(#tblCoreGrad)"
          stroke="#3b823e"
          strokeWidth="2.5"
        />
      </g>

      {/* Corporate wordmark */}
      <text
        x="18"
        y="91"
        fill={subtitleColor}
        fontSize="13.5"
        fontWeight="800"
        fontStyle="italic"
        letterSpacing="0.8"
        fontFamily="'Plus Jakarta Sans', Arial, sans-serif"
      >
        TRANSPORTES
      </text>
      <text
        x="14"
        y="112"
        fill={subtitleColor}
        fontSize="21"
        fontWeight="900"
        fontStyle="italic"
        letterSpacing="0.4"
        fontFamily="'Plus Jakarta Sans', Arial, sans-serif"
      >
        BERTOLINI
      </text>
      <text
        x="136"
        y="112"
        fill={subtitleColor}
        fontSize="12.5"
        fontWeight="800"
        fontStyle="italic"
        letterSpacing="0.3"
        fontFamily="'Plus Jakarta Sans', Arial, sans-serif"
      >
        LTDA.
      </text>
    </svg>
  );
};

/**
 * Faithful vector mark of OCRIM wheat mill crest matching Page 2 and the OCRIM Belém Excel sheet.
 */
export const OcrimLogo: React.FC<{ className?: string; size?: 'sm' | 'md' }> = ({
  className = '',
  size = 'md',
}) => {
  const dim = size === 'sm' ? 'h-12 w-auto' : 'h-16 w-auto';

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${dim} select-none ${className}`}
      role="img"
      aria-label="OCRIM"
    >
      {/* OCRIM Header Wordmark */}
      <text
        x="60"
        y="17"
        textAnchor="middle"
        fill="#274060"
        fontSize="15"
        fontWeight="800"
        letterSpacing="1.6"
        fontFamily="Georgia, serif"
      >
        OCRIM
      </text>

      {/* Left Wheat Sheaf */}
      <g stroke="#9b6b43" strokeWidth="1.8" strokeLinecap="round">
        <path d="M36 96 C20 80 18 52 26 28" />
        <ellipse cx="22" cy="40" rx="3" ry="6" transform="rotate(-28 22 40)" fill="#d6a56c" />
        <ellipse cx="19" cy="54" rx="3" ry="6" transform="rotate(-18 19 54)" fill="#d6a56c" />
        <ellipse cx="20" cy="68" rx="3" ry="6" transform="rotate(-8 20 68)" fill="#d6a56c" />
        <ellipse cx="25" cy="81" rx="3" ry="6" transform="rotate(14 25 81)" fill="#d6a56c" />
        <ellipse cx="30" cy="48" rx="2.8" ry="5.5" transform="rotate(18 30 48)" fill="#e4bc87" />
        <ellipse cx="29" cy="62" rx="2.8" ry="5.5" transform="rotate(24 29 62)" fill="#e4bc87" />
      </g>

      {/* Right Wheat Sheaf */}
      <g stroke="#9b6b43" strokeWidth="1.8" strokeLinecap="round">
        <path d="M84 96 C100 80 102 52 94 28" />
        <ellipse cx="98" cy="40" rx="3" ry="6" transform="rotate(28 98 40)" fill="#d6a56c" />
        <ellipse cx="101" cy="54" rx="3" ry="6" transform="rotate(18 101 54)" fill="#d6a56c" />
        <ellipse cx="100" cy="68" rx="3" ry="6" transform="rotate(8 100 68)" fill="#d6a56c" />
        <ellipse cx="95" cy="81" rx="3" ry="6" transform="rotate(-14 95 81)" fill="#d6a56c" />
        <ellipse cx="90" cy="48" rx="2.8" ry="5.5" transform="rotate(-18 90 48)" fill="#e4bc87" />
        <ellipse cx="91" cy="62" rx="2.8" ry="5.5" transform="rotate(-24 91 62)" fill="#e4bc87" />
      </g>

      {/* Central Heraldic Shield */}
      <path
        d="M39 27 H81 V67 C81 83 70 93 60 99 C50 93 39 83 39 67 V27 Z"
        fill="#e9eff6"
        stroke="#4f6d8a"
        strokeWidth="2.5"
      />
      <path
        d="M44 32 H76 V65 C76 78 67 86 60 91 C53 86 44 78 44 65 V32 Z"
        fill="#ffffff"
        stroke="#9b6b43"
        strokeWidth="1.4"
      />

      {/* Inner Mill Tower / Wheat Emblem inside Shield */}
      <rect x="52" y="42" width="16" height="32" rx="2" fill="#d9e5f0" stroke="#4f6d8a" strokeWidth="1.4" />
      <path d="M49 42 L60 35 L71 42 Z" fill="#9b6b43" />
      <line x1="55" y1="50" x2="65" y2="50" stroke="#4f6d8a" strokeWidth="1.5" />
      <line x1="55" y1="57" x2="65" y2="57" stroke="#4f6d8a" strokeWidth="1.5" />
      <line x1="55" y1="64" x2="65" y2="64" stroke="#4f6d8a" strokeWidth="1.5" />

      {/* Bottom Ribbon Tie */}
      <path
        d="M36 96 Q60 108 84 96"
        stroke="#9b6b43"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
};
