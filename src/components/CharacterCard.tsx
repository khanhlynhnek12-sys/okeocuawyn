import { ArrowUpRight, Candy, Heart } from 'lucide-react';
import { Character } from '../types/character';
import { CharacterImage } from './CharacterImage';

interface CharacterCardProps {
  character: Character;
  index: number;
  isLiked?: boolean;
  onToggleLike?: (character: Character) => void;
  onSelect: (character: Character) => void;
}

export function CharacterCard({
  character,
  index,
  isLiked = false,
  onToggleLike,
  onSelect,
}: CharacterCardProps) {
  const displayNumber = String(index + 1).padStart(2, '0');
  const summaryText =
    character.backstory.trim() ||
    character.firstMessage.trim() ||
    'Nhấp để xem thông tin chi tiết, tin nhắn đầu và liên kết nhân vật.';
  const flavorLabel = character.flavor.trim();

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(character)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(character);
        }
      }}
      className="group cursor-pointer flex flex-col overflow-hidden rounded-2xl border border-[#EED9DE] bg-white text-left transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-[#D9A7B5] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A80D47] dark:border-[#392935] dark:bg-[#1E1721] dark:hover:border-[#62435A]"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden border-b border-[#F4E6E9] dark:border-[#332430]">
        <CharacterImage
          src={character.imageUrl}
          name={character.name}
          className="h-full w-full"
          imgClassName="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
        />

        {flavorLabel && (
          <span className="absolute top-3 left-3 inline-flex max-w-[75%] items-center gap-1 rounded-full border border-white/80 bg-white/90 px-2.5 py-1 text-[11px] font-bold text-[#A80D47] shadow-sm backdrop-blur-xs dark:border-[#5D3D5A] dark:bg-[#241A29]/90 dark:text-[#FDA4AF]">
            <Candy className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{flavorLabel}</span>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#7A636A] dark:text-[#A9959E]">
            <span className="truncate text-[#A80D47] dark:text-[#FB7185]">
              {character.genre || 'Chưa phân loại'}
            </span>
            <span className="font-mono tabular-nums text-[#A89299] dark:text-[#8E7883]">
              #{displayNumber}
            </span>
          </div>

          <h3 className="mt-2 text-xl font-bold tracking-tight text-[#241B1E] line-clamp-1 dark:text-[#F5ECF0]">
            {character.name}
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-[#6E5960] line-clamp-2 dark:text-[#BBA7B0]">
            {summaryText}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#F7EAED] pt-3.5 text-xs font-semibold text-[#241B1E] dark:border-[#332430] dark:text-[#F5ECF0]">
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
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[11px] font-bold transition-all active:scale-95 ${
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
