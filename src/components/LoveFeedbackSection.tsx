import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  MessageSquareHeart,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Character } from '../types/character';
import { FeedbackMood, LoveFeedback } from '../types/feedback';
import { generateId } from '../utils/siteStorage';
import { CharacterImage } from './CharacterImage';

interface LoveFeedbackSectionProps {
  characters: Character[];
  feedbacks: LoveFeedback[];
  isAdminUnlocked: boolean;
  defaultSenderName?: string;
  effectsEnabled?: boolean;
  onAddFeedback: (item: LoveFeedback) => void;
  onDeleteFeedback: (id: string) => void;
  onBackHome: () => void;
  onGoToCharacters: () => void;
}

const MOOD_OPTIONS: {
  id: FeedbackMood;
  label: string;
  badgeClass: string;
}[] = [
  {
    id: 'sweet',
    label: 'Ngọt lịm',
    badgeClass:
      'border-[#F5C6D8] bg-[#FFF0F6] text-[#A80D47] dark:border-[#6B3A57] dark:bg-[#361D2E] dark:text-[#FDA4AF]',
  },
  {
    id: 'heart',
    label: 'Rung rinh',
    badgeClass:
      'border-[#F6C8CF] bg-[#FFF3F4] text-[#C81E4B] dark:border-[#6E3646] dark:bg-[#381C26] dark:text-[#FF9EBB]',
  },
  {
    id: 'spicy',
    label: 'Cay nồng',
    badgeClass:
      'border-[#F5D0A9] bg-[#FFF6EB] text-[#B45309] dark:border-[#6B4829] dark:bg-[#362417] dark:text-[#FCD34D]',
  },
  {
    id: 'touching',
    label: 'Cảm động',
    badgeClass:
      'border-[#C8DCF8] bg-[#F1F7FF] text-[#2F5DA8] dark:border-[#3A4F7A] dark:bg-[#1E2A42] dark:text-[#93C5FD]',
  },
  {
    id: 'sparkle',
    label: 'Ấn tượng',
    badgeClass:
      'border-[#DDD0FA] bg-[#F6F2FF] text-[#6D3FC0] dark:border-[#4F3D78] dark:bg-[#292042] dark:text-[#C4B5FD]',
  },
];

function formatTime(ts: number): string {
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return '';
  }
}

export function LoveFeedbackSection({
  characters,
  feedbacks,
  isAdminUnlocked,
  defaultSenderName = '',
  effectsEnabled = true,
  onAddFeedback,
  onDeleteFeedback,
  onBackHome,
  onGoToCharacters,
}: LoveFeedbackSectionProps) {
  const [selectedCharId, setSelectedCharId] = useState<string>(() =>
    characters.length > 0 ? characters[0].id : 'custom'
  );
  const [customCharName, setCustomCharName] = useState('');
  const [senderName, setSenderName] = useState(() => defaultSenderName);
  const [mood, setMood] = useState<FeedbackMood>('heart');
  const [rating, setRating] = useState<number>(5);
  const [message, setMessage] = useState('');
  const [errorNote, setErrorNote] = useState('');
  const [successNote, setSuccessNote] = useState('');
  const [filterCharKey, setFilterCharKey] = useState<string>('all');

  useEffect(() => {
    if (defaultSenderName && !senderName.trim()) {
      setSenderName(defaultSenderName);
    }
  }, [defaultSenderName, senderName]);

  useEffect(() => {
    if (
      selectedCharId !== 'custom' &&
      !characters.some((c) => c.id === selectedCharId)
    ) {
      setSelectedCharId(characters.length > 0 ? characters[0].id : 'custom');
    }
  }, [characters, selectedCharId]);

  const selectedCharacter = useMemo(
    () => characters.find((c) => c.id === selectedCharId) ?? null,
    [characters, selectedCharId]
  );

  const uniqueFeedbackChars = useMemo(() => {
    const map = new Map<string, string>();
    for (const fb of feedbacks) {
      const key = fb.characterName.trim();
      if (key && !map.has(key)) {
        map.set(key, key);
      }
    }
    return Array.from(map.values());
  }, [feedbacks]);

  const visibleFeedbacks = useMemo(() => {
    if (filterCharKey === 'all') return feedbacks;
    return feedbacks.filter((fb) => fb.characterName.trim() === filterCharKey);
  }, [feedbacks, filterCharKey]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorNote('');
    setSuccessNote('');

    const targetName = selectedCharacter
      ? selectedCharacter.name
      : customCharName.trim() || 'Ổ kẹo của Wyn';

    if (!message.trim()) {
      setErrorNote('Nàng hãy viết vài dòng nhận xét hoặc lời yêu trước khi gửi nhé.');
      return;
    }

    const newFeedback: LoveFeedback = {
      id: generateId(),
      characterId: selectedCharacter ? selectedCharacter.id : 'custom',
      characterName: targetName,
      senderName: senderName.trim() || 'Một nàng giấu tên',
      mood,
      rating,
      message: message.trim(),
      createdAt: Date.now(),
    };

    onAddFeedback(newFeedback);
    setMessage('');
    setSuccessNote(`Đã gửi lời yêu tới "${targetName}" thành công!`);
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
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FCEEF2] to-[#EAF2FE] text-[#A80D47] ring-1 ring-[#EED9DE] dark:from-[#331F31] dark:to-[#20273D] dark:text-[#FB7185] dark:ring-[#4E3652]">
              <Heart className="h-6 w-6 fill-current/15" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#241B1E] sm:text-3xl dark:text-[#F5ECF0]">
                NƠI GỬI LỜI YÊU CHO CHỒNG
              </h1>
              <p className="mt-1 text-sm text-[#6E5960] dark:text-[#BBA7B0]">
                Chọn nhân vật nàng thương để gửi lại cảm nhận, chấm tim và lưu giữ những lời nhắn ngọt ngào.
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#EED9DE] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#7A3548] dark:border-[#3E2D3D] dark:bg-[#1E1721] dark:text-[#FDA4AF]">
            <Sparkles className="h-3.5 w-3.5 text-[#A80D47] dark:text-[#FB7185]" aria-hidden="true" />
            <span className="font-mono tabular-nums">{feedbacks.length}</span>
            <span>lời yêu đã gửi</span>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Love Letter Stationery Frame */}
        <section
          aria-label="Khung gửi nhận xét nhân vật"
          className="relative pt-3 lg:col-span-6"
        >
          <form
            onSubmit={handleSubmit}
            className="relative rounded-[24px] border-2 border-[#E7B6CB] bg-gradient-to-b from-[#FFFDFD]/95 via-[#FFF6F9]/95 to-[#FDEFF5]/95 p-5 shadow-[0_14px_34px_-16px_rgba(190,82,128,0.28)] backdrop-blur-md sm:p-6 dark:border-[#784763] dark:from-[#211520]/94 dark:via-[#1C141E]/94 dark:to-[#18121D]/94 dark:shadow-[0_14px_34px_-14px_rgba(0,0,0,0.68)]"
          >
            {/* Inner dashed stationery stitch border & warm blush glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[6px] overflow-hidden rounded-[17px] border border-dashed border-[#F0C8DA] dark:border-[#5D364D]"
            >
              <div className="absolute -top-12 -right-10 h-36 w-48 rounded-full bg-[#FFD8E8]/55 blur-2xl dark:bg-[#9D295B]/20" />
              <div className="absolute -bottom-12 -left-10 h-36 w-48 rounded-full bg-[#FFE9D6]/50 blur-2xl dark:bg-[#824B2D]/16" />
              {/* Four corner lace dots */}
              <span className="absolute top-2 left-2 h-1.5 w-1.5 rounded-full bg-[#E598B8]/70 dark:bg-[#B86A8E]/70" />
              <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-[#E598B8]/70 dark:bg-[#B86A8E]/70" />
              <span className="absolute bottom-2 left-2 h-1.5 w-1.5 rounded-full bg-[#E598B8]/70 dark:bg-[#B86A8E]/70" />
              <span className="absolute right-2 bottom-2 h-1.5 w-1.5 rounded-full bg-[#E598B8]/70 dark:bg-[#B86A8E]/70" />
            </div>

            {/* Top-center strawberry satin ribbon bow & heart wax seal */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-4 left-1/2 z-20 w-44 -translate-x-1/2 sm:w-52"
            >
              <svg
                viewBox="0 0 220 44"
                fill="none"
                className="h-auto w-full overflow-visible drop-shadow-[0_3px_8px_rgba(205,82,130,0.3)]"
              >
                <defs>
                  <linearGradient id="pinkBowGrad" x1="40" y1="6" x2="180" y2="34" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FFE4EF" />
                    <stop offset="50%" stopColor="#F9B4CE" />
                    <stop offset="100%" stopColor="#F08AB3" />
                  </linearGradient>
                  <linearGradient id="waxSealGrad" x1="110" y1="8" x2="110" y2="38" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#F45D92" />
                    <stop offset="100%" stopColor="#B81952" />
                  </linearGradient>
                </defs>
                {/* Fluttering left ribbon tail & loop */}
                <g
                  style={{ transformOrigin: '104px 20px' }}
                  className={effectsEnabled ? 'animate-leaf-flutter-a' : ''}
                >
                  <path
                    d="M96 22C74 14 52 12 40 22C52 32 76 30 98 24Z"
                    fill="url(#pinkBowGrad)"
                    stroke="#BA5C84"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M94 24L52 37L62 28L46 25L94 21Z"
                    fill="#F8C0D6"
                    stroke="#BA5C84"
                    strokeWidth="1.3"
                  />
                </g>
                {/* Fluttering right ribbon tail & loop */}
                <g
                  style={{ transformOrigin: '116px 20px' }}
                  className={effectsEnabled ? 'animate-leaf-flutter-b' : ''}
                >
                  <path
                    d="M124 22C146 14 168 12 180 22C168 32 144 30 122 24Z"
                    fill="url(#pinkBowGrad)"
                    stroke="#BA5C84"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M126 24L168 37L158 28L174 25L126 21Z"
                    fill="#F8C0D6"
                    stroke="#BA5C84"
                    strokeWidth="1.3"
                  />
                </g>
                {/* Center scalloped heart wax seal */}
                <g
                  style={{ transformOrigin: '110px 22px' }}
                  className={effectsEnabled ? 'animate-center-gem' : ''}
                >
                  <circle cx="110" cy="22" r="14" fill="#FFD9E8" stroke="#BA5C84" strokeWidth="1.5" />
                  <circle cx="110" cy="22" r="10.5" fill="url(#waxSealGrad)" stroke="#9B1746" strokeWidth="1" />
                  <path
                    d="M110 27C110 27 104 23.2 104 19.6C104 17.5 105.7 16 107.6 16C108.8 16 109.6 16.7 110 17.6C110.4 16.7 111.2 16 112.4 16C114.3 16 116 17.5 116 19.6C116 23.2 110 27 110 27Z"
                    fill="#FFF0F6"
                  />
                </g>
              </svg>
            </div>

            {/* Top-right floating pixel love envelope charm */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-3 right-4 z-20"
            >
              <div
                style={{ transformOrigin: '50% 50%' }}
                className={effectsEnabled ? 'animate-butterfly-sway' : ''}
              >
                <svg
                  viewBox="0 0 18 14"
                  className="h-6 w-8 drop-shadow-[0_2px_6px_rgba(225,85,135,0.35)]"
                  shapeRendering="crispEdges"
                >
                  <rect x="1" y="1" width="16" height="12" fill="#FFF2F7" />
                  <path
                    d="M1 0h16v1H1V0zm0 13h16v1H1v-1zM0 1h1v12H0V1zm17 0h1v12h-1V1z"
                    fill="#C96B93"
                  />
                  <path
                    d="M2 2h2v1H2V2zm12 0h2v1h-2V2zM4 3h2v1H4V3zm8 0h2v1h-2V3zM6 4h2v1H6V4zm4 0h2v1h-2V4zM8 5h2v1H8V5z"
                    fill="#E397B7"
                  />
                  <rect x="8" y="4" width="2" height="2" fill="#E11D48" />
                </svg>
              </div>
            </div>

            {/* Bottom-right mini pixel candy & sparkle */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-4 bottom-3 z-10 flex items-center gap-1.5 opacity-85"
            >
              <svg viewBox="0 0 12 8" className="h-3 w-4" shapeRendering="crispEdges">
                <rect x="0" y="2" width="1" height="4" fill="#F472B6" />
                <rect x="1" y="1" width="1" height="6" fill="#F472B6" />
                <rect x="2" y="3" width="1" height="2" fill="#FBCFE8" />
                <rect x="3" y="1" width="6" height="6" fill="#FB7185" />
                <rect x="5" y="1" width="2" height="6" fill="#FFF1F2" />
                <rect x="9" y="3" width="1" height="2" fill="#FBCFE8" />
                <rect x="10" y="1" width="1" height="6" fill="#F472B6" />
                <rect x="11" y="2" width="1" height="4" fill="#F472B6" />
              </svg>
              <span className="text-[11px] text-[#E59A24] dark:text-[#FDE68A]">✦</span>
            </div>

            <div className="relative z-10 mt-2 flex items-center justify-between gap-2 border-b border-dashed border-[#EBC6D7] pb-3.5 dark:border-[#4B3043]">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#FFE2EE] to-[#FFF1DF] text-[#A80D47] ring-1 ring-[#ECC1D4] dark:from-[#3D1F34] dark:to-[#3A2822] dark:text-[#FDA4AF] dark:ring-[#663A53]">
                  <MessageSquareHeart className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="bg-gradient-to-r from-[#A80D47] via-[#DE3E7C] to-[#C26A38] bg-clip-text text-base font-bold text-transparent dark:from-[#FFC6E0] dark:via-[#FFF0F6] dark:to-[#FDE68A]">
                  ♡ Khung gửi nhận xét
                </h2>
              </div>
              <span className="rounded-md border border-[#F0C6D9] bg-[#FFF2F7] px-2 py-0.5 font-[family-name:var(--font-pixel)] text-xs font-semibold tracking-wider text-[#A80D47] dark:border-[#5D364D] dark:bg-[#2E1A28] dark:text-[#FDA4AF]">
                LOVE LETTER
              </span>
            </div>

            <div className="relative z-10">

            {/* Step 1: Select Character */}
            <div className="mt-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="feedback-char-select"
                  className="text-xs font-bold text-[#241B1E] dark:text-[#F5ECF0]"
                >
                  1. Chọn nhân vật (chồng) muốn gửi
                </label>
                {characters.length === 0 && (
                  <button
                    type="button"
                    onClick={onGoToCharacters}
                    className="text-[11px] font-semibold text-[#A80D47] hover:underline dark:text-[#FDA4AF]"
                  >
                    Xem Ổ chứa kẹo
                  </button>
                )}
              </div>

              {characters.length > 0 ? (
                <div className="mt-2.5 space-y-2.5">
                  <div className="grid max-h-48 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                    {characters.map((char) => {
                      const active = selectedCharId === char.id;
                      return (
                        <button
                          key={char.id}
                          type="button"
                          onClick={() => setSelectedCharId(char.id)}
                          className={`flex items-center gap-2 rounded-xl border p-2 text-left transition-all ${
                            active
                              ? 'border-[#A80D47] bg-[#FCEEF2] ring-1 ring-[#A80D47]/30 dark:border-[#FB7185] dark:bg-[#351F31] dark:ring-[#FB7185]/40'
                              : 'border-[#EED9DE] bg-[#FDF9FA] hover:border-[#D9A7B5] dark:border-[#392938] dark:bg-[#251C28] dark:hover:border-[#5D415A]'
                          }`}
                        >
                          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#EED9DE] dark:border-[#49364E]">
                            <CharacterImage
                              src={char.imageUrl}
                              name={char.name}
                              className="h-full w-full"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                              {char.name}
                            </p>
                            <p className="truncate text-[10px] text-[#7A636A] dark:text-[#BBA7B0]">
                              {char.genre || 'Vị kẹo ngọt'}
                            </p>
                          </div>
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => setSelectedCharId('custom')}
                      className={`flex items-center justify-center rounded-xl border border-dashed p-2 text-center text-xs font-semibold transition-all ${
                        selectedCharId === 'custom'
                          ? 'border-[#A80D47] bg-[#FCEEF2] text-[#A80D47] dark:border-[#FB7185] dark:bg-[#351F31] dark:text-[#FDA4AF]'
                          : 'border-[#DEC3CB] bg-[#FDF9FA] text-[#6E5960] hover:border-[#A80D47]/60 dark:border-[#4B3850] dark:bg-[#251C28] dark:text-[#C5B2BA]'
                      }`}
                    >
                      + Nhập tên khác
                    </button>
                  </div>

                  <select
                    id="feedback-char-select"
                    value={selectedCharId}
                    onChange={(e) => setSelectedCharId(e.target.value)}
                    className="w-full rounded-xl border border-[#EAD4DA] bg-[#FDF9FA] px-3 py-2 text-xs font-medium text-[#241B1E] focus:border-[#A80D47] focus:outline-none dark:border-[#3E2D3A] dark:bg-[#17121A] dark:text-[#F5ECF0] dark:focus:border-[#FB7185]"
                  >
                    {characters.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} {c.genre ? `(${c.genre})` : ''}
                      </option>
                    ))}
                    <option value="custom">Nhập tên nhân vật khác...</option>
                  </select>
                </div>
              ) : (
                <div className="mt-2 rounded-2xl border border-dashed border-[#E6C9D1] bg-[#FDF9FA] p-3.5 dark:border-[#463344] dark:bg-[#19131C]">
                  <p className="text-[11px] leading-relaxed text-[#6E5960] dark:text-[#BBA7B0]">
                    Hiện danh sách thẻ nhân vật đang trống. Nàng vẫn có thể nhập tên nhân vật muốn gửi lời yêu ngay bên dưới (khi có thẻ mới, danh sách chọn nhanh sẽ tự hiện tại đây).
                  </p>
                </div>
              )}

              {(characters.length === 0 || selectedCharId === 'custom') && (
                <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                  <input
                    id={characters.length === 0 ? 'feedback-char-select' : undefined}
                    type="text"
                    value={customCharName}
                    onChange={(e) => setCustomCharName(e.target.value)}
                    placeholder="Nhập tên nhân vật (hoặc để trống để gửi chung)..."
                    className="flex-1 rounded-xl border border-[#EAD4DA] bg-white px-3.5 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#3E2D3A] dark:bg-[#17121A] dark:text-[#F5ECF0] dark:placeholder:text-[#8E7883] dark:focus:border-[#FB7185]"
                  />
                  {customCharName !== 'Ổ kẹo của Wyn' && (
                    <button
                      type="button"
                      onClick={() => setCustomCharName('Ổ kẹo của Wyn')}
                      className="rounded-xl border border-[#E7C6CE] bg-[#FCEEF2] px-3 py-2 text-[11px] font-semibold text-[#A80D47] hover:bg-[#F7DCE4] whitespace-nowrap shrink-0 dark:border-[#4D3448] dark:bg-[#2F1E2D] dark:text-[#FDA4AF]"
                    >
                      Gửi chung cho Ổ
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Step 2: Mood & Heart Rating */}
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <span className="block text-xs font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                  2. Cảm nhận vị kẹo
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {MOOD_OPTIONS.map((opt) => {
                    const active = mood === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setMood(opt.id)}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-all ${
                          active
                            ? `${opt.badgeClass} ring-2 ring-[#A80D47]/20 dark:ring-[#FB7185]/25`
                            : 'border-[#EAD4DA] bg-[#FDF9FA] text-[#6E5960] hover:border-[#D7B2C2] dark:border-[#3E2D3A] dark:bg-[#251C28] dark:text-[#BBA7B0]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                  3. Độ rung động
                </span>
                <div className="mt-2 flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const filled = star <= rating;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Chấm ${star} trên 5 tim`}
                        className="rounded-lg p-1 transition-transform hover:scale-110"
                      >
                        <Heart
                          className={`h-5 w-5 transition-colors ${
                            filled
                              ? 'fill-[#E11D48] text-[#E11D48] dark:fill-[#FB7185] dark:text-[#FB7185]'
                              : 'text-[#DFC2CA] dark:text-[#4F3B4D]'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                  <span className="ml-1 font-mono text-xs font-semibold text-[#A80D47] dark:text-[#FDA4AF]">
                    {rating}/5
                  </span>
                </div>
              </div>
            </div>

            {/* Step 3: Sender & Message */}
            <div className="mt-5 space-y-3">
              <div>
                <label
                  htmlFor="feedback-sender"
                  className="block text-xs font-bold text-[#241B1E] dark:text-[#F5ECF0]"
                >
                  4. Tên của nàng (không bắt buộc)
                </label>
                <input
                  id="feedback-sender"
                  type="text"
                  maxLength={50}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Để trống sẽ hiển thị: Một nàng giấu tên"
                  className="mt-1.5 w-full rounded-xl border border-[#EAD4DA] bg-white px-3.5 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#3E2D3A] dark:bg-[#17121A] dark:text-[#F5ECF0] dark:placeholder:text-[#8E7883] dark:focus:border-[#FB7185]"
                />
              </div>

              <div>
                <label
                  htmlFor="feedback-message"
                  className="block text-xs font-bold text-[#241B1E] dark:text-[#F5ECF0]"
                >
                  5. Lời yêu & nhận xét về nhân vật *
                </label>
                <textarea
                  id="feedback-message"
                  rows={4}
                  maxLength={600}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Viết nhận xét về cốt truyện, tính cách hoặc lời nhắn ngọt ngào cho chồng ở đây..."
                  className="mt-1.5 w-full rounded-xl border border-[#EAD4DA] bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#3E2D3A] dark:bg-[#17121A] dark:text-[#F5ECF0] dark:placeholder:text-[#8E7883] dark:focus:border-[#FB7185]"
                />
                <div className="mt-1 flex justify-end text-[10px] font-mono text-[#9E888F] dark:text-[#927C8B]">
                  {message.length}/600
                </div>
              </div>
            </div>

            {errorNote && (
              <p className="mt-2 text-xs font-medium text-[#B42318] dark:text-[#FF8980]">
                {errorNote}
              </p>
            )}

            {successNote && (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#186A42] dark:text-[#5EE09F]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{successNote}</span>
              </p>
            )}

            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#A80D47] to-[#C82362] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_4px_14px_-4px_rgba(168,13,71,0.45)] transition-all hover:brightness-105 dark:from-[#E11D48] dark:to-[#EC4899]"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Gửi lời yêu</span>
              </button>
            </div>
            </div>
          </form>
        </section>

        {/* Right: Ribbon-Bound Keepsake Diary Frame */}
        <section
          aria-label="Danh sách lời yêu đã gửi"
          className="relative pt-3 lg:col-span-6"
        >
          <div className="relative rounded-[24px] border-2 border-[#D4BEEA] bg-gradient-to-b from-[#FFFFFF]/95 via-[#FAF7FE]/95 to-[#F4EEFF]/95 p-5 pl-7 shadow-[0_14px_34px_-16px_rgba(138,108,188,0.3)] backdrop-blur-md sm:p-6 sm:pl-9 dark:border-[#664A86] dark:from-[#1B1726]/94 dark:via-[#1A1624]/94 dark:to-[#181426]/94 dark:shadow-[0_14px_34px_-14px_rgba(0,0,0,0.68)]">
            {/* Inner filigree border, soft lavender-gold glow & diary binder spine */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[6px] overflow-hidden rounded-[17px] border border-[#E6DAF5] dark:border-[#493763]"
            >
              <div className="absolute -top-12 -left-10 h-36 w-48 rounded-full bg-[#EBD9FF]/50 blur-2xl dark:bg-[#5E3B8C]/20" />
              <div className="absolute -right-10 -bottom-12 h-36 w-48 rounded-full bg-[#FFE2EE]/55 blur-2xl dark:bg-[#9D295B]/16" />

              {/* Left vertical ribbon spine & dainty binder dots */}
              <div className="absolute top-0 bottom-0 left-3.5 w-px bg-gradient-to-b from-transparent via-[#D2B9EC] to-transparent dark:via-[#6E5194]" />
              <div className="absolute top-7 bottom-7 left-2 flex flex-col justify-between">
                {Array.from({ length: 7 }, (_, i) => (
                  <span
                    key={i}
                    className="h-2.5 w-2.5 rounded-full border border-[#BFA3DF] bg-[#FFF5FA] shadow-xs dark:border-[#8564AD] dark:bg-[#291E38]"
                  />
                ))}
              </div>
            </div>

            {/* Top-left delicate golden/lavender corner filigree */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-2.5 left-3.5 z-10 text-[#C9A86A] dark:text-[#E5C98B]"
            >
              <svg viewBox="0 0 28 28" className="h-6 w-6" fill="none">
                <path
                  d="M2 22V8C2 4.7 4.7 2 8 2H22"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <circle cx="8" cy="8" r="2" fill="currentColor" fillOpacity="0.65" />
              </svg>
            </div>

            {/* Top-right hanging bookmark ribbon + swaying star & pearl charm */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 right-6 z-20 w-10"
            >
              <svg viewBox="0 0 44 84" fill="none" className="h-auto w-full overflow-visible">
                <g
                  style={{ transformOrigin: '22px 4px' }}
                  className={effectsEnabled ? 'animate-tassel-sway' : ''}
                >
                  <path
                    d="M14 2H30V44L22 36L14 44V2Z"
                    fill="url(#bookmarkGrad)"
                    stroke="#9B7BC2"
                    strokeWidth="1.4"
                  />
                  <defs>
                    <linearGradient id="bookmarkGrad" x1="22" y1="2" x2="22" y2="44" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#E6D6FF" />
                      <stop offset="100%" stopColor="#FBCFE8" />
                    </linearGradient>
                  </defs>
                  <line x1="22" y1="38" x2="22" y2="58" stroke="#A689C9" strokeWidth="1.2" />
                  <circle cx="22" cy="49" r="2.2" fill="#FFF7D6" stroke="#C4A55E" strokeWidth="1" />
                  <path
                    d="M22 57L24.2 63.2L30.5 65.5L24.2 67.8L22 74L19.8 67.8L13.5 65.5L19.8 63.2Z"
                    fill="#FFF3C4"
                    stroke="#C4A55E"
                    strokeWidth="1.2"
                  />
                </g>
              </svg>
            </div>

            <div className="relative z-10 mt-2 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#DFCEF2] pb-3.5 pr-10 dark:border-[#423259]">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#EFE3FF] to-[#FFE5F0] text-[#7B45B8] ring-1 ring-[#D9C2F0] dark:from-[#2E2144] dark:to-[#3A2034] dark:text-[#D8B4FE] dark:ring-[#5E4380]">
                  <Heart className="h-3.5 w-3.5 fill-current/25" aria-hidden="true" />
                </span>
                <h2 className="bg-gradient-to-r from-[#7B45B8] via-[#C63D7D] to-[#C88E38] bg-clip-text text-base font-bold text-transparent dark:from-[#E2C6FF] dark:via-[#FFC9E2] dark:to-[#FDE68A]">
                  ✧ Sổ lưu bút yêu thương
                </h2>
              </div>
              {uniqueFeedbackChars.length > 1 ? (
                <select
                  value={filterCharKey}
                  onChange={(e) => setFilterCharKey(e.target.value)}
                  aria-label="Lọc nhận xét theo nhân vật"
                  className="rounded-lg border border-[#EAD4DA] bg-[#FDF9FA] px-2.5 py-1 text-[11px] font-semibold text-[#241B1E] focus:border-[#A80D47] focus:outline-none dark:border-[#3E2D3A] dark:bg-[#17121A] dark:text-[#F5ECF0]"
                >
                  <option value="all">Tất cả ({feedbacks.length})</option>
                  {uniqueFeedbackChars.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="rounded-md border border-[#DFC9F2] bg-[#F6EEFF] px-2 py-0.5 font-[family-name:var(--font-pixel)] text-xs font-semibold tracking-wider text-[#7B45B8] dark:border-[#533C70] dark:bg-[#281E38] dark:text-[#D8B4FE]">
                  DIARY
                </span>
              )}
            </div>

            <div className="relative z-10">
            {visibleFeedbacks.length === 0 ? (
              <div className="relative my-5 rounded-2xl border border-dashed border-[#D7C3EE] bg-white/75 px-5 py-12 text-center shadow-xs dark:border-[#4A3966] dark:bg-[#1E182D]/75">
                {/* Cute pastel washi tape strip at top */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2.5 left-1/2 h-4 w-20 -translate-x-1/2 -rotate-2 rounded-xs border border-[#DFC7EA]/70 bg-gradient-to-r from-[#FAD6E7]/85 via-[#EFE2FF]/85 to-[#D9ECFF]/85 dark:border-[#6A528C]/70 dark:from-[#5D334D]/80 dark:via-[#453263]/80 dark:to-[#2D4269]/80"
                />
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#DFC9F2] bg-gradient-to-br from-[#F7EEFF] to-[#FFF0F6] text-[#8E3A8A] shadow-xs dark:border-[#5D437D] dark:from-[#2B2040] dark:to-[#3A2034] dark:text-[#F9A8D4]">
                  <Heart className="h-6 w-6 fill-current/15" aria-hidden="true" />
                </div>
                <p className="mt-4 text-sm font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                  Trang sổ vẫn đang chờ lời yêu đầu tiên
                </p>
                <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-[#6E5960] dark:text-[#BBA7B0]">
                  Hãy chọn một nhân vật ở lá thư bên cạnh và gửi đôi dòng nhận xét ngọt ngào nhé!
                </p>
                <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-[#B394D4] dark:text-[#9E82C4]">
                  <span>✧</span>
                  <span className="h-px w-10 bg-current opacity-40" />
                  <span>♡</span>
                  <span className="h-px w-10 bg-current opacity-40" />
                  <span>✧</span>
                </div>
              </div>
            ) : (
              <div className="mt-4 max-h-[560px] space-y-3.5 overflow-y-auto pt-2 pr-1">
                {visibleFeedbacks.map((item) => {
                  const matchedChar = characters.find(
                    (c) => c.id === item.characterId || c.name === item.characterName
                  );
                  const moodMeta =
                    MOOD_OPTIONS.find((m) => m.id === item.mood) ?? MOOD_OPTIONS[1];

                  return (
                    <article
                      key={item.id}
                      className="relative rounded-2xl border border-[#E3D3F2] bg-gradient-to-br from-[#FFFBFE] to-[#F7F2FF] p-4 shadow-xs dark:border-[#43365B] dark:from-[#261D2F] dark:to-[#201D33]"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-1.5 left-1/2 h-3 w-14 -translate-x-1/2 rounded-xs bg-gradient-to-r from-[#FAD4E6]/80 via-[#E7D8FF]/80 to-[#D6E8FF]/80 dark:from-[#5E354E]/75 dark:via-[#463363]/75 dark:to-[#2D4269]/75"
                      />
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {matchedChar ? (
                            <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#EED9DE] dark:border-[#49364E]">
                              <CharacterImage
                                src={matchedChar.imageUrl}
                                name={matchedChar.name}
                                className="h-full w-full"
                              />
                            </div>
                          ) : (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FCEEF2] text-[#A80D47] dark:bg-[#352032] dark:text-[#FB7185]">
                              <Heart className="h-4 w-4 fill-current/25" aria-hidden="true" />
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                              Gửi tới: {item.characterName}
                            </p>
                            <p className="truncate text-[11px] text-[#7A636A] dark:text-[#BBA7B0]">
                              Từ {item.senderName} · {formatTime(item.createdAt)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${moodMeta.badgeClass}`}
                          >
                            {moodMeta.label}
                          </span>
                          {isAdminUnlocked && (
                            <button
                              type="button"
                              onClick={() => onDeleteFeedback(item.id)}
                              aria-label="Xóa nhận xét"
                              className="rounded-lg p-1 text-[#9E888F] hover:bg-[#FBEAE8] hover:text-[#B42318] dark:text-[#A58F9E] dark:hover:bg-[#3A222B] dark:hover:text-[#FF8980]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-center gap-0.5">
                        {Array.from({ length: 5 }, (_, idx) => (
                          <Heart
                            key={idx}
                            className={`h-3 w-3 ${
                              idx < item.rating
                                ? 'fill-[#E11D48] text-[#E11D48] dark:fill-[#FB7185] dark:text-[#FB7185]'
                                : 'text-[#E3CDD4] dark:text-[#4D3A4B]'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>

                      <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#38292E] dark:text-[#E7D8DF]">
                        {item.message}
                      </p>
                    </article>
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
