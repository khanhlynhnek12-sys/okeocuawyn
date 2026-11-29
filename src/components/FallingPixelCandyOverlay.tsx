import { FallingEffectType } from '../types/theme';

interface ParticleSpec {
  id: number;
  kind: 'a' | 'b';
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  paletteIndex: number;
}

const HEART_PALETTES = [
  { main: '#F47299', shade: '#D64572', shine: '#FFD4E3' },
  { main: '#93C5FD', shade: '#609CEB', shine: '#E0F0FF' },
  { main: '#FBBF24', shade: '#D99B10', shine: '#FEF3C7' },
  { main: '#C4B5FD', shade: '#9580E8', shine: '#EDE9FE' },
];

const CANDY_PALETTES = [
  { wrap: '#FBCFE8', body: '#F47299', stripe: '#FFF1F7' },
  { wrap: '#BAE6FD', body: '#60A5FA', stripe: '#EFF6FF' },
  { wrap: '#FDE68A', body: '#F59E0B', stripe: '#FFFBEB' },
  { wrap: '#C4B5FD', body: '#8B5CF6', stripe: '#F5F3FF' },
];

const BLOSSOM_PALETTES = [
  { petal: '#FBCFE8', edge: '#F472B6', core: '#FDE047' },
  { petal: '#DBEAFE', edge: '#60A5FA', core: '#FEF08A' },
  { petal: '#EDE9FE', edge: '#A78BFA', core: '#FDE047' },
  { petal: '#D1FAE5', edge: '#34D399', core: '#FEF08A' },
];

const BUTTERFLY_PALETTES = [
  { wing: '#93C5FD', border: '#2563EB', inner: '#EFF6FF' },
  { wing: '#F9A8D4', border: '#DB2777', inner: '#FDF2F8' },
  { wing: '#C4B5FD', border: '#7C3AED', inner: '#F5F3FF' },
  { wing: '#A7F3D0', border: '#059669', inner: '#ECFDF5' },
];

// Evenly spaced horizontal lanes + staggered negative delays so particles cover the viewport at load
const PARTICLES: ParticleSpec[] = [
  { id: 1, kind: 'a', left: '3%', size: 16, duration: '14s', delay: '-2s', opacity: 0.72, paletteIndex: 0 },
  { id: 2, kind: 'b', left: '8%', size: 20, duration: '17s', delay: '-11s', opacity: 0.68, paletteIndex: 1 },
  { id: 3, kind: 'a', left: '13%', size: 14, duration: '13s', delay: '-6s', opacity: 0.64, paletteIndex: 3 },
  { id: 4, kind: 'b', left: '18%', size: 18, duration: '16s', delay: '-14s', opacity: 0.7, paletteIndex: 0 },
  { id: 5, kind: 'a', left: '23%', size: 17, duration: '15s', delay: '-4s', opacity: 0.66, paletteIndex: 1 },
  { id: 6, kind: 'b', left: '28%', size: 19, duration: '18s', delay: '-9s', opacity: 0.68, paletteIndex: 2 },
  { id: 7, kind: 'a', left: '33%', size: 15, duration: '14.5s', delay: '-13s', opacity: 0.6, paletteIndex: 0 },
  { id: 8, kind: 'b', left: '38%', size: 18, duration: '16.5s', delay: '-1s', opacity: 0.66, paletteIndex: 3 },
  { id: 9, kind: 'a', left: '43%', size: 16, duration: '13.5s', delay: '-7s', opacity: 0.64, paletteIndex: 2 },
  { id: 10, kind: 'b', left: '48%', size: 20, duration: '17.5s', delay: '-15s', opacity: 0.62, paletteIndex: 0 },
  { id: 11, kind: 'a', left: '53%', size: 14, duration: '14s', delay: '-5s', opacity: 0.68, paletteIndex: 1 },
  { id: 12, kind: 'b', left: '58%', size: 19, duration: '16s', delay: '-10s', opacity: 0.64, paletteIndex: 1 },
  { id: 13, kind: 'a', left: '63%', size: 17, duration: '15.5s', delay: '-3s', opacity: 0.7, paletteIndex: 0 },
  { id: 14, kind: 'b', left: '68%', size: 18, duration: '17s', delay: '-12s', opacity: 0.66, paletteIndex: 2 },
  { id: 15, kind: 'a', left: '73%', size: 15, duration: '13.8s', delay: '-8s', opacity: 0.64, paletteIndex: 3 },
  { id: 16, kind: 'b', left: '78%', size: 20, duration: '16.2s', delay: '-16s', opacity: 0.7, paletteIndex: 3 },
  { id: 17, kind: 'a', left: '83%', size: 16, duration: '14.8s', delay: '-2.5s', opacity: 0.68, paletteIndex: 1 },
  { id: 18, kind: 'b', left: '88%', size: 18, duration: '15.8s', delay: '-11.5s', opacity: 0.66, paletteIndex: 0 },
  { id: 19, kind: 'a', left: '92%', size: 15, duration: '13.4s', delay: '-6.5s', opacity: 0.72, paletteIndex: 0 },
  { id: 20, kind: 'b', left: '96%', size: 19, duration: '18.2s', delay: '-14.5s', opacity: 0.64, paletteIndex: 1 },
];

function PixelHeart({ size, paletteIndex }: { size: number; paletteIndex: number }) {
  const c = HEART_PALETTES[paletteIndex % HEART_PALETTES.length];
  return (
    <svg width={size} height={size} viewBox="0 0 9 8" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="1" y="0" width="2" height="1" fill={c.main} />
      <rect x="6" y="0" width="2" height="1" fill={c.main} />
      <rect x="0" y="1" width="4" height="1" fill={c.main} />
      <rect x="5" y="1" width="4" height="1" fill={c.main} />
      <rect x="1" y="1" width="1" height="1" fill={c.shine} />
      <rect x="0" y="2" width="9" height="2" fill={c.main} />
      <rect x="1" y="2" width="1" height="1" fill={c.shine} />
      <rect x="1" y="4" width="7" height="1" fill={c.main} />
      <rect x="7" y="4" width="1" height="1" fill={c.shade} />
      <rect x="2" y="5" width="5" height="1" fill={c.main} />
      <rect x="6" y="5" width="1" height="1" fill={c.shade} />
      <rect x="3" y="6" width="3" height="1" fill={c.shade} />
      <rect x="4" y="7" width="1" height="1" fill={c.shade} />
    </svg>
  );
}

function PixelCandy({ size, paletteIndex }: { size: number; paletteIndex: number }) {
  const c = CANDY_PALETTES[paletteIndex % CANDY_PALETTES.length];
  return (
    <svg
      width={size}
      height={Math.round(size * 0.72)}
      viewBox="0 0 11 8"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="0" y="1" width="1" height="2" fill={c.wrap} />
      <rect x="0" y="5" width="1" height="2" fill={c.wrap} />
      <rect x="1" y="2" width="1" height="4" fill={c.wrap} />
      <rect x="2" y="3" width="1" height="2" fill={c.wrap} />
      <rect x="3" y="1" width="5" height="6" fill={c.body} />
      <rect x="4" y="1" width="1" height="6" fill={c.stripe} />
      <rect x="6" y="1" width="1" height="6" fill={c.stripe} />
      <rect x="8" y="3" width="1" height="2" fill={c.wrap} />
      <rect x="9" y="2" width="1" height="4" fill={c.wrap} />
      <rect x="10" y="1" width="1" height="2" fill={c.wrap} />
      <rect x="10" y="5" width="1" height="2" fill={c.wrap} />
    </svg>
  );
}

function PixelBlossom({ size, paletteIndex }: { size: number; paletteIndex: number }) {
  const c = BLOSSOM_PALETTES[paletteIndex % BLOSSOM_PALETTES.length];
  return (
    <svg width={size} height={size} viewBox="0 0 9 9" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="3" y="0" width="3" height="2" fill={c.petal} />
      <rect x="4" y="0" width="1" height="1" fill={c.edge} />
      <rect x="0" y="3" width="2" height="3" fill={c.petal} />
      <rect x="0" y="4" width="1" height="1" fill={c.edge} />
      <rect x="7" y="3" width="2" height="3" fill={c.petal} />
      <rect x="8" y="4" width="1" height="1" fill={c.edge} />
      <rect x="3" y="7" width="3" height="2" fill={c.petal} />
      <rect x="4" y="8" width="1" height="1" fill={c.edge} />
      <rect x="2" y="2" width="5" height="5" fill={c.petal} />
      <rect x="3" y="3" width="3" height="3" fill={c.core} />
    </svg>
  );
}

function PixelSparkleStar({ size, paletteIndex }: { size: number; paletteIndex: number }) {
  const c = BLOSSOM_PALETTES[paletteIndex % BLOSSOM_PALETTES.length];
  return (
    <svg width={size} height={size} viewBox="0 0 9 9" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="4" y="0" width="1" height="9" fill={c.core} />
      <rect x="0" y="4" width="9" height="1" fill={c.core} />
      <rect x="3" y="2" width="3" height="5" fill={c.core} />
      <rect x="2" y="3" width="5" height="3" fill={c.core} />
      <rect x="4" y="4" width="1" height="1" fill="#FFFFFF" />
    </svg>
  );
}

function PixelButterfly({ size, paletteIndex }: { size: number; paletteIndex: number }) {
  const c = BUTTERFLY_PALETTES[paletteIndex % BUTTERFLY_PALETTES.length];
  return (
    <svg
      width={size + 2}
      height={size}
      viewBox="0 0 11 9"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="1" y="1" width="3" height="3" fill={c.wing} />
      <rect x="2" y="2" width="1" height="1" fill={c.inner} />
      <rect x="7" y="1" width="3" height="3" fill={c.wing} />
      <rect x="8" y="2" width="1" height="1" fill={c.inner} />
      <rect x="0" y="2" width="1" height="3" fill={c.border} />
      <rect x="10" y="2" width="1" height="3" fill={c.border} />
      <rect x="2" y="5" width="2" height="3" fill={c.wing} />
      <rect x="7" y="5" width="2" height="3" fill={c.wing} />
      <rect x="5" y="1" width="1" height="7" fill="#334155" />
    </svg>
  );
}

function PixelBow({ size, paletteIndex }: { size: number; paletteIndex: number }) {
  const c = BUTTERFLY_PALETTES[paletteIndex % BUTTERFLY_PALETTES.length];
  return (
    <svg width={size} height={Math.round(size * 0.8)} viewBox="0 0 11 8" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="1" y="1" width="3" height="4" fill={c.wing} />
      <rect x="2" y="2" width="1" height="1" fill={c.inner} />
      <rect x="7" y="1" width="3" height="4" fill={c.wing} />
      <rect x="8" y="2" width="1" height="1" fill={c.inner} />
      <rect x="4" y="2" width="3" height="2" fill={c.border} />
      <rect x="5" y="2" width="1" height="2" fill={c.inner} />
      <rect x="2" y="5" width="2" height="3" fill={c.wing} />
      <rect x="7" y="5" width="2" height="3" fill={c.wing} />
    </svg>
  );
}

interface FallingPixelCandyOverlayProps {
  enabled: boolean;
  intensity: number;
  effectType?: FallingEffectType;
}

export function FallingPixelCandyOverlay({
  enabled,
  intensity,
  effectType = 'candy',
}: FallingPixelCandyOverlayProps) {
  if (!enabled || intensity <= 0) {
    return null;
  }

  const visibleCount = Math.max(2, Math.round((PARTICLES.length * intensity) / 100));
  const opacityScale = 0.45 + (intensity / 100) * 0.55;

  // Spread selected particles across full width evenly
  const step = PARTICLES.length / visibleCount;
  const activeParticles = Array.from({ length: visibleCount }, (_, idx) => {
    const pick = Math.min(PARTICLES.length - 1, Math.floor(idx * step));
    return PARTICLES[pick];
  });

  const renderParticle = (p: ParticleSpec) => {
    if (effectType === 'blossom') {
      return p.kind === 'a' ? (
        <PixelBlossom size={p.size} paletteIndex={p.paletteIndex} />
      ) : (
        <PixelSparkleStar size={p.size - 2} paletteIndex={p.paletteIndex} />
      );
    }
    if (effectType === 'butterfly') {
      return p.kind === 'a' ? (
        <PixelButterfly size={p.size} paletteIndex={p.paletteIndex} />
      ) : (
        <PixelBow size={p.size} paletteIndex={p.paletteIndex} />
      );
    }
    return p.kind === 'a' ? (
      <PixelHeart size={p.size} paletteIndex={p.paletteIndex} />
    ) : (
      <PixelCandy size={p.size} paletteIndex={p.paletteIndex} />
    );
  };

  return (
    <div
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden motion-reduce:hidden"
      aria-hidden="true"
    >
      {activeParticles.map((p) => (
        <div
          key={p.id}
          style={{
            left: p.left,
            opacity: p.opacity * opacityScale,
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
          className="animate-pixel-fall absolute -top-8"
        >
          {renderParticle(p)}
        </div>
      ))}
    </div>
  );
}
