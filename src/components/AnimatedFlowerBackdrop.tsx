import { memo } from 'react';

interface AnimatedFlowerBackdropProps {
  variant: 'page' | 'frame';
  enabled?: boolean;
}

interface BlossomItem {
  id: string;
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
  size: number;
  opacity: number;
  duration: string;
  delay: string;
  animation: 'drift' | 'spin' | 'glide-a' | 'glide-b';
  kind: 'blossom' | 'petal';
  palette: {
    petal: string;
    petalInner: string;
    center: string;
    ring: string;
  };
}

const FLOWER_PALETTES = {
  sakura: {
    petal: '#F9A8D4',
    petalInner: '#FCE7F3',
    center: '#F59E0B',
    ring: '#FDE68A',
  },
  sky: {
    petal: '#93C5FD',
    petalInner: '#E0F2FE',
    center: '#FBBF24',
    ring: '#FEF3C7',
  },
  lavender: {
    petal: '#C4B5FD',
    petalInner: '#EDE9FE',
    center: '#F59E0B',
    ring: '#FDE68A',
  },
  cream: {
    petal: '#FBCFE8',
    petalInner: '#FFF1F7',
    center: '#FB7185',
    ring: '#FFE4E6',
  },
  mint: {
    petal: '#99F6E4',
    petalInner: '#ECFDF5',
    center: '#F59E0B',
    ring: '#FEF08A',
  },
} as const;

const PAGE_FLOWERS: BlossomItem[] = [
  {
    id: 'pg-1',
    top: '8%',
    left: '4%',
    size: 54,
    opacity: 0.42,
    duration: '18s',
    delay: '-2s',
    animation: 'drift',
    kind: 'blossom',
    palette: FLOWER_PALETTES.sakura,
  },
  {
    id: 'pg-2',
    top: '16%',
    right: '6%',
    size: 46,
    opacity: 0.38,
    duration: '22s',
    delay: '-7s',
    animation: 'spin',
    kind: 'blossom',
    palette: FLOWER_PALETTES.sky,
  },
  {
    id: 'pg-3',
    top: '34%',
    left: '9%',
    size: 36,
    opacity: 0.34,
    duration: '16s',
    delay: '-4s',
    animation: 'glide-a',
    kind: 'blossom',
    palette: FLOWER_PALETTES.lavender,
  },
  {
    id: 'pg-4',
    top: '44%',
    right: '11%',
    size: 58,
    opacity: 0.36,
    duration: '24s',
    delay: '-11s',
    animation: 'drift',
    kind: 'blossom',
    palette: FLOWER_PALETTES.cream,
  },
  {
    id: 'pg-5',
    top: '62%',
    left: '5%',
    size: 48,
    opacity: 0.4,
    duration: '20s',
    delay: '-5s',
    animation: 'spin',
    kind: 'blossom',
    palette: FLOWER_PALETTES.sky,
  },
  {
    id: 'pg-6',
    top: '74%',
    right: '5%',
    size: 42,
    opacity: 0.38,
    duration: '19s',
    delay: '-9s',
    animation: 'glide-b',
    kind: 'blossom',
    palette: FLOWER_PALETTES.sakura,
  },
  {
    id: 'pg-7',
    bottom: '8%',
    left: '16%',
    size: 52,
    opacity: 0.35,
    duration: '23s',
    delay: '-13s',
    animation: 'drift',
    kind: 'blossom',
    palette: FLOWER_PALETTES.mint,
  },
  {
    id: 'pg-8',
    bottom: '12%',
    right: '18%',
    size: 40,
    opacity: 0.35,
    duration: '21s',
    delay: '-6s',
    animation: 'spin',
    kind: 'blossom',
    palette: FLOWER_PALETTES.lavender,
  },
  // Drifting individual petals across web background
  {
    id: 'pg-p1',
    top: '12%',
    left: '26%',
    size: 22,
    opacity: 0.46,
    duration: '14s',
    delay: '-1s',
    animation: 'glide-a',
    kind: 'petal',
    palette: FLOWER_PALETTES.sakura,
  },
  {
    id: 'pg-p2',
    top: '28%',
    right: '24%',
    size: 20,
    opacity: 0.44,
    duration: '15.5s',
    delay: '-8s',
    animation: 'glide-b',
    kind: 'petal',
    palette: FLOWER_PALETTES.sky,
  },
  {
    id: 'pg-p3',
    top: '54%',
    left: '22%',
    size: 24,
    opacity: 0.4,
    duration: '17s',
    delay: '-10s',
    animation: 'glide-a',
    kind: 'petal',
    palette: FLOWER_PALETTES.lavender,
  },
  {
    id: 'pg-p4',
    top: '68%',
    right: '28%',
    size: 21,
    opacity: 0.42,
    duration: '16s',
    delay: '-3s',
    animation: 'glide-b',
    kind: 'petal',
    palette: FLOWER_PALETTES.cream,
  },
  {
    id: 'pg-p5',
    top: '86%',
    left: '44%',
    size: 23,
    opacity: 0.38,
    duration: '18s',
    delay: '-12s',
    animation: 'glide-a',
    kind: 'petal',
    palette: FLOWER_PALETTES.sakura,
  },
  {
    id: 'pg-p6',
    top: '22%',
    left: '58%',
    size: 19,
    opacity: 0.38,
    duration: '15s',
    delay: '-6s',
    animation: 'glide-b',
    kind: 'petal',
    palette: FLOWER_PALETTES.sky,
  },
];

const FRAME_FLOWERS: BlossomItem[] = [
  {
    id: 'fr-1',
    top: '10%',
    left: '4%',
    size: 36,
    opacity: 0.56,
    duration: '14s',
    delay: '-1.5s',
    animation: 'drift',
    kind: 'blossom',
    palette: FLOWER_PALETTES.sakura,
  },
  {
    id: 'fr-2',
    bottom: '10%',
    left: '14%',
    size: 28,
    opacity: 0.48,
    duration: '16s',
    delay: '-6s',
    animation: 'spin',
    kind: 'blossom',
    palette: FLOWER_PALETTES.sky,
  },
  {
    id: 'fr-3',
    top: '16%',
    left: '38%',
    size: 26,
    opacity: 0.46,
    duration: '13s',
    delay: '-4s',
    animation: 'glide-a',
    kind: 'blossom',
    palette: FLOWER_PALETTES.lavender,
  },
  {
    id: 'fr-4',
    bottom: '14%',
    left: '52%',
    size: 32,
    opacity: 0.44,
    duration: '17s',
    delay: '-9s',
    animation: 'drift',
    kind: 'blossom',
    palette: FLOWER_PALETTES.cream,
  },
  {
    id: 'fr-5',
    top: '12%',
    right: '24%',
    size: 30,
    opacity: 0.5,
    duration: '15s',
    delay: '-3s',
    animation: 'spin',
    kind: 'blossom',
    palette: FLOWER_PALETTES.sky,
  },
  {
    id: 'fr-6',
    bottom: '12%',
    right: '5%',
    size: 38,
    opacity: 0.52,
    duration: '18s',
    delay: '-10s',
    animation: 'drift',
    kind: 'blossom',
    palette: FLOWER_PALETTES.sakura,
  },
  // Floating petals inside hero frame
  {
    id: 'fr-p1',
    top: '28%',
    left: '22%',
    size: 16,
    opacity: 0.58,
    duration: '11s',
    delay: '-2s',
    animation: 'glide-a',
    kind: 'petal',
    palette: FLOWER_PALETTES.sakura,
  },
  {
    id: 'fr-p2',
    top: '56%',
    left: '34%',
    size: 15,
    opacity: 0.5,
    duration: '12.5s',
    delay: '-7s',
    animation: 'glide-b',
    kind: 'petal',
    palette: FLOWER_PALETTES.sky,
  },
  {
    id: 'fr-p3',
    top: '36%',
    right: '36%',
    size: 17,
    opacity: 0.5,
    duration: '13.5s',
    delay: '-5s',
    animation: 'glide-a',
    kind: 'petal',
    palette: FLOWER_PALETTES.lavender,
  },
  {
    id: 'fr-p4',
    top: '62%',
    right: '18%',
    size: 15,
    opacity: 0.55,
    duration: '12s',
    delay: '-8s',
    animation: 'glide-b',
    kind: 'petal',
    palette: FLOWER_PALETTES.cream,
  },
];

function BlossomSvg({
  size,
  palette,
}: {
  size: number;
  palette: BlossomItem['palette'];
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* 5 rounded sakura-style petals */}
      {[0, 72, 144, 216, 288].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 32 32)`}>
          <path
            d="M32 6 C37 6 41 13 39 22 C37.5 27.5 34.5 30 32 30 C29.5 30 26.5 27.5 25 22 C23 13 27 6 32 6 Z"
            fill={palette.petal}
          />
          <path
            d="M32 10 C34.8 10 36.8 14.5 35.6 20.5 C34.8 24.5 33.2 27 32 27 C30.8 27 29.2 24.5 28.4 20.5 C27.2 14.5 29.2 10 32 10 Z"
            fill={palette.petalInner}
            fillOpacity="0.82"
          />
        </g>
      ))}
      {/* Flower center */}
      <circle cx="32" cy="32" r="6.5" fill={palette.ring} fillOpacity="0.92" />
      <circle cx="32" cy="32" r="3.6" fill={palette.center} />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <circle
          key={angle}
          cx={32 + Math.cos((angle * Math.PI) / 180) * 6.5}
          cy={32 + Math.sin((angle * Math.PI) / 180) * 6.5}
          r="1.1"
          fill={palette.center}
          fillOpacity="0.85"
        />
      ))}
    </svg>
  );
}

function PetalSvg({
  size,
  palette,
}: {
  size: number;
  palette: BlossomItem['palette'];
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M14 3 C19.5 4.5 23 10.5 21 17 C19.4 22.2 15.5 25 12.5 25 C9.2 25 6.8 21.5 6.5 16.5 C6.1 10.2 9.4 4.2 14 3 Z"
        fill={palette.petal}
      />
      <path
        d="M13.5 7 C16.5 8 18.5 11.8 17.4 16.2 C16.4 19.6 14.2 21.5 12.4 21.5 C10.6 21.5 9.5 19.2 9.3 15.8 C9.1 11.5 11 7.6 13.5 7 Z"
        fill={palette.petalInner}
        fillOpacity="0.78"
      />
    </svg>
  );
}

const ANIMATION_CLASS_MAP: Record<BlossomItem['animation'], string> = {
  drift: 'animate-flower-drift',
  spin: 'animate-flower-spin',
  'glide-a': 'animate-petal-glide-a',
  'glide-b': 'animate-petal-glide-b',
};

export const AnimatedFlowerBackdrop = memo(function AnimatedFlowerBackdrop({
  variant,
  enabled = true,
}: AnimatedFlowerBackdropProps) {
  if (!enabled) return null;

  const items = variant === 'page' ? PAGE_FLOWERS : FRAME_FLOWERS;

  return (
    <div
      aria-hidden="true"
      className={
        variant === 'page'
          ? 'pointer-events-none fixed inset-0 z-0 overflow-hidden motion-reduce:hidden'
          : 'pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden'
      }
    >
      {items.map((item) => (
        <div
          key={item.id}
          style={{
            top: item.top,
            bottom: item.bottom,
            left: item.left,
            right: item.right,
            opacity: item.opacity,
            animationDuration: item.duration,
            animationDelay: item.delay,
          }}
          className={`absolute will-change-transform ${ANIMATION_CLASS_MAP[item.animation]}`}
        >
          {item.kind === 'blossom' ? (
            <BlossomSvg size={item.size} palette={item.palette} />
          ) : (
            <PetalSvg size={item.size} palette={item.palette} />
          )}
        </div>
      ))}
    </div>
  );
});
