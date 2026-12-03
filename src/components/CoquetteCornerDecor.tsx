import { useId } from 'react';
import { CharacterCardThemeId } from '../utils/characterCardTheme';

interface CoquetteCornerDecorProps {
  theme?: CharacterCardThemeId;
  enabled?: boolean;
  seed?: number;
}

export function CoquetteCornerDecor({
  theme = 'gothic',
  enabled = true,
  seed = 0,
}: CoquetteCornerDecorProps) {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');
  const delayA = `-${((seed * 0.55) % 2.4).toFixed(2)}s`;
  const delayB = `-${(((seed + 1) * 0.65) % 2.8).toFixed(2)}s`;
  const delayC = `-${(((seed + 2) * 0.48) % 2.1).toFixed(2)}s`;

  const anim = (cls: string) =>
    enabled ? `${cls} motion-reduce:animate-none` : 'motion-reduce:animate-none';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 select-none"
    >
      {theme === 'blossom' && (
        <BlossomFrame uid={uid} anim={anim} delayA={delayA} delayB={delayB} delayC={delayC} />
      )}
      {theme === 'sweet' && (
        <SweetFrame uid={uid} anim={anim} delayA={delayA} delayB={delayB} delayC={delayC} />
      )}
      {theme === 'gothic' && (
        <GothicFrame uid={uid} anim={anim} delayA={delayA} delayB={delayB} delayC={delayC} />
      )}
      {theme === 'spicy' && (
        <SpicyFrame uid={uid} anim={anim} delayA={delayA} delayB={delayB} delayC={delayC} />
      )}
      {theme === 'bitter' && (
        <BitterFrame uid={uid} anim={anim} delayA={delayA} delayB={delayB} delayC={delayC} />
      )}
      {theme === 'ocean' && (
        <OceanFrame uid={uid} anim={anim} delayA={delayA} delayB={delayB} delayC={delayC} />
      )}
      {theme === 'royalty' && (
        <RoyaltyFrame uid={uid} anim={anim} delayA={delayA} delayB={delayB} delayC={delayC} />
      )}
      {theme === 'celestial' && (
        <CelestialFrame uid={uid} anim={anim} delayA={delayA} delayB={delayB} delayC={delayC} />
      )}
    </div>
  );
}

interface FrameSubProps {
  uid: string;
  anim: (cls: string) => string;
  delayA: string;
  delayB: string;
  delayC: string;
}

/* ============================================================================
 * 1. BLOSSOM: Hoa đào & Bạc hà — Cành đào nở hoa, dải lá bạc hà, cánh hoa bay
 * ========================================================================== */
function BlossomFrame({ uid, anim, delayA, delayB, delayC }: FrameSubProps) {
  const petalGrad = `blossom-petal-${uid}`;
  const mintGrad = `blossom-mint-${uid}`;

  return (
    <>
      {/* Top-edge sakura branch arch & drifting petals */}
      <svg
        viewBox="0 0 320 22"
        fill="none"
        preserveAspectRatio="none"
        className="absolute -top-1.5 right-12 left-12 h-3.5 w-[calc(100%-6rem)] overflow-visible opacity-90"
      >
        <path
          d="M0 9C65 3 135 13 210 6C255 2 290 9 320 5"
          stroke="#8C5863"
          strokeWidth="1.2"
          strokeLinecap="round"
          className="dark:stroke-[#9A7482]"
        />
        <ellipse cx="78" cy="6" rx="4.2" ry="2.2" transform="rotate(-18 78 6)" fill="#F9A8D4" stroke="#BE185D" strokeWidth="0.5" />
        <ellipse cx="152" cy="10" rx="3.8" ry="2" transform="rotate(24 152 10)" fill="#6EE7B7" stroke="#047857" strokeWidth="0.5" />
        <ellipse cx="228" cy="5" rx="4.5" ry="2.2" transform="rotate(-12 228 5)" fill="#FBCFE8" stroke="#BE185D" strokeWidth="0.5" />
      </svg>

      {/* Top-Left: Flowering Peach-Blossom Branch & Mint Silk Tie */}
      <div
        className={`absolute -top-3.5 -left-3 h-16 w-16 will-change-transform ${anim('animate-flower-tremble')}`}
        style={{ animationDelay: delayA }}
      >
        <svg viewBox="0 0 88 88" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(110,40,70,0.22)]">
          <defs>
            <linearGradient id={petalGrad} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFF1F6" />
              <stop offset="55%" stopColor="#F9A8D4" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
            <linearGradient id={mintGrad} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#A7F3D0" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>

          {/* Twisting branch */}
          <path d="M6 52C14 34 28 20 58 10M24 28C32 34 42 36 52 34" stroke="#6D434B" strokeWidth="2.4" strokeLinecap="round" className="dark:stroke-[#9F6F7B]" />
          {/* Mint leaves */}
          <path d="M44 14C48 6 58 5 61 11C55 16 49 16 44 14Z" fill={`url(#${mintGrad})`} stroke="#065F46" strokeWidth="0.8" />
          <path d="M12 42C5 44 4 53 10 56C16 51 16 45 12 42Z" fill={`url(#${mintGrad})`} stroke="#065F46" strokeWidth="0.8" />
          <path d="M44 33C51 30 57 34 54 40C48 40 44 37 44 33Z" fill={`url(#${mintGrad})`} stroke="#065F46" strokeWidth="0.8" />

          {/* Main 5-petal sakura flower */}
          <g transform="translate(27 26)">
            {[0, 72, 144, 216, 288].map((a) => (
              <path
                key={a}
                transform={`rotate(${a})`}
                d="M0 0C-5 -5 -7 -14 -1.5 -16L0 -13L1.5 -16C7 -14 5 -5 0 0Z"
                fill={`url(#${petalGrad})`}
                stroke="#9D174D"
                strokeWidth="0.8"
              />
            ))}
            <circle cx="0" cy="0" r="3.4" fill="#FEF08A" stroke="#CA8A04" strokeWidth="0.7" />
          </g>

          {/* Secondary smaller blossom */}
          <g transform="translate(52 16) scale(0.65)">
            {[0, 72, 144, 216, 288].map((a) => (
              <path
                key={a}
                transform={`rotate(${a})`}
                d="M0 0C-5 -5 -7 -14 -1.5 -16L0 -13L1.5 -16C7 -14 5 -5 0 0Z"
                fill="#FCE7F3"
                stroke="#BE185D"
                strokeWidth="0.9"
              />
            ))}
            <circle cx="0" cy="0" r="3" fill="#FDE047" />
          </g>

          {/* Mint silk ribbon hanging gently */}
          <path d="M16 47C12 57 10 64 9 72L14 67L18 73C19 64 19 55 19 47Z" fill="#34D399" fillOpacity="0.88" stroke="#065F46" strokeWidth="0.8" />
        </svg>
      </div>

      {/* Top-Right: Frosted Mint-Blossom Sprig & Floating Petals */}
      <div
        className={`absolute -top-3 -right-2.5 h-12 w-16 will-change-transform ${anim('animate-card-butterfly-tremble')}`}
        style={{ animationDelay: delayC }}
      >
        <svg viewBox="0 0 80 56" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(30,90,70,0.2)]">
          <path d="M26 20C19 15 11 18 14 24C18 26 24 23 26 20Z" fill="#6EE7B7" stroke="#047857" strokeWidth="0.9" />
          <path d="M26 20C32 13 40 16 37 22C33 24 28 22 26 20Z" fill="#A7F3D0" stroke="#047857" strokeWidth="0.9" />
          <g transform="translate(54 24)">
            {[0, 72, 144, 216, 288].map((a) => (
              <path
                key={a}
                transform={`rotate(${a})`}
                d="M0 0C-4 -4 -6 -12 -1 -13.5L0 -11L1 -13.5C6 -12 4 -4 0 0Z"
                fill="#FBCFE8"
                stroke="#BE185D"
                strokeWidth="0.85"
              />
            ))}
            <circle cx="0" cy="0" r="2.8" fill="#FDE047" stroke="#A16207" strokeWidth="0.6" />
          </g>
          {/* Floating blossom petals */}
          <path d="M40 38C36 42 38 48 43 46C45 43 43 39 40 38Z" fill="#F9A8D4" stroke="#BE185D" strokeWidth="0.7" />
          <path d="M67 40C64 44 66 49 71 47C72 44 70 41 67 40Z" fill="#6EE7B7" stroke="#047857" strokeWidth="0.7" />
        </svg>
      </div>

      {/* Bottom-Right: Translucent Ice-Mint Drop + Sakura Flower Cluster */}
      <div
        className={`absolute -right-2 -bottom-2.5 h-12 w-14 will-change-transform ${anim('animate-card-heart-tremble')}`}
        style={{ animationDelay: delayB }}
      >
        <svg viewBox="0 0 72 60" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(32,12,24,0.2)]">
          {/* Mint ice crystal diamond */}
          <path d="M18 32L24 24L30 32L24 41Z" fill="#A7F3D0" stroke="#047857" strokeWidth="1" />
          <path d="M24 26L24 39" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="0.9" />
          {/* Blossom */}
          <g transform="translate(47 33)">
            {[0, 72, 144, 216, 288].map((a) => (
              <path
                key={a}
                transform={`rotate(${a})`}
                d="M0 0C-5 -4.5 -6.5 -13 -1 -14.5L0 -12L1 -14.5C6.5 -13 5 -4.5 0 0Z"
                fill="#FBCFE8"
                stroke="#BE185D"
                strokeWidth="0.9"
              />
            ))}
            <circle cx="0" cy="0" r="3.2" fill="#FEF08A" stroke="#CA8A04" strokeWidth="0.7" />
          </g>
        </svg>
      </div>

      {/* Bottom-Left: Mint Leaf Duo & Petal */}
      <div
        className={`absolute -bottom-2 left-2.5 h-8 w-12 will-change-transform ${anim('animate-card-cherry-tremble')}`}
        style={{ animationDelay: delayC }}
      >
        <svg viewBox="0 0 56 36" fill="none" className="h-full w-full overflow-visible">
          <path d="M22 22C14 14 7 16 10 23C14 27 20 25 22 22Z" fill="#6EE7B7" stroke="#065F46" strokeWidth="1" />
          <path d="M23 22C31 15 38 17 35 24C31 27 25 25 23 22Z" fill="#A7F3D0" stroke="#065F46" strokeWidth="1" />
          <circle cx="22.5" cy="21.5" r="3" fill="#F472B6" stroke="#9D174D" strokeWidth="0.8" />
          <path d="M44 12C41 15 43 20 47 18C49 15 47 13 44 12Z" fill="#F9A8D4" stroke="#BE185D" strokeWidth="0.7" />
        </svg>
      </div>
    </>
  );
}

/* ============================================================================
 * 2. SWEET: Ngọt lịm / Dâu / Kẹo sữa — Viền kem chảy, kẹo mút xoắn, dâu & macaron
 * ========================================================================== */
function SweetFrame({ uid, anim, delayA, delayB, delayC }: FrameSubProps) {
  const candyGrad = `sweet-candy-${uid}`;

  return (
    <>
      {/* Top-edge whipped frosting scallop & colorful sugar sprinkles */}
      <svg
        viewBox="0 0 300 18"
        fill="none"
        preserveAspectRatio="none"
        className="absolute -top-1 right-14 left-14 h-3 w-[calc(100%-7rem)] overflow-visible"
      >
        <path
          d="M0 3Q15 11 30 3T60 3T90 3T120 3T150 3T180 3T210 3T240 3T270 3T300 3"
          stroke="#F9A8D4"
          strokeWidth="2.2"
          fill="#FFF5F9"
          className="dark:fill-[#3D1D31] dark:stroke-[#F472B6]"
        />
        <rect x="44" y="4" width="6" height="2" rx="1" transform="rotate(22 44 4)" fill="#F43F5E" />
        <rect x="132" y="5" width="6" height="2" rx="1" transform="rotate(-18 132 5)" fill="#38BDF8" />
        <rect x="218" y="4" width="6" height="2" rx="1" transform="rotate(15 218 4)" fill="#FACC15" />
      </svg>

      {/* Top-Left: Swirled Lollipop + Wrapped Sugar Bonbon */}
      <div
        className={`absolute -top-4 -left-3 h-16 w-16 will-change-transform ${anim('animate-card-bow-tremble')}`}
        style={{ animationDelay: delayA }}
      >
        <svg viewBox="0 0 84 84" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(190,24,93,0.24)]">
          <defs>
            <linearGradient id={candyGrad} x1="10" y1="10" x2="50" y2="50" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF1F7" />
              <stop offset="50%" stopColor="#F472B6" />
              <stop offset="100%" stopColor="#DB2777" />
            </linearGradient>
          </defs>

          {/* Lollipop stick */}
          <path d="M31 35L45 64" stroke="#FFFDF9" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M31 35L45 64" stroke="#FBCFE8" strokeWidth="1" strokeLinecap="round" />
          {/* Lollipop candy */}
          <circle cx="26" cy="24" r="15" fill={`url(#${candyGrad})`} stroke="#9D174D" strokeWidth="1.2" />
          <path
            d="M26 24C26 20 30 18 32 21C34 25 28 31 22 29C15 27 14 16 22 12C31 8 39 16 38 25"
            stroke="#FFFDF9"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
          {/* Wrapped Bonbon at side */}
          <g transform="translate(52 18) rotate(-14)">
            <path d="M-12 -3L-7 0L-12 3Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="0.8" />
            <path d="M12 -3L7 0L12 3Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="0.8" />
            <ellipse cx="0" cy="0" rx="8" ry="5.5" fill="#FB7185" stroke="#9F1239" strokeWidth="0.9" />
            <path d="M-4 -4C-2 0 2 0 4 4" stroke="#FFE4E6" strokeWidth="1.2" />
          </g>
        </svg>
      </div>

      {/* Top-Right: Twin Glazed Strawberries + Whipped Cream Swirl */}
      <div
        className={`absolute -top-3.5 -right-2.5 h-14 w-14 will-change-transform ${anim('animate-card-cherry-tremble')}`}
        style={{ animationDelay: delayC }}
      >
        <svg viewBox="0 0 68 68" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(190,24,93,0.22)]">
          {/* Strawberry 1 */}
          <g transform="translate(22 30) rotate(-14)">
            <path d="M0 -10C-8 -10 -10 2 -4 9C-1.5 12 1.5 12 4 9C10 2 8 -10 0 -10Z" fill="#F43F5E" stroke="#9F1239" strokeWidth="1" />
            <path d="M-6 -9L0 -6L6 -9L2 -13L0 -9L-2 -13Z" fill="#4ADE80" stroke="#15803D" strokeWidth="0.8" />
            <circle cx="-3" cy="-2" r="0.8" fill="#FEF08A" />
            <circle cx="3" cy="0" r="0.8" fill="#FEF08A" />
            <circle cx="0" cy="5" r="0.8" fill="#FEF08A" />
          </g>
          {/* Strawberry 2 */}
          <g transform="translate(46 27) rotate(12)">
            <path d="M0 -9C-7 -9 -9 2 -3.5 8C-1 11 1 11 3.5 8C9 2 7 -9 0 -9Z" fill="#FB7185" stroke="#9F1239" strokeWidth="1" />
            <path d="M-5 -8L0 -5.5L5 -8L2 -11.5L0 -8L-2 -11.5Z" fill="#4ADE80" stroke="#15803D" strokeWidth="0.8" />
            <circle cx="-2.5" cy="-1.5" r="0.8" fill="#FEF08A" />
            <circle cx="2" cy="3" r="0.8" fill="#FEF08A" />
          </g>
        </svg>
      </div>

      {/* Bottom-Right: Pastel Strawberry Macaron & Sugar Sparkle */}
      <div
        className={`absolute -right-2 -bottom-2.5 h-12 w-14 will-change-transform ${anim('animate-card-heart-tremble')}`}
        style={{ animationDelay: delayB }}
      >
        <svg viewBox="0 0 72 58" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(190,24,93,0.2)]">
          {/* Sugar stars */}
          <path d="M12 22L14 26L18 27L14 28L12 32L10 28L6 27L10 26Z" fill="#F472B6" />
          {/* Macaron shell top */}
          <path d="M24 28C24 20 32 16 44 16C56 16 64 20 64 28Z" fill="#F9A8D4" stroke="#BE185D" strokeWidth="1.1" />
          {/* Creamy wavy filling */}
          <path d="M23 28H65C66 31 64 33 61 33H27C24 33 22 31 23 28Z" fill="#FFFBEB" stroke="#F472B6" strokeWidth="0.9" />
          {/* Macaron shell bottom */}
          <path d="M25 33H63C63 39 56 43 44 43C32 43 25 39 25 33Z" fill="#F472B6" stroke="#BE185D" strokeWidth="1.1" />
          {/* Highlight */}
          <path d="M33 20C38 18.5 46 18.5 52 20" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>

      {/* Bottom-Left: Striped Candy Cane Ribbon */}
      <div
        className={`absolute -bottom-2 left-2.5 h-8 w-12 will-change-transform ${anim('animate-card-bow-tremble')}`}
        style={{ animationDelay: delayC }}
      >
        <svg viewBox="0 0 56 36" fill="none" className="h-full w-full overflow-visible">
          <rect x="8" y="14" width="34" height="9" rx="4.5" transform="rotate(-8 8 14)" fill="#FFF1F5" stroke="#DB2777" strokeWidth="1.1" />
          <path d="M16 14L20 22M24 13L28 21M32 12L36 20" stroke="#F43F5E" strokeWidth="2.4" />
          <circle cx="46" cy="14" r="3" fill="#FACC15" stroke="#CA8A04" strokeWidth="0.8" />
        </svg>
      </div>
    </>
  );
}

/* ============================================================================
 * 3. GOTHIC: Hắc ám / Rượu vang / Ma cà rồng — Ren đen, nơ nhung đỏ rượu, cherry thẫm
 * ========================================================================== */
function GothicFrame({ uid, anim, delayA, delayB, delayC }: FrameSubProps) {
  const bowGradientId = `gothic-bow-${uid}`;

  return (
    <>
      {/* Top-Left: Black Eyelet Lace Doily + Burgundy Satin Bow + Silver Heart Charm */}
      <div
        className={`absolute -top-3.5 -left-3 h-14 w-16 will-change-transform ${anim('animate-card-bow-tremble')}`}
        style={{ animationDelay: delayA }}
      >
        <svg viewBox="0 0 88 78" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(32,8,14,0.28)]">
          <defs>
            <linearGradient id={bowGradientId} x1="12" y1="8" x2="72" y2="50" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8F1D32" />
              <stop offset="50%" stopColor="#640E1F" />
              <stop offset="100%" stopColor="#3B0611" />
            </linearGradient>
          </defs>
          <path
            d="M4 4C22 2 44 10 52 24C44 26 42 35 35 39C28 43 21 37 16 44C10 38 4 22 4 4Z"
            fill="#1C1418"
            stroke="#6E5261"
            strokeWidth="1.1"
            strokeDasharray="2.2 2"
          />
          <circle cx="14" cy="14" r="2" className="fill-white/75 dark:fill-[#1D1521]/80" />
          <circle cx="24" cy="12" r="1.6" className="fill-white/75 dark:fill-[#1D1521]/80" />
          <circle cx="13" cy="24" r="1.6" className="fill-white/75 dark:fill-[#1D1521]/80" />
          <path d="M36 27C31 39 27 49 23 58L30 54L33 61C37 49 39 38 41 28Z" fill={`url(#${bowGradientId})`} stroke="#2E050D" strokeWidth="0.9" />
          <path d="M44 27C50 38 56 47 62 56L54 53L52 60C47 49 43 38 40 28Z" fill={`url(#${bowGradientId})`} stroke="#2E050D" strokeWidth="0.9" />
          <path d="M39 24C25 11 10 13 11 23C12 31 27 32 39 27Z" fill={`url(#${bowGradientId})`} stroke="#2E050D" strokeWidth="0.9" />
          <path d="M42 24C56 10 70 13 69 23C68 31 53 32 41 27Z" fill={`url(#${bowGradientId})`} stroke="#2E050D" strokeWidth="0.9" />
          <path d="M17 20C24 18 31 20 36 24M63 20C56 18 49 20 44 24" stroke="#FDA4AF" strokeOpacity="0.65" strokeWidth="1.2" strokeLinecap="round" />
          <rect x="36" y="20" width="9" height="9" rx="3.2" fill="#560A19" stroke="#2E050D" strokeWidth="0.9" />
          <g style={{ transformOrigin: '40.5px 30px', animationDelay: delayB }} className={anim('animate-card-charm-tremble')}>
            <circle cx="40.5" cy="30.5" r="2.1" fill="none" stroke="#E4E4E7" strokeWidth="1.2" />
            <path
              d="M40.5 46.5C40.5 46.5 32 41.2 32 36.2C32 33.8 34 32.1 36.3 32.1C38 32.1 39.5 33.1 40.5 34.4C41.5 33.1 43 32.1 44.7 32.1C47 32.1 49 33.8 49 36.2C49 41.2 40.5 46.5 40.5 46.5Z"
              fill="#6E0F23"
              stroke="#E4E4E7"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      </div>

      {/* Top-Right: Lace Butterfly & Twin Dark Wine Cherries */}
      <div className="absolute -top-3.5 -right-2.5 flex items-start gap-0.5">
        <div className={`mt-1.5 h-8 w-8 will-change-transform ${anim('animate-card-butterfly-tremble')}`} style={{ animationDelay: delayC }}>
          <svg viewBox="0 0 48 44" fill="none" className="h-full w-full">
            <g className="dark:hidden" stroke="#291E22">
              <path d="M23 21C16 11 5 9 4 17C3 23 12 26 22 23Z" fill="#FAF5F2" strokeWidth="1.25" />
              <path d="M22 24C14 25 8 30 11 35C14 39 20 34 23 26Z" fill="#FAF5F2" strokeWidth="1.2" />
              <path d="M25 21C32 11 43 9 44 17C45 23 36 26 26 23Z" fill="#FAF5F2" strokeWidth="1.25" />
              <path d="M26 24C34 25 40 30 37 35C34 39 28 34 25 26Z" fill="#FAF5F2" strokeWidth="1.2" />
              <ellipse cx="24" cy="23.5" rx="1.4" ry="6.5" fill="#291E22" />
            </g>
            <g className="hidden dark:block" stroke="#EAD8E0">
              <path d="M23 21C16 11 5 9 4 17C3 23 12 26 22 23Z" fill="#2D212D" strokeWidth="1.25" />
              <path d="M22 24C14 25 8 30 11 35C14 39 20 34 23 26Z" fill="#2D212D" strokeWidth="1.2" />
              <path d="M25 21C32 11 43 9 44 17C45 23 36 26 26 23Z" fill="#2D212D" strokeWidth="1.25" />
              <path d="M26 24C34 25 40 30 37 35C34 39 28 34 25 26Z" fill="#2D212D" strokeWidth="1.2" />
              <ellipse cx="24" cy="23.5" rx="1.4" ry="6.5" fill="#EAD8E0" />
            </g>
          </svg>
        </div>
        <div className={`h-12 w-11 will-change-transform ${anim('animate-card-cherry-tremble')}`} style={{ animationDelay: delayA }}>
          <svg viewBox="0 0 56 62" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(32,8,14,0.22)]">
            <path d="M31 8C27 17 21 26 17 36M31 8C33 18 37 28 40 37" stroke="#5A4E37" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M30 13C24 9 19 10 20 14C21 17 26 16 30 14ZM30 13C36 9 41 10 40 14C39 17 34 16 30 14Z" fill="#700D20" stroke="#2D040C" strokeWidth="0.7" />
            <circle cx="16.5" cy="43" r="9.5" fill="#5D0A19" stroke="#2D040C" strokeWidth="0.9" />
            <ellipse cx="13.5" cy="39.5" rx="2.8" ry="1.8" transform="rotate(-28 13.5 39.5)" fill="#FFFFFF" fillOpacity="0.55" />
            <circle cx="39.5" cy="44" r="9.5" fill="#700D20" stroke="#2D040C" strokeWidth="0.9" />
            <ellipse cx="36.2" cy="40.5" rx="2.8" ry="1.8" transform="rotate(-28 36.2 40.5)" fill="#FFFFFF" fillOpacity="0.6" />
          </svg>
        </div>
      </div>

      {/* Bottom-Right: Scalloped Lace Velvet Heart */}
      <div className={`absolute -right-2 -bottom-2.5 h-11 w-14 will-change-transform ${anim('animate-card-heart-tremble')}`} style={{ animationDelay: delayB }}>
        <svg viewBox="0 0 72 56" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(32,8,14,0.2)]">
          <path
            d="M44 48C44 48 25 36.5 25 23.5C25 17.2 29.8 12.5 35.8 12.5C39.6 12.5 42.3 14.5 44 17.4C45.7 14.5 48.4 12.5 52.2 12.5C58.2 12.5 63 17.2 63 23.5C63 36.5 44 48 44 48Z"
            fill="#F4EDE8"
            stroke="#D6C6BD"
            strokeWidth="2.4"
            strokeDasharray="2.5 2.2"
          />
          <path
            d="M44 44.5C44 44.5 28 34.8 28 24C28 19 31.8 15.2 36.5 15.2C39.8 15.2 42.3 17 44 19.6C45.7 17 48.2 15.2 51.5 15.2C56.2 15.2 60 19 60 24C60 34.8 44 44.5 44 44.5Z"
            fill="#660E1F"
            stroke="#420712"
            strokeWidth="0.9"
          />
          <path d="M44 25C39.5 21.5 36.5 22.5 37 25.5C37.5 28 41 27.5 44 26ZM44 25C48.5 21.5 51.5 22.5 51 25.5C50.5 28 47 27.5 44 26Z" fill="#F4EDE8" />
        </svg>
      </div>

      {/* Bottom-Left: Stitched Cream Bow */}
      <div className={`absolute -bottom-2 left-2 h-8 w-10 will-change-transform ${anim('animate-card-bow-tremble')}`} style={{ animationDelay: delayC }}>
        <svg viewBox="0 0 48 38" fill="none" className="h-full w-full overflow-visible">
          <path d="M22 17C14 11 7 12 7 17.5C7 22 14 23 22 19ZM24 17C32 11 39 12 39 17.5C39 22 32 23 24 19Z" fill="#EFE9E2" stroke="#22191D" strokeWidth="1.2" strokeDasharray="2.5 1.8" />
          <rect x="20.5" y="15.5" width="5" height="5" rx="1.6" fill="#EFE9E2" stroke="#22191D" strokeWidth="1" />
        </svg>
      </div>
    </>
  );
}

/* ============================================================================
 * 4. SPICY: Cay nồng / Mafia / Lửa — Khung gai nhọn đỏ rực, hoa hồng gai & mảnh ruby
 * ========================================================================== */
function SpicyFrame({ anim, delayA, delayB, delayC }: FrameSubProps) {
  return (
    <>
      {/* Top-Left: Angular Crimson-Obsidian Bracket + Swinging Ruby Shard */}
      <div className="absolute -top-2.5 -left-2.5 h-16 w-16">
        <svg viewBox="0 0 80 80" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_5px_rgba(185,28,28,0.3)]">
          {/* Angular gothic-crimson bracket */}
          <path d="M6 54V14L14 6H58" stroke="#B91C1C" strokeWidth="2.8" strokeLinecap="square" className="dark:stroke-[#F87171]" />
          <path d="M11 42V16L16 11H44" stroke="#F59E0B" strokeWidth="1.1" />
          {/* Thorns along bracket */}
          <path d="M26 6L29 1L32 6M42 6L46 2L48 6M6 28L1 31L6 34" fill="#991B1B" />
          {/* Swinging Ruby Dagger Shard */}
          <g style={{ transformOrigin: '24px 12px', animationDelay: delayB }} className={anim('animate-card-charm-tremble')}>
            <line x1="24" y1="11" x2="24" y2="20" stroke="#FDE047" strokeWidth="1.3" />
            <path d="M24 18L31 29L24 44L17 29Z" fill="#DC2626" stroke="#FEF08A" strokeWidth="1.1" />
            <path d="M24 20L27 29L24 40" fill="#991B1B" fillOpacity="0.65" />
          </g>
        </svg>
      </div>

      {/* Top-Right: Scarlet Rose & Blazing Ember Flames */}
      <div
        className={`absolute -top-3.5 -right-2.5 h-14 w-14 will-change-transform ${anim('animate-card-cherry-tremble')}`}
        style={{ animationDelay: delayA }}
      >
        <svg viewBox="0 0 68 68" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(185,28,28,0.28)]">
          {/* Thorny vine stem */}
          <path d="M12 16C24 22 38 14 52 28" stroke="#7F1D1D" strokeWidth="2" strokeLinecap="round" />
          <path d="M22 18L20 12L25 17M36 17L39 11L40 18" fill="#7F1D1D" />
          {/* Scarlet Rose */}
          <g transform="translate(46 28)">
            <circle cx="0" cy="0" r="12" fill="#B91C1C" stroke="#450A0A" strokeWidth="1" />
            <path d="M-7 -3C-3 -9 7 -9 9 -1C9 6 -1 9 -6 4C-8 1 -5 -4 0 -4C4 -4 5 1 1 2" stroke="#FCA5A5" strokeWidth="1.4" fill="none" />
          </g>
          {/* Ember sparks */}
          <path d="M24 34C27 28 29 31 27 37C31 33 32 39 26 42C22 40 22 36 24 34Z" fill="#F97316" stroke="#FDE047" strokeWidth="0.7" />
        </svg>
      </div>

      {/* Bottom-Right: Fiery Crimson-Gold Diamond Crest */}
      <div
        className={`absolute -right-2 -bottom-2.5 h-12 w-12 will-change-transform ${anim('animate-card-heart-tremble')}`}
        style={{ animationDelay: delayC }}
      >
        <svg viewBox="0 0 60 60" fill="none" className="h-full w-full overflow-visible">
          <path d="M8 50H46L52 44V10" stroke="#B91C1C" strokeWidth="2.5" className="dark:stroke-[#F87171]" />
          <path d="M36 20L46 30L36 40L26 30Z" fill="#991B1B" stroke="#F59E0B" strokeWidth="1.4" />
          <path d="M36 24L41 30L36 36L31 30Z" fill="#F97316" />
        </svg>
      </div>

      {/* Bottom-Left: Corner Spike Bracket */}
      <div className="absolute -bottom-2 -left-2 h-9 w-9">
        <svg viewBox="0 0 44 44" fill="none" className="h-full w-full">
          <path d="M6 12V34L10 38H34" stroke="#B91C1C" strokeWidth="2.4" className="dark:stroke-[#F87171]" />
          <path d="M12 32L18 26" stroke="#F59E0B" strokeWidth="1.4" />
        </svg>
      </div>
    </>
  );
}

/* ============================================================================
 * 5. BITTER: Đắng nhẹ / Cà phê / Socola — Góc da khâu đồng, viền socola, tách cafe & dấu sáp
 * ========================================================================== */
function BitterFrame({ anim, delayA, delayB, delayC }: FrameSubProps) {
  return (
    <>
      {/* Top-edge melted dark chocolate ganache drip */}
      <svg
        viewBox="0 0 280 18"
        fill="none"
        preserveAspectRatio="none"
        className="absolute -top-0.5 left-12 right-14 h-3 w-[calc(100%-6.5rem)] overflow-visible opacity-90"
      >
        <path
          d="M0 1H280V4C260 4 252 12 245 12C238 12 234 4 210 4C185 4 178 14 170 14C162 14 156 4 128 4C102 4 95 11 88 11C81 11 76 4 42 4C22 4 15 9 8 9C3 9 0 4 0 4Z"
          fill="#5C3317"
          className="dark:fill-[#4B2813]"
        />
      </svg>

      {/* Top-Left: Stitched Leather Book-Tab Mount + Brass Rivets */}
      <div className="absolute -top-2 -left-2 h-14 w-14">
        <svg viewBox="0 0 68 68" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(69,26,3,0.28)]">
          <path d="M4 4H54L4 54Z" fill="#5C3317" stroke="#290E02" strokeWidth="1.3" />
          <path d="M9 9H43L9 43Z" fill="none" stroke="#E6C5A3" strokeWidth="1.1" strokeDasharray="3 2.2" />
          <circle cx="14" cy="14" r="2.6" fill="#D97706" stroke="#451A03" strokeWidth="0.9" />
          <circle cx="32" cy="13" r="2" fill="#D97706" stroke="#451A03" strokeWidth="0.8" />
          <circle cx="13" cy="32" r="2" fill="#D97706" stroke="#451A03" strokeWidth="0.8" />
        </svg>
      </div>

      {/* Top-Right: Steaming Vintage Espresso Cup + Coffee Bean & Autumn Leaf */}
      <div
        className={`absolute -top-4 -right-2.5 h-14 w-16 will-change-transform ${anim('animate-flower-tremble')}`}
        style={{ animationDelay: delayA }}
      >
        <svg viewBox="0 0 80 64" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(69,26,3,0.22)]">
          {/* Steam swirls */}
          <path d="M43 12C40 8 46 5 43 1M51 13C49 9 54 6 51 2" stroke="#B69373" strokeWidth="1.3" strokeLinecap="round" />
          {/* Espresso cup */}
          <path d="M35 18H59L56 34C55.5 38 51 40 47 40C43 40 38.5 38 38 34Z" fill="#FAF5EF" stroke="#78350F" strokeWidth="1.2" />
          <path d="M58 21C63 21 65 25 63 29C61 32 58 32 56 31" stroke="#78350F" strokeWidth="1.8" fill="none" />
          <ellipse cx="47" cy="18" rx="11" ry="2.6" fill="#451A03" />
          {/* Autumn leaf */}
          <path d="M18 32C14 23 20 14 27 12C29 20 24 28 18 32Z" fill="#B45309" stroke="#78350F" strokeWidth="0.9" />
          <path d="M18 32L24 18" stroke="#FDE68A" strokeWidth="0.8" />
        </svg>
      </div>

      {/* Bottom-Right: Stamped Crimson-Amber Wax Seal Crest */}
      <div
        className={`absolute -right-2.5 -bottom-2.5 h-12 w-12 will-change-transform ${anim('animate-card-heart-tremble')}`}
        style={{ animationDelay: delayB }}
      >
        <svg viewBox="0 0 60 60" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(69,26,3,0.28)]">
          <path d="M16 32L4 40L10 44L6 50L22 40Z" fill="#92400E" stroke="#451A03" strokeWidth="0.9" />
          <circle cx="34" cy="34" r="14" fill="#991B1B" stroke="#450A0A" strokeWidth="1.3" />
          <circle cx="34" cy="34" r="9.5" fill="none" stroke="#F59E0B" strokeWidth="1" strokeDasharray="2 1.5" />
          <ellipse cx="34" cy="34" rx="4" ry="5.5" transform="rotate(-20 34 34)" fill="#451A03" />
          <path d="M33 30C35 33 33 36 35 38" stroke="#E6C5A3" strokeWidth="0.9" strokeLinecap="round" />
        </svg>
      </div>

      {/* Bottom-Left: Stitched Leather Corner Tab */}
      <div className="absolute -bottom-2 -left-2 h-10 w-10">
        <svg viewBox="0 0 48 48" fill="none" className="h-full w-full">
          <path d="M4 12V44H36Z" fill="#5C3317" stroke="#290E02" strokeWidth="1.2" />
          <path d="M8 21V40H27Z" fill="none" stroke="#E6C5A3" strokeWidth="1" strokeDasharray="2.5 2" />
          <circle cx="13" cy="35" r="2" fill="#D97706" />
        </svg>
      </div>
    </>
  );
}

/* ============================================================================
 * 6. OCEAN: Mặn mà / Biển / Băng — Chuỗi ngọc trai rủ, vỏ sò, giọt băng & sao biển
 * ========================================================================== */
function OceanFrame({ anim, delayA, delayB, delayC }: FrameSubProps) {
  return (
    <>
      {/* Top-edge Draped Pearl Bead Garland */}
      <svg
        viewBox="0 0 320 24"
        fill="none"
        preserveAspectRatio="none"
        className="absolute -top-1 right-12 left-12 h-4 w-[calc(100%-6rem)] overflow-visible"
      >
        <path d="M0 3Q80 18 160 5T320 4" stroke="#7DD3FC" strokeWidth="1" strokeOpacity="0.7" />
        {[24, 52, 82, 112, 142, 178, 208, 238, 268, 296].map((x, idx) => {
          const y = idx % 2 === 0 ? 9 : 11;
          return (
            <circle key={x} cx={x} cy={y} r={idx % 3 === 0 ? 3 : 2.2} fill="#F0F9FF" stroke="#0284C7" strokeWidth="0.8" />
          );
        })}
      </svg>

      {/* Top-Left: Scallop Seashell + Iridescent Pearl Drop */}
      <div
        className={`absolute -top-3.5 -left-3 h-14 w-16 will-change-transform ${anim('animate-card-bow-tremble')}`}
        style={{ animationDelay: delayA }}
      >
        <svg viewBox="0 0 80 72" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(3,105,161,0.24)]">
          {/* Scallop shell */}
          <path
            d="M32 42L14 36C8 24 15 10 32 10C49 10 56 24 50 36Z"
            fill="#E0F2FE"
            stroke="#0284C7"
            strokeWidth="1.2"
          />
          <path d="M32 40V12M32 40L21 15M32 40L43 15M32 40L14 26M32 40L50 26" stroke="#38BDF8" strokeWidth="0.9" />
          {/* Glowing Pearl */}
          <g style={{ transformOrigin: '32px 42px', animationDelay: delayB }} className={anim('animate-card-charm-tremble')}>
            <circle cx="32" cy="49" r="6.5" fill="#F8FAFC" stroke="#0284C7" strokeWidth="1.2" />
            <circle cx="30" cy="47" r="2" fill="#FFFFFF" />
          </g>
        </svg>
      </div>

      {/* Top-Right: Coral Branch & Aqua Water/Ice Droplets */}
      <div
        className={`absolute -top-3.5 -right-2.5 h-13 w-14 will-change-transform ${anim('animate-card-cherry-tremble')}`}
        style={{ animationDelay: delayC }}
      >
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(3,105,161,0.2)]">
          {/* Pink coral sprig */}
          <path d="M46 40V22M46 29L36 18M46 25L55 15M39 21V13" stroke="#FB7185" strokeWidth="2.8" strokeLinecap="round" />
          {/* Ice/Aqua crystal droplets */}
          <path d="M22 14C22 14 28 24 28 28C28 31.5 25.3 34 22 34C18.7 34 16 31.5 16 28C16 24 22 14 22 14Z" fill="#7DD3FC" stroke="#0369A1" strokeWidth="1" />
          <circle cx="13" cy="21" r="2.4" fill="#BAE6FD" stroke="#0284C7" strokeWidth="0.8" />
        </svg>
      </div>

      {/* Bottom-Right: Textured Starfish & Sea-Glass */}
      <div
        className={`absolute -right-2 -bottom-2.5 h-12 w-12 will-change-transform ${anim('animate-card-heart-tremble')}`}
        style={{ animationDelay: delayB }}
      >
        <svg viewBox="0 0 60 60" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(3,105,161,0.2)]">
          <path
            d="M36 12L41 25L55 26L44 35L47 49L36 41L25 49L28 35L17 26L31 25Z"
            fill="#FDBA74"
            stroke="#C2410C"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <circle cx="36" cy="31" r="2.2" fill="#FFF7ED" />
          <circle cx="15" cy="40" r="3" fill="#5EEAD4" stroke="#0F766E" strokeWidth="0.8" />
        </svg>
      </div>

      {/* Bottom-Left: Curling Seafoam Wave & Bubbles */}
      <div
        className={`absolute -bottom-2 left-2.5 h-8 w-12 will-change-transform ${anim('animate-flower-tremble')}`}
        style={{ animationDelay: delayA }}
      >
        <svg viewBox="0 0 56 36" fill="none" className="h-full w-full overflow-visible">
          <path d="M6 26C14 14 24 14 28 22C31 28 38 26 42 18" stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" className="dark:stroke-[#38BDF8]" />
          <circle cx="48" cy="14" r="3" fill="#E0F2FE" stroke="#0284C7" strokeWidth="0.9" />
          <circle cx="14" cy="13" r="2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="0.8" />
        </svg>
      </div>
    </>
  );
}

/* ============================================================================
 * 7. ROYALTY: Hoàng gia / Hoàng kim — Khung chỉ vàng Art-Nouveau, vương miện & chìa khóa cổ
 * ========================================================================== */
function RoyaltyFrame({ anim, delayA, delayB, delayC }: FrameSubProps) {
  return (
    <>
      {/* Top-Left: Jeweled Royal Crown + Gilded Corner Filigree */}
      <div
        className={`absolute -top-4 -left-3 h-16 w-16 will-change-transform ${anim('animate-card-bow-tremble')}`}
        style={{ animationDelay: delayA }}
      >
        <svg viewBox="0 0 84 84" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_5px_rgba(161,98,7,0.28)]">
          {/* Gilded Scroll Bracket */}
          <path d="M8 58V14C8 10 10 8 14 8H60" stroke="#D4AF37" strokeWidth="2.4" />
          <path d="M13 38C13 24 18 14 36 13" stroke="#B45309" strokeWidth="1.1" />
          {/* 3-Peak Crown */}
          <path
            d="M18 32L14 16L25 23L31 11L37 23L48 16L44 32Z"
            fill="#FACC15"
            stroke="#78350F"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <rect x="18" y="32" width="26" height="4.5" rx="1.5" fill="#CA8A04" stroke="#78350F" strokeWidth="1" />
          <circle cx="31" cy="25" r="2.4" fill="#991B1B" />
          <circle cx="22" cy="26" r="1.5" fill="#991B1B" />
          <circle cx="40" cy="26" r="1.5" fill="#991B1B" />
          {/* Crimson tassel */}
          <g style={{ transformOrigin: '31px 36px', animationDelay: delayB }} className={anim('animate-card-charm-tremble')}>
            <line x1="31" y1="36" x2="31" y2="43" stroke="#D4AF37" strokeWidth="1.4" />
            <path d="M31 42L36 53H26Z" fill="#991B1B" stroke="#FDE047" strokeWidth="0.9" />
          </g>
        </svg>
      </div>

      {/* Top-Right: Antique Gilded Skeleton Key & Laurel Sprig */}
      <div
        className={`absolute -top-3.5 -right-2.5 h-14 w-16 will-change-transform ${anim('animate-card-cherry-tremble')}`}
        style={{ animationDelay: delayC }}
      >
        <svg viewBox="0 0 76 64" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(161,98,7,0.24)]">
          {/* Laurel leaves */}
          <path d="M14 22C24 20 34 15 44 10" stroke="#B45309" strokeWidth="1.3" />
          <ellipse cx="22" cy="17" rx="4.5" ry="2.2" transform="rotate(-30 22 17)" fill="#FDE047" stroke="#854D0E" strokeWidth="0.8" />
          <ellipse cx="34" cy="13" rx="4.5" ry="2.2" transform="rotate(-25 34 13)" fill="#FACC15" stroke="#854D0E" strokeWidth="0.8" />
          {/* Skeleton Key */}
          <g transform="translate(52 28) rotate(32)">
            <circle cx="0" cy="-12" r="7" fill="none" stroke="#D4AF37" strokeWidth="2.5" />
            <circle cx="0" cy="-12" r="3" fill="#991B1B" />
            <line x1="0" y1="-5" x2="0" y2="16" stroke="#D4AF37" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M0 10H6M0 14H5" stroke="#D4AF37" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        </svg>
      </div>

      {/* Bottom-Right: Gilded Filigree & Ruby Crest */}
      <div
        className={`absolute -right-2 -bottom-2.5 h-12 w-12 will-change-transform ${anim('animate-card-heart-tremble')}`}
        style={{ animationDelay: delayB }}
      >
        <svg viewBox="0 0 60 60" fill="none" className="h-full w-full overflow-visible">
          <path d="M10 50H46C49 50 51 48 51 45V12" stroke="#D4AF37" strokeWidth="2.4" />
          <circle cx="42" cy="40" r="10" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.4" />
          <path d="M42 33L47 40L42 47L37 40Z" fill="#991B1B" stroke="#D4AF37" strokeWidth="0.9" />
        </svg>
      </div>

      {/* Bottom-Left: Gilded Scroll Corner */}
      <div className="absolute -bottom-2 -left-2 h-10 w-10">
        <svg viewBox="0 0 48 48" fill="none" className="h-full w-full">
          <path d="M8 10V36C8 39 10 41 13 41H38" stroke="#D4AF37" strokeWidth="2.4" />
          <circle cx="13" cy="36" r="3" fill="#FACC15" stroke="#854D0E" strokeWidth="0.9" />
        </svg>
      </div>
    </>
  );
}

/* ============================================================================
 * 8. CELESTIAL: Trăng sao / Oải hương / Phép thuật — Dây chòm sao, trăng khuyết & bướm tinh vân
 * ========================================================================== */
function CelestialFrame({ anim, delayA, delayB, delayC }: FrameSubProps) {
  return (
    <>
      {/* Top-edge Star Constellation Thread Garland */}
      <svg
        viewBox="0 0 320 20"
        fill="none"
        preserveAspectRatio="none"
        className="absolute -top-1.5 right-14 left-14 h-3.5 w-[calc(100%-7rem)] overflow-visible"
      >
        <path d="M0 7L64 3L128 11L198 4L262 10L320 5" stroke="#A78BFA" strokeWidth="1" strokeDasharray="3 3" />
        {[0, 64, 128, 198, 262].map((x, idx) => {
          const y = [7, 3, 11, 4, 10][idx];
          return (
            <path
              key={x}
              d={`M${x} ${y - 4}L${x + 1.5} ${y - 1}L${x + 4.5} ${y}L${x + 1.5} ${y + 1}L${x} ${y + 4}L${x - 1.5} ${y + 1}L${x - 4.5} ${y}L${x - 1.5} ${y - 1}Z`}
              fill="#FDE047"
              stroke="#7E22CE"
              strokeWidth="0.5"
            />
          );
        })}
      </svg>

      {/* Top-Left: Golden Crescent Moon & Hanging Crystal Prism */}
      <div
        className={`absolute -top-4 -left-3 h-16 w-16 will-change-transform ${anim('animate-card-bow-tremble')}`}
        style={{ animationDelay: delayA }}
      >
        <svg viewBox="0 0 84 84" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_5px_rgba(109,40,217,0.28)]">
          {/* Crescent moon */}
          <path
            d="M36 10C22 10 12 20 12 33C12 46 22 56 36 56C27 52 22 44 22 33C22 22 27 14 36 10Z"
            fill="#FDE047"
            stroke="#7E22CE"
            strokeWidth="1.2"
          />
          {/* Twinkling companion star */}
          <path d="M40 24L42.5 29L48 31L42.5 33L40 38L37.5 33L32 31L37.5 29Z" fill="#DDD6FE" stroke="#6D28D9" strokeWidth="0.8" />
          {/* Swinging Crystal Prism Drop */}
          <g style={{ transformOrigin: '24px 48px', animationDelay: delayB }} className={anim('animate-card-charm-tremble')}>
            <line x1="24" y1="48" x2="24" y2="55" stroke="#DDD6FE" strokeWidth="1.2" />
            <path d="M24 54L30 64L24 75L18 64Z" fill="#C4B5FD" stroke="#F5F3FF" strokeWidth="1.1" />
            <path d="M24 56L24 73" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="0.9" />
          </g>
        </svg>
      </div>

      {/* Top-Right: Starry Luna Moth & Lavender Sprig */}
      <div
        className={`absolute -top-3.5 -right-2.5 h-14 w-16 will-change-transform ${anim('animate-card-butterfly-tremble')}`}
        style={{ animationDelay: delayC }}
      >
        <svg viewBox="0 0 76 64" fill="none" className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(109,40,217,0.24)]">
          {/* Lavender sprig */}
          <path d="M12 22L28 10" stroke="#7C3AED" strokeWidth="1.3" />
          <circle cx="19" cy="17" r="2.2" fill="#C084FC" />
          <circle cx="24" cy="13" r="2.2" fill="#A855F7" />
          <circle cx="28" cy="10" r="2" fill="#DDD6FE" />
          {/* Luna Moth */}
          <g transform="translate(50 28)">
            <path d="M-2 0C-10 -10 -20 -8 -19 1C-18 8 -9 9 -2 4Z" fill="#C4B5FD" stroke="#5B21B6" strokeWidth="1" />
            <path d="M2 0C10 -10 20 -8 19 1C18 8 9 9 2 4Z" fill="#C4B5FD" stroke="#5B21B6" strokeWidth="1" />
            <path d="M-2 5C-9 7 -13 15 -8 19C-5 15 -3 10 -1 6Z" fill="#DDD6FE" stroke="#5B21B6" strokeWidth="0.9" />
            <path d="M2 5C9 7 13 15 8 19C5 15 3 10 1 6Z" fill="#DDD6FE" stroke="#5B21B6" strokeWidth="0.9" />
            <ellipse cx="0" cy="4" rx="1.6" ry="6" fill="#5B21B6" />
            <circle cx="-11" cy="-1" r="1.5" fill="#FDE047" />
            <circle cx="11" cy="-1" r="1.5" fill="#FDE047" />
          </g>
        </svg>
      </div>

      {/* Bottom-Right: Astrolabe Arc & Starburst */}
      <div
        className={`absolute -right-2 -bottom-2.5 h-12 w-14 will-change-transform ${anim('animate-card-heart-tremble')}`}
        style={{ animationDelay: delayB }}
      >
        <svg viewBox="0 0 70 58" fill="none" className="h-full w-full overflow-visible">
          <path d="M20 48A26 26 0 0 1 56 14" stroke="#A78BFA" strokeWidth="1.4" strokeDasharray="3 2" />
          <circle cx="46" cy="36" r="9" fill="#4C1D95" stroke="#FDE047" strokeWidth="1.2" />
          <path d="M46 29L48 34L53 36L48 38L46 43L44 38L39 36L44 34Z" fill="#FDE047" />
        </svg>
      </div>

      {/* Bottom-Left: Crescent & Starlight Curl */}
      <div
        className={`absolute -bottom-2 left-2.5 h-8 w-10 will-change-transform ${anim('animate-flower-tremble')}`}
        style={{ animationDelay: delayC }}
      >
        <svg viewBox="0 0 48 36" fill="none" className="h-full w-full overflow-visible">
          <path d="M22 10C15 11 11 17 13 23C15 28 21 30 26 28C21 28 18 25 18 20C18 15 19 12 22 10Z" fill="#FDE047" stroke="#6D28D9" strokeWidth="0.9" />
          <path d="M32 16L33.5 19L37 20L33.5 21L32 24L30.5 21L27 20L30.5 19Z" fill="#C4B5FD" />
        </svg>
      </div>
    </>
  );
}
