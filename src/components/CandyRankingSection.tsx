import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BarChart2,
  Candy,
  Crown,
  Heart,
  MessageSquareHeart,
  Sparkles,
} from 'lucide-react';
import { Character } from '../types/character';
import { FeedbackMood, LoveFeedback } from '../types/feedback';
import { CharacterImage } from './CharacterImage';

interface CandyRankingSectionProps {
  characters: Character[];
  feedbacks: LoveFeedback[];
  effectsEnabled?: boolean;
  onSelectCharacter: (char: Character) => void;
  onGoToLove: () => void;
  onGoToCharacters: () => void;
  onBackHome: () => void;
}

type RankingMode = 'votes' | 'rating' | 'flavors';

interface RankedTarget {
  key: string;
  name: string;
  character: Character | null;
  likesCount: number;
  voteCount: number;
  totalScore: number;
  avgRating: number;
  flavorLabel: string;
}

const FLAVOR_META: {
  id: FeedbackMood;
  label: string;
  barColor: string;
  textColor: string;
}[] = [
  {
    id: 'heart',
    label: 'Rung rinh',
    barColor: 'bg-gradient-to-r from-[#FB7185] to-[#E11D48]',
    textColor: 'text-[#C81E4B] dark:text-[#FDA4AF]',
  },
  {
    id: 'sweet',
    label: 'Ngọt lịm',
    barColor: 'bg-gradient-to-r from-[#F9A8D4] to-[#DB2777]',
    textColor: 'text-[#A80D47] dark:text-[#F9A8D4]',
  },
  {
    id: 'spicy',
    label: 'Cay nồng',
    barColor: 'bg-gradient-to-r from-[#FBBF24] to-[#D97706]',
    textColor: 'text-[#B45309] dark:text-[#FCD34D]',
  },
  {
    id: 'touching',
    label: 'Cảm động',
    barColor: 'bg-gradient-to-r from-[#93C5FD] to-[#3B82F6]',
    textColor: 'text-[#2F5DA8] dark:text-[#93C5FD]',
  },
  {
    id: 'sparkle',
    label: 'Ấn tượng',
    barColor: 'bg-gradient-to-r from-[#C4B5FD] to-[#7C3AED]',
    textColor: 'text-[#6D3FC0] dark:text-[#C4B5FD]',
  },
];

const MOOD_LABEL_MAP: Record<FeedbackMood, string> = {
  sweet: 'Ngọt lịm',
  heart: 'Rung rinh',
  spicy: 'Cay nồng',
  touching: 'Cảm động',
  sparkle: 'Ấn tượng',
};

export function CandyRankingSection({
  characters,
  feedbacks,
  effectsEnabled = true,
  onSelectCharacter,
  onGoToLove,
  onGoToCharacters,
  onBackHome,
}: CandyRankingSectionProps) {
  const [mode, setMode] = useState<RankingMode>('votes');

  const rankedTargets = useMemo<RankedTarget[]>(() => {
    const statsMap = new Map<
      string,
      {
        name: string;
        character: Character | null;
        voteCount: number;
        totalRating: number;
        moodCounts: Record<FeedbackMood, number>;
      }
    >();

    for (const char of characters) {
      statsMap.set(char.name.trim().toLowerCase(), {
        name: char.name,
        character: char,
        voteCount: 0,
        totalRating: 0,
        moodCounts: { sweet: 0, heart: 0, spicy: 0, touching: 0, sparkle: 0 },
      });
    }

    for (const fb of feedbacks) {
      const targetName = fb.characterName.trim() || 'Ổ kẹo của Wyn';
      const key = targetName.toLowerCase();
      const existing = statsMap.get(key);
      if (existing) {
        existing.voteCount += 1;
        existing.totalRating += fb.rating;
        existing.moodCounts[fb.mood] += 1;
      } else {
        const matchedChar =
          characters.find(
            (c) => c.id === fb.characterId || c.name.trim().toLowerCase() === key
          ) ?? null;
        statsMap.set(key, {
          name: targetName,
          character: matchedChar,
          voteCount: 1,
          totalRating: fb.rating,
          moodCounts: {
            sweet: fb.mood === 'sweet' ? 1 : 0,
            heart: fb.mood === 'heart' ? 1 : 0,
            spicy: fb.mood === 'spicy' ? 1 : 0,
            touching: fb.mood === 'touching' ? 1 : 0,
            sparkle: fb.mood === 'sparkle' ? 1 : 0,
          },
        });
      }
    }

    const list: RankedTarget[] = [];
    for (const [key, entry] of statsMap.entries()) {
      const avgRating =
        entry.voteCount > 0 ? entry.totalRating / entry.voteCount : 0;
      const likesCount = entry.character?.likesCount ?? 0;
      let topMood: FeedbackMood = 'heart';
      let maxMoodCount = -1;
      for (const m of Object.keys(entry.moodCounts) as FeedbackMood[]) {
        if (entry.moodCounts[m] > maxMoodCount) {
          maxMoodCount = entry.moodCounts[m];
          topMood = m;
        }
      }
      const charFlavor = entry.character?.flavor.trim();
      const flavorLabel =
        charFlavor ||
        (entry.voteCount > 0 ? MOOD_LABEL_MAP[topMood] : 'Chưa có vị');

      list.push({
        key,
        name: entry.name,
        character: entry.character,
        likesCount,
        voteCount: entry.voteCount,
        totalScore: likesCount + entry.voteCount,
        avgRating,
        flavorLabel,
      });
    }

    return list.sort((a, b) => {
      if (mode === 'rating') {
        if (b.avgRating !== a.avgRating) return b.avgRating - a.avgRating;
        return b.totalScore - a.totalScore;
      }
      if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
      if (b.likesCount !== a.likesCount) return b.likesCount - a.likesCount;
      return b.avgRating - a.avgRating;
    });
  }, [characters, feedbacks, mode]);

  const characterFlavorStats = useMemo(() => {
    const map = new Map<string, number>();
    for (const char of characters) {
      const fl = char.flavor.trim();
      if (!fl) continue;
      map.set(fl, (map.get(fl) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [characters]);

  const flavorStats = useMemo(() => {
    const counts: Record<FeedbackMood, number> = {
      sweet: 0,
      heart: 0,
      spicy: 0,
      touching: 0,
      sparkle: 0,
    };
    for (const fb of feedbacks) {
      counts[fb.mood] += 1;
    }
    const total = feedbacks.length;
    return FLAVOR_META.map((item) => ({
      ...item,
      count: counts[item.id],
      percent: total > 0 ? Math.round((counts[item.id] / total) * 100) : 0,
    })).sort((a, b) => b.count - a.count);
  }, [feedbacks]);

  const topThree = rankedTargets.slice(0, 3);
  const restTargets = rankedTargets.slice(3);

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
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FEF7DE] to-[#FDEBD3] text-[#9E6B08] ring-1 ring-[#E5C98B] dark:from-[#362916] dark:to-[#2D1E17] dark:text-[#FCD34D] dark:ring-[#74592B]">
              <Crown className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#241B1E] sm:text-3xl dark:text-[#F5ECF0]">
                Bảng Xếp Hạng vị kẹo
              </h1>
              <p className="mt-1 text-sm text-[#6E5960] dark:text-[#BBA7B0]">
                Bảng vàng vinh danh những nhân vật và hương vị kẹo được các nàng bình chọn nhiều nhất qua mục gửi lời yêu.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-[#8A5E14] dark:text-[#FDE68A]">
            <Award className="h-4 w-4" aria-hidden="true" />
            <span className="font-mono tabular-nums">{feedbacks.length}</span>
            <span>phiếu yêu thương</span>
          </div>
        </div>
      </div>

      {/* Royal Champagne-Gold Hall of Fame Frame */}
      <section aria-label="Bảng vàng vinh danh vị kẹo" className="relative mt-8 pt-6">
        <div className="relative rounded-[28px] border-2 border-[#E2C27E] bg-gradient-to-b from-[#FFFEFA]/95 via-[#FDF9EE]/95 to-[#FBF3E4]/95 p-5 shadow-[0_16px_38px_-18px_rgba(166,118,28,0.28)] backdrop-blur-md sm:p-8 dark:border-[#7B602F] dark:from-[#211A12]/94 dark:via-[#1C1612]/94 dark:to-[#181316]/94 dark:shadow-[0_16px_38px_-14px_rgba(0,0,0,0.72)]">
          {/* Inner gilded hairline frame & corner filigree brackets */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[7px] overflow-hidden rounded-[20px] border border-[#EAD49F]/85 dark:border-[#5D4825]"
          >
            <div className="absolute -top-14 left-1/2 h-36 w-80 -translate-x-1/2 rounded-full bg-[#FFE9AF]/45 blur-3xl dark:bg-[#9E7018]/18" />

            {/* Top-left & Top-right golden filigree brackets */}
            <svg
              viewBox="0 0 42 42"
              fill="none"
              className="absolute top-2 left-2 h-8 w-8 text-[#C89436] dark:text-[#B88936]"
            >
              <path
                d="M3 34V11C3 6.5 6.5 3 11 3H34"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <circle cx="9" cy="9" r="2" fill="currentColor" />
            </svg>
            <svg
              viewBox="0 0 42 42"
              fill="none"
              className="absolute top-2 right-2 h-8 w-8 -scale-x-100 text-[#C89436] dark:text-[#B88936]"
            >
              <path
                d="M3 34V11C3 6.5 6.5 3 11 3H34"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <circle cx="9" cy="9" r="2" fill="currentColor" />
            </svg>
            <svg
              viewBox="0 0 42 42"
              fill="none"
              className="absolute bottom-2 left-2 h-8 w-8 -scale-y-100 text-[#C89436] dark:text-[#B88936]"
            >
              <path
                d="M3 34V11C3 6.5 6.5 3 11 3H34"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <circle cx="9" cy="9" r="2" fill="currentColor" />
            </svg>
            <svg
              viewBox="0 0 42 42"
              fill="none"
              className="absolute right-2 bottom-2 h-8 w-8 scale-[-1] text-[#C89436] dark:text-[#B88936]"
            >
              <path
                d="M3 34V11C3 6.5 6.5 3 11 3H34"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <circle cx="9" cy="9" r="2" fill="currentColor" />
            </svg>
          </div>

          {/* Top-center Golden Laurel Wreath & Crown Crest */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -top-7 left-1/2 z-20 w-44 -translate-x-1/2 sm:w-52 ${
              effectsEnabled ? 'animate-crown-float' : ''
            }`}
          >
            <svg
              viewBox="0 0 220 52"
              fill="none"
              className="h-auto w-full drop-shadow-[0_4px_10px_rgba(182,126,22,0.32)]"
            >
              <defs>
                <linearGradient id="royalGoldGrad" x1="60" y1="8" x2="160" y2="44" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFF0B8" />
                  <stop offset="50%" stopColor="#E9B84B" />
                  <stop offset="100%" stopColor="#C4861C" />
                </linearGradient>
              </defs>
              {/* Laurel leaves left & right */}
              <path
                d="M78 36C62 34 50 24 46 14C56 17 65 23 70 30C62 24 58 18 57 12C67 16 74 23 78 32"
                fill="url(#royalGoldGrad)"
                stroke="#9C6912"
                strokeWidth="1.1"
              />
              <path
                d="M142 36C158 34 170 24 174 14C164 17 155 23 150 30C158 24 162 18 163 12C153 16 146 23 142 32"
                fill="url(#royalGoldGrad)"
                stroke="#9C6912"
                strokeWidth="1.1"
              />
              {/* Royal Crown */}
              <path
                d="M84 34L80 14L96 23L110 8L124 23L140 14L136 34Z"
                fill="url(#royalGoldGrad)"
                stroke="#8F5D0B"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <rect
                x="84"
                y="34"
                width="52"
                height="7"
                rx="3.5"
                fill="#FFF4CC"
                stroke="#8F5D0B"
                strokeWidth="1.4"
              />
              <circle cx="110" cy="8" r="2.6" fill="#FB7185" stroke="#8F5D0B" strokeWidth="1" />
              <circle cx="80" cy="14" r="2" fill="#93C5FD" stroke="#8F5D0B" strokeWidth="0.9" />
              <circle cx="140" cy="14" r="2" fill="#93C5FD" stroke="#8F5D0B" strokeWidth="0.9" />
            </svg>
          </div>

          {/* Hanging Gold Ribbon Medals on Sides */}
          <div
            aria-hidden="true"
            style={{ transformOrigin: 'top center' }}
            className={`pointer-events-none absolute -top-1 left-7 z-20 hidden w-6 sm:block ${
              effectsEnabled ? 'animate-charm-sway-slow' : ''
            }`}
          >
            <svg viewBox="0 0 24 54" fill="none" className="h-auto w-full">
              <path d="M8 0H16V24L12 20L8 24V0Z" fill="#E11D48" stroke="#9F1239" strokeWidth="1" />
              <circle cx="12" cy="34" r="7" fill="#FDE68A" stroke="#A16207" strokeWidth="1.3" />
              <circle cx="12" cy="34" r="3" fill="#F59E0B" />
            </svg>
          </div>

          <div
            aria-hidden="true"
            style={{ transformOrigin: 'top center' }}
            className={`pointer-events-none absolute -top-1 right-7 z-20 hidden w-6 sm:block ${
              effectsEnabled ? 'animate-charm-sway' : ''
            }`}
          >
            <svg viewBox="0 0 24 54" fill="none" className="h-auto w-full">
              <path d="M8 0H16V24L12 20L8 24V0Z" fill="#E11D48" stroke="#9F1239" strokeWidth="1" />
              <circle cx="12" cy="34" r="7" fill="#FDE68A" stroke="#A16207" strokeWidth="1.3" />
              <circle cx="12" cy="34" r="3" fill="#F59E0B" />
            </svg>
          </div>

          <div className="relative z-10 pt-3">
            {/* Segmented Mode Selector */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEDDB3] pb-4 dark:border-[#493A21]">
              <div className="flex items-center gap-2">
                <BarChart2
                  className="h-4 w-4 text-[#A67013] dark:text-[#FCD34D]"
                  aria-hidden="true"
                />
                <h2 className="text-base font-bold text-[#382914] dark:text-[#FCEEC9]">
                  Bảng Vinh Danh Ngọt Ngào
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#E7CFA0] bg-white/85 p-1 dark:border-[#554223] dark:bg-[#19140E]">
                {(
                  [
                    { id: 'votes', label: 'Được thương nhất' },
                    { id: 'rating', label: 'Độ rung động ★' },
                    { id: 'flavors', label: 'Hương vị kẹo' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMode(tab.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      mode === tab.id
                        ? 'bg-[#B47816] text-white shadow-xs dark:bg-[#D99B26] dark:text-[#1C1408]'
                        : 'text-[#6E5631] hover:bg-[#FDF5E2] dark:text-[#D5BE8F] dark:hover:bg-[#2A2115]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {mode === 'flavors' ? (
              <div className="mt-6 space-y-5">
                {characterFlavorStats.length > 0 && (
                  <div className="rounded-2xl border border-[#EAD7AA] bg-white/90 p-4 dark:border-[#4B3B21] dark:bg-[#1E1812]/90">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#9C6C1C] dark:text-[#FCD34D]">
                      <Candy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Vị kẹo của các nhân vật trong Ổ</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {characterFlavorStats.map((fl) => (
                        <span
                          key={fl.name}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C98B] bg-[#FFF8E6] px-3 py-1 text-xs font-semibold text-[#7A5312] dark:border-[#6A5226] dark:bg-[#2C2113] dark:text-[#FDE68A]"
                        >
                          <span>{fl.name}</span>
                          <span className="font-mono text-[11px] opacity-80">
                            ({fl.count})
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <p className="text-xs text-[#6E5631] dark:text-[#CAB68F]">
                  Thống kê hương vị cảm nhận được các nàng chọn nhiều nhất khi gửi lời yêu cho chồng.
                </p>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  {flavorStats.map((item, idx) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-[#EAD7AA] bg-white/90 p-4 dark:border-[#4B3B21] dark:bg-[#1E1812]/90"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#9C6C1C] tabular-nums dark:text-[#FCD34D]">
                            0{idx + 1}
                          </span>
                          <span className={`text-sm font-bold ${item.textColor}`}>
                            {item.label}
                          </span>
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#5E4A2A] tabular-nums dark:text-[#E5D3AE]">
                          {item.count} phiếu ({item.percent}%)
                        </span>
                      </div>

                      <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#F5EAD2] dark:bg-[#2F2518]">
                        <div
                          style={{ width: `${Math.max(item.percent, item.count > 0 ? 6 : 0)}%` }}
                          className={`h-full rounded-full transition-all duration-300 ${item.barColor}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={onGoToLove}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#A80D47] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#8E0A3B] dark:bg-[#E11D48]"
                  >
                    <MessageSquareHeart className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Bình chọn hương vị ngay</span>
                  </button>
                </div>
              </div>
            ) : rankedTargets.length === 0 ? (
              <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#DFC58C] bg-white/75 px-6 py-12 text-center dark:border-[#5C4825] dark:bg-[#1A140E]/75">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEF5DC] text-[#A67013] dark:bg-[#312412] dark:text-[#FCD34D]">
                  <Sparkles className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#382914] dark:text-[#FCEEC9]">
                  Bảng vàng đang chờ những vị kẹo đầu tiên
                </h3>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#6E5631] dark:text-[#CAB68F]">
                  Khi có lời yêu thương được gửi hoặc có thẻ nhân vật mới trong Ổ chứa kẹo, thứ hạng Top 1–2–3 sẽ tự động tỏa sáng tại đây!
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={onGoToLove}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#B47816] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#96610E] dark:bg-[#D99B26] dark:text-[#1C1408]"
                  >
                    <MessageSquareHeart className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Gửi lời yêu đầu tiên</span>
                  </button>
                  <button
                    type="button"
                    onClick={onGoToCharacters}
                    className="rounded-xl border border-[#DFC58C] bg-white px-4 py-2 text-xs font-semibold text-[#7A571A] hover:bg-[#FDF6E6] dark:border-[#5D4926] dark:bg-[#241C13] dark:text-[#FDE68A]"
                  >
                    Vào Ổ chứa kẹo
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-6">
                {/* 3-Step Podium */}
                <div className="grid gap-4 md:grid-cols-3 md:items-end">
                  {topThree.map((entry, idx) => {
                    const rank = idx + 1;
                    const podiumOrder =
                      rank === 1
                        ? 'md:order-2 md:min-h-[210px] border-[#E5B852] bg-gradient-to-b from-[#FFFDF2] to-[#FFF2CC] shadow-[0_12px_28px_-14px_rgba(217,155,38,0.45)] dark:border-[#9E7422] dark:from-[#2B2111] dark:to-[#22190D]'
                        : rank === 2
                          ? 'md:order-1 md:min-h-[180px] border-[#D5DBE7] bg-gradient-to-b from-[#FFFFFF] to-[#F4F6FA] dark:border-[#50586A] dark:from-[#20232C] dark:to-[#191B22]'
                          : 'md:order-3 md:min-h-[168px] border-[#E7C2B1] bg-gradient-to-b from-[#FFFDFB] to-[#FCEEE7] dark:border-[#6A4A3E] dark:from-[#261B17] dark:to-[#1D1513]';

                    return (
                      <div
                        key={entry.key}
                        className={`flex flex-col justify-between rounded-2xl border-2 p-4 text-center transition-transform hover:-translate-y-0.5 ${podiumOrder}`}
                      >
                        <div>
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="font-mono text-[#8A5E14] tabular-nums dark:text-[#FDE68A]">
                              #{rank}
                            </span>
                            {rank === 1 && (
                              <Crown
                                className="h-4 w-4 text-[#D97706] dark:text-[#FCD34D]"
                                aria-hidden="true"
                              />
                            )}
                          </div>

                          <div className="mx-auto mt-2 h-14 w-14 overflow-hidden rounded-full border-2 border-[#E5C98B] bg-[#FFF8E6] dark:border-[#785F2D] dark:bg-[#2E2416]">
                            {entry.character?.imageUrl ? (
                              <CharacterImage
                                src={entry.character.imageUrl}
                                name={entry.name}
                                className="h-full w-full"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-base font-bold text-[#9E6B08] dark:text-[#FCD34D]">
                                {entry.name.slice(0, 1).toUpperCase()}
                              </div>
                            )}
                          </div>

                          <h3 className="mt-2.5 truncate text-sm font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                            {entry.name}
                          </h3>
                          <p className="mt-0.5 text-[11px] font-medium text-[#7A6242] dark:text-[#C5B18C]">
                            {entry.flavorLabel}
                          </p>
                        </div>

                        <div className="mt-3 border-t border-black/8 pt-2.5 dark:border-white/10">
                          <div className="flex flex-wrap items-center justify-center gap-2.5 font-mono text-xs font-semibold tabular-nums">
                            <span className="inline-flex items-center gap-1 text-[#C81E4B] dark:text-[#FDA4AF]">
                              <Heart className="h-3 w-3 fill-current" aria-hidden="true" />
                              <span>{entry.likesCount} tim</span>
                            </span>
                            <span className="text-[#8A5E14] dark:text-[#FCD34D]">
                              {entry.voteCount} lời yêu
                            </span>
                            {entry.voteCount > 0 && (
                              <span className="text-[#B47816] dark:text-[#FDE68A]">
                                · {entry.avgRating.toFixed(1)}★
                              </span>
                            )}
                          </div>

                          {entry.character && (
                            <button
                              type="button"
                              onClick={() => onSelectCharacter(entry.character!)}
                              className="mt-2 text-[11px] font-semibold text-[#9E6B08] hover:underline dark:text-[#FCD34D]"
                            >
                              Xem thẻ nhân vật
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Remaining Ranked Rows */}
                {restTargets.length > 0 && (
                  <div className="divide-y divide-[#EFE0BA] rounded-2xl border border-[#EAD7AA] bg-white/85 dark:divide-[#42341D] dark:border-[#4B3B21] dark:bg-[#1B1610]/85">
                    {restTargets.map((entry, idx) => (
                      <div
                        key={entry.key}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 font-mono text-xs font-bold text-[#8A5E14] tabular-nums dark:text-[#FDE68A]">
                            #{idx + 4}
                          </span>
                          <div>
                            <p className="text-sm font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                              {entry.name}
                            </p>
                            <p className="text-[11px] text-[#7A6242] dark:text-[#C5B18C]">
                              {entry.flavorLabel}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 font-mono text-xs font-semibold tabular-nums">
                          <span className="inline-flex items-center gap-1 text-[#C81E4B] dark:text-[#FDA4AF]">
                            <Heart className="h-3 w-3 fill-current" aria-hidden="true" />
                            <span>{entry.likesCount}</span>
                          </span>
                          <span className="text-[#8A5E14] dark:text-[#FCD34D]">
                            {entry.voteCount} lời yêu
                          </span>
                          {entry.character && (
                            <button
                              type="button"
                              onClick={() => onSelectCharacter(entry.character!)}
                              className="font-sans text-[11px] font-semibold text-[#9E6B08] hover:underline dark:text-[#FCD34D]"
                            >
                              Chi tiết
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
