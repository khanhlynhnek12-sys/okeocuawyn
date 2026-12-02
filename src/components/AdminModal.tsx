import {
  ChangeEvent,
  DragEvent,
  FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Candy,
  CheckCircle2,
  Film,
  Heart,
  ImagePlus,
  Link2,
  Lock,
  Megaphone,
  Music2,
  Pin,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  MusicTrack,
  getYoutubeThumbnailUrl,
  isDirectAudioTrack,
  parseMusicSource,
} from '../data/musicTracks';
import {
  Character,
  isVideoMediaUrl,
  sanitizeImageSrc,
  sanitizeMediaSrc,
} from '../types/character';
import {
  CompressionPreset,
  DEFAULT_APPEARANCE,
  DEFAULT_HOME_GREETING,
  SiteAppearance,
} from '../types/theme';
import {
  compressImageFile,
  compressImageFromUrl,
  compressVideoFile,
  generateId,
  mergeUniqueGenres,
  parseGenreList,
  verifyAdminPin,
} from '../utils/siteStorage';
import { CharacterImage } from './CharacterImage';

interface AdminModalProps {
  isOpen: boolean;
  isUnlocked: boolean;
  appearance: SiteAppearance;
  characters: Character[];
  tracks: MusicTrack[];
  savedGenres: string[];
  onUnlock: () => void;
  onLock: () => void;
  onClose: () => void;
  onChangeAppearance: (next: SiteAppearance) => Promise<{ ok: boolean; note?: string }>;
  onAddCharacter: (character: Character) => Promise<{ ok: boolean; error?: string }>;
  onDeleteCharacter: (id: string) => Promise<void>;
  onAddTrack: (track: MusicTrack) => Promise<{ ok: boolean; error?: string }>;
  onDeleteTrack: (id: string) => Promise<void>;
  onResetDefaultTracks: () => Promise<void>;
  onSaveGenres: (genres: string[]) => Promise<void>;
  onDeleteSavedGenre: (genre: string) => Promise<void>;
  onSyncAllToCloud: () => Promise<{
    ok: boolean;
    message: string;
    warning?: string;
  }>;
}

interface ImageDropCardProps {
  title: string;
  subtitle: string;
  currentUrl: string;
  targetType: 'avatar' | 'background';
  preset: CompressionPreset;
  allowVideo?: boolean;
  opacityValue?: number;
  onOpacityChange?: (val: number) => void;
  onApplyUrl: (url: string) => Promise<{ ok: boolean; note?: string } | void> | void;
  onReset: () => Promise<{ ok: boolean; note?: string } | void> | void;
}

const FLAVOR_SUGGESTIONS = [
  'Ngọt lịm',
  'Mặn mà',
  'Đắng nhẹ',
  'Cay nồng',
  'Ngọt dịu',
  'Chua thanh',
];

function ImageDropCard({
  title,
  subtitle,
  currentUrl,
  targetType,
  preset,
  allowVideo = false,
  opacityValue,
  onOpacityChange,
  onApplyUrl,
  onReset,
}: ImageDropCardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [linkInput, setLinkInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [progressPct, setProgressPct] = useState<number | null>(null);
  const [note, setNote] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const fileRef = useRef<HTMLInputElement | null>(null);

  const isVideoPreview = allowVideo && isVideoMediaUrl(currentUrl);

  const handleFile = async (file: File) => {
    setBusy(true);
    setProgressPct(null);
    setNote(null);
    try {
      const isVideoFile =
        file.type.startsWith('video/') || isVideoMediaUrl(file.name);
      if (isVideoFile) {
        if (!allowVideo) {
          throw new Error('Mục này chỉ hỗ trợ hình ảnh.');
        }
        setProgressPct(0);
        const result = await compressVideoFile(file, preset, (pct) =>
          setProgressPct(pct)
        );
        const saveRes = await onApplyUrl(result.url);
        if (saveRes && !saveRes.ok) {
          setNote({
            type: 'err',
            text: saveRes.note || 'Chưa thể đồng bộ lên Firebase.',
          });
        } else {
          setNote({
            type: 'ok',
            text:
              saveRes?.note ||
              (result.url.length > 480_000
                ? `${result.note} (Video lớn lưu trên thiết bị này; muốn mọi người cùng thấy hãy dán link .mp4/.webm trực tiếp).`
                : result.note),
          });
        }
      } else {
        const result = await compressImageFile(file, preset, targetType, 205_000);
        const saveRes = await onApplyUrl(result.url);
        if (saveRes && !saveRes.ok) {
          setNote({
            type: 'err',
            text: saveRes.note || 'Chưa thể đồng bộ lên Firebase.',
          });
        } else {
          setNote({ type: 'ok', text: saveRes?.note || result.note });
        }
      }
    } catch (err) {
      setNote({
        type: 'err',
        text:
          err instanceof Error
            ? err.message
            : allowVideo
              ? 'Không thể xử lý tệp ảnh/video.'
              : 'Không thể xử lý tệp ảnh.',
      });
    } finally {
      setBusy(false);
      setProgressPct(null);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      void handleFile(file);
    }
    if (fileRef.current) {
      fileRef.current.value = '';
    }
  };

  const handleApplyLink = async () => {
    const trimmed = linkInput.trim();
    if (!trimmed) return;
    setBusy(true);
    setProgressPct(null);
    setNote(null);
    try {
      if (allowVideo && isVideoMediaUrl(trimmed)) {
        const safeVideo = sanitizeMediaSrc(trimmed);
        if (!safeVideo) {
          throw new Error(
            'Đường dẫn video không hợp lệ (cần bắt đầu bằng https:// hoặc http://).'
          );
        }
        const saveRes = await onApplyUrl(safeVideo);
        setLinkInput('');
        if (saveRes && !saveRes.ok) {
          setNote({
            type: 'err',
            text: saveRes.note || 'Chưa thể đồng bộ lên Firebase.',
          });
        } else {
          setNote({
            type: 'ok',
            text:
              saveRes?.note ||
              'Đã áp dụng link video trực tiếp (đồng bộ cho mọi khách ghé thăm).',
          });
        }
        return;
      }

      try {
        const result = await compressImageFromUrl(trimmed, preset, targetType);
        const saveRes = await onApplyUrl(result.url);
        setLinkInput('');
        if (saveRes && !saveRes.ok) {
          setNote({
            type: 'err',
            text: saveRes.note || 'Chưa thể đồng bộ lên Firebase.',
          });
        } else {
          setNote({ type: 'ok', text: saveRes?.note || result.note });
        }
      } catch {
        const safeDirectUrl = sanitizeImageSrc(trimmed);
        if (
          safeDirectUrl &&
          (/^https?:\/\//i.test(safeDirectUrl) || safeDirectUrl.startsWith('/'))
        ) {
          const saveRes = await onApplyUrl(safeDirectUrl);
          setLinkInput('');
          if (saveRes && !saveRes.ok) {
            setNote({
              type: 'err',
              text: saveRes.note || 'Chưa thể đồng bộ lên Firebase.',
            });
          } else {
            setNote({
              type: 'ok',
              text:
                saveRes?.note ||
                'Đã áp dụng link ảnh trực tiếp và đồng bộ lên Firebase.',
            });
          }
        } else {
          throw new Error('Không thể áp dụng đường dẫn ảnh này.');
        }
      }
    } catch (err) {
      setNote({
        type: 'err',
        text:
          err instanceof Error
            ? err.message
            : 'Không thể áp dụng đường dẫn này.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#EED9DE] bg-white p-4 sm:p-5 dark:border-[#3E2E42] dark:bg-[#241B29]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#241B1E] dark:text-[#F5ECF0]">
            <span>{title}</span>
            {allowVideo && (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#FCEEF2] px-1.5 py-0.5 text-[10px] font-semibold text-[#A80D47] dark:bg-[#362238] dark:text-[#FF8EB8]">
                <Film className="h-2.5 w-2.5" aria-hidden="true" />
                Ảnh & Video
              </span>
            )}
          </h3>
          <p className="mt-0.5 text-xs text-[#6E5960] dark:text-[#C8B2BF]">{subtitle}</p>
        </div>
        {currentUrl && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              void (async () => {
                setBusy(true);
                try {
                  const res = await onReset();
                  if (res && !res.ok) {
                    setNote({
                      type: 'err',
                      text: res.note || 'Chưa thể đồng bộ khôi phục mặc định.',
                    });
                  } else {
                    setNote({
                      type: 'ok',
                      text: res?.note || 'Đã khôi phục về mặc định.',
                    });
                  }
                } finally {
                  setBusy(false);
                }
              })();
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E7C6CE] bg-[#FDF6F7] px-2.5 py-1 text-[11px] font-semibold text-[#A80D47] hover:bg-[#FCEEF2] disabled:opacity-50 whitespace-nowrap shrink-0 dark:border-[#49364E] dark:bg-[#2E2233] dark:text-[#FF8EB8] dark:hover:bg-[#3A2A40]"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Mặc định</span>
          </button>
        )}
      </div>

      {/* Drag & Drop Card */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !busy && fileRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (!busy) fileRef.current?.click();
          }
        }}
        className={`mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
          isDragging
            ? 'border-[#A80D47] bg-[#FCEEF2] dark:border-[#FF8EB8] dark:bg-[#3B2335]'
            : 'border-[#DEC3CB] bg-[#FDF9FA] hover:border-[#A80D47]/60 hover:bg-[#FCEEF2]/50 dark:border-[#4B3850] dark:bg-[#1B141F] dark:hover:border-[#FF8EB8]/60 dark:hover:bg-[#2E2133]'
        }`}
      >
        <input
          ref={fileRef}
          type="file"
          accept={
            allowVideo
              ? 'image/*,video/mp4,video/webm,video/quicktime,video/*'
              : 'image/*'
          }
          onChange={handleFileSelect}
          className="sr-only"
        />

        {currentUrl ? (
          <div className="flex w-full items-center gap-4 text-left">
            <div
              className={`shrink-0 overflow-hidden border border-[#E7C6CE] bg-[#F5E6EA] dark:border-[#49364E] dark:bg-[#2E2233] ${
                targetType === 'avatar'
                  ? 'h-16 w-16 rounded-full'
                  : 'h-16 w-28 rounded-lg'
              }`}
            >
              {isVideoPreview ? (
                <video
                  src={currentUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : (
                <img
                  src={currentUrl}
                  alt={title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#241B1E] dark:text-[#F5ECF0]">
                {busy
                  ? progressPct !== null
                    ? `Đang nén video... ${progressPct}%`
                    : 'Đang nén ảnh...'
                  : allowVideo
                    ? 'Kéo ảnh hoặc video mới vào đây để thay'
                    : 'Kéo ảnh mới vào đây hoặc nhấn để thay'}
              </p>
              <p className="mt-0.5 text-[11px] text-[#7A636A] dark:text-[#BBA4B2]">
                {allowVideo
                  ? 'Tự động nén ảnh & video (.mp4, .webm, .mov) để lưu gọn nhẹ'
                  : 'Tự động nén dung lượng để lưu gọn nhẹ'}
              </p>
              {busy && progressPct !== null && (
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EED9DE] dark:bg-[#3A2B3E]">
                  <div
                    style={{ width: `${progressPct}%` }}
                    className="h-full bg-[#A80D47] transition-all duration-150 dark:bg-[#FF8EB8]"
                  />
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="w-full py-2">
            <Upload
              className="mx-auto h-5 w-5 text-[#A80D47] dark:text-[#FF8EB8]"
              aria-hidden="true"
            />
            <p className="mt-2 text-xs font-semibold text-[#241B1E] dark:text-[#F5ECF0]">
              {busy
                ? progressPct !== null
                  ? `Đang nén video... ${progressPct}%`
                  : 'Đang nén ảnh...'
                : allowVideo
                  ? 'Kéo thả ảnh hoặc video vào thẻ này'
                  : 'Kéo thả ảnh vào thẻ này'}
            </p>
            <p className="mt-0.5 text-[11px] text-[#7A636A] dark:text-[#BBA4B2]">
              {allowVideo
                ? 'Hỗ trợ ảnh & video (.mp4, .webm, .mov) — tự động nén dung lượng'
                : 'Hoặc nhấn để chọn tệp ảnh từ máy (tự động nén dung lượng)'}
            </p>
            {busy && progressPct !== null && (
              <div className="mx-auto mt-2.5 h-1.5 max-w-xs overflow-hidden rounded-full bg-[#EED9DE] dark:bg-[#3A2B3E]">
                <div
                  style={{ width: `${progressPct}%` }}
                  className="h-full bg-[#A80D47] transition-all duration-150 dark:bg-[#FF8EB8]"
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Paste & Compress URL */}
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Link2
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#9E888F] dark:text-[#9E8796]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={linkInput}
            onChange={(e) => setLinkInput(e.target.value)}
            placeholder={
              allowVideo
                ? 'Dán link ảnh hoặc video .mp4/.webm (https://...)'
                : 'Dán link ảnh (https://...) để nén và áp dụng'
            }
            className="w-full rounded-lg border border-[#E7C6CE] bg-white py-2 pr-3 pl-8 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0] dark:placeholder:text-[#8E7786] dark:focus:border-[#FF8EB8]"
          />
        </div>
        <button
          type="button"
          disabled={busy || !linkInput.trim()}
          onClick={() => void handleApplyLink()}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#A80D47] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#8E0A3B] disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-[#C72462] dark:hover:bg-[#E03576]"
        >
          <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Áp dụng & nén</span>
        </button>
      </div>

      {onOpacityChange && typeof opacityValue === 'number' && currentUrl && (
        <div className="mt-3 flex items-center gap-3 border-t border-[#F6E8EC] pt-3 dark:border-[#3A2B3E]">
          <label className="text-[11px] font-medium text-[#6E5960] whitespace-nowrap dark:text-[#C8B2BF]">
            {allowVideo ? 'Độ rõ nền' : 'Độ rõ ảnh nền'}: {Math.round(opacityValue * 100)}%
          </label>
          <input
            type="range"
            min={0.2}
            max={1}
            step={0.05}
            value={opacityValue}
            onChange={(e) => onOpacityChange(Number(e.target.value))}
            className="h-1.5 flex-1 accent-[#A80D47] dark:accent-[#FF8EB8]"
          />
        </div>
      )}

      {note && (
        <p
          className={`mt-2.5 flex items-center gap-1.5 text-[11px] font-medium ${
            note.type === 'ok'
              ? 'text-[#186A42] dark:text-[#5EE09F]'
              : 'text-[#B42318] dark:text-[#FF8980]'
          }`}
        >
          {note.type === 'ok' && (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{note.text}</span>
        </p>
      )}
    </div>
  );
}

export function AdminModal({
  isOpen,
  isUnlocked,
  appearance,
  characters,
  tracks,
  savedGenres,
  onUnlock,
  onLock,
  onClose,
  onChangeAppearance,
  onAddCharacter,
  onDeleteCharacter,
  onAddTrack,
  onDeleteTrack,
  onResetDefaultTracks,
  onSaveGenres,
  onDeleteSavedGenre,
  onSyncAllToCloud,
}: AdminModalProps) {
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [isCheckingPin, setIsCheckingPin] = useState(false);
  const [editingCharacterId, setEditingCharacterId] = useState<string | null>(null);
  const [syncAllBusy, setSyncAllBusy] = useState(false);
  const [syncAllNote, setSyncAllNote] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const [adminTab, setAdminTab] = useState<
    'appearance' | 'characters' | 'homeAndMusic'
  >('characters');
  const [preset, setPreset] = useState<CompressionPreset>('balanced');

  // Character creator form state
  const [charName, setCharName] = useState('');
  const [charGenre, setCharGenre] = useState('');
  const [charFlavor, setCharFlavor] = useState('');
  const [charImage, setCharImage] = useState('');
  const [charBackstory, setCharBackstory] = useState('');
  const [charFirstMessage, setCharFirstMessage] = useState('');
  const [charLink, setCharLink] = useState('');
  const [charBusy, setCharBusy] = useState(false);
  const [charNote, setCharNote] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  const characterGenres = useMemo(() => {
    const all: string[] = [];
    for (const c of characters) {
      for (const g of parseGenreList(c.genre)) {
        if (g.toLowerCase() !== 'chưa phân loại') {
          all.push(g);
        }
      }
    }
    return mergeUniqueGenres(all);
  }, [characters]);

  const writtenGenres = useMemo(
    () => mergeUniqueGenres(savedGenres, characterGenres),
    [savedGenres, characterGenres]
  );

  const selectedInputGenres = useMemo(
    () => parseGenreList(charGenre),
    [charGenre]
  );

  const persistWrittenGenresFromInput = (raw: string) => {
    const parsed = parseGenreList(raw).filter(
      (g) => g.toLowerCase() !== 'chưa phân loại'
    );
    if (parsed.length === 0) return;
    void onSaveGenres(parsed);
  };

  const handleToggleGenreChip = (genre: string) => {
    const current = parseGenreList(charGenre);
    const exists = current.some(
      (item) => item.toLowerCase() === genre.toLowerCase()
    );
    const next = exists
      ? current.filter((item) => item.toLowerCase() !== genre.toLowerCase())
      : [...current, genre];
    setCharGenre(next.join(', '));
  };

  const handleRemoveSavedGenre = (genre: string) => {
    void onDeleteSavedGenre(genre);
  };

  const handleStartEditCharacter = (c: Character) => {
    setEditingCharacterId(c.id);
    setCharName(c.name);
    setCharGenre(c.genre);
    setCharFlavor(c.flavor);
    setCharImage(c.imageUrl);
    setCharBackstory(c.backstory);
    setCharFirstMessage(c.firstMessage);
    setCharLink(c.characterLink);
    setCharNote(null);
  };

  const handleCancelEdit = () => {
    setEditingCharacterId(null);
    setCharName('');
    setCharGenre('');
    setCharFlavor('');
    setCharImage('');
    setCharBackstory('');
    setCharFirstMessage('');
    setCharLink('');
    setCharNote(null);
  };

  // Home announcement & featured character form state
  const [announcementInput, setAnnouncementInput] = useState(
    appearance.homeAnnouncement
  );
  const [greetingInput, setGreetingInput] = useState(appearance.homeGreeting);
  const [featuredIdInput, setFeaturedIdInput] = useState(
    appearance.featuredCharacterId
  );
  const [homeSaveNote, setHomeSaveNote] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  // Quick link appearance inputs
  const toEditableHttpUrl = (val: string) =>
    val && !val.startsWith('data:') ? val : '';

  const [quickAvatarUrl, setQuickAvatarUrl] = useState(() =>
    toEditableHttpUrl(appearance.avatarUrl)
  );
  const [quickPageBgUrl, setQuickPageBgUrl] = useState(() =>
    toEditableHttpUrl(appearance.pageBgUrl)
  );
  const [quickFrameBgUrl, setQuickFrameBgUrl] = useState(() =>
    toEditableHttpUrl(appearance.frameBgUrl)
  );
  const [quickLoadingBgUrl, setQuickLoadingBgUrl] = useState(() =>
    toEditableHttpUrl(appearance.loadingBgUrl)
  );
  const [quickSaveBusy, setQuickSaveBusy] = useState(false);
  const [quickSaveNote, setQuickSaveNote] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  // Music track creator / editor state
  const [editingTrackId, setEditingTrackId] = useState<string | null>(null);
  const [trackTitle, setTrackTitle] = useState('');
  const [trackArtist, setTrackArtist] = useState('');
  const [trackUrl, setTrackUrl] = useState('');
  const [trackBusy, setTrackBusy] = useState(false);
  const [trackNote, setTrackNote] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  useEffect(() => {
    setAnnouncementInput(appearance.homeAnnouncement);
    setGreetingInput(appearance.homeGreeting);
    setFeaturedIdInput(appearance.featuredCharacterId);
    setQuickAvatarUrl(toEditableHttpUrl(appearance.avatarUrl));
    setQuickPageBgUrl(toEditableHttpUrl(appearance.pageBgUrl));
    setQuickFrameBgUrl(toEditableHttpUrl(appearance.frameBgUrl));
    setQuickLoadingBgUrl(toEditableHttpUrl(appearance.loadingBgUrl));
  }, [
    appearance.homeAnnouncement,
    appearance.homeGreeting,
    appearance.featuredCharacterId,
    appearance.avatarUrl,
    appearance.pageBgUrl,
    appearance.frameBgUrl,
    appearance.loadingBgUrl,
  ]);

  useEffect(() => {
    if (!isOpen) return;
    setPin('');
    setPinError('');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePinSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsCheckingPin(true);
    setPinError('');
    const ok = await verifyAdminPin(pin);
    setIsCheckingPin(false);
    if (ok) {
      setPin('');
      onUnlock();
    } else {
      setPinError('Mật khẩu không chính xác.');
    }
  };

  const handleCharacterImageDrop = async (file: File) => {
    setCharBusy(true);
    setCharNote(null);
    try {
      let res = await compressImageFile(file, preset, 'avatar');
      if (res.url.length > 580_000) {
        res = await compressImageFile(file, 'light', 'avatar');
      }
      if (res.url.length > 580_000) {
        throw new Error(
          'Ảnh sau khi nén vẫn vượt quá giới hạn đồng bộ (~580 KB). Hãy chọn ảnh nhẹ hơn hoặc dán link ảnh.'
        );
      }
      setCharImage(res.url);
      setCharNote({ ok: true, text: res.note });
    } catch (err) {
      setCharNote({
        ok: false,
        text: err instanceof Error ? err.message : 'Không thể nén ảnh nhân vật.',
      });
    } finally {
      setCharBusy(false);
    }
  };

  const handleSaveCharacter = async (e: FormEvent) => {
    e.preventDefault();
    if (!charName.trim()) {
      setCharNote({ ok: false, text: 'Vui lòng nhập tên nhân vật.' });
      return;
    }
    const rawImg = charImage.trim();
    const checkedImg = rawImg ? sanitizeImageSrc(rawImg) : '';
    if (rawImg && !checkedImg) {
      setCharNote({
        ok: false,
        text: 'Link ảnh nhân vật không hợp lệ (cần bắt đầu bằng https:// hoặc tải ảnh từ máy).',
      });
      return;
    }
    setCharBusy(true);
    setCharNote(null);
    const now = Date.now();
    const existing = editingCharacterId
      ? characters.find((item) => item.id === editingCharacterId)
      : null;

    const res = await onAddCharacter({
      id: editingCharacterId || generateId(),
      name: charName.trim(),
      genre: charGenre.trim() || 'Chưa phân loại',
      flavor: charFlavor.trim(),
      imageUrl: checkedImg || '',
      backstory: charBackstory.trim(),
      firstMessage: charFirstMessage.trim(),
      characterLink: charLink.trim(),
      likesCount: existing ? existing.likesCount : 0,
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now,
    });
    setCharBusy(false);
    if (!res.ok) {
      setCharNote({
        ok: false,
        text: res.error || 'Chưa đồng bộ được lên mạng.',
      });
      return;
    }

    persistWrittenGenresFromInput(charGenre);
    handleCancelEdit();
    setCharNote({
      ok: true,
      text: existing
        ? 'Đã cập nhật nhân vật thành công cho tất cả mọi người!'
        : 'Đã lưu và đồng bộ nhân vật mới cho tất cả mọi người!',
    });
  };

  const handleSaveHomeSettings = async (e: FormEvent) => {
    e.preventDefault();
    setHomeSaveNote(null);
    const res = await onChangeAppearance({
      ...appearance,
      homeAnnouncement: announcementInput.trim(),
      homeGreeting: greetingInput.trim() || DEFAULT_HOME_GREETING,
      featuredCharacterId: featuredIdInput,
    });
    setHomeSaveNote({
      ok: res.ok,
      text: res.note || 'Đã cập nhật trang chủ và đồng bộ trực tuyến!',
    });
  };

  const parsedPreviewSource = parseMusicSource(trackUrl);

  const handleSaveQuickLinks = async (e: FormEvent) => {
    e.preventDefault();
    setQuickSaveBusy(true);
    setQuickSaveNote(null);

    const resolveField = (
      rawInput: string,
      currentValue: string,
      allowVideo: boolean,
      label: string
    ): string => {
      const trimmed = rawInput.trim();
      if (!trimmed) {
        return currentValue.startsWith('data:') ? currentValue : '';
      }
      const checked = allowVideo
        ? sanitizeMediaSrc(trimmed)
        : sanitizeImageSrc(trimmed);
      if (!checked) {
        throw new Error(`${label} không hợp lệ (cần bắt đầu bằng https:// hoặc http://).`);
      }
      return checked;
    };

    try {
      const nextAppearance: SiteAppearance = {
        ...appearance,
        avatarUrl: resolveField(
          quickAvatarUrl,
          appearance.avatarUrl,
          false,
          'Link Avatar'
        ),
        pageBgUrl: resolveField(
          quickPageBgUrl,
          appearance.pageBgUrl,
          true,
          'Link nền Web'
        ),
        frameBgUrl: resolveField(
          quickFrameBgUrl,
          appearance.frameBgUrl,
          true,
          'Link nền Khung'
        ),
        loadingBgUrl: resolveField(
          quickLoadingBgUrl,
          appearance.loadingBgUrl,
          true,
          'Link nền Loading'
        ),
      };

      const res = await onChangeAppearance(nextAppearance);
      setQuickSaveNote({
        ok: res.ok,
        text:
          res.note ||
          'Đã lưu thay đổi giao diện lên Firebase và cập nhật tức thì!',
      });
    } catch (err) {
      setQuickSaveNote({
        ok: false,
        text:
          err instanceof Error
            ? err.message
            : 'Không thể lưu các đường dẫn này.',
      });
    } finally {
      setQuickSaveBusy(false);
    }
  };

  const handleStartEditTrack = (track: MusicTrack) => {
    setEditingTrackId(track.id);
    setTrackTitle(track.title);
    setTrackArtist(track.artist);
    setTrackUrl(track.audioUrl || track.sourceUrl);
    setTrackNote(null);
  };

  const handleCancelEditTrack = () => {
    setEditingTrackId(null);
    setTrackTitle('');
    setTrackArtist('');
    setTrackUrl('');
    setTrackNote(null);
  };

  const handleCreateTrack = async (e: FormEvent) => {
    e.preventDefault();
    setTrackNote(null);
    const parsed = parseMusicSource(trackUrl);
    if (!trackTitle.trim() || !trackArtist.trim() || !parsed) {
      setTrackNote({
        ok: false,
        text: 'Vui lòng nhập tên bài hát, ca sĩ và link nhạc audio (.mp3/link trực tiếp) hoặc link YouTube hợp lệ.',
      });
      return;
    }

    const existingTrack = editingTrackId
      ? tracks.find((t) => t.id === editingTrackId)
      : null;

    setTrackBusy(true);
    const res = await onAddTrack({
      id: editingTrackId || generateId(),
      title: trackTitle.trim(),
      artist: trackArtist.trim(),
      videoId: parsed.kind === 'youtube' ? parsed.videoId : undefined,
      audioUrl: parsed.kind === 'audio' ? parsed.audioUrl : undefined,
      sourceUrl: parsed.sourceUrl,
      order: existingTrack?.order ?? tracks.length,
    });
    setTrackBusy(false);

    if (!res.ok) {
      setTrackNote({
        ok: false,
        text: res.error || 'Không thể lưu bài hát lúc này.',
      });
      return;
    }

    const wasEditing = Boolean(editingTrackId);
    handleCancelEditTrack();
    setTrackNote({
      ok: true,
      text: wasEditing
        ? 'Đã cập nhật bài hát và đồng bộ lên Firebase!'
        : 'Đã thêm bài hát mới vào danh sách phát trực tuyến!',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181311]/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Quản trị viên"
      onClick={onClose}
    >
      {!isUnlocked ? (
        <div
          className="w-full max-w-sm rounded-2xl border border-[#EED9DE] bg-[#FDF6F7] p-6 shadow-2xl dark:border-[#3E2E42] dark:bg-[#1E1722]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-[#241B1E] dark:text-[#F5ECF0]">
              <Lock className="h-4 w-4 text-[#A80D47] dark:text-[#FF8EB8]" aria-hidden="true" />
              <span>Khu vực quản trị</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#6E5960] hover:bg-[#FCEEF2] dark:text-[#C8B2BF] dark:hover:bg-[#2F2435]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={(e) => void handlePinSubmit(e)} className="mt-4 space-y-3">
            <div>
              <label
                htmlFor="wyn-admin-pin"
                className="block text-xs font-medium text-[#6E5960] dark:text-[#C8B2BF]"
              >
                Nhập mật khẩu quản trị viên
              </label>
              <input
                id="wyn-admin-pin"
                type="password"
                inputMode="numeric"
                autoFocus
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
                className="mt-1.5 w-full rounded-xl border border-[#E7C6CE] bg-white px-3.5 py-2.5 text-sm tracking-widest text-[#241B1E] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#151018] dark:text-[#F5ECF0] dark:focus:border-[#FF8EB8]"
              />
            </div>

            {pinError && (
              <p className="text-xs font-medium text-[#B42318] dark:text-[#FF8980]">{pinError}</p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#E7C6CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#6E5960] hover:bg-[#FCEEF2] dark:border-[#49364E] dark:bg-[#2A2030] dark:text-[#D5C0CE] dark:hover:bg-[#382B40]"
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={isCheckingPin || !pin}
                className="rounded-lg bg-[#A80D47] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8E0A3B] disabled:opacity-50 dark:bg-[#C72462] dark:hover:bg-[#E03576]"
              >
                {isCheckingPin ? 'Đang kiểm tra...' : 'Mở khóa'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div
          className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#EED9DE] bg-[#FDF6F7] shadow-2xl dark:border-[#3E2E42] dark:bg-[#1A141D]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EED9DE] bg-white px-5 py-4 dark:border-[#3E2E42] dark:bg-[#221A27]">
            <div>
              <h2 className="text-lg font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                Bảng quản trị · Ổ kẹo của Wyn
              </h2>
              <p className="text-xs text-[#6E5960] dark:text-[#C8B2BF]">
                Quản lý nhân vật, vị kẹo, thông báo trang chủ, nhạc nền và giao diện.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onLock}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7C6CE] bg-[#FDF6F7] px-3 py-1.5 text-xs font-semibold text-[#6E5960] hover:bg-[#FCEEF2] hover:text-[#241B1E] dark:border-[#49364E] dark:bg-[#2A2030] dark:text-[#D5C0CE] dark:hover:bg-[#382B40] dark:hover:text-white"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Khóa lại</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng bảng quản trị"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#6E5960] hover:bg-[#FCEEF2] dark:text-[#C8B2BF] dark:hover:bg-[#33263A]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>



          <div className="border-b border-[#F2DFE3] bg-[#FFF8FA] px-5 py-2.5 dark:border-[#37293B] dark:bg-[#1B141F]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0 text-[11px] text-[#5E4A50] dark:text-[#C8B2BF]">
                <span className="font-bold text-[#A80D47] dark:text-[#FF8EB8]">
                  Đồng bộ Firebase (okecuawyn):
                </span>{' '}
                Đẩy toàn bộ nhân vật, nhạc, lời nhắn và hình nền hiện có lên cloud để Vercel và mọi máy cùng cập nhật.
              </div>
              <button
                type="button"
                disabled={syncAllBusy}
                onClick={() => {
                  void (async () => {
                    setSyncAllBusy(true);
                    setSyncAllNote(null);
                    const res = await onSyncAllToCloud();
                    setSyncAllBusy(false);
                    setSyncAllNote({
                      ok: res.ok,
                      text: res.warning ? `${res.message} (${res.warning})` : res.message,
                    });
                  })();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#A80D47] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#8E0A3B] disabled:opacity-60 whitespace-nowrap shrink-0 dark:bg-[#C72462] dark:hover:bg-[#E03576]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${syncAllBusy ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>
                  {syncAllBusy
                    ? 'Đang đồng bộ...'
                    : 'Đồng bộ toàn bộ lên Firebase'}
                </span>
              </button>
            </div>
            {syncAllNote && (
              <p
                className={`mt-1.5 text-[11px] font-medium ${
                  syncAllNote.ok
                    ? 'text-[#186A42] dark:text-[#5EE09F]'
                    : 'text-[#B42318] dark:text-[#FF8980]'
                }`}
              >
                {syncAllNote.text}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F2DFE3] bg-[#FAF0F2]/70 px-5 py-2.5 dark:border-[#37293B] dark:bg-[#1E1722]">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAdminTab('characters')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  adminTab === 'characters'
                    ? 'bg-[#A80D47] text-white dark:bg-[#C72462]'
                    : 'text-[#6E5960] hover:bg-white dark:text-[#C8B2BF] dark:hover:bg-[#2B2130]'
                }`}
              >
                Nhân vật ({characters.length})
              </button>
              <button
                type="button"
                onClick={() => setAdminTab('homeAndMusic')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  adminTab === 'homeAndMusic'
                    ? 'bg-[#A80D47] text-white dark:bg-[#C72462]'
                    : 'text-[#6E5960] hover:bg-white dark:text-[#C8B2BF] dark:hover:bg-[#2B2130]'
                }`}
              >
                Trang chủ & Nhạc ({tracks.length})
              </button>
              <button
                type="button"
                onClick={() => setAdminTab('appearance')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  adminTab === 'appearance'
                    ? 'bg-[#A80D47] text-white dark:bg-[#C72462]'
                    : 'text-[#6E5960] hover:bg-white dark:text-[#C8B2BF] dark:hover:bg-[#2B2130]'
                }`}
              >
                AVT & Hình nền
              </button>
            </div>

            {adminTab !== 'homeAndMusic' && (
              <div className="flex items-center gap-2 text-xs">
                <span className="font-medium text-[#6E5960] dark:text-[#C8B2BF]">Mức nén ảnh:</span>
                <select
                  value={preset}
                  onChange={(e) => setPreset(e.target.value as CompressionPreset)}
                  className="rounded-lg border border-[#E7C6CE] bg-white px-2.5 py-1 text-xs font-semibold text-[#241B1E] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#241B29] dark:text-[#F5ECF0] dark:focus:border-[#FF8EB8]"
                >
                  <option value="light">Nhẹ nhất (tiết kiệm dung lượng)</option>
                  <option value="balanced">Cân bằng (khuyên dùng)</option>
                  <option value="crisp">Sắc nét (chất lượng cao)</option>
                </select>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            {adminTab === 'appearance' && (
              <div className="space-y-4">
                <form
                  onSubmit={(e) => void handleSaveQuickLinks(e)}
                  className="rounded-2xl border border-[#EED9DE] bg-white p-4 space-y-3 sm:p-5 dark:border-[#3E2E42] dark:bg-[#241B29]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Link2
                        className="h-4 w-4 text-[#A80D47] dark:text-[#FF8EB8]"
                        aria-hidden="true"
                      />
                      <h3 className="text-sm font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                        Dán link nhanh Avatar & Hình nền / Video nền
                      </h3>
                    </div>
                  </div>

                  <p className="text-xs text-[#6E5960] dark:text-[#C8B2BF]">
                    Dán đường dẫn trực tiếp rồi nhấn <strong>Lưu thay đổi</strong> để đồng bộ ngay lên Firebase và cập nhật tức thì cho mọi người.
                  </p>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="wyn-quick-avatar-url"
                        className="block text-[11px] font-semibold text-[#5E4A50] dark:text-[#C8B2BF]"
                      >
                        Link ảnh đại diện (Avatar URL)
                      </label>
                      <input
                        id="wyn-quick-avatar-url"
                        type="text"
                        value={quickAvatarUrl}
                        onChange={(e) => setQuickAvatarUrl(e.target.value)}
                        placeholder={
                          appearance.avatarUrl.startsWith('data:')
                            ? 'Đang dùng ảnh tải lên — dán link mới để đổi'
                            : 'https://.../avatar.jpg'
                        }
                        className="mt-1 w-full rounded-lg border border-[#E7C6CE] bg-white px-3 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="wyn-quick-pagebg-url"
                        className="block text-[11px] font-semibold text-[#5E4A50] dark:text-[#C8B2BF]"
                      >
                        Link hình / video nền Web (Background URL)
                      </label>
                      <input
                        id="wyn-quick-pagebg-url"
                        type="text"
                        value={quickPageBgUrl}
                        onChange={(e) => setQuickPageBgUrl(e.target.value)}
                        placeholder={
                          appearance.pageBgUrl.startsWith('data:')
                            ? 'Đang dùng tệp tải lên — dán link mới để đổi'
                            : 'https://.../background.jpg hoặc .mp4'
                        }
                        className="mt-1 w-full rounded-lg border border-[#E7C6CE] bg-white px-3 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="wyn-quick-framebg-url"
                        className="block text-[11px] font-semibold text-[#5E4A50] dark:text-[#C8B2BF]"
                      >
                        Link nền Khung trang chủ (ảnh / video)
                      </label>
                      <input
                        id="wyn-quick-framebg-url"
                        type="text"
                        value={quickFrameBgUrl}
                        onChange={(e) => setQuickFrameBgUrl(e.target.value)}
                        placeholder={
                          appearance.frameBgUrl.startsWith('data:')
                            ? 'Đang dùng tệp tải lên — dán link mới để đổi'
                            : 'https://.../frame-bg.jpg hoặc .mp4'
                        }
                        className="mt-1 w-full rounded-lg border border-[#E7C6CE] bg-white px-3 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="wyn-quick-loadingbg-url"
                        className="block text-[11px] font-semibold text-[#5E4A50] dark:text-[#C8B2BF]"
                      >
                        Link ảnh / video nền Loading (.mp4/.webm/ảnh)
                      </label>
                      <input
                        id="wyn-quick-loadingbg-url"
                        type="text"
                        value={quickLoadingBgUrl}
                        onChange={(e) => setQuickLoadingBgUrl(e.target.value)}
                        placeholder={
                          appearance.loadingBgUrl.startsWith('data:')
                            ? 'Đang dùng tệp tải lên — dán link mới để đổi'
                            : 'https://.../loading-bg.mp4'
                        }
                        className="mt-1 w-full rounded-lg border border-[#E7C6CE] bg-white px-3 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0]"
                      />
                    </div>
                  </div>

                  {quickSaveNote && (
                    <p
                      className={`text-xs font-medium ${
                        quickSaveNote.ok
                          ? 'text-[#186A42] dark:text-[#5EE09F]'
                          : 'text-[#B42318] dark:text-[#FF8980]'
                      }`}
                    >
                      {quickSaveNote.text}
                    </p>
                  )}

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={quickSaveBusy}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#A80D47] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8E0A3B] disabled:opacity-60 dark:bg-[#C72462] dark:hover:bg-[#E03576]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{quickSaveBusy ? 'Đang lưu...' : 'Lưu thay đổi'}</span>
                    </button>
                  </div>
                </form>

                <ImageDropCard
                  title="AVT Web (Khung tròn góc trái)"
                  subtitle="Hiển thị trong khung tròn có cánh và biểu tượng đầu trang."
                  currentUrl={appearance.avatarUrl}
                  targetType="avatar"
                  preset={preset}
                  onApplyUrl={(url) =>
                    onChangeAppearance({ ...appearance, avatarUrl: url })
                  }
                  onReset={() =>
                    onChangeAppearance({ ...appearance, avatarUrl: '' })
                  }
                />

                <ImageDropCard
                  title="Nền Khung (Khung giới thiệu trang chủ)"
                  subtitle="Thay ảnh hoặc video nền bên trong khung trang trí màu xanh pastel."
                  currentUrl={appearance.frameBgUrl}
                  targetType="background"
                  preset={preset}
                  allowVideo
                  opacityValue={appearance.frameBgOpacity}
                  onOpacityChange={(val) =>
                    void onChangeAppearance({ ...appearance, frameBgOpacity: val })
                  }
                  onApplyUrl={(url) =>
                    onChangeAppearance({ ...appearance, frameBgUrl: url })
                  }
                  onReset={() =>
                    onChangeAppearance({
                      ...appearance,
                      frameBgUrl: '',
                      frameBgOpacity: DEFAULT_APPEARANCE.frameBgOpacity,
                    })
                  }
                />

                <ImageDropCard
                  title="Nền Web (Nền toàn trang)"
                  subtitle="Thay ảnh hoặc video nền phủ toàn bộ trang web Ổ kẹo của Wyn."
                  currentUrl={appearance.pageBgUrl}
                  targetType="background"
                  preset={preset}
                  allowVideo
                  opacityValue={appearance.pageBgOpacity}
                  onOpacityChange={(val) =>
                    void onChangeAppearance({ ...appearance, pageBgOpacity: val })
                  }
                  onApplyUrl={(url) =>
                    onChangeAppearance({ ...appearance, pageBgUrl: url })
                  }
                  onReset={() =>
                    onChangeAppearance({
                      ...appearance,
                      pageBgUrl: '',
                      pageBgOpacity: DEFAULT_APPEARANCE.pageBgOpacity,
                    })
                  }
                />

                <ImageDropCard
                  title="Nền Loading (Màn hình mở đầu)"
                  subtitle="Kéo thả ảnh hoặc video (.mp4, .webm, .mov) — nếu muốn mọi người cùng thấy video mượt, hãy dán link .mp4/.webm trực tiếp."
                  currentUrl={appearance.loadingBgUrl}
                  targetType="background"
                  preset={preset}
                  allowVideo
                  opacityValue={appearance.loadingBgOpacity}
                  onOpacityChange={(val) =>
                    void onChangeAppearance({ ...appearance, loadingBgOpacity: val })
                  }
                  onApplyUrl={(url) =>
                    onChangeAppearance({ ...appearance, loadingBgUrl: url })
                  }
                  onReset={() =>
                    onChangeAppearance({
                      ...appearance,
                      loadingBgUrl: DEFAULT_APPEARANCE.loadingBgUrl,
                      loadingBgOpacity: DEFAULT_APPEARANCE.loadingBgOpacity,
                    })
                  }
                />
              </div>
            )}

            {adminTab === 'characters' && (
              <div className="space-y-6">
                <form
                  onSubmit={(e) => void handleSaveCharacter(e)}
                  className="rounded-2xl border border-[#EED9DE] bg-white p-5 space-y-4 dark:border-[#3E2E42] dark:bg-[#241B29]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                      {editingCharacterId
                        ? `Sửa nhân vật: ${charName || 'Nhân vật'}`
                        : 'Thêm thẻ nhân vật mới'}
                    </h3>
                    {editingCharacterId && (
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="rounded-lg border border-[#E7C6CE] bg-[#FDF6F7] px-2.5 py-1 text-[11px] font-semibold text-[#A80D47] hover:bg-[#FCEEF2] dark:border-[#49364E] dark:bg-[#2E2233] dark:text-[#FF8EB8]"
                      >
                        Hủy sửa
                      </button>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-12">
                    <div className="sm:col-span-4">
                      <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          const f = e.dataTransfer.files?.[0];
                          if (f) void handleCharacterImageDrop(f);
                        }}
                        className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#DEC3CB] bg-[#FDF9FA] p-3 text-center dark:border-[#4B3850] dark:bg-[#1B141F]"
                      >
                        <div className="aspect-[3/4] w-full overflow-hidden rounded-lg">
                          <CharacterImage
                            src={charImage}
                            name={charName || 'Wyn'}
                            className="h-full w-full"
                          />
                        </div>
                        <label className="mt-2 inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#A80D47] hover:underline dark:text-[#FF8EB8]">
                          <Upload className="h-3 w-3" aria-hidden="true" />
                          <span>{charBusy ? 'Đang nén...' : 'Kéo hoặc chọn ảnh'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) void handleCharacterImageDrop(f);
                            }}
                          />
                        </label>
                      </div>
                      <input
                        type="text"
                        value={charImage}
                        onChange={(e) => setCharImage(e.target.value)}
                        placeholder="Hoặc dán link ảnh..."
                        className="mt-2 w-full rounded-lg border border-[#E7C6CE] bg-white px-2.5 py-1.5 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0] dark:placeholder:text-[#8E7786] dark:focus:border-[#FF8EB8]"
                      />
                    </div>

                    <div className="space-y-3 sm:col-span-8">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          maxLength={120}
                          value={charName}
                          onChange={(e) => setCharName(e.target.value)}
                          placeholder="Tên nhân vật *"
                          className="rounded-lg border border-[#E7C6CE] bg-white px-3 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0] dark:placeholder:text-[#8E7786] dark:focus:border-[#FF8EB8]"
                        />
                        <input
                          type="text"
                          maxLength={80}
                          value={charGenre}
                          onChange={(e) => setCharGenre(e.target.value)}
                          placeholder="Thể loại (Fantasy, Cổ trang...)"
                          className="rounded-lg border border-[#E7C6CE] bg-white px-3 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0] dark:placeholder:text-[#8E7786] dark:focus:border-[#FF8EB8]"
                        />
                      </div>

                      {/* Box displaying previously written genres */}
                      <div className="rounded-xl border border-[#F2DFE3] bg-[#FDF9FA] p-2.5 dark:border-[#3E2E42] dark:bg-[#1B141F]">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 text-[11px] font-bold text-[#A80D47] dark:text-[#FF8EB8]">
                            <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Những thể loại đã viết ({writtenGenres.length})</span>
                          </span>
                          {selectedInputGenres.some(
                            (g) =>
                              g.toLowerCase() !== 'chưa phân loại' &&
                              !writtenGenres.some(
                                (w) => w.toLowerCase() === g.toLowerCase()
                              )
                          ) && (
                            <button
                              type="button"
                              onClick={() => persistWrittenGenresFromInput(charGenre)}
                              className="inline-flex items-center gap-1 rounded-md border border-[#E7C6CE] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#A80D47] transition-colors hover:bg-[#FCEEF2] dark:border-[#49364E] dark:bg-[#241B29] dark:text-[#FF8EB8] dark:hover:bg-[#342339]"
                            >
                              <Plus className="h-2.5 w-2.5" aria-hidden="true" />
                              <span>Lưu vào ô thể loại</span>
                            </button>
                          )}
                        </div>

                        {writtenGenres.length > 0 ? (
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            {writtenGenres.map((genre) => {
                              const isSelected = selectedInputGenres.some(
                                (g) => g.toLowerCase() === genre.toLowerCase()
                              );
                              const isUsedByChar = characterGenres.some(
                                (g) => g.toLowerCase() === genre.toLowerCase()
                              );
                              return (
                                <span
                                  key={genre}
                                  className={`inline-flex items-center rounded-md border text-[10px] font-semibold transition-colors ${
                                    isSelected
                                      ? 'border-[#A80D47] bg-[#FCEEF2] text-[#A80D47] dark:border-[#FF8EB8] dark:bg-[#3A2135] dark:text-[#FDA4AF]'
                                      : 'border-[#EAD4DA] bg-white text-[#6E5960] hover:border-[#D9A7B5] dark:border-[#443248] dark:bg-[#241B29] dark:text-[#BBA4B2]'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => handleToggleGenreChip(genre)}
                                    className="px-2 py-0.5 text-left"
                                  >
                                    {isSelected ? '✓ ' : ''}
                                    {genre}
                                  </button>
                                  {!isUsedByChar && (
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveSavedGenre(genre)}
                                      aria-label={`Xóa thể loại ${genre}`}
                                      className="pr-1.5 pl-0.5 text-[#9E888F] hover:text-[#B42318] dark:text-[#8E7786] dark:hover:text-[#FF8980]"
                                    >
                                      ×
                                    </button>
                                  )}
                                </span>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="mt-1.5 text-[11px] text-[#8A7178] dark:text-[#9E8796]">
                            Chưa có thể loại nào được viết. Khi bạn nhập thể loại ở trên hoặc lưu nhân vật, các thể loại sẽ hiện tại đây.
                          </p>
                        )}
                      </div>

                      {/* Vị kẹo (Free-text input + optional quick chips) */}
                      <div className="rounded-xl border border-[#F2DFE3] bg-[#FDF9FA] p-2.5 dark:border-[#3E2E42] dark:bg-[#1B141F]">
                        <label
                          htmlFor="wyn-char-flavor"
                          className="flex items-center gap-1.5 text-[11px] font-bold text-[#A80D47] dark:text-[#FF8EB8]"
                        >
                          <Candy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Vị kẹo (tự viết mô tả vị kẹo của nhân vật)</span>
                        </label>
                        <input
                          id="wyn-char-flavor"
                          type="text"
                          maxLength={80}
                          value={charFlavor}
                          onChange={(e) => setCharFlavor(e.target.value)}
                          placeholder="Ví dụ: Ngọt lịm dâu tây, Đắng nhẹ cà phê, Cay nồng quế đỏ..."
                          className="mt-1.5 w-full rounded-lg border border-[#E7C6CE] bg-white px-3 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0] dark:placeholder:text-[#8E7786] dark:focus:border-[#FF8EB8]"
                        />
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          {FLAVOR_SUGGESTIONS.map((item) => (
                            <button
                              key={item}
                              type="button"
                              onClick={() => setCharFlavor(item)}
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                                charFlavor === item
                                  ? 'border-[#A80D47] bg-[#FCEEF2] text-[#A80D47] dark:border-[#FF8EB8] dark:bg-[#3A2135] dark:text-[#FDA4AF]'
                                  : 'border-[#EAD4DA] bg-white text-[#6E5960] hover:border-[#D9A7B5] dark:border-[#443248] dark:bg-[#241B29] dark:text-[#BBA4B2]'
                              }`}
                            >
                              + {item}
                            </button>
                          ))}
                        </div>
                      </div>

                      <input
                        type="text"
                        maxLength={1000}
                        value={charLink}
                        onChange={(e) => setCharLink(e.target.value)}
                        placeholder="Link nhân vật (https://...)"
                        className="w-full rounded-lg border border-[#E7C6CE] bg-white px-3 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0] dark:placeholder:text-[#8E7786] dark:focus:border-[#FF8EB8]"
                      />

                      <textarea
                        rows={2}
                        maxLength={6000}
                        value={charBackstory}
                        onChange={(e) => setCharBackstory(e.target.value)}
                        placeholder="Backstory..."
                        className="w-full rounded-lg border border-[#E7C6CE] bg-white px-3 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0] dark:placeholder:text-[#8E7786] dark:focus:border-[#FF8EB8]"
                      />

                      <textarea
                        rows={2}
                        maxLength={4000}
                        value={charFirstMessage}
                        onChange={(e) => setCharFirstMessage(e.target.value)}
                        placeholder="Tin nhắn đầu..."
                        className="w-full rounded-lg border border-[#E7C6CE] bg-white px-3 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0] dark:placeholder:text-[#8E7786] dark:focus:border-[#FF8EB8]"
                      />
                    </div>
                  </div>

                  {charNote && (
                    <p
                      className={`text-xs font-medium ${
                        charNote.ok
                          ? 'text-[#186A42] dark:text-[#5EE09F]'
                          : 'text-[#B42318] dark:text-[#FF8980]'
                      }`}
                    >
                      {charNote.text}
                    </p>
                  )}

                  <div className="flex justify-end gap-2">
                    {editingCharacterId && (
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="rounded-lg border border-[#E7C6CE] bg-white px-4 py-2 text-xs font-semibold text-[#6E5960] hover:bg-[#FCEEF2] dark:border-[#49364E] dark:bg-[#2A2030] dark:text-[#D5C0CE]"
                      >
                        Hủy
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={charBusy}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#A80D47] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8E0A3B] disabled:opacity-60 dark:bg-[#C72462] dark:hover:bg-[#E03576]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {charBusy
                          ? 'Đang lưu...'
                          : editingCharacterId
                            ? 'Cập nhật nhân vật'
                            : 'Lưu nhân vật'}
                      </span>
                    </button>
                  </div>
                </form>

                {characters.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-[#6E5960] dark:text-[#C8B2BF]">
                      Danh sách đang lưu ({characters.length})
                    </h4>
                    <div className="divide-y divide-[#F2DFE3] overflow-hidden rounded-xl border border-[#EED9DE] bg-white dark:divide-[#3A2B3E] dark:border-[#3E2E42] dark:bg-[#241B29]">
                      {characters.map((c) => {
                        const isPinned = appearance.featuredCharacterId === c.id;
                        return (
                          <div
                            key={c.id}
                            className="flex items-center justify-between gap-3 px-4 py-2.5"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="truncate text-xs font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                                  {c.name}
                                </p>
                                {c.flavor.trim() && (
                                  <span className="rounded-md bg-[#FFF0F6] px-1.5 py-0.5 text-[10px] font-semibold text-[#A80D47] dark:bg-[#382135] dark:text-[#FDA4AF]">
                                    Vị: {c.flavor}
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 flex items-center gap-2 truncate text-[11px] text-[#7A636A] dark:text-[#BBA4B2]">
                                <span>{c.genre || 'Chưa phân loại'}</span>
                                <span>·</span>
                                <span className="inline-flex items-center gap-0.5 font-mono text-[#C81E4B] dark:text-[#FDA4AF]">
                                  <Heart className="h-3 w-3 fill-current" aria-hidden="true" />
                                  {c.likesCount || 0}
                                </span>
                              </p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleStartEditCharacter(c)}
                                title="Sửa nhân vật"
                                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#6E5960] hover:bg-[#FAF0F2] hover:text-[#A80D47] dark:text-[#BBA4B2] dark:hover:bg-[#312438] dark:hover:text-[#FF8EB8]"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                <span className="hidden sm:inline">Sửa</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  void onChangeAppearance({
                                    ...appearance,
                                    featuredCharacterId: isPinned ? '' : c.id,
                                  })
                                }
                                title={
                                  isPinned
                                    ? 'Bỏ ghim vị kẹo nổi bật'
                                    : 'Ghim làm Vị kẹo nổi bật trong tuần'
                                }
                                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors ${
                                  isPinned
                                    ? 'bg-[#FEF3C7] text-[#B45309] dark:bg-[#3A2B14] dark:text-[#FCD34D]'
                                    : 'text-[#7A636A] hover:bg-[#FAF0F2] dark:text-[#BBA4B2] dark:hover:bg-[#312438]'
                                }`}
                              >
                                <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                                <span className="hidden sm:inline">
                                  {isPinned ? 'Đang ghim' : 'Ghim'}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => void onDeleteCharacter(c.id)}
                                aria-label={`Xóa ${c.name}`}
                                className="rounded-lg p-1.5 text-[#9E888F] hover:bg-[#FBEAE8] hover:text-[#B42318] dark:text-[#A58F9E] dark:hover:bg-[#3A222B] dark:hover:text-[#FF8980]"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {adminTab === 'homeAndMusic' && (
              <div className="space-y-6">
                {/* Home announcement & featured character */}
                <form
                  onSubmit={(e) => void handleSaveHomeSettings(e)}
                  className="rounded-2xl border border-[#EED9DE] bg-white p-5 space-y-4 dark:border-[#3E2E42] dark:bg-[#241B29]"
                >
                  <div className="flex items-center gap-2">
                    <Megaphone
                      className="h-4 w-4 text-[#A80D47] dark:text-[#FF8EB8]"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                      Thông báo Trang chủ & Vị kẹo nổi bật
                    </h3>
                  </div>

                  <div>
                    <label
                      htmlFor="wyn-home-announcement"
                      className="block text-xs font-semibold text-[#5E4A50] dark:text-[#C8B2BF]"
                    >
                      Thông báo nổi bật (hiện dải thông báo trên Trang chủ khi có nội dung)
                    </label>
                    <input
                      id="wyn-home-announcement"
                      type="text"
                      maxLength={300}
                      value={announcementInput}
                      onChange={(e) => setAnnouncementInput(e.target.value)}
                      placeholder="Ví dụ: Hôm nay vừa cập nhật vị kẹo mới siêu ngọt nha các nàng!"
                      className="mt-1.5 w-full rounded-lg border border-[#E7C6CE] bg-white px-3 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0] dark:placeholder:text-[#8E7786]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="wyn-home-greeting"
                      className="block text-xs font-semibold text-[#5E4A50] dark:text-[#C8B2BF]"
                    >
                      Dòng giới thiệu dưới tiêu đề Trang chủ
                    </label>
                    <textarea
                      id="wyn-home-greeting"
                      rows={2}
                      maxLength={300}
                      value={greetingInput}
                      onChange={(e) => setGreetingInput(e.target.value)}
                      placeholder={DEFAULT_HOME_GREETING}
                      className="mt-1.5 w-full rounded-lg border border-[#E7C6CE] bg-white px-3 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0] dark:placeholder:text-[#8E7786]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="wyn-featured-char"
                      className="flex items-center gap-1.5 text-xs font-semibold text-[#5E4A50] dark:text-[#C8B2BF]"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
                      <span>Vị kẹo nổi bật trong tuần (ghim ngoài Trang chủ)</span>
                    </label>
                    <select
                      id="wyn-featured-char"
                      value={featuredIdInput}
                      onChange={(e) => setFeaturedIdInput(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#E7C6CE] bg-white px-3 py-2 text-xs font-medium text-[#241B1E] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0]"
                    >
                      <option value="">-- Không ghim nhân vật nào --</option>
                      {characters.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                          {c.flavor ? ` · Vị: ${c.flavor}` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  {homeSaveNote && (
                    <p
                      className={`text-xs font-medium ${
                        homeSaveNote.ok
                          ? 'text-[#186A42] dark:text-[#5EE09F]'
                          : 'text-[#B42318] dark:text-[#FF8980]'
                      }`}
                    >
                      {homeSaveNote.text}
                    </p>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#A80D47] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8E0A3B] dark:bg-[#C72462] dark:hover:bg-[#E03576]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Lưu nội dung trang chủ</span>
                    </button>
                  </div>
                </form>

                {/* Music Playlist Manager */}
                <div className="rounded-2xl border border-[#EED9DE] bg-white p-5 space-y-4 dark:border-[#3E2E42] dark:bg-[#241B29]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Music2
                        className="h-4 w-4 text-[#A80D47] dark:text-[#FF8EB8]"
                        aria-hidden="true"
                      />
                      <h3 className="text-sm font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                        {editingTrackId
                          ? 'Chỉnh sửa bài hát trong danh sách phát'
                          : 'Quản lý Danh sách Nhạc nền (Audio .mp3 & YouTube)'}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      {editingTrackId && (
                        <button
                          type="button"
                          onClick={handleCancelEditTrack}
                          className="rounded-lg border border-[#E7C6CE] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#6E5960] hover:bg-[#FCEEF2] dark:border-[#49364E] dark:bg-[#2E2233] dark:text-[#D5C0CE]"
                        >
                          Hủy sửa
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void onResetDefaultTracks()}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E7C6CE] bg-[#FDF6F7] px-2.5 py-1 text-[11px] font-semibold text-[#A80D47] hover:bg-[#FCEEF2] dark:border-[#49364E] dark:bg-[#2E2233] dark:text-[#FF8EB8]"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        <span>Khôi phục nhạc mặc định</span>
                      </button>
                    </div>
                  </div>

                  <form onSubmit={(e) => void handleCreateTrack(e)} className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        maxLength={140}
                        value={trackTitle}
                        onChange={(e) => setTrackTitle(e.target.value)}
                        placeholder="Tên bài hát *"
                        className="rounded-lg border border-[#E7C6CE] bg-white px-3 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0]"
                      />
                      <input
                        type="text"
                        required
                        maxLength={140}
                        value={trackArtist}
                        onChange={(e) => setTrackArtist(e.target.value)}
                        placeholder="Tên tác giả / ca sĩ *"
                        className="rounded-lg border border-[#E7C6CE] bg-white px-3 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0]"
                      />
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        required
                        maxLength={1000}
                        value={trackUrl}
                        onChange={(e) => setTrackUrl(e.target.value)}
                        placeholder="Dán link nhạc audio (.mp3, .wav, link direct) hoặc link YouTube"
                        className="flex-1 rounded-lg border border-[#E7C6CE] bg-white px-3 py-2 text-xs text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none dark:border-[#49364E] dark:bg-[#19131D] dark:text-[#F5ECF0]"
                      />
                      <button
                        type="submit"
                        disabled={trackBusy}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#A80D47] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8E0A3B] disabled:opacity-60 whitespace-nowrap shrink-0 dark:bg-[#C72462]"
                      >
                        {editingTrackId ? (
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {trackBusy
                            ? 'Đang lưu...'
                            : editingTrackId
                              ? 'Lưu thay đổi'
                              : 'Thêm bài hát'}
                        </span>
                      </button>
                    </div>

                    {parsedPreviewSource && parsedPreviewSource.kind === 'youtube' && (
                      <div className="flex items-center gap-2.5 rounded-xl border border-[#F2DFE3] bg-[#FDF9FA] p-2 dark:border-[#3E2E42] dark:bg-[#1B141F]">
                        <img
                          src={getYoutubeThumbnailUrl(parsedPreviewSource.videoId)}
                          alt="Xem trước YouTube"
                          className="h-10 w-14 rounded-md object-cover"
                        />
                        <div className="text-[11px]">
                          <p className="font-semibold text-[#186A42] dark:text-[#5EE09F]">
                            Đã nhận diện video YouTube hợp lệ
                          </p>
                          <p className="font-mono text-[#7A636A] dark:text-[#BBA4B2]">
                            ID: {parsedPreviewSource.videoId}
                          </p>
                        </div>
                      </div>
                    )}

                    {parsedPreviewSource && parsedPreviewSource.kind === 'audio' && (
                      <div className="flex items-center gap-2.5 rounded-xl border border-[#F2DFE3] bg-[#FDF9FA] p-2 dark:border-[#3E2E42] dark:bg-[#1B141F]">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FCEEF2] text-[#A80D47] dark:bg-[#362238] dark:text-[#FF8EB8]">
                          <Music2 className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0 text-[11px]">
                          <p className="font-semibold text-[#186A42] dark:text-[#5EE09F]">
                            Đã nhận diện link nhạc audio trực tiếp
                          </p>
                          <p className="truncate font-mono text-[#7A636A] dark:text-[#BBA4B2]">
                            {parsedPreviewSource.audioUrl}
                          </p>
                        </div>
                      </div>
                    )}

                    {trackNote && (
                      <p
                        className={`text-xs font-medium ${
                          trackNote.ok
                            ? 'text-[#186A42] dark:text-[#5EE09F]'
                            : 'text-[#B42318] dark:text-[#FF8980]'
                        }`}
                      >
                        {trackNote.text}
                      </p>
                    )}
                  </form>

                  <div className="divide-y divide-[#F2DFE3] overflow-hidden rounded-xl border border-[#EED9DE] dark:divide-[#3A2B3E] dark:border-[#3E2E42]">
                    {tracks.map((track, idx) => {
                      const isAudio = isDirectAudioTrack(track);
                      return (
                        <div
                          key={track.id}
                          className="flex items-center justify-between gap-3 bg-[#FDF9FA] px-3.5 py-2.5 dark:bg-[#1E1722]"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="font-mono text-[11px] font-bold text-[#9E888F] tabular-nums">
                              #{idx + 1}
                            </span>
                            {track.videoId ? (
                              <img
                                src={getYoutubeThumbnailUrl(track.videoId)}
                                alt={track.title}
                                className="h-9 w-9 shrink-0 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FCEEF2] text-[#A80D47] dark:bg-[#362238] dark:text-[#FF8EB8]">
                                <Music2 className="h-4 w-4" aria-hidden="true" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <p className="truncate text-xs font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                                  {track.title}
                                </p>
                                <span className="rounded bg-[#FCEEF2] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#A80D47] dark:bg-[#362238] dark:text-[#FDA4AF]">
                                  {isAudio ? 'Audio' : 'YouTube'}
                                </span>
                              </div>
                              <p className="truncate text-[11px] text-[#7A636A] dark:text-[#BBA4B2]">
                                {track.artist}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleStartEditTrack(track)}
                              aria-label={`Sửa bài ${track.title}`}
                              className="rounded-lg p-1.5 text-[#6E5960] hover:bg-[#FAF0F2] hover:text-[#A80D47] dark:text-[#BBA4B2] dark:hover:bg-[#312438] dark:hover:text-[#FF8EB8]"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={tracks.length <= 1}
                              title={
                                tracks.length <= 1
                                  ? 'Cần giữ ít nhất 1 bài hát trong danh sách'
                                  : `Xóa bài ${track.title}`
                              }
                              onClick={() => void onDeleteTrack(track.id)}
                              aria-label={`Xóa bài ${track.title}`}
                              className="rounded-lg p-1.5 text-[#9E888F] hover:bg-[#FBEAE8] hover:text-[#B42318] disabled:cursor-not-allowed disabled:opacity-35 dark:text-[#A58F9E] dark:hover:bg-[#3A222B] dark:hover:text-[#FF8980]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
