import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Candy,
  ExternalLink,
  Gift,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CandyRarity, GachaPullRecord } from '../services/firestoreSync';
import { Character } from '../types/character';
import { generateId } from '../utils/siteStorage';
import { CharacterImage } from './CharacterImage';

interface CandyGachaSectionProps {
  characters: Character[];
  effectsEnabled?: boolean;
  cloudHistory?: GachaPullRecord[];
  isCloudSynced?: boolean;
  onRecordPulls?: (pulls: GachaPullRecord[]) => Promise<void> | void;
  onClearHistory?: (pullIds: string[]) => Promise<void> | void;
  onSelectCharacter: (char: Character) => void;
  onBackHome: () => void;
  onGoToCharacters: () => void;
}

interface CandyFortune {
  id: string;
  name: string;
  flavor: string;
  rarity: CandyRarity;
  note: string;
  capsuleTop: string;
  capsuleBottom: string;
}

const GACHA_HISTORY_KEY = 'wyn_candy_gacha_v1';

const CANDY_FORTUNES: CandyFortune[] = [
  {
    id: 'straw-velvet',
    name: 'Kẹo Dâu Nhung Rung Rinh',
    flavor: 'Ngọt lịm',
    rarity: 'SSR',
    note: 'Vị dâu chín mọng tan chảy đầu lưỡi — báo hiệu một cuộc gặp gỡ khiến tim nàng lỡ nhịp hôm nay.',
    capsuleTop: '#FB7185',
    capsuleBottom: '#FFE4E6',
  },
  {
    id: 'golden-caramel',
    name: 'Kẹo Caramel Hoàng Kim',
    flavor: 'Ấn tượng',
    rarity: 'SSR',
    note: 'Ngọt thanh quyện chút muối biển tinh tế — nét quyến rũ khó cưỡng của những nhân vật bí ẩn.',
    capsuleTop: '#F59E0B',
    capsuleBottom: '#FEF3C7',
  },
  {
    id: 'starlight-mint',
    name: 'Kẹo Bạc Hà Ánh Sao',
    flavor: 'Cảm động',
    rarity: 'SR',
    note: 'Mát lành và dịu êm như lời thủ thỉ lúc nửa đêm dưới ánh đèn dịu nhẹ.',
    capsuleTop: '#34D399',
    capsuleBottom: '#D1FAE5',
  },
  {
    id: 'cinnamon-spark',
    name: 'Kẹo Quế Đỏ Rực Lửa',
    flavor: 'Cay nồng',
    rarity: 'SR',
    note: 'Chút cay tê nơi đầu môi nhưng hậu vị lại ấm áp đến lạ kỳ.',
    capsuleTop: '#F97316',
    capsuleBottom: '#FFEDD5',
  },
  {
    id: 'lavender-milk',
    name: 'Kẹo Sữa Oải Hương',
    flavor: 'Rung rinh',
    rarity: 'SR',
    note: 'Mùi hương dịu dàng gợi nhớ những câu chuyện chậm rãi mà sâu lắng.',
    capsuleTop: '#A78BFA',
    capsuleBottom: '#EDE9FE',
  },
  {
    id: 'peach-fizz',
    name: 'Kẹo Đào Sủi Bọt',
    flavor: 'Ngọt lịm',
    rarity: 'R',
    note: 'Tươi tắn và tinh nghịch như một buổi chiều đầy nắng.',
    capsuleTop: '#FB923C',
    capsuleBottom: '#FFF1E6',
  },
  {
    id: 'espresso-drop',
    name: 'Kẹo Cà Phê Đắng Dịu',
    flavor: 'Cảm động',
    rarity: 'R',
    note: 'Đậm đà chiều sâu tâm sự, càng nhấm nháp càng thấy thương.',
    capsuleTop: '#92400E',
    capsuleBottom: '#FDE68A',
  },
  {
    id: 'blue-sugar',
    name: 'Kẹo Đường Băng Xanh',
    flavor: 'Ấn tượng',
    rarity: 'R',
    note: 'Trong veo lấp lánh như viên ngọc nhỏ trong hũ thủy tinh của Wyn.',
    capsuleTop: '#60A5FA',
    capsuleBottom: '#DBEAFE',
  },
  {
    id: 'honey-lemon',
    name: 'Kẹo Mật Ong Chanh Vàng',
    flavor: 'Ngọt lịm',
    rarity: 'R',
    note: 'Vị chua ngọt cân bằng, tiếp thêm năng lượng dịu dàng cho cả ngày dài.',
    capsuleTop: '#FBBF24',
    capsuleBottom: '#FEF9C3',
  },
];

const CAPSULE_COLORS: { top: string; bottom: string }[] = [
  { top: '#FB7185', bottom: '#FFE4E6' },
  { top: '#34D399', bottom: '#D1FAE5' },
  { top: '#F59E0B', bottom: '#FEF3C7' },
  { top: '#60A5FA', bottom: '#DBEAFE' },
  { top: '#A78BFA', bottom: '#EDE9FE' },
];

const RARITY_STYLES: Record<
  CandyRarity,
  { badge: string; glow: string; label: string }
> = {
  SSR: {
    badge:
      'border-[#E9B146] bg-gradient-to-r from-[#FFF6D6] to-[#FFE4A3] text-[#9A5B06] dark:border-[#9E6E1B] dark:from-[#3D2C12] dark:to-[#4A3214] dark:text-[#FDE68A]',
    glow: 'shadow-[0_12px_28px_-12px_rgba(245,158,11,0.45)] border-[#E9BE6B] dark:border-[#8C6423]',
    label: 'Cực phẩm',
  },
  SR: {
    badge:
      'border-[#9ED8C3] bg-gradient-to-r from-[#ECFDF6] to-[#D1FAE8] text-[#176E53] dark:border-[#2E6B56] dark:from-[#163128] dark:to-[#1B3A30] dark:text-[#6EE7B7]',
    glow: 'shadow-[0_12px_28px_-12px_rgba(52,211,153,0.35)] border-[#8ED4B9] dark:border-[#326B56]',
    label: 'Hiếm ngọt',
  },
  R: {
    badge:
      'border-[#F0B8CC] bg-[#FFF2F6] text-[#A80D47] dark:border-[#6A3D58] dark:bg-[#311D2B] dark:text-[#FDA4AF]',
    glow: 'shadow-[0_10px_24px_-12px_rgba(244,114,182,0.28)] border-[#EAC1D0] dark:border-[#5D3B4F]',
    label: 'Dễ thương',
  },
};

function loadGachaHistory(): GachaPullRecord[] {
  try {
    const raw = window.localStorage.getItem(GACHA_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 30);
  } catch {
    return [];
  }
}

function saveGachaHistory(records: GachaPullRecord[]): void {
  try {
    window.localStorage.setItem(
      GACHA_HISTORY_KEY,
      JSON.stringify(records.slice(0, 30))
    );
  } catch {
    // Ignore storage error
  }
}

function rollRarity(): CandyRarity {
  const r = Math.random();
  if (r < 0.18) return 'SSR';
  if (r < 0.52) return 'SR';
  return 'R';
}

export function CandyGachaSection({
  characters,
  effectsEnabled = true,
  cloudHistory,
  isCloudSynced = false,
  onRecordPulls,
  onClearHistory,
  onSelectCharacter,
  onBackHome,
  onGoToCharacters,
}: CandyGachaSectionProps) {
  const [localHistory, setLocalHistory] = useState<GachaPullRecord[]>(() =>
    loadGachaHistory()
  );
  const [latestPulls, setLatestPulls] = useState<GachaPullRecord[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rarityFilter, setRarityFilter] = useState<'ALL' | CandyRarity>('ALL');

  const history = isCloudSynced ? cloudHistory ?? [] : localHistory;

  useEffect(() => {
    if (!isCloudSynced) {
      saveGachaHistory(localHistory);
    } else if (cloudHistory) {
      saveGachaHistory(cloudHistory);
    }
  }, [isCloudSynced, localHistory, cloudHistory]);

  const counts = useMemo(() => {
    const c = { SSR: 0, SR: 0, R: 0 };
    for (const item of history) {
      c[item.rarity] += 1;
    }
    return c;
  }, [history]);

  const filteredHistory = useMemo(() => {
    if (rarityFilter === 'ALL') return history;
    return history.filter((item) => item.rarity === rarityFilter);
  }, [history, rarityFilter]);

  const createPullRecord = (): GachaPullRecord => {
    const rarity = rollRarity();
    const palette =
      CAPSULE_COLORS[Math.floor(Math.random() * CAPSULE_COLORS.length)];

    if (characters.length > 0) {
      const char = characters[Math.floor(Math.random() * characters.length)];
      const matchingFortune = CANDY_FORTUNES[Math.floor(Math.random() * CANDY_FORTUNES.length)];
      const resolvedFlavor = char.flavor.trim() || matchingFortune.flavor;
      return {
        id: generateId(),
        rarity,
        title: char.name,
        subtitle: char.genre || 'Nhân vật Ổ kẹo',
        flavor: resolvedFlavor,
        note: `Viên kẹo mang vị ${resolvedFlavor.toLowerCase()} gắn kết cùng thẻ nhân vật "${char.name}".`,
        characterId: char.id,
        imageUrl: char.imageUrl,
        capsuleTop: palette.top,
        capsuleBottom: palette.bottom,
        pulledAt: Date.now(),
      };
    }

    const pool = CANDY_FORTUNES.filter((item) => item.rarity === rarity);
    const chosen =
      pool[Math.floor(Math.random() * pool.length)] ?? CANDY_FORTUNES[0];

    return {
      id: generateId(),
      rarity: chosen.rarity,
      title: chosen.name,
      subtitle: 'Kẹo định mệnh trong ổ',
      flavor: chosen.flavor,
      note: chosen.note,
      capsuleTop: chosen.capsuleTop,
      capsuleBottom: chosen.capsuleBottom,
      pulledAt: Date.now(),
    };
  };

  const handleRoll = (count: 1 | 3) => {
    if (isSpinning) return;
    setIsSpinning(true);

    window.setTimeout(() => {
      const results = Array.from({ length: count }, () => createPullRecord());
      setLatestPulls(results);
      if (isCloudSynced && onRecordPulls) {
        void onRecordPulls(results);
      } else {
        setLocalHistory((prev) => [...results, ...prev].slice(0, 30));
      }
      setIsSpinning(false);
    }, 620);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Page Header */}
      <div className="border-b border-[#F0DCE1] pb-6 dark:border-[#352632]">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A80D47] hover:underline dark:text-[#FB7185]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Quay lại Trang chủ</span>
        </button>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFF4DC] to-[#E6FAF2] text-[#A66510] ring-1 ring-[#E9C99B] dark:from-[#362816] dark:to-[#183129] dark:text-[#FCD34D] dark:ring-[#6B532B]">
              <Gift className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#241B1E] sm:text-3xl dark:text-[#F5ECF0]">
                GACHA KẸO NGON
              </h1>
              <p className="mt-1 text-sm text-[#6E5960] dark:text-[#BBA7B0]">
                {characters.length > 0
                  ? `Quay máy viên nang kẹo ngọt để triệu hồi ngẫu nhiên một nhân vật trong ${characters.length} vị kẹo hiện có.`
                  : 'Quay máy viên nang kẹo ngọt để bốc thăm hương vị định mệnh trong ngày từ hũ kẹo của Wyn.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-[#7A5B32] dark:text-[#FDE68A]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-mono tabular-nums">{history.length}</span>
            <span>lượt đã quay</span>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Patisserie Mint-Caramel Capsule Machine */}
        <section
          aria-label="Máy quay gacha kẹo ngọt"
          className="relative pt-6 lg:col-span-6"
        >
          <div className="relative rounded-[26px] border-2 border-[#E3BF91] bg-gradient-to-b from-[#FFFDF7]/95 via-[#FFF7EA]/95 to-[#F4FBF8]/95 p-5 shadow-[0_14px_34px_-16px_rgba(181,123,44,0.28)] backdrop-blur-md sm:p-6 dark:border-[#785C39] dark:from-[#211A14]/94 dark:via-[#1C1819]/94 dark:to-[#13201C]/94 dark:shadow-[0_14px_34px_-14px_rgba(0,0,0,0.68)]">
            {/* Inner sugar-mint dashed border & four caramel rivets */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[6px] overflow-hidden rounded-[19px] border border-dashed border-[#A6D8C5] dark:border-[#396253]"
            >
              <div className="absolute -top-10 -left-10 h-32 w-44 rounded-full bg-[#FFE6BA]/50 blur-2xl dark:bg-[#9E6A1C]/15" />
              <div className="absolute -right-10 -bottom-10 h-32 w-44 rounded-full bg-[#BDEFE0]/50 blur-2xl dark:bg-[#2A785F]/15" />
            </div>

            {/* Scalloped Striped Patisserie Canopy Awning */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-5 left-1/2 z-20 w-[88%] max-w-[360px] -translate-x-1/2"
            >
              <svg
                viewBox="0 0 360 40"
                fill="none"
                className="h-auto w-full drop-shadow-[0_4px_10px_rgba(166,109,40,0.22)]"
              >
                <defs>
                  <linearGradient id="awningCaramel" x1="0" y1="0" x2="0" y2="34" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FCD38D" />
                    <stop offset="100%" stopColor="#ECA853" />
                  </linearGradient>
                  <linearGradient id="awningMint" x1="0" y1="0" x2="0" y2="34" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#C8F5E5" />
                    <stop offset="100%" stopColor="#8FDCC2" />
                  </linearGradient>
                </defs>
                {/* Alternating scalloped stripes */}
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
                  const x = i * 40;
                  const isMint = i % 2 === 1;
                  return (
                    <path
                      key={i}
                      d={`M${x} 6 H${x + 40} V24 C${x + 40} 32 ${x + 28} 34 ${x + 20} 34 C${x + 12} 34 ${x} 32 ${x} 24 Z`}
                      fill={isMint ? 'url(#awningMint)' : 'url(#awningCaramel)'}
                      stroke="#B97B35"
                      strokeWidth="1.2"
                    />
                  );
                })}
                {/* Center small sign plaque */}
                <rect
                  x="118"
                  y="3"
                  width="124"
                  height="22"
                  rx="11"
                  fill="#FFFBF2"
                  stroke="#C78A3E"
                  strokeWidth="1.5"
                />
                <text
                  x="180"
                  y="17.5"
                  textAnchor="middle"
                  fill="#8C5416"
                  fontSize="9.5"
                  fontWeight="700"
                  letterSpacing="1.6"
                >
                  CANDY CAPSULE
                </text>
              </svg>
            </div>

            {/* Hanging wrapped candy & star charms on awning corners */}
            <div
              aria-hidden="true"
              style={{ transformOrigin: 'top center' }}
              className={`pointer-events-none absolute top-4 left-3 z-20 w-7 ${
                effectsEnabled ? 'animate-charm-sway' : ''
              }`}
            >
              <svg viewBox="0 0 28 52" fill="none" className="h-auto w-full">
                <line x1="14" y1="0" x2="14" y2="18" stroke="#C5904E" strokeWidth="1.4" />
                <polygon
                  points="8,24 12,27 8,30"
                  fill="#FDE68A"
                  stroke="#B87A28"
                  strokeWidth="1.1"
                />
                <polygon
                  points="20,24 16,27 20,30"
                  fill="#FDE68A"
                  stroke="#B87A28"
                  strokeWidth="1.1"
                />
                <rect
                  x="10"
                  y="21"
                  width="8"
                  height="12"
                  rx="4"
                  fill="#FB923C"
                  stroke="#B87A28"
                  strokeWidth="1.2"
                />
                <circle cx="14" cy="40" r="2.2" fill="#8FDCC2" stroke="#3F8E72" strokeWidth="1" />
              </svg>
            </div>

            <div
              aria-hidden="true"
              style={{ transformOrigin: 'top center' }}
              className={`pointer-events-none absolute top-4 right-3 z-20 w-7 ${
                effectsEnabled ? 'animate-tassel-sway' : ''
              }`}
            >
              <svg viewBox="0 0 28 52" fill="none" className="h-auto w-full">
                <line x1="14" y1="0" x2="14" y2="16" stroke="#C5904E" strokeWidth="1.4" />
                <path
                  d="M14 16L16.2 21.2L21.8 21.8L17.5 25.5L18.8 31L14 28L9.2 31L10.5 25.5L6.2 21.8L11.8 21.2Z"
                  fill="#A7F3D0"
                  stroke="#2E8B6E"
                  strokeWidth="1.2"
                />
                <circle cx="14" cy="39" r="2.2" fill="#FCD34D" stroke="#B4761F" strokeWidth="1" />
              </svg>
            </div>

            <div className="relative z-10 pt-5">
              {/* Interactive Glass Capsule Machine */}
              <div
                className={`mx-auto flex max-w-sm flex-col items-center rounded-2xl border border-[#EAD4B4] bg-white/85 p-5 shadow-inner dark:border-[#4A3B2B] dark:bg-[#191517]/85 ${
                  isSpinning && effectsEnabled ? 'animate-gacha-shake' : ''
                }`}
              >
                {/* Glass Dome */}
                <div className="relative h-44 w-48 overflow-hidden rounded-t-full rounded-b-3xl border-2 border-[#BCE6D6] bg-gradient-to-b from-[#FFFFFF] via-[#F2FCF8] to-[#FFF6E8] shadow-inner dark:border-[#396A59] dark:from-[#232D2A] dark:via-[#1C2324] dark:to-[#261E18]">
                  {/* Glass highlight */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-4 left-5 h-20 w-5 -rotate-12 rounded-full bg-white/75 blur-[1px] dark:bg-white/15"
                  />

                  {/* Floating Candy Capsules inside Dome */}
                  <div className="relative h-full w-full">
                    {[
                      { x: '18%', y: '48%', top: '#FB7185', bot: '#FFE4E6', rot: '-14deg', delay: false },
                      { x: '45%', y: '34%', top: '#34D399', bot: '#D1FAE5', rot: '12deg', delay: true },
                      { x: '66%', y: '52%', top: '#F59E0B', bot: '#FEF3C7', rot: '-8deg', delay: false },
                      { x: '30%', y: '66%', top: '#A78BFA', bot: '#EDE9FE', rot: '18deg', delay: true },
                      { x: '54%', y: '68%', top: '#60A5FA', bot: '#DBEAFE', rot: '-20deg', delay: false },
                    ].map((cap, idx) => (
                      <div
                        key={idx}
                        style={{ left: cap.x, top: cap.y, transform: `rotate(${cap.rot})` }}
                        className={`absolute h-10 w-10 ${
                          effectsEnabled
                            ? cap.delay
                              ? 'animate-gacha-float-delayed'
                              : 'animate-gacha-float'
                            : ''
                        }`}
                      >
                        <div className="h-full w-full overflow-hidden rounded-full border border-black/15 shadow-sm">
                          <div style={{ backgroundColor: cap.top }} className="h-1/2 w-full" />
                          <div
                            style={{ backgroundColor: cap.bot }}
                            className="h-1/2 w-full border-t border-black/15"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Machine Base + Spinning Dial */}
                <div className="mt-2 flex w-52 items-center justify-between rounded-2xl border-2 border-[#E3BF91] bg-gradient-to-r from-[#FCECD4] via-[#FFF6E5] to-[#E6FAF2] px-4 py-3 dark:border-[#6E5334] dark:from-[#33271B] dark:via-[#2C231D] dark:to-[#1C2F28]">
                  {/* Capsule chute */}
                  <div className="flex h-10 w-14 items-center justify-center rounded-lg border border-[#D4B185] bg-[#3E2C1E]/10 dark:border-[#5D472E] dark:bg-black/35">
                    <Candy
                      className={`h-5 w-5 text-[#B45309] dark:text-[#FBBF24] ${
                        isSpinning ? 'animate-bounce' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </div>

                  {/* Rotary knob */}
                  <button
                    type="button"
                    onClick={() => handleRoll(1)}
                    disabled={isSpinning}
                    aria-label="Vặn núm quay 1 viên kẹo"
                    className="group relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#C88C41] bg-white shadow-sm transition-transform duration-300 hover:scale-105 active:scale-95 disabled:opacity-70 dark:border-[#9E7135] dark:bg-[#2A2018]"
                  >
                    <span
                      className={`block h-2 w-8 rounded-full bg-[#D9822B] transition-transform duration-500 dark:bg-[#FBBF24] ${
                        isSpinning ? 'rotate-180' : 'group-hover:rotate-45'
                      }`}
                    />
                  </button>
                </div>

                {/* Action buttons */}
                <div className="mt-4 flex w-full flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleRoll(1)}
                    disabled={isSpinning}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D97706] to-[#E11D48] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:opacity-95 disabled:opacity-60 whitespace-nowrap"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isSpinning ? 'Đang quay...' : 'Quay 1 viên kẹo'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRoll(3)}
                    disabled={isSpinning}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#8FD4BA] bg-[#ECFDF6] px-4 py-2.5 text-xs font-bold text-[#146B4F] transition-colors hover:bg-[#D8F9EC] disabled:opacity-60 dark:border-[#2F6A56] dark:bg-[#173028] dark:text-[#6EE7B7] dark:hover:bg-[#1E3F34] whitespace-nowrap"
                  >
                    <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Quay x3 kẹo</span>
                  </button>
                </div>
              </div>

              {/* Latest Drop Result Card(s) */}
              {latestPulls.length > 0 && (
                <div className="mt-5 space-y-2.5">
                  <p className="text-xs font-bold tracking-wide text-[#8E5617] dark:text-[#FCD34D]">
                    Vừa mở từ viên nang
                  </p>
                  {latestPulls.map((drop) => {
                    const rarityStyle = RARITY_STYLES[drop.rarity];
                    const matchedChar = drop.characterId
                      ? characters.find((c) => c.id === drop.characterId) ?? null
                      : null;

                    return (
                      <div
                        key={drop.id}
                        className={`rounded-2xl border bg-white/95 p-4 transition-all dark:bg-[#1E191C]/95 ${rarityStyle.glow}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            {matchedChar ? (
                              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#EAD4DA] dark:border-[#493846]">
                                <CharacterImage
                                  src={matchedChar.imageUrl}
                                  name={matchedChar.name}
                                  className="h-full w-full"
                                />
                              </div>
                            ) : (
                              <div className="flex h-11 w-11 shrink-0 overflow-hidden rounded-full border border-black/10 shadow-xs">
                                <div className="flex h-full w-full flex-col">
                                  <div
                                    style={{ backgroundColor: drop.capsuleTop }}
                                    className="h-1/2 w-full"
                                  />
                                  <div
                                    style={{ backgroundColor: drop.capsuleBottom }}
                                    className="h-1/2 w-full border-t border-black/10"
                                  />
                                </div>
                              </div>
                            )}

                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`inline-flex items-center rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-bold ${rarityStyle.badge}`}
                                >
                                  {drop.rarity} · {rarityStyle.label}
                                </span>
                                <span className="text-[11px] font-medium text-[#7C656C] dark:text-[#BAA8B0]">
                                  {drop.flavor}
                                </span>
                              </div>
                              <h3 className="mt-1 text-sm font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                                {drop.title}
                              </h3>
                            </div>
                          </div>

                          {matchedChar && (
                            <button
                              type="button"
                              onClick={() => onSelectCharacter(matchedChar)}
                              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#E7C6CE] bg-[#FFF5F8] px-2.5 py-1 text-[11px] font-semibold text-[#A80D47] hover:bg-[#FCEEF2] dark:border-[#5D3D52] dark:bg-[#2F1E2A] dark:text-[#FDA4AF]"
                            >
                              <span>Xem thẻ</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </button>
                          )}
                        </div>

                        <p className="mt-2.5 text-xs leading-relaxed text-[#5E4A50] dark:text-[#D5C3CB]">
                          {drop.note}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right: Candy Jar Collection History */}
        <section
          aria-label="Hũ sưu tập kẹo đã quay"
          className="relative pt-6 lg:col-span-6"
        >
          <div className="relative flex h-full flex-col rounded-[26px] border-2 border-[#B3E1CE] bg-gradient-to-b from-[#FAFFFD]/95 via-[#F4FCF8]/95 to-[#FFFDF8]/95 p-5 shadow-[0_14px_34px_-16px_rgba(32,140,104,0.22)] backdrop-blur-md sm:p-6 dark:border-[#396B59] dark:from-[#14201C]/94 dark:via-[#151E1B]/94 dark:to-[#1B1917]/94 dark:shadow-[0_14px_34px_-14px_rgba(0,0,0,0.68)]">
            {/* Inner subtle scalloped corner dots */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[6px] rounded-[19px] border border-[#CBECE0] dark:border-[#2C5446]"
            />

            {/* Header */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#DDF2EA] pb-3.5 dark:border-[#294A3E]">
              <div className="flex items-center gap-2">
                <Candy
                  className="h-4 w-4 text-[#167A59] dark:text-[#6EE7B7]"
                  aria-hidden="true"
                />
                <h2 className="text-base font-bold text-[#1D352C] dark:text-[#E9F7F1]">
                  Hũ Kẹo Đã Quay
                </h2>
              </div>

              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (isCloudSynced && onClearHistory) {
                      void onClearHistory(history.map((h) => h.id));
                    } else {
                      setLocalHistory([]);
                    }
                    setLatestPulls([]);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#6E5960] transition-colors hover:bg-[#FEECEF] hover:text-[#B91C1C] dark:text-[#A9C2B8] dark:hover:bg-[#3A1E24] dark:hover:text-[#FDA4AF]"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>Làm trống hũ</span>
                </button>
              )}
            </div>

            {/* Rarity filter tabs */}
            <div className="relative z-10 mt-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'ALL', label: `Tất cả (${history.length})` },
                    { id: 'SSR', label: `SSR (${counts.SSR})` },
                    { id: 'SR', label: `SR (${counts.SR})` },
                    { id: 'R', label: `R (${counts.R})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRarityFilter(tab.id)}
                    className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                      rarityFilter === tab.id
                        ? 'bg-[#177858] text-white dark:bg-[#34D399] dark:text-[#0F241D]'
                        : 'border border-[#CFECE1] bg-white/80 text-[#3F6658] hover:bg-[#E7F8F1] dark:border-[#2C5244] dark:bg-[#192822] dark:text-[#A8D5C4]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {characters.length === 0 && (
                <button
                  type="button"
                  onClick={onGoToCharacters}
                  className="text-[11px] font-semibold text-[#167A59] hover:underline dark:text-[#6EE7B7]"
                >
                  Xem Ổ chứa kẹo
                </button>
              )}
            </div>

            {/* Pulled List or Empty Jar */}
            <div className="relative z-10 mt-4 flex-1">
              {filteredHistory.length === 0 ? (
                <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#BBE4D4] bg-white/75 px-6 py-10 text-center dark:border-[#30594B] dark:bg-[#16231E]/75">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E7F8F1] text-[#167A59] dark:bg-[#1E3B31] dark:text-[#6EE7B7]">
                    <RotateCcw className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-[#1D352C] dark:text-[#E9F7F1]">
                    {history.length === 0
                      ? 'Hũ kẹo vẫn đang chờ lượt quay đầu tiên'
                      : 'Không có viên kẹo nào thuộc hạng này'}
                  </p>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#5C756C] dark:text-[#9FC0B4]">
                    Nhấn nút Quay 1 viên kẹo hoặc vặn núm tròn ở máy bên cạnh để mở khóa những viên kẹo ngọt ngào!
                  </p>
                </div>
              ) : (
                <div className="max-h-[430px] space-y-2.5 overflow-y-auto pr-1">
                  {filteredHistory.map((item) => {
                    const style = RARITY_STYLES[item.rarity];
                    const linkedChar = item.characterId
                      ? characters.find((c) => c.id === item.characterId) ?? null
                      : null;

                    return (
                      <div
                        key={item.id}
                        className="flex items-start gap-3 rounded-xl border border-[#DCEFE7] bg-white/90 p-3 dark:border-[#2C4E41] dark:bg-[#192621]/90"
                      >
                        <div className="flex h-9 w-9 shrink-0 overflow-hidden rounded-full border border-black/10">
                          <div className="flex h-full w-full flex-col">
                            <div
                              style={{ backgroundColor: item.capsuleTop }}
                              className="h-1/2 w-full"
                            />
                            <div
                              style={{ backgroundColor: item.capsuleBottom }}
                              className="h-1/2 w-full border-t border-black/10"
                            />
                          </div>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`rounded border px-1.5 py-0.2 font-mono text-[10px] font-bold ${style.badge}`}
                              >
                                {item.rarity}
                              </span>
                              <span className="truncate text-xs font-bold text-[#1D352C] dark:text-[#E9F7F1]">
                                {item.title}
                              </span>
                            </div>

                            <span className="text-[11px] font-medium text-[#5C756C] dark:text-[#9FC0B4]">
                              {item.flavor}
                            </span>
                          </div>

                          <p className="mt-1 text-xs leading-relaxed text-[#4F625B] dark:text-[#BBD3C9]">
                            {item.note}
                          </p>

                          {linkedChar && (
                            <button
                              type="button"
                              onClick={() => onSelectCharacter(linkedChar)}
                              className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#167A59] hover:underline dark:text-[#6EE7B7]"
                            >
                              <span>Mở chi tiết nhân vật</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
