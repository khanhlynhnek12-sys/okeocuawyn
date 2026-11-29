import { memo, useMemo } from 'react';

interface PixelRun {
  x: number;
  y: number;
  w: number;
  fill: string;
}

function compilePixelRows(
  rows: string[],
  palette: Record<string, string>
): PixelRun[] {
  const runs: PixelRun[] = [];
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const fill = palette[ch];
      if (!fill) {
        x++;
        continue;
      }
      let w = 1;
      while (x + w < row.length && row[x + w] === ch) {
        w++;
      }
      runs.push({ x, y, w, fill });
      x += w;
    }
  }
  return runs;
}

// Faithful 23x18 pixel grid of the pastel blue ribbon bow (Image 2)
const BOW_ROWS = [
  '...OOOOO.......OOOOO...',
  '..OWWLLLO.....OLLLLLO..',
  '.OWLLLLLLO...OLLLLLLLO.',
  '.OLOOOOOLLO.OLLOOOOOOLO',
  '.OLOWWLLLLOOOLLLLMMLLLO',
  '.OLOWLLLLLOOOLLLLMMLLLO',
  '.OLLLLMMMLOWOLLLLMMLLLO',
  '.OLLOOOOOLOOOLOOOOOOLLO',
  '..OLLLLMMOOOOOMMMLLLLO.',
  '...OOOOOLLLLLLLOOOOOO..',
  '....OLLLLOO.OOLLMMO....',
  '...OLLLLLO...OLLLLLO...',
  '..OLLLLLO.....OLLLLLO..',
  '.OLLLLMO.......OMLLLLO.',
  '.OLLOLLO.......OLLOLMO.',
  '..OO.OO.........OO.OO..',
];

const BOW_PALETTE: Record<string, string> = {
  O: '#7EC0F9', // sky blue outline
  L: '#D7EEFF', // soft pastel ice blue fill
  M: '#AFDAFD', // mid sky blue shading
  W: '#FFFFFF', // bright glossy highlight
};

export const PixelBlueBow = memo(function PixelBlueBow({
  className = '',
}: {
  className?: string;
}) {
  const runs = useMemo(() => compilePixelRows(BOW_ROWS, BOW_PALETTE), []);

  return (
    <svg
      viewBox="0 0 23 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      {runs.map((r, idx) => (
        <rect
          key={idx}
          x={r.x}
          y={r.y}
          width={r.w}
          height={1}
          fill={r.fill}
        />
      ))}
    </svg>
  );
});

// Faithful ornate scalloped pixel angel wings with dangling crystal drops (Image 1)
// Left half is defined on a 32x62 grid and mirrored cleanly to form full 64x62 wings.
const LEFT_WING_ROWS = [
  '.............OOOOOO.............', // 0
  '...........OOBBBBBBOO...........', // 1
  '.........OOBBBLLLLBBBOO.........', // 2
  '........OBBBLLLLLLLLBBBO........', // 3
  '.......OBBBLLWWWWWWLLBBBO.......', // 4
  '......OBBBLLWWWWWWWWLLBBBO......', // 5
  '.....OBBBLLWWPPPPPPWWLLBBBO.....', // 6
  '....OBBBLLWWPPWWWWPPWWLLBBBO....', // 7
  '....OBBLLWWPPWWWWWWPPWWLLBBO....', // 8
  '...OBBLLWWPPWWWWWWWWPPWWLLBBO...', // 9
  '...OBLLWWPPWWCCCCCCWWPPWWLLBO...', // 10
  '..OBBLLWWPPWWCCCCCCWWPPWWLLBBO..', // 11
  '..OBLLWWPPWWCCWWWWCCWWPPWWLLBO..', // 12
  '.OBBLLWPPWWCCWWWWWWCCWWPPWLLBBO.', // 13
  '.OBLLWWPWWCCWWPPPPWWCCWWPWLLBBO.', // 14
  '.OBLLWWPWWCWWPPPPPPWWCWWPWLLBBO.', // 15
  'OBBLLWPWWCWWPPWWWWPPWWCWWPWLLBBO', // 16
  'OBLLWWPWWCWWPWWWWWWPWWCWWPWWLLBO', // 17
  'OBLLWWPWWCWPWWWWWWWWPWCWWPWWLLBO', // 18
  'OBLLWPWWCWWPWWPPPPWWPWWCWWPWLLBO', // 19
  'OBLLWPWWCWWPWWPPPPWWPWWCWWPWLLBO', // 20
  'OBBLWPWWCWWPWWPPPPWWPWWCWWPWLBBO', // 21
  '.OBLLWPWWCWWPWWWWWWPWWCWWPWLLBO.', // 22
  '.OBBLLWPWWCWWPWWWWPWWCWWPWLLBBO.', // 23
  '.OOBLLWPWWCWWPPPPPPWWCWWPWLLBOO.', // 24
  '..OBLLWWPWWCWWPPPPWWCWWPWWLLBO..', // 25
  '..OBBLLWWPWWCWWWWWWCWWPWWLLBBO..', // 26
  '...OBBLLWWPWWCCCCCCWWPWWLLBBO...', // 27
  '..OOBLLWWPPWWCCCCCCWWPPWWLLBOO..', // 28
  '.OBBBLLWWPPWWWWWWWWWWPPWWLLBBBO.', // 29
  '.OBBLLWWPPWWCCCCCCCCWWPPWWLLBBO.', // 30
  'OBBLLWWPPWWCCWWWWWWCCWWPPWWLLBBO', // 31
  'OBLLWWPPWWCCWWWWWWWWCCWWPPWWLLBO', // 32
  'OBLLWWPWWCCWWPPPPPPWWCCWWPWWLLBO', // 33
  '.OBLLWPWWCWWPPPPPPPPWWCWWPWLLBO.', // 34
  '.OOBBLWPWCWWPPPWWPPPWWCWPWLBBOO.', // 35
  '..OOOBLWPWCWWPWWWWPWWCWPWLBOOO..', // 36
  '....OBLLWPWCWWWWWWWWCWPWLLBO....', // 37
  '....OOBBLWPWCCCCCCCCWPWLBBOO....', // 38
  '.....OOOBLLWPPPPPPPPWLLBOOO.....', // 39
  '.......OOBBLLWWWWWWLLBBOO.......', // 40
  '........OOOBBBBBBBBBBOOO........', // 41
  '.....OO...OOOOBBBBOOOO...OO.....', // 42
  '.....OBO.....OOBBOO.....OBO.....', // 43
  '......OBO.....OBBO.....OBO......', // 44
  '......OBO.....OBBO.....OBO......', // 45
  '.......OBO....OLLO....OBO.......', // 46
  '.......OBO...OBWWBO...OBO.......', // 47
  '......OOBOO..OBPPBO..OOBOO......', // 48
  '.....OBLLLBO.OBWWBO.OBLLLBO.....', // 49
  '.....OBWWLBO..OBBO..OBLWWBO.....', // 50
  '....OBWWWWBO..OBBO..OBWWWWBO....', // 51
  '....OBPWWPBO...OO...OBPWWPBO....', // 52
  '.....OBPPBO..........OBPPBO.....', // 53
  '.....OOBBOO..........OOBBOO.....', // 54
  '......OOOO............OOOO......', // 55
];

const WING_PALETTE: Record<string, string> = {
  O: '#2B3A67', // deep indigo-slate outline matching beaded border
  B: '#7BA9F2', // outer sky-periwinkle feather tone
  L: '#B9DCFF', // light ice blue feather tone
  C: '#D6D4FF', // cool lavender-blue inner glow
  P: '#EAE2FF', // soft pastel lilac-pink shimmer
  W: '#FFFFFF', // pure bright white feather core
};

export const PixelOrnateWings = memo(function PixelOrnateWings({
  className = '',
  effectsEnabled = true,
}: {
  className?: string;
  effectsEnabled?: boolean;
}) {
  const { leftRuns, rightRuns, centerDropRuns } = useMemo(() => {
    const left = compilePixelRows(LEFT_WING_ROWS, WING_PALETTE);
    const right = left.map((r) => ({
      ...r,
      x: 64 - r.x - r.w,
    }));

    // Central dangling crystal pendant drop matching Image 1
    const centerRows = [
      '..OO..',
      '.OBBO.',
      '.OBBO.',
      '.OLLO.',
      'OBWWBO',
      'OBPPBO',
      'OBWWBO',
      'OBPPBO',
      '.OBBO.',
      '..OO..',
    ];
    const center = compilePixelRows(centerRows, WING_PALETTE).map((r) => ({
      ...r,
      x: r.x + 29,
      y: r.y + 44,
    }));

    return { leftRuns: left, rightRuns: right, centerDropRuns: center };
  }, []);

  return (
    <svg
      viewBox="0 0 64 58"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      {/* Left Ornate Wing */}
      <g
        style={{ transformOrigin: '30px 26px' }}
        className={effectsEnabled ? 'animate-wing-flap-left' : ''}
      >
        {leftRuns.map((r, idx) => (
          <rect
            key={`l-${idx}`}
            x={r.x}
            y={r.y}
            width={r.w}
            height={1}
            fill={r.fill}
          />
        ))}
      </g>

      {/* Right Ornate Wing (Mirrored) */}
      <g
        style={{ transformOrigin: '34px 26px' }}
        className={effectsEnabled ? 'animate-wing-flap-right' : ''}
      >
        {rightRuns.map((r, idx) => (
          <rect
            key={`r-${idx}`}
            x={r.x}
            y={r.y}
            width={r.w}
            height={1}
            fill={r.fill}
          />
        ))}
      </g>

      {/* Center Dangling Crystal Drop */}
      <g className={effectsEnabled ? 'animate-center-gem' : ''}>
        {centerDropRuns.map((r, idx) => (
          <rect
            key={`c-${idx}`}
            x={r.x}
            y={r.y}
            width={r.w}
            height={1}
            fill={r.fill}
          />
        ))}
      </g>
    </svg>
  );
});

// Cute 15x14 pixel blue blossom with soft butter-gold center & mint leaves
const FLOWER_CLEAN_ROWS = [
  '.....OOOOO.....',
  '....OWLLLLO....',
  '...OWLLLLLLO...',
  '.OOOLWLLLWLOOO.',
  'OWLLLOYYYOLLLLO',
  'OLLLLYYYYYLLLLO',
  'OLLLLYYAYYLLLLO',
  '.OOLLYYYYYLLOO.',
  'OWLLLOYYYOLLLLO',
  'OLLLLLLLLLLLLLO',
  '.OOOOLLLLLOOOO.',
  '...TTTOOOOTTT..',
  '..TMMT.TT.TMMT.',
  '...TT..TT..TT..',
];

const FLOWER_CLEAN_PALETTE: Record<string, string> = {
  O: '#5CA4F5',
  L: '#DDF1FF',
  W: '#FFFFFF',
  Y: '#FEF08A',
  A: '#F59E0B',
  T: '#34D399',
  M: '#A7F3D0',
};

export const PixelBlueFlower = memo(function PixelBlueFlower({
  className = '',
}: {
  className?: string;
}) {
  const runs = useMemo(
    () => compilePixelRows(FLOWER_CLEAN_ROWS, FLOWER_CLEAN_PALETTE),
    []
  );

  return (
    <svg
      viewBox="0 0 15 14"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      {runs.map((r, idx) => (
        <rect
          key={idx}
          x={r.x}
          y={r.y}
          width={r.w}
          height={1}
          fill={r.fill}
        />
      ))}
    </svg>
  );
});

// Delicate 15x12 pastel blue & periwinkle pixel butterfly
const BUTTERFLY_ROWS = [
  '...O.......O...',
  '....O.....O....',
  '.OOO.O...O.OOO.',
  'OBBBO.O.O.OBBBO',
  'OBWWBBOOOOBWWBO',
  'OBLLBBOCCOBLLBO',
  '.OBBBBOCCOBBBO.',
  '..OOOBOCCOBOO..',
  '.OBLLBOCCOBLLO.',
  '.OBWWBOOOOBWWO.',
  '..OOO......OOO.',
];

const BUTTERFLY_PALETTE: Record<string, string> = {
  O: '#2E59B8', // crisp cobalt-indigo butterfly outline
  B: '#7EC0FA', // sky blue wing edge
  L: '#C4E4FF', // soft ice blue wing
  W: '#FFFFFF', // white wing dot
  C: '#4F46E5', // tiny body
};

export const PixelButterfly = memo(function PixelButterfly({
  className = '',
}: {
  className?: string;
}) {
  const runs = useMemo(
    () => compilePixelRows(BUTTERFLY_ROWS, BUTTERFLY_PALETTE),
    []
  );

  return (
    <svg
      viewBox="0 0 15 11"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      {runs.map((r, idx) => (
        <rect
          key={idx}
          x={r.x}
          y={r.y}
          width={r.w}
          height={1}
          fill={r.fill}
        />
      ))}
    </svg>
  );
});

export const PixelFlowerWithButterfly = memo(function PixelFlowerWithButterfly({
  className = '',
  effectsEnabled = true,
  flip = false,
}: {
  className?: string;
  effectsEnabled?: boolean;
  flip?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`relative inline-flex items-end justify-center ${
        flip ? '-scale-x-100' : ''
      } ${className}`}
    >
      <PixelBlueFlower className="h-full w-full drop-shadow-[0_3px_6px_rgba(59,130,246,0.22)]" />
      <PixelButterfly
        className={`absolute -top-[34%] -right-[16%] h-[64%] w-[72%] rotate-12 drop-shadow-[0_3px_6px_rgba(37,99,235,0.28)] ${
          effectsEnabled ? 'animate-butterfly-sway' : ''
        }`}
      />
    </div>
  );
});

