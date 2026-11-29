interface HeaderDecorProps {
  effectsEnabled?: boolean;
}

export function HeaderDecor({ effectsEnabled = true }: HeaderDecorProps) {
  return (
    <>
      {/* Ambient dreamy top gradient glow inside header */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-10 left-10 h-24 w-56 rounded-full bg-[#FFDCEB]/55 blur-2xl dark:bg-[#9D295B]/20" />
        <div className="absolute -top-12 left-1/2 h-24 w-80 -translate-x-1/2 rounded-full bg-[#DCEAFF]/60 blur-2xl dark:bg-[#3B5998]/22" />
        <div className="absolute -top-10 right-12 h-24 w-56 rounded-full bg-[#E8DCFF]/55 blur-2xl dark:bg-[#5E3B8C]/22" />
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
          <path
            d="M0 0H52C38 14 20 20 0 22V0Z"
            fill="url(#hdrLeftRibbon)"
            fillOpacity="0.65"
          />
          <defs>
            <linearGradient id="hdrLeftRibbon" x1="0" y1="0" x2="52" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#BFD7FF" />
              <stop offset="100%" stopColor="#F8D2E6" />
            </linearGradient>
          </defs>
          <g
            style={{ transformOrigin: '16px 10px' }}
            className={effectsEnabled ? 'animate-charm-sway-slow' : ''}
          >
            <line x1="16" y1="10" x2="16" y2="34" stroke="#99B4E2" strokeWidth="1.2" />
            <circle cx="16" cy="24" r="2.3" fill="#FFF7FA" stroke="#99B4E2" strokeWidth="1" />
            <path
              d="M16 32L18 37.5L23.5 39.5L18 41.5L16 47L14 41.5L8.5 39.5L14 37.5Z"
              fill="#DCEBFF"
              stroke="#8CA7D8"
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
            <linearGradient id="hdrRightRibbon" x1="96" y1="0" x2="44" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E0CCFF" />
              <stop offset="100%" stopColor="#BFD7FF" />
            </linearGradient>
          </defs>
          <path
            d="M96 0H44C58 14 76 20 96 22V0Z"
            fill="url(#hdrRightRibbon)"
            fillOpacity="0.65"
          />
          <g
            style={{ transformOrigin: '80px 10px' }}
            className={effectsEnabled ? 'animate-charm-sway' : ''}
          >
            <line x1="80" y1="10" x2="80" y2="35" stroke="#99B4E2" strokeWidth="1.2" />
            <circle cx="80" cy="23" r="2.2" fill="#FFF2FA" stroke="#99B4E2" strokeWidth="1" />
            <path
              d="M80 45C80 45 73 40.5 73 36C73 33.5 75 31.8 77.2 31.8C78.6 31.8 79.5 32.6 80 33.6C80.5 32.6 81.4 31.8 82.8 31.8C85 31.8 87 33.5 87 36C87 40.5 80 45 80 45Z"
              fill="#FFD9EB"
              stroke="#B88AA4"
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
            className="text-[#C6B3D9]/80 dark:text-[#6B7FB5]/75"
          />
          {/* Tiny alternating pastel pearl & sparkle droplets along the trim */}
          {Array.from({ length: 20 }, (_, i) => {
            const x = 30 + i * 60;
            const isPink = i % 3 === 0;
            const isGold = i % 3 === 1;
            const fill = isPink ? '#F9C6DC' : isGold ? '#FFF0B8' : '#C7E0FF';
            const stroke = isPink ? '#C987A7' : isGold ? '#C9AE6A' : '#85A4D8';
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
