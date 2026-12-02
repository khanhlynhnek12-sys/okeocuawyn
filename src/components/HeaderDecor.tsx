import { useId } from 'react';

interface HeaderDecorProps {
  effectsEnabled?: boolean;
  isDarkMode?: boolean;
}

export function HeaderDecor({
  effectsEnabled = true,
  isDarkMode = false,
}: HeaderDecorProps) {
  const uid = useId();
  const modeKey = isDarkMode ? `d-${uid}` : `l-${uid}`;
  const cordStroke = isDarkMode ? '#B85470' : '#99B4E2';

  return (
    <>
      {/* Ambient dreamy top gradient glow inside header */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-10 left-10 h-24 w-56 rounded-full bg-[#FFDCEB]/55 blur-2xl dark:bg-[#8E1D3D]/26" />
        <div className="absolute -top-12 left-1/2 h-24 w-80 -translate-x-1/2 rounded-full bg-[#DCEAFF]/60 blur-2xl dark:bg-[#5E1128]/24" />
        <div className="absolute -top-10 right-12 h-24 w-56 rounded-full bg-[#E8DCFF]/55 blur-2xl dark:bg-[#491224]/26" />
      </div>

      {/* Left corner mini satin bow & hanging star-pearl charm */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 hidden h-full w-24 overflow-hidden xl:block"
      >
        <svg
          viewBox="0 0 96 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id={`hdrLeftRibbon-${modeKey}`} x1="0" y1="0" x2="52" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={isDarkMode ? '#871835' : '#BFD7FF'} />
              <stop offset="100%" stopColor={isDarkMode ? '#3A0918' : '#F8D2E6'} />
            </linearGradient>
          </defs>
          <path
            d="M0 0H52C38 14 20 20 0 22V0Z"
            fill={`url(#hdrLeftRibbon-${modeKey})`}
            fillOpacity={isDarkMode ? '0.85' : '0.65'}
          />
          <g
            style={{ transformOrigin: '16px 10px' }}
            className={effectsEnabled ? 'animate-charm-sway-slow' : ''}
          >
            <line x1="16" y1="10" x2="16" y2="34" stroke={cordStroke} strokeWidth="1.2" />
            <circle
              cx="16"
              cy="24"
              r="2.3"
              fill={isDarkMode ? '#FFE4ED' : '#FFF7FA'}
              stroke={cordStroke}
              strokeWidth="1"
            />
            <path
              d="M16 32L18 37.5L23.5 39.5L18 41.5L16 47L14 41.5L8.5 39.5L14 37.5Z"
              fill={isDarkMode ? '#8E1B3A' : '#DCEBFF'}
              stroke={isDarkMode ? '#E4A8BA' : '#8CA7D8'}
              strokeWidth="1.1"
            />
          </g>
        </svg>
      </div>

      {/* Right corner mini satin bow & hanging heart-crystal charm */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 hidden h-full w-24 overflow-hidden xl:block"
      >
        <svg
          viewBox="0 0 96 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id={`hdrRightRibbon-${modeKey}`} x1="96" y1="0" x2="44" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={isDarkMode ? '#871835' : '#E0CCFF'} />
              <stop offset="100%" stopColor={isDarkMode ? '#3A0918' : '#BFD7FF'} />
            </linearGradient>
          </defs>
          <path
            d="M96 0H44C58 14 76 20 96 22V0Z"
            fill={`url(#hdrRightRibbon-${modeKey})`}
            fillOpacity={isDarkMode ? '0.85' : '0.65'}
          />
          <g
            style={{ transformOrigin: '80px 10px' }}
            className={effectsEnabled ? 'animate-charm-sway' : ''}
          >
            <line x1="80" y1="10" x2="80" y2="35" stroke={cordStroke} strokeWidth="1.2" />
            <circle
              cx="80"
              cy="23"
              r="2.2"
              fill={isDarkMode ? '#FFE4ED' : '#FFF2FA'}
              stroke={cordStroke}
              strokeWidth="1"
            />
            <path
              d="M80 45C80 45 73 40.5 73 36C73 33.5 75 31.8 77.2 31.8C78.6 31.8 79.5 32.6 80 33.6C80.5 32.6 81.4 31.8 82.8 31.8C85 31.8 87 33.5 87 36C87 40.5 80 45 80 45Z"
              fill={isDarkMode ? '#7A132C' : '#FFD9EB'}
              stroke={isDarkMode ? '#E4A8BA' : '#B88AA4'}
              strokeWidth="1.1"
            />
          </g>
        </svg>
      </div>

      {/* Bottom delicate scalloped lace + twinkling pearl garland trim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 -bottom-[9px] left-0 z-20 flex justify-center overflow-hidden"
      >
        <svg
          viewBox="0 0 1200 18"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-[14px] w-full min-w-[720px]"
        >
          {/* Scalloped lace curve */}
          <path
            d="M0 2 Q 30 13 60 2 T 120 2 T 180 2 T 240 2 T 300 2 T 360 2 T 420 2 T 480 2 T 540 2 T 600 2 T 660 2 T 720 2 T 780 2 T 840 2 T 900 2 T 960 2 T 1020 2 T 1080 2 T 1140 2 T 1200 2"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeDasharray="2 4"
            className="text-[#C6B3D9]/80 dark:text-[#A4425E]/80"
          />
          {/* Tiny alternating pearl & sparkle droplets along the trim */}
          {Array.from({ length: 20 }, (_, i) => {
            const x = 30 + i * 60;
            const isFirst = i % 3 === 0;
            const isSecond = i % 3 === 1;
            const fill = isDarkMode
              ? isFirst
                ? '#9E1D3B'
                : isSecond
                  ? '#F5E4EB'
                  : '#5E1126'
              : isFirst
                ? '#F9C6DC'
                : isSecond
                  ? '#FFF0B8'
                  : '#C7E0FF';
            const stroke = isDarkMode
              ? isFirst
                ? '#E5A3B7'
                : isSecond
                  ? '#A84863'
                  : '#D17892'
              : isFirst
                ? '#C987A7'
                : isSecond
                  ? '#C9AE6A'
                  : '#85A4D8';
            return (
              <circle
                key={i}
                cx={x}
                cy={8.5}
                r={2.5}
                fill={fill}
                stroke={stroke}
                strokeWidth="0.9"
                style={{
                  transformOrigin: `${x}px 8.5px`,
                  animationDelay: effectsEnabled ? `${(i % 6) * 0.28}s` : undefined,
                }}
                className={effectsEnabled ? 'animate-garland-bead' : ''}
              />
            );
          })}
        </svg>
      </div>
    </>
  );
}
