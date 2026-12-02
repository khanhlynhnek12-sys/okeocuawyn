import { memo, useEffect, useState } from 'react';
import { DARK_MODE_FRAME_BG_URL } from '../types/theme';

interface DarkFloralBackdropProps {
  enabled?: boolean;
  opacity?: number;
}

export const DarkFloralBackdrop = memo(function DarkFloralBackdrop({
  enabled = true,
  opacity = 0.78,
}: DarkFloralBackdropProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Base Dark Mode Burgundy Floral Image with gentle floral sway */}
      {!imgError && (
        <img
          src={DARK_MODE_FRAME_BG_URL}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          style={{ opacity: Math.min(1, Math.max(0.3, opacity)) }}
          className={`h-full w-full object-cover object-center will-change-transform motion-reduce:animate-none ${
            enabled ? 'animate-bg-flower-sway' : 'scale-110'
          }`}
        />
      )}

      {/* Atmospheric Dark Burgundy Veil keeping UI crisp */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#160B11]/45 via-[#130C12]/40 to-[#140A10]/60" />

      {/* Top Waving Organza / Silk Ribbons */}
      <svg
        viewBox="0 0 1440 260"
        fill="none"
        preserveAspectRatio="none"
        className={`absolute -top-6 -left-10 h-44 w-[112%] opacity-80 sm:h-56 will-change-transform ${
          enabled ? 'animate-ribbon-wave-a' : ''
        }`}
      >
        <defs>
          <linearGradient id="darkRibbonTop1" x1="0%" y1="0%" x2="100%" y2="40%">
            <stop offset="0%" stopColor="#7F1D3A" stopOpacity="0.58" />
            <stop offset="45%" stopColor="#9F2248" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#4C0F24" stopOpacity="0.06" />
          </linearGradient>
          <linearGradient id="darkRibbonTop2" x1="15%" y1="0%" x2="90%" y2="80%">
            <stop offset="0%" stopColor="#BE3862" stopOpacity="0.42" />
            <stop offset="55%" stopColor="#881D3F" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#2A0915" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-60 40 C 160 155, 340 -10, 560 95 C 780 200, 1020 20, 1280 85 C 1380 110, 1450 85, 1500 60 L 1500 -20 L -60 -20 Z"
          fill="url(#darkRibbonTop1)"
        />
        <path
          d="M-60 88 C 190 190, 390 35, 620 125 C 830 208, 1060 55, 1340 118 C 1410 134, 1465 115, 1500 95"
          stroke="#E58CA8"
          strokeOpacity="0.35"
          strokeWidth="2.2"
        />
        <path
          d="M-40 18 C 200 130, 420 10, 680 108 C 910 192, 1140 35, 1480 92"
          stroke="url(#darkRibbonTop2)"
          strokeWidth="36"
          strokeLinecap="round"
        />
      </svg>

      {/* Bottom Counter-Waving Organza Ribbons */}
      <svg
        viewBox="0 0 1440 260"
        fill="none"
        preserveAspectRatio="none"
        className={`absolute -bottom-6 -right-10 h-44 w-[112%] opacity-85 sm:h-56 will-change-transform ${
          enabled ? 'animate-ribbon-wave-b' : ''
        }`}
      >
        <defs>
          <linearGradient id="darkRibbonBot1" x1="100%" y1="100%" x2="0%" y2="20%">
            <stop offset="0%" stopColor="#7F1D3A" stopOpacity="0.62" />
            <stop offset="50%" stopColor="#9F2248" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#4C0F24" stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id="darkRibbonBot2" x1="90%" y1="100%" x2="10%" y2="0%">
            <stop offset="0%" stopColor="#D65079" stopOpacity="0.38" />
            <stop offset="55%" stopColor="#881D3F" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#2A0915" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-60 200 C 180 120, 400 230, 640 145 C 880 60, 1120 205, 1500 120 L 1500 280 L -60 280 Z"
          fill="url(#darkRibbonBot1)"
        />
        <path
          d="M-60 175 C 190 95, 420 205, 670 122 C 910 42, 1160 185, 1500 95"
          stroke="#F0A3BC"
          strokeOpacity="0.32"
          strokeWidth="2"
        />
        <path
          d="M-30 222 C 240 135, 470 235, 740 148 C 990 68, 1210 198, 1490 135"
          stroke="url(#darkRibbonBot2)"
          strokeWidth="32"
          strokeLinecap="round"
        />
      </svg>

      {/* Trembling Burgundy Blossoms & Leaves Overlay */}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        className={`absolute top-14 right-4 h-24 w-24 opacity-65 sm:right-10 sm:h-32 sm:w-32 will-change-transform ${
          enabled ? 'animate-flower-tremble' : ''
        }`}
      >
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <g key={`tr-${angle}`} transform={`rotate(${angle} 60 60)`}>
            <path
              d="M60 14 C69 14, 75 26, 70 42 C67 51, 63 56, 60 56 C57 56, 53 51, 50 42 C45 26, 51 14, 60 14 Z"
              fill="#7F1D3A"
              fillOpacity="0.72"
            />
            <path
              d="M60 22 C65 22, 69 30, 66 42 C64 48, 62 52, 60 52 C58 52, 56 48, 54 42 C51 30, 55 22, 60 22 Z"
              fill="#BE3862"
              fillOpacity="0.45"
            />
          </g>
        ))}
        <circle cx="60" cy="60" r="8" fill="#4C0F24" />
        <circle cx="60" cy="60" r="3.5" fill="#F9A8D4" fillOpacity="0.7" />
      </svg>

      <svg
        viewBox="0 0 120 120"
        fill="none"
        style={{ animationDelay: '-1.7s' }}
        className={`absolute bottom-14 left-3 h-24 w-24 opacity-60 sm:left-10 sm:h-32 sm:w-32 will-change-transform ${
          enabled ? 'animate-flower-tremble' : ''
        }`}
      >
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <g key={`bl-${angle}`} transform={`rotate(${angle} 60 60)`}>
            <path
              d="M60 14 C69 14, 75 26, 70 42 C67 51, 63 56, 60 56 C57 56, 53 51, 50 42 C45 26, 51 14, 60 14 Z"
              fill="#7F1D3A"
              fillOpacity="0.72"
            />
            <path
              d="M60 22 C65 22, 69 30, 66 42 C64 48, 62 52, 60 52 C58 52, 56 48, 54 42 C51 30, 55 22, 60 22 Z"
              fill="#BE3862"
              fillOpacity="0.45"
            />
          </g>
        ))}
        <circle cx="60" cy="60" r="8" fill="#4C0F24" />
        <circle cx="60" cy="60" r="3.5" fill="#F9A8D4" fillOpacity="0.7" />
      </svg>

      {/* Trembling Accent Sprigs & Drifting Wine Petals */}
      <svg
        viewBox="0 0 60 60"
        fill="none"
        className={`absolute top-[28%] left-[5%] h-10 w-10 opacity-65 will-change-transform ${
          enabled ? 'animate-leaf-flutter-a' : ''
        }`}
      >
        <path
          d="M14 46 C18 28, 30 16, 48 10 C42 28, 32 40, 14 46 Z"
          fill="#6B1730"
          fillOpacity="0.72"
          stroke="#C26A85"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
      </svg>

      <svg
        viewBox="0 0 60 60"
        fill="none"
        className={`absolute right-[6%] bottom-[30%] h-11 w-11 -scale-x-100 opacity-65 will-change-transform ${
          enabled ? 'animate-leaf-flutter-b' : ''
        }`}
      >
        <path
          d="M14 46 C18 28, 30 16, 48 10 C42 28, 32 40, 14 46 Z"
          fill="#6B1730"
          fillOpacity="0.72"
          stroke="#C26A85"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
      </svg>

      {/* Delicate Drifting Burgundy Petals */}
      <svg
        viewBox="0 0 32 32"
        fill="none"
        style={{ animationDuration: '14s' }}
        className={`absolute top-[22%] right-[18%] h-6 w-6 opacity-60 will-change-transform ${
          enabled ? 'animate-petal-glide-a' : ''
        }`}
      >
        <path
          d="M16 4 C22 6, 25 13, 22 20 C20 26, 15 28, 12 27 C8 25, 7 18, 9 11 C11 6, 13 4, 16 4 Z"
          fill="#A92A50"
          fillOpacity="0.75"
        />
      </svg>
      <svg
        viewBox="0 0 32 32"
        fill="none"
        style={{ animationDuration: '16s', animationDelay: '-5s' }}
        className={`absolute bottom-[26%] left-[18%] h-5 w-5 opacity-55 will-change-transform ${
          enabled ? 'animate-petal-glide-b' : ''
        }`}
      >
        <path
          d="M16 4 C22 6, 25 13, 22 20 C20 26, 15 28, 12 27 C8 25, 7 18, 9 11 C11 6, 13 4, 16 4 Z"
          fill="#BE3862"
          fillOpacity="0.7"
        />
      </svg>
    </div>
  );
});
