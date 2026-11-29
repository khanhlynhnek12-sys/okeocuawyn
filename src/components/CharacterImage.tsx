import { useEffect, useState } from 'react';
import { UserRound } from 'lucide-react';
import { sanitizeImageSrc } from '../types/character';

interface CharacterImageProps {
  src: string;
  name: string;
  className?: string;
  imgClassName?: string;
}

export function CharacterImage({
  src,
  name,
  className = '',
  imgClassName = '',
}: CharacterImageProps) {
  const safeSrc = sanitizeImageSrc(src);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [safeSrc]);

  const initial = name.trim().charAt(0).toUpperCase() || 'W';

  if (!safeSrc || hasError) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#F4ECE7] via-[#EDE2DC] to-[#E5D4CD] text-[#6E5B56] dark:from-[#2B202C] dark:via-[#241B26] dark:to-[#1C141E] dark:text-[#C5B2BA] ${className}`}
        aria-label={`Ảnh đại diện của ${name || 'nhân vật'}`}
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#D8C6BE] bg-[#FAF8F6]/80 font-serif text-2xl font-semibold text-[#8E2438] dark:border-[#493647] dark:bg-[#19131C]/85 dark:text-[#FB7185]">
          {initial}
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#7C6762] dark:text-[#BBA7B0]">
          <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{hasError ? 'Không tải được ảnh' : 'Chưa có ảnh'}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#EFE8E3] dark:bg-[#241B27] ${className}`}>
      <img
        src={safeSrc}
        alt={`Chân dung nhân vật ${name}`}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
