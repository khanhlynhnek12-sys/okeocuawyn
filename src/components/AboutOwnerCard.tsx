import { useId } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface AboutOwnerCardProps {
  effectsEnabled?: boolean;
  onBackHome: () => void;
  onOpenCharacters: () => void;
}

export function AboutOwnerCard({
  effectsEnabled = true,
  onBackHome,
  onOpenCharacters,
}: AboutOwnerCardProps) {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');

  const swirlGrad = `about-swirl-${uid}`;
  const ribbonGrad = `about-ribbon-${uid}`;
  const heartGrad = `about-heart-${uid}`;
  const cloudGrad = `about-cloud-${uid}`;
  const splashGrad = `about-splash-${uid}`;

  const anim = (cls: string) =>
    effectsEnabled ? `${cls} motion-reduce:animate-none` : 'motion-reduce:animate-none';

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-[#31508C] transition-colors hover:bg-[#E7EFFC] hover:underline dark:text-[#93C5FD] dark:hover:bg-[#1E2B48]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Quay lại Trang chủ</span>
      </button>

      {/* Textured Watercolor Stationery Card */}
      <article className="relative mt-4 overflow-visible rounded-[24px] border border-[#D4DFF2] bg-[#FAF6EE] shadow-[0_18px_42px_-18px_rgba(38,61,115,0.28),0_2px_8px_rgba(38,61,115,0.08)] dark:border-[#2B3B61] dark:bg-[#131A2D] dark:shadow-[0_22px_48px_-16px_rgba(0,0,0,0.7)]">
        {/* Subtle Cold-Press Watercolor Paper Grain & Left Blue Splash Wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[23px]"
        >
          {/* Soft paper texture dots */}
          <div
            className="absolute inset-0 opacity-35 dark:opacity-15"
            style={{
              backgroundImage:
                'radial-gradient(rgba(105, 134, 191, 0.22) 0.75px, transparent 0.75px)',
              backgroundSize: '14px 14px',
            }}
          />

          {/* Left Watercolor Blue Wash (matching reference card left bleed) */}
          <svg
            viewBox="0 0 900 720"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            <defs>
              <radialGradient id={splashGrad} cx="18%" cy="32%" r="62%">
                <stop offset="0%" stopColor="#6D94D4" stopOpacity="0.46" />
                <stop offset="48%" stopColor="#9ABAE8" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#C9DDF8" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="145" cy="185" rx="220" ry="205" fill={`url(#${splashGrad})`} />
            <ellipse cx="120" cy="485" rx="235" ry="230" fill={`url(#${splashGrad})`} />
            <ellipse cx="260" cy="645" rx="210" ry="110" fill={`url(#${splashGrad})`} />
            {/* Soft watercolor spatter specks */}
            <circle cx="88" cy="112" r="2.2" fill="#FFFFFF" fillOpacity="0.8" />
            <circle cx="242" cy="146" r="1.8" fill="#4C73B8" fillOpacity="0.45" />
            <circle cx="215" cy="364" r="2.1" fill="#4C73B8" fillOpacity="0.4" />
            <circle cx="64" cy="410" r="1.6" fill="#FFFFFF" fillOpacity="0.75" />
            <circle cx="290" cy="542" r="1.8" fill="#4C73B8" fillOpacity="0.35" />
          </svg>
        </div>

        {/* Top-Right: Twin Hanging Ribbon-Tied Watercolor Crystal Heart Charms */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-4 z-20 flex items-start gap-2 select-none sm:right-10 sm:gap-3"
        >
          {/* Shorter left dangling heart */}
          <div
            className={`origin-top will-change-transform ${anim('animate-card-charm-tremble')}`}
          >
            <svg
              viewBox="0 0 64 118"
              fill="none"
              className="h-24 w-13 drop-shadow-[0_4px_6px_rgba(30,58,138,0.2)] sm:h-28 sm:w-16"
            >
              <defs>
                <linearGradient id={heartGrad} x1="10%" y1="0%" x2="90%" y2="100%">
                  <stop offset="0%" stopColor="#EDF4FF" />
                  <stop offset="48%" stopColor="#9ABCEB" />
                  <stop offset="100%" stopColor="#5C84C7" />
                </linearGradient>
              </defs>
              {/* Dark ink cord */}
              <line
                x1="32"
                y1="0"
                x2="32"
                y2="62"
                stroke="#283A66"
                strokeWidth="1.9"
                strokeDasharray="2 1"
                className="dark:stroke-[#93C5FD]"
              />
              {/* Tiny tied bow at heart clasp */}
              <path
                d="M32 61C25 54 18 57 21 63C24 67 30 64 32 62C34 64 40 67 43 63C46 57 39 54 32 61Z"
                fill="none"
                stroke="#283A66"
                strokeWidth="1.7"
                strokeLinejoin="round"
                className="dark:stroke-[#93C5FD]"
              />
              {/* Watercolor faceted crystal heart */}
              <path
                d="M32 104C32 104 11 90.5 11 75.5C11 68.5 16.5 63.5 22.8 63.5C26.8 63.5 30 65.8 32 69C34 65.8 37.2 63.5 41.2 63.5C47.5 63.5 53 68.5 53 75.5C53 90.5 32 104 32 104Z"
                fill={`url(#${heartGrad})`}
                stroke="#FAF7F0"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M20 72C22 69 25 69 27 71"
                stroke="#FFFFFF"
                strokeOpacity="0.85"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Longer right dangling heart */}
          <div
            className={`origin-top will-change-transform ${anim('animate-card-charm-tremble')}`}
            style={{ animationDelay: '-1.1s' }}
          >
            <svg
              viewBox="0 0 68 164"
              fill="none"
              className="h-32 w-14 drop-shadow-[0_4px_7px_rgba(30,58,138,0.22)] sm:h-40 sm:w-16"
            >
              {/* Tiny top bow knot near card edge */}
              <path
                d="M34 32C26 24 19 27 22 33C25 37 31 34 34 32C37 34 43 37 46 33C49 27 42 24 34 32Z"
                fill="none"
                stroke="#283A66"
                strokeWidth="1.7"
                strokeLinejoin="round"
                className="dark:stroke-[#93C5FD]"
              />
              {/* Long cord */}
              <line
                x1="34"
                y1="0"
                x2="34"
                y2="104"
                stroke="#283A66"
                strokeWidth="2"
                strokeDasharray="2.5 1"
                className="dark:stroke-[#93C5FD]"
              />
              {/* Second tiny bow */}
              <path
                d="M34 103C26 96 20 99 22 105C25 108 31 105 34 103C37 105 43 108 46 105C48 99 42 96 34 103Z"
                fill="none"
                stroke="#283A66"
                strokeWidth="1.6"
                strokeLinejoin="round"
                className="dark:stroke-[#93C5FD]"
              />
              {/* Larger crystal heart */}
              <path
                d="M34 149C34 149 12 134 12 118C12 110.5 17.8 105 24.5 105C28.8 105 32 107.4 34 110.8C36 107.4 39.2 105 43.5 105C50.2 105 56 110.5 56 118C56 134 34 149 34 149Z"
                fill={`url(#${heartGrad})`}
                stroke="#FAF7F0"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path
                d="M21 114C24 111 27 111 29 113"
                stroke="#FFFFFF"
                strokeOpacity="0.88"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* Scattered delicate hand-drawn ink hearts & sparkles around margins */}
        <div aria-hidden="true" className="pointer-events-none select-none">
          <svg
            viewBox="0 0 28 28"
            fill="none"
            className="absolute top-8 left-[28%] h-5 w-5 text-[#304A82] opacity-80 dark:text-[#93C5FD]"
          >
            <path
              d="M14 23C14 23 5 17 5 10.8C5 7.6 7.5 5.5 10.3 5.5C12.1 5.5 13.3 6.5 14 7.8C14.7 6.5 15.9 5.5 17.7 5.5C20.5 5.5 23 7.6 23 10.8C23 17 14 23 14 23Z"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
          </svg>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="absolute top-16 left-[54%] h-4 w-4 text-[#304A82] opacity-75 dark:text-[#93C5FD]"
          >
            <path
              d="M12 20C12 20 4.5 15 4.5 9.8C4.5 7 6.7 5 9.2 5C10.7 5 11.6 5.9 12 7C12.4 5.9 13.3 5 14.8 5C17.3 5 19.5 7 19.5 9.8C19.5 15 12 20 12 20Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="absolute top-[42%] right-5 h-4 w-4 text-[#304A82] opacity-75 dark:text-[#93C5FD]"
          >
            <path
              d="M12 3L13.8 10.2L21 12L13.8 13.8L12 21L10.2 13.8L3 12L10.2 10.2Z"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="absolute right-8 bottom-36 h-4.5 w-4.5 text-[#304A82] opacity-80 dark:text-[#93C5FD]"
          >
            <path
              d="M12 20C12 20 4.5 15 4.5 9.8C4.5 7 6.7 5 9.2 5C10.7 5 11.6 5.9 12 7C12.4 5.9 13.3 5 14.8 5C17.3 5 19.5 7 19.5 9.8C19.5 15 12 20 12 20Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Main 2-Column Stationery Layout */}
        <div className="relative z-10 grid grid-cols-1 gap-6 p-6 pt-12 pb-24 sm:p-9 sm:pt-12 sm:pb-24 md:grid-cols-[240px_minmax(0,1fr)] md:gap-8 lg:grid-cols-[270px_minmax(0,1fr)] lg:p-11 lg:pb-20">
          {/* LEFT ILLUSTRATED ART COLUMN: Swirl Lollipop + Bow + Cloud + Hydrangea Bouquet */}
          <div className="relative flex flex-row items-center justify-between gap-4 md:flex-col md:items-start md:justify-between">
            {/* Swirled Watercolor Blue Lollipop + Spotted Chiffon Bow + Die-Cut White Cloud */}
            <div
              className={`relative -ml-2 shrink-0 will-change-transform md:-mt-2 ${anim('animate-charm-sway-slow')}`}
            >
              <svg
                viewBox="0 0 210 250"
                fill="none"
                className="h-44 w-38 drop-shadow-[0_8px_16px_rgba(38,61,115,0.2)] sm:h-52 sm:w-44 md:h-60 md:w-52"
              >
                <defs>
                  <radialGradient id={swirlGrad} cx="35%" cy="30%" r="75%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="55%" stopColor="#B8CEF3" />
                    <stop offset="100%" stopColor="#7296D6" />
                  </radialGradient>
                  <linearGradient id={ribbonGrad} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#D7E5FB" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#7A9ED9" stopOpacity="0.92" />
                  </linearGradient>
                </defs>

                {/* Lollipop transparent/ivory stick */}
                <rect
                  x="99"
                  y="128"
                  width="9"
                  height="88"
                  rx="4.5"
                  fill="#F7FAFF"
                  stroke="#9DB8E5"
                  strokeWidth="1.4"
                />
                <line
                  x1="102"
                  y1="132"
                  x2="102"
                  y2="206"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                />

                {/* Round Watercolor Swirl Lollipop Head */}
                <circle
                  cx="104"
                  cy="74"
                  r="58"
                  fill={`url(#${swirlGrad})`}
                  stroke="#FAF7F0"
                  strokeWidth="3.5"
                />
                {/* Spiral candy ribbons */}
                <path
                  d="M104 74C104 60 119 56 126 67C135 80 120 100 100 98C77 96 67 72 78 51C91 27 128 24 146 47C162 67 154 104 128 119"
                  stroke="#6D91D1"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeOpacity="0.72"
                />
                <path
                  d="M104 74C96 84 82 81 80 69C77 52 94 40 111 45C131 51 140 76 128 96C116 116 86 122 66 105"
                  stroke="#FFFFFF"
                  strokeWidth="8.5"
                  strokeLinecap="round"
                  strokeOpacity="0.88"
                />
                {/* Glossy highlight */}
                <ellipse
                  cx="82"
                  cy="44"
                  rx="16"
                  ry="6.5"
                  transform="rotate(-28 82 44)"
                  fill="#FFFFFF"
                  fillOpacity="0.75"
                />

                {/* Sheer Blue Spotted Ribbon Bow */}
                <g transform="translate(104 134)">
                  {/* Left & right flowing tails */}
                  <path
                    d="M-6 4C-24 28 -36 52 -52 72L-28 65L-16 78C-10 52 -5 28 0 8Z"
                    fill={`url(#${ribbonGrad})`}
                    stroke="#5C82C4"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M6 4C24 28 38 52 54 72L29 64L17 77C11 52 5 28 0 8Z"
                    fill={`url(#${ribbonGrad})`}
                    stroke="#5C82C4"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                  {/* Left & right bow loops */}
                  <path
                    d="M-4 0C-32 -26 -64 -20 -62 0C-60 16 -28 18 -4 6Z"
                    fill={`url(#${ribbonGrad})`}
                    stroke="#5C82C4"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M4 0C32 -26 64 -20 62 0C60 16 28 18 4 6Z"
                    fill={`url(#${ribbonGrad})`}
                    stroke="#5C82C4"
                    strokeWidth="1.3"
                  />
                  {/* Polka-dot chiffon flecks */}
                  <circle cx="-38" cy="-4" r="2.2" fill="#FFFFFF" fillOpacity="0.85" />
                  <circle cx="-24" cy="4" r="1.8" fill="#FFFFFF" fillOpacity="0.75" />
                  <circle cx="38" cy="-4" r="2.2" fill="#FFFFFF" fillOpacity="0.85" />
                  <circle cx="24" cy="4" r="1.8" fill="#FFFFFF" fillOpacity="0.75" />
                  {/* Center knot */}
                  <rect
                    x="-7"
                    y="-5"
                    width="14"
                    height="13"
                    rx="5"
                    fill="#7FA4DF"
                    stroke="#4C71B5"
                    strokeWidth="1.2"
                  />
                </g>

                {/* Crisp White Die-Cut Paper Cloud resting at stick base */}
                <g transform="translate(8 182)">
                  <path
                    d="M28 54C13 54 4 44 6 31C8 20 18 13 29 14C36 2 55 -1 69 7C78 12 83 20 84 28C96 28 106 36 105 46C104 53 96 54 88 54Z"
                    fill="#FAF8F3"
                    stroke="#E5DFD3"
                    strokeWidth="1.5"
                    className="dark:fill-[#E8EFFD] dark:stroke-[#9DB8E5]"
                  />
                </g>
              </svg>
            </div>

            {/* Bottom-Left: Hydrangea Bouquet & Ruffled Ribbon Cameo on Geometric Balcony Ledge */}
            <div className="relative flex flex-col items-center md:mt-2 md:w-full md:items-start">
              <svg
                viewBox="0 0 240 165"
                fill="none"
                aria-hidden="true"
                className="h-32 w-44 drop-shadow-[0_6px_12px_rgba(38,61,115,0.16)] sm:h-36 sm:w-52 md:h-44 md:w-60"
              >
                {/* Thin Dark-Navy Architectural Balcony Frame Line from Card */}
                <path
                  d="M12 138L188 124L224 158"
                  stroke="#283A66"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="dark:stroke-[#93C5FD]"
                />
                <path
                  d="M188 124V156"
                  stroke="#283A66"
                  strokeWidth="1.3"
                  strokeOpacity="0.7"
                  className="dark:stroke-[#93C5FD]"
                />

                {/* Soft Pastel Ruffled Dress Hem & Flowing Periwinkle Hair Ribbons */}
                <path
                  d="M44 134C56 112 84 102 122 106C150 109 182 120 202 136C184 140 156 138 128 135C98 132 68 136 44 134Z"
                  fill="#DCE7FA"
                  fillOpacity="0.92"
                  stroke="#82A3DC"
                  strokeWidth="1.2"
                />
                <path
                  d="M66 127C88 117 116 116 146 123C164 127 178 132 188 135"
                  stroke="#9AB9EA"
                  strokeWidth="1.3"
                  strokeDasharray="3 2.5"
                />

                {/* Wrapped Hydrangea Bouquet with Blue Silk Bow */}
                <g transform="translate(52 44) rotate(-14)">
                  {/* Bouquet lace paper cone */}
                  <path
                    d="M4 34L44 12L46 68L14 66Z"
                    fill="#F3F7FF"
                    stroke="#98B5E6"
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                  {/* Hydrangea florets cluster */}
                  {[
                    [18, 22, '#9BB8EC'],
                    [29, 17, '#B7CEF5'],
                    [39, 24, '#A8A4E6'],
                    [23, 32, '#8CAEE8'],
                    [34, 33, '#C7D9F8'],
                    [14, 29, '#DDE8FC'],
                    [28, 26, '#84A8E4'],
                  ].map(([cx, cy, color], idx) => (
                    <circle
                      key={idx}
                      cx={cx as number}
                      cy={cy as number}
                      r="7"
                      fill={color as string}
                      stroke="#FFFFFF"
                      strokeWidth="0.9"
                    />
                  ))}
                  {/*Tiny bouquet ribbon */}
                  <path
                    d="M27 56C20 51 15 54 18 59C21 63 26 60 28 58C30 60 35 63 38 59C41 54 36 51 27 56Z"
                    fill="#8BAEE8"
                    stroke="#4C71B5"
                    strokeWidth="1"
                  />
                </g>

                {/* Cute Hydrangea Flower Crown & Ribbon Accent */}
                <g transform="translate(132 46)">
                  <path
                    d="M0 14C14 4 36 4 46 18"
                    stroke="#5C82C4"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <circle cx="10" cy="9" r="4.2" fill="#E8F0FE" stroke="#7FA3DE" strokeWidth="1" />
                  <circle cx="22" cy="6" r="4.5" fill="#B5CEF4" stroke="#7FA3DE" strokeWidth="1" />
                  <circle cx="34" cy="9" r="4.2" fill="#E8F0FE" stroke="#7FA3DE" strokeWidth="1" />
                  <path
                    d="M42 18C52 14 58 20 53 26C48 28 43 24 41 20ZM42 20C48 28 54 38 59 46L50 42L46 49C43 39 41 29 41 20Z"
                    fill="#95B7EC"
                    stroke="#4E73B7"
                    strokeWidth="1"
                    strokeLinejoin="round"
                  />
                </g>

                {/* Delicate sparkle near ledge */}
                <path
                  d="M214 96L216 102L222 104L216 106L214 112L212 106L206 104L212 102Z"
                  fill="none"
                  stroke="#283A66"
                  strokeWidth="1.2"
                  className="dark:stroke-[#93C5FD]"
                />
              </svg>
            </div>
          </div>

          {/* RIGHT EDITORIAL LETTER COLUMN */}
          <div className="flex flex-col justify-center pr-2 sm:pr-6">
            {/* Greeting Heading styled like "Moon, ♡" */}
            <div className="text-center md:pr-8">
              <p className="text-[11px] font-bold tracking-widest uppercase text-[#4B6CB0] dark:text-[#93C5FD]">
                Giới thiệu chủ ổ
              </p>
              <div className="mt-1 inline-flex items-center justify-center gap-2">
                <h1 className="py-1 font-[family-name:var(--font-handwriting)] text-4xl leading-[1.35] font-bold tracking-wide text-[#212D4E] [text-wrap:balance] sm:text-5xl dark:text-[#EEF4FF]">
                  1 chút về chủ chiếc ổ này
                </h1>
                <span
                  aria-hidden="true"
                  className="text-2xl text-[#345494] dark:text-[#93C5FD]"
                >
                  ♡
                </span>
              </div>

              {/* Hand-drawn horizontal line with centered mini heart */}
              <div
                aria-hidden="true"
                className="mx-auto mt-2.5 flex max-w-[260px] items-center gap-3 text-[#2B3D6B] dark:text-[#93C5FD]"
              >
                <span className="h-[1.5px] flex-1 rounded-full bg-current opacity-75" />
                <span className="text-xs leading-none">♥</span>
                <span className="h-[1.5px] flex-1 rounded-full bg-current opacity-75" />
              </div>
            </div>

            {/* Letter Body with Watercolor Blue Highlights & Ink Underlines */}
            <div className="mt-7 space-y-3.5 text-[15px] leading-[1.75] text-[#242F4D] sm:text-base dark:text-[#E2EAFD]">
              <p className="font-bold text-[#2F4E8F] dark:text-[#93C5FD]">
                ⋆୨୧˚𝓟𝓲𝓷𝓟𝓸𝓼𝓽-𝓐𝓫𝓸𝓾𝓜𝓮˚୨୧⋆
              </p>

              <p>
                જ⁀➴ ♡ Name:{' '}
                <span className="rounded-[5px] bg-[#C8DCF7]/75 px-1.5 py-0.5 font-bold text-[#1B2B52] dark:bg-[#2F4D87]/75 dark:text-[#F8FAFF]">
                  Lâm Hy
                </span>
              </p>

              <p>
                જ⁀➴ ♡ Nickname:{' '}
                <span className="border-b-2 border-[#4B70B8]/70 pb-0.5 font-bold text-[#1B2B52] dark:border-[#93C5FD]/70 dark:text-[#F8FAFF]">
                  Wyn or Hy Hy
                </span>
              </p>

              <p>
                જ⁀➴ ♡ Thể loại: Đa dạng (chủ yếu{' '}
                <span className="rounded-[5px] bg-[#C8DCF7]/70 px-1.5 py-0.5 font-semibold text-[#1B2B52] dark:bg-[#2F4D87]/70 dark:text-[#F8FAFF]">
                  ngọt và ngược
                </span>
                , không làm 18+/NSFW chỉ có{' '}
                <span className="border-b-2 border-[#4B70B8]/65 pb-0.5 font-semibold">
                  SFW
                </span>
                )
              </p>

              <p>
                જ⁀➴ ♡ Tâm tư giới thiệu: Chắc có lẽ là cơ duyên đưa Wyn đến với thế giới chatbot ´꒳` Từ một user vô danh, Wyn thử một lần mang những đứa con tinh thần ra mắt mọi người 🎀. Được đón nhận và ủng hộ là niềm vui của Wyn.{' '}
                <span className="rounded-[5px] bg-[#C8DCF7]/75 px-1.5 py-0.5 font-semibold text-[#1B2B52] dark:bg-[#2F4D87]/75 dark:text-[#F8FAFF]">
                  Cảm ơn mọi người nhiều nha ᰔᩚᰔᩚᰔᩚ
                </span>
              </p>

              <p>જ⁀➴ ♡ Wyn có sử dụng sự trợ giúp của AI</p>

              <p className="py-0.5 font-mono text-xs text-[#6B82B5] dark:text-[#7FA4E0]">
                ˚𓍯𓂃𓏧𓏧𓏧𓏧𓏧𓏧𓏧𓏧𓏧𓏧𓏧𓏧𓏧♡
              </p>

              <div className="pt-1">
                <p className="font-bold text-[#2F4E8F] dark:text-[#93C5FD]">
                  ┊𝓜ộ𝓽 𝓬𝓱ú𝓽 𝓵ờ𝓲 𝔂ê𝓾┊
                </p>
                <p className="mt-1">
                  ౨ৎ Gói ghém những hương vị kẹo ngọt để bạn chọn cho mình một chiếc ổ xinh xinh, cùng đôi dòng tâm tư nhỏ nhắn gửi đến các nàng.
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenCharacters}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2E4F94] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#233E76] dark:bg-[#4F7BE0] dark:hover:bg-[#3D67CC]"
              >
                <span>Mở Ổ chứa kẹo</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onBackHome}
                className="rounded-xl border border-[#C6D8F4] bg-[#F3F7FE] px-5 py-2.5 text-xs font-semibold text-[#2E4F94] transition-colors hover:bg-[#E7EFFC] dark:border-[#394D7A] dark:bg-[#1C2742] dark:text-[#BFDBFE] dark:hover:bg-[#263457]"
              >
                Về Trang chủ
              </button>
            </div>
          </div>
        </div>

        {/* Bottom-Right Die-Cut Watercolor Blue Cloud Signature Note */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-2 -bottom-4 z-20 select-none sm:right-4 sm:-bottom-5"
        >
          <div className="relative h-22 w-48 drop-shadow-[0_8px_14px_rgba(38,61,115,0.22)] sm:h-24 sm:w-56">
            <svg viewBox="0 0 220 105" fill="none" className="h-full w-full">
              <defs>
                <linearGradient id={cloudGrad} x1="15%" y1="10%" x2="88%" y2="95%">
                  <stop offset="0%" stopColor="#DDEAFD" />
                  <stop offset="55%" stopColor="#A9C6F0" />
                  <stop offset="100%" stopColor="#7C9FD9" />
                </linearGradient>
              </defs>
              <path
                d="M42 91C22 91 9 77 12 60C14 45 27 36 41 37C50 18 73 10 94 20C106 8 128 7 144 18C156 12 174 16 182 30C198 31 209 45 207 62C205 79 191 91 172 91Z"
                fill={`url(#${cloudGrad})`}
                stroke="#FAF7F0"
                strokeWidth="2.5"
                className="dark:stroke-[#2B3B61]"
              />
              {/* Tiny stars & heart on cloud */}
              <path
                d="M46 53L47.5 57L51.5 58L47.5 59L46 63L44.5 59L40.5 58L44.5 57Z"
                stroke="#23335C"
                strokeWidth="1.2"
              />
              <path
                d="M168 35L169.5 39L173.5 40L169.5 41L168 45L166.5 41L162.5 40L166.5 39Z"
                stroke="#23335C"
                strokeWidth="1.2"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 pt-3 text-center">
              <span className="font-[family-name:var(--font-handwriting)] text-sm font-bold leading-tight text-[#1E2B4D] sm:text-base">
                Cảm ơn vì đã ghé ổ ♡
              </span>
              <span className="mt-0.5 h-[1.5px] w-24 rounded-full bg-[#243763]/65" />
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
