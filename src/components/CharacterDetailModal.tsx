import { useEffect, useState } from 'react';
import { Candy, Check, Copy, ExternalLink, Heart, X } from 'lucide-react';
import { Character, sanitizeExternalUrl } from '../types/character';
import { CharacterImage } from './CharacterImage';

interface CharacterDetailModalProps {
  character: Character | null;
  isLiked?: boolean;
  onToggleLike?: (character: Character) => void;
  onClose: () => void;
}

export function CharacterDetailModal({
  character,
  isLiked = false,
  onToggleLike,
  onClose,
}: CharacterDetailModalProps) {
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setCopiedMessage(false);
    setCopiedLink(false);
  }, [character?.id]);

  useEffect(() => {
    if (!character) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [character, onClose]);

  if (!character) return null;

  const safeLink = sanitizeExternalUrl(character.characterLink);
  const flavorLabel = character.flavor.trim();

  const handleCopyText = async (text: string, type: 'message' | 'link') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'message') {
        setCopiedMessage(true);
        window.setTimeout(() => setCopiedMessage(false), 1800);
      } else {
        setCopiedLink(true);
        window.setTimeout(() => setCopiedLink(false), 1800);
      }
    } catch {
      // Clipboard write unavailable
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181311]/60 p-4 backdrop-blur-[2px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="character-detail-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#EED9DE] bg-[#FDF6F7] shadow-2xl md:grid md:grid-cols-12 md:grid-rows-[minmax(0,1fr)] dark:border-[#392935] dark:bg-[#19131C]"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng hồ sơ nhân vật"
          className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#EED9DE] bg-white/95 text-[#241B1E] transition-colors hover:bg-[#FCEEF2] dark:border-[#41303D] dark:bg-[#241B27] dark:text-[#F5ECF0] dark:hover:bg-[#322436]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="relative h-72 w-full shrink-0 border-b border-[#EED9DE] bg-[#F7E8EC] md:col-span-5 md:h-auto md:border-r md:border-b-0 dark:border-[#392935] dark:bg-[#241B27]">
          <CharacterImage
            src={character.imageUrl}
            name={character.name}
            className="h-full w-full"
          />
        </div>

        <div className="candy-card-scroll flex min-h-0 flex-1 flex-col overflow-y-auto p-6 sm:p-8 md:col-span-7 md:max-h-[90vh]">
          <div className="pr-12">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#7A636A] dark:text-[#BBA7B0]">
              <span className="font-semibold text-[#A80D47] dark:text-[#FB7185]">
                {character.genre || 'Chưa phân loại'}
              </span>
              {flavorLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#F3CBD9] bg-[#FFF0F6] px-2.5 py-0.5 text-[11px] font-bold text-[#A80D47] dark:border-[#6A3E59] dark:bg-[#351F30] dark:text-[#FDA4AF]">
                    <Candy className="h-3 w-3" aria-hidden="true" />
                    <span>Vị: {flavorLabel}</span>
                  </span>
                </>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <h2
                id="character-detail-title"
                className="text-3xl font-bold tracking-tight text-[#241B1E] [text-wrap:balance] dark:text-[#F5ECF0]"
              >
                {character.name}
              </h2>

              {onToggleLike && (
                <button
                  type="button"
                  onClick={() => onToggleLike(character)}
                  aria-pressed={isLiked}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all active:scale-95 whitespace-nowrap shrink-0 ${
                    isLiked
                      ? 'border-[#F4A4C0] bg-[#FFE8F0] text-[#C81E4B] shadow-xs dark:border-[#853D5E] dark:bg-[#3A1E2E] dark:text-[#FDA4AF]'
                      : 'border-[#E7C6CE] bg-white text-[#6E5960] hover:border-[#E5A9C0] hover:bg-[#FFF0F6] hover:text-[#A80D47] dark:border-[#423040] dark:bg-[#241B29] dark:text-[#C5B2BA] dark:hover:text-[#FDA4AF]'
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{isLiked ? 'Đã thả tim' : 'Thả tim'}</span>
                  <span className="font-mono tabular-nums">
                    ({character.likesCount || 0})
                  </span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-6 space-y-6">
            <section>
              <h3 className="text-xs font-semibold tracking-wide text-[#7A636A] dark:text-[#BBA7B0]">
                Backstory
              </h3>
              <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-[#3B2E32] dark:text-[#E5D7DE]">
                {character.backstory.trim() || 'Chưa có thông tin backstory cho nhân vật này.'}
              </p>
            </section>

            <section className="rounded-xl border border-[#EED9DE] bg-white p-5 dark:border-[#392935] dark:bg-[#221A25]">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-xs font-semibold tracking-wide text-[#7A636A] dark:text-[#BBA7B0]">
                  Tin nhắn đầu
                </h3>
                {character.firstMessage.trim() && (
                  <button
                    type="button"
                    onClick={() => handleCopyText(character.firstMessage, 'message')}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-[#6E5960] transition-colors hover:bg-[#FCEEF2] hover:text-[#241B1E] dark:text-[#C5B2BA] dark:hover:bg-[#322436] dark:hover:text-white whitespace-nowrap shrink-0"
                  >
                    {copiedMessage ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#1F7A4D] dark:text-[#34D399]" aria-hidden="true" />
                        <span>Đã sao chép</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Sao chép</span>
                      </>
                    )}
                  </button>
                )}
              </div>
              <p className="mt-2.5 whitespace-pre-line text-[15px] leading-relaxed text-[#2D2226] dark:text-[#EFE4EA]">
                {character.firstMessage.trim() || 'Chưa có tin nhắn đầu.'}
              </p>
            </section>

            <section className="rounded-xl border border-[#EED9DE] bg-white p-5 dark:border-[#392935] dark:bg-[#221A25]">
              <h3 className="text-xs font-semibold tracking-wide text-[#7A636A] dark:text-[#BBA7B0]">
                Link nhân vật
              </h3>
              {safeLink ? (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <a
                    href={safeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#A80D47] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#8E0A3B] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] whitespace-nowrap shrink-0"
                  >
                    <span>Mở link nhân vật</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopyText(safeLink, 'link')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7C6CE] bg-[#FDF6F7] px-4 py-2.5 text-sm font-medium text-[#241B1E] transition-colors hover:bg-[#FCEEF2] dark:border-[#423040] dark:bg-[#2A1F2D] dark:text-[#F5ECF0] dark:hover:bg-[#362839] whitespace-nowrap shrink-0"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="h-4 w-4 text-[#1F7A4D] dark:text-[#34D399]" aria-hidden="true" />
                        <span>Đã chép link</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 text-[#6E5960] dark:text-[#C5B2BA]" aria-hidden="true" />
                        <span>Sao chép link</span>
                      </>
                    )}
                  </button>
                  <p className="w-full truncate font-mono text-xs text-[#7A636A] dark:text-[#A9959E]">
                    {safeLink}
                  </p>
                </div>
              ) : (
                <p className="mt-2 text-sm text-[#7A636A] dark:text-[#A9959E]">
                  {character.characterLink.trim()
                    ? character.characterLink
                    : 'Chưa gắn liên kết cho nhân vật này.'}
                </p>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
