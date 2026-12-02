import { useId } from 'react';

interface CoquetteCornerDecorProps {
  enabled?: boolean;
  seed?: number;
}

export function CoquetteCornerDecor({
  enabled = true,
  seed = 0,
}: CoquetteCornerDecorProps) {
  const uid = useId();
  const bowGradientId = `bowSat-${uid}`;
  const delayA = `-${((seed * 0.55) % 2.4).toFixed(2)}s`;
  const delayB = `-${(((seed + 1) * 0.65) % 2.8).toFixed(2)}s`;
  const delayC = `-${(((seed + 2) * 0.48) % 2.1).toFixed(2)}s`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 select-none"
    >
      {/* Top-Left: Black scalloped lace trim + Burgundy satin bow + swinging silver-rimmed heart charm */}
      <div
        className={`absolute -top-3.5 -left-3 h-14 w-16 will-change-transform motion-reduce:animate-none ${
          enabled ? 'animate-card-bow-tremble' : ''
        }`}
        style={{ animationDelay: delayA }}
      >
        <svg
          viewBox="0 0 88 78"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(32,8,14,0.28)]"
        >
          <defs>
            <linearGradient id={bowGradientId} x1="12" y1="8" x2="72" y2="50" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8F1D32" />
              <stop offset="50%" stopColor="#640E1F" />
              <stop offset="100%" stopColor="#3B0611" />
            </linearGradient>
          </defs>

          {/* Black lace corner doily */}
          <path
            d="M4 4C22 2 44 10 52 24C44 26 42 35 35 39C28 43 21 37 16 44C10 38 4 22 4 4Z"
            className="fill-[#1C1418] stroke-[#4A3842] dark:fill-[#110B0F] dark:stroke-[#7F6472]"
            strokeWidth="1"
            strokeDasharray="2.2 2"
          />
          <circle cx="14" cy="14" r="2.2" className="fill-[#FDF6F7]/70 dark:fill-[#2B1F2E]" />
          <circle cx="24" cy="12" r="1.8" className="fill-[#FDF6F7]/70 dark:fill-[#2B1F2E]" />
          <circle cx="13" cy="24" r="1.8" className="fill-[#FDF6F7]/70 dark:fill-[#2B1F2E]" />

          {/* Ribbon tails */}
          <path
            d="M36 27C31 39 27 49 23 58L30 54L33 61C37 49 39 38 41 28Z"
            fill={`url(#${bowGradientId})`}
            stroke="#2E050D"
            strokeWidth="0.9"
          />
          <path
            d="M44 27C50 38 56 47 62 56L54 53L52 60C47 49 43 38 40 28Z"
            fill={`url(#${bowGradientId})`}
            stroke="#2E050D"
            strokeWidth="0.9"
          />

          {/* Left & Right satin loops */}
          <path
            d="M39 24C25 11 10 13 11 23C12 31 27 32 39 27Z"
            fill={`url(#${bowGradientId})`}
            stroke="#2E050D"
            strokeWidth="0.9"
          />
          <path
            d="M42 24C56 10 70 13 69 23C68 31 53 32 41 27Z"
            fill={`url(#${bowGradientId})`}
            stroke="#2E050D"
            strokeWidth="0.9"
          />
          <path
            d="M17 20C24 18 31 20 36 24"
            stroke="#C74B63"
            strokeOpacity="0.65"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M63 20C56 18 49 20 44 24"
            stroke="#C74B63"
            strokeOpacity="0.65"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Center knot */}
          <rect
            x="36"
            y="20"
            width="9"
            height="9"
            rx="3.2"
            fill="#560A19"
            stroke="#2E050D"
            strokeWidth="0.9"
          />

          {/* Swinging Silver-Rimmed Burgundy Heart Charm */}
          <g
            style={{ transformOrigin: '40.5px 30px', animationDelay: delayB }}
            className={enabled ? 'animate-card-charm-tremble motion-reduce:animate-none' : ''}
          >
            <circle cx="40.5" cy="30.5" r="2.1" fill="none" stroke="#D4D4D8" strokeWidth="1.2" />
            <path
              d="M40.5 46.5C40.5 46.5 32 41.2 32 36.2C32 33.8 34 32.1 36.3 32.1C38 32.1 39.5 33.1 40.5 34.4C41.5 33.1 43 32.1 44.7 32.1C47 32.1 49 33.8 49 36.2C49 41.2 40.5 46.5 40.5 46.5Z"
              fill="#6E0F23"
              stroke="#E4E4E7"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M35.2 35.3C35.7 34.3 36.7 34.1 37.5 34.5"
              stroke="#FDA4AF"
              strokeOpacity="0.85"
              strokeWidth="1"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>

      {/* Top-Right: Twin glossy burgundy cherries with ribbon + delicate butterfly + doodle star/heart */}
      <div className="absolute -top-3.5 -right-2.5 flex items-start gap-0.5">
        {/* Delicate monochrome sketch butterfly */}
        <div
          className={`mt-1.5 h-8 w-8 will-change-transform motion-reduce:animate-none ${
            enabled ? 'animate-card-butterfly-tremble' : ''
          }`}
          style={{ animationDelay: delayC }}
        >
          <svg
            viewBox="0 0 48 44"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-full w-full text-[#291E22] dark:text-[#EAD8E0]"
          >
            {/* Left wings */}
            <path
              d="M23 21C16 11 5 9 4 17C3 23 12 26 22 23Z"
              className="fill-[#FAF5F2]/95 dark:fill-[#2D212D]/95"
              stroke="currentColor"
              strokeWidth="1.25"
            />
            <path
              d="M22 24C14 25 8 30 11 35C14 39 20 34 23 26Z"
              className="fill-[#FAF5F2]/95 dark:fill-[#2D212D]/95"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            {/* Right wings */}
            <path
              d="M25 21C32 11 43 9 44 17C45 23 36 26 26 23Z"
              className="fill-[#FAF5F2]/95 dark:fill-[#2D212D]/95"
              stroke="currentColor"
              strokeWidth="1.25"
            />
            <path
              d="M26 24C34 25 40 30 37 35C34 39 28 34 25 26Z"
              className="fill-[#FAF5F2]/95 dark:fill-[#2D212D]/95"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            {/* Wing vein filigree */}
            <path d="M11 16L20 21M9 20L19 22M37 16L28 21M39 20L29 22" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.65" />
            {/* Body & antennae */}
            <ellipse cx="24" cy="23.5" rx="1.4" ry="6.5" fill="currentColor" />
            <path d="M23.5 17C22 13 20 12 18.5 12M24.5 17C26 13 28 12 29.5 12" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
          </svg>
        </div>

        {/* Twin Burgundy Cherries tied with bow */}
        <div
          className={`h-12 w-11 will-change-transform motion-reduce:animate-none ${
            enabled ? 'animate-card-cherry-tremble' : ''
          }`}
          style={{ animationDelay: delayA }}
        >
          <svg
            viewBox="0 0 56 62"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(32,8,14,0.28)]"
          >
            {/* Stems */}
            <path
              d="M31 8C27 17 21 26 17 36M31 8C33 18 37 28 40 37"
              stroke="#5A4E37"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {/* Dainty burgundy stem ribbon bow */}
            <path
              d="M30 13C24 9 19 10 20 14C21 17 26 16 30 14ZM30 13C36 9 41 10 40 14C39 17 34 16 30 14Z"
              fill="#7A1326"
              stroke="#3B0611"
              strokeWidth="0.7"
            />
            <path d="M29 15L25 24M31 15L35 24" stroke="#7A1326" strokeWidth="1.6" strokeLinecap="round" />
            {/* Left cherry */}
            <circle cx="16.5" cy="43" r="9.5" fill="#5D0A19" stroke="#2D040C" strokeWidth="0.9" />
            <ellipse cx="13.5" cy="39.5" rx="2.8" ry="1.8" transform="rotate(-28 13.5 39.5)" fill="#FFE4E6" fillOpacity="0.55" />
            {/* Right cherry */}
            <circle cx="39.5" cy="44" r="9.5" fill="#700D20" stroke="#2D040C" strokeWidth="0.9" />
            <ellipse cx="36.2" cy="40.5" rx="2.8" ry="1.8" transform="rotate(-28 36.2 40.5)" fill="#FFE4E6" fillOpacity="0.6" />
          </svg>
        </div>
      </div>

      {/* Bottom-Right: Scalloped cream-lace burgundy velvet heart + tiny stitched bow + doodle heart */}
      <div
        className={`absolute -right-2 -bottom-2.5 h-11 w-14 will-change-transform motion-reduce:animate-none ${
          enabled ? 'animate-card-heart-tremble' : ''
        }`}
        style={{ animationDelay: delayB }}
      >
        <svg
          viewBox="0 0 72 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(32,8,14,0.22)]"
        >
          {/* Hand-drawn doodle star */}
          <path
            d="M11 26L12.7 29.8L16.8 30.2L13.7 32.8L14.7 36.8L11 34.6L7.3 36.8L8.3 32.8L5.2 30.2L9.3 29.8Z"
            className="fill-[#2A1D21] dark:fill-[#F3D8E4]"
          />
          {/* Tiny sketch heart */}
          <path
            d="M17 17C17 17 13.5 14.7 13.5 12.6C13.5 11.4 14.5 10.6 15.5 10.6C16.2 10.6 16.7 11.1 17 11.7C17.3 11.1 17.8 10.6 18.5 10.6C19.5 10.6 20.5 11.4 20.5 12.6C20.5 14.7 17 17 17 17Z"
            className="stroke-[#7A1326] dark:stroke-[#FDA4AF]"
            strokeWidth="1.2"
          />

          {/* Scalloped lace border behind velvet heart */}
          <path
            d="M44 48C44 48 25 36.5 25 23.5C25 17.2 29.8 12.5 35.8 12.5C39.6 12.5 42.3 14.5 44 17.4C45.7 14.5 48.4 12.5 52.2 12.5C58.2 12.5 63 17.2 63 23.5C63 36.5 44 48 44 48Z"
            fill="#F4EDE8"
            stroke="#D6C6BD"
            strokeWidth="2.4"
            strokeDasharray="2.5 2.2"
            strokeLinejoin="round"
          />
          {/* Burgundy velvet heart */}
          <path
            d="M44 44.5C44 44.5 28 34.8 28 24C28 19 31.8 15.2 36.5 15.2C39.8 15.2 42.3 17 44 19.6C45.7 17 48.2 15.2 51.5 15.2C56.2 15.2 60 19 60 24C60 34.8 44 44.5 44 44.5Z"
            fill="#660E1F"
            stroke="#420712"
            strokeWidth="0.9"
          />
          {/* Cream center mini bow */}
          <path
            d="M44 25C39.5 21.5 36.5 22.5 37 25.5C37.5 28 41 27.5 44 26ZM44 25C48.5 21.5 51.5 22.5 51 25.5C50.5 28 47 27.5 44 26Z"
            fill="#F7F1EB"
            stroke="#C7B6AC"
            strokeWidth="0.7"
          />
          <path d="M43.2 26.5L40.5 32.5M44.8 26.5L47.5 32.5" stroke="#F7F1EB" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="44" cy="25.5" r="1.6" fill="#EFE4DB" stroke="#C7B6AC" strokeWidth="0.6" />
        </svg>
      </div>

      {/* Bottom-Left: Mini gingham / stitched bow + floating doodle hearts */}
      <div
        className={`absolute -bottom-2 left-2 h-8 w-10 will-change-transform motion-reduce:animate-none ${
          enabled ? 'animate-card-bow-tremble' : ''
        }`}
        style={{ animationDelay: delayC }}
      >
        <svg
          viewBox="0 0 48 38"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full overflow-visible drop-shadow-[0_2px_3px_rgba(24,12,18,0.25)]"
        >
          {/* Cream ribbon with black dashed stitch border */}
          <path
            d="M22 17C14 11 7 12 7 17.5C7 22 14 23 22 19ZM24 17C32 11 39 12 39 17.5C39 22 32 23 24 19Z"
            fill="#EFE9E2"
            stroke="#22191D"
            strokeWidth="1.2"
            strokeDasharray="2.5 1.8"
          />
          <path d="M21 19L16 30L20 29L22 20Z" fill="#EFE9E2" stroke="#22191D" strokeWidth="1" strokeDasharray="2.2 1.6" />
          <path d="M25 19L30 30L26 29L24 20Z" fill="#EFE9E2" stroke="#22191D" strokeWidth="1" strokeDasharray="2.2 1.6" />
          <rect x="20.5" y="15.5" width="5" height="5" rx="1.6" fill="#E6DDD3" stroke="#22191D" strokeWidth="1" />
          {/* Tiny floating heart */}
          <path
            d="M42 13C42 13 39.2 11.1 39.2 9.4C39.2 8.4 40 7.7 40.9 7.7C41.4 7.7 41.8 8.1 42 8.6C42.2 8.1 42.6 7.7 43.1 7.7C44 7.7 44.8 8.4 44.8 9.4C44.8 11.1 42 13 42 13Z"
            fill="#7A1326"
          />
        </svg>
      </div>
    </div>
  );
}
