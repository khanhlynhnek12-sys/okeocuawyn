import { useMemo } from 'react';
import { ArrowUpRight, Heart } from 'lucide-react';
import { Character } from '../types/character';
import { resolveCharacterCardTheme } from '../utils/characterCardTheme';
import { CharacterImage } from './CharacterImage';
import { CoquetteCornerDecor } from './CoquetteCornerDecor';

interface CharacterCardProps {
  character: Character;
  index: number;
  isLiked?: boolean;
  effectsEnabled?: boolean;
  onToggleLike?: (character: Character) => void;
  onSelect: (character: Character) => void;
}

export function CharacterCard({
  character,
  index,
  isLiked = false,
  effectsEnabled = true,
  onToggleLike,
  onSelect,
}: CharacterCardProps) {
  const displayNumber = String(index + 1).padStart(2, '0');
  const backstoryText = character.backstory.trim();
  const firstMessageText = character.firstMessage.trim();
  const hasAnyStory = Boolean(backstoryText || firstMessageText);
  const flavorLabel = character.flavor.trim();

  const cardTheme = useMemo(
    () => resolveCharacterCardTheme(character),
    [character]
  );

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => {
        if (window.getSelection()?.toString()) return;
        onSelect(character);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(character);
        }
      }}
      className={`group relative flex h-[228px] cursor-pointer flex-row items-stretch rounded-2xl border text-left transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 sm:h-[256px] dark:hover:shadow-[0_14px_30px_-14px_rgba(0,0,0,0.65)] ${cardTheme.cardSurfaceClass}`}
    >
      <CoquetteCornerDecor
        theme={cardTheme.id}
        enabled={effectsEnabled}
        seed={index}
      />

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[4px] z-[5] rounded-[13px] ${cardTheme.innerFrameClass}`}
      />

      <div
        className={`relative w-28 shrink-0 self-stretch overflow-hidden rounded-l-[15px] border-r sm:w-44 md:w-48 ${cardTheme.imageBorderClass}`}
      >
        <CharacterImage
          src={character.imageUrl}
          name={character.name}
          className="h-full w-full"
          imgClassName="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
        />
      </div>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col p-4 pr-5 sm:p-5 sm:pr-7">
        <div className="shrink-0">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 pr-6 text-[11px] font-medium text-[#7A636A] sm:text-xs dark:text-[#A9959E]">
            <span className={`truncate font-semibold ${cardTheme.accentTextClass}`}>
              {character.genre || 'Chưa phân loại'}
            </span>
            {flavorLabel && (
              <>
                <span aria-hidden="true" className="text-[#C7B0B7] dark:text-[#6D5662]">
                  ·
                </span>
                <span className={`truncate ${cardTheme.subAccentTextClass}`}>
                  {flavorLabel}
                </span>
              </>
            )}
            <span aria-hidden="true" className="text-[#C7B0B7] dark:text-[#6D5662]">
              ·
            </span>
            <span className="font-mono tabular-nums text-[#A89299] dark:text-[#8E7883]">
              #{displayNumber}
            </span>
          </div>

          <h3 className="mt-1.5 line-clamp-1 pr-5 text-lg font-bold tracking-tight text-[#241B1E] sm:text-xl dark:text-[#F5ECF0]">
            {character.name}
          </h3>
        </div>

        <div className="candy-card-scroll mt-2 min-h-0 flex-1 touch-pan-y space-y-2.5 overflow-y-auto pr-2">
          {hasAnyStory ? (
            <>
              {backstoryText && (
                <p className="whitespace-pre-line text-xs leading-relaxed text-[#6E5960] sm:text-sm dark:text-[#BBA7B0]">
                  {backstoryText}
                </p>
              )}
              {firstMessageText && (
                <div
                  className={
                    backstoryText
                      ? `border-t border-dashed pt-2 ${cardTheme.storyDividerClass}`
                      : ''
                  }
                >
                  <span
                    className={`block text-[10px] font-bold tracking-wide uppercase opacity-85 ${cardTheme.accentTextClass}`}
                  >
                    Tin nhắn đầu
                  </span>
                  <p className="mt-0.5 whitespace-pre-line text-xs leading-relaxed text-[#57454B] sm:text-[13px] dark:text-[#D5C3CC]">
                    {firstMessageText}
                  </p>
                </div>
              )}
            </>
          ) : (
            <p className="text-xs leading-relaxed text-[#6E5960] sm:text-sm dark:text-[#BBA7B0]">
              Nhấp để xem thông tin chi tiết, tin nhắn đầu và liên kết nhân vật.
            </p>
          )}
        </div>

        <div
          className={`mt-3 flex shrink-0 items-center justify-between gap-2 border-t pt-2.5 pr-5 text-xs font-semibold text-[#241B1E] dark:text-[#F5ECF0] ${cardTheme.dividerClass}`}
        >
          <span className="inline-flex items-center gap-1 transition-colors group-hover:text-[#A80D47] dark:group-hover:text-[#FB7185]">
            <span>Mở hồ sơ</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 text-[#9E888F] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#A80D47] dark:text-[#A9959E] dark:group-hover:text-[#FB7185]"
              aria-hidden="true"
            />
          </span>

          {onToggleLike && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleLike(character);
              }}
              aria-pressed={isLiked}
              aria-label={
                isLiked
                  ? `Bỏ thả tim ${character.name}`
                  : `Thả tim ${character.name}`
              }
              className={`relative z-20 inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold transition-all active:scale-95 ${
                isLiked
                  ? 'border-[#F4A4C0] bg-[#FFE8F0] text-[#C81E4B] shadow-xs dark:border-[#853D5E] dark:bg-[#3A1E2E] dark:text-[#FDA4AF]'
                  : 'border-[#EED9DE] bg-[#FDF9FA] text-[#6E5960] hover:border-[#E5A9C0] hover:bg-[#FFF0F6] hover:text-[#A80D47] dark:border-[#3F2E3D] dark:bg-[#261D29] dark:text-[#BBA7B0] dark:hover:border-[#6A4562] dark:hover:text-[#FDA4AF]'
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 transition-transform ${
                  isLiked ? 'scale-110 fill-current' : ''
                }`}
                aria-hidden="true"
              />
              <span className="tabular-nums">{character.likesCount || 0}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
