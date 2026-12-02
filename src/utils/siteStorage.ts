import { CHARACTERS } from '../data/characters';
import {
  Character,
  isVideoMediaUrl,
  sanitizeImageSrc,
  sanitizeMediaSrc,
} from '../types/character';
import { FeedbackMood, LoveFeedback } from '../types/feedback';
import {
  CompressionPreset,
  DEFAULT_APPEARANCE,
  DEFAULT_DISPLAY_SETTINGS,
  DisplaySettings,
  FallingEffectType,
  SiteAppearance,
  SiteColorTheme,
  SiteFontFamily,
} from '../types/theme';

const APPEARANCE_KEY = 'wyn_site_appearance_v1';
const CHARACTERS_KEY = 'wyn_candy_characters_v1';
const DISPLAY_KEY = 'wyn_display_settings_v1';
const FEEDBACKS_KEY = 'wyn_love_feedbacks_v1';
const LIKED_CHARS_KEY = 'wyn_liked_chars_v1';
const MUSIC_TRACKS_KEY = 'wyn_music_tracks_v1';
const SAVED_GENRES_KEY = 'wyn_saved_genres_v1';
const USER_GUEST_KEY = 'wyn_guest_session_v1';
const EXPECTED_SHA256 =
  '58f06d994cc061347b0cf7ab2e8b298a94228f2cd8bcaa78b2943b340ef020b5';
const EXPECTED_FNV = '993b0052';

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `wyn-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function verifyAdminPin(pin: string): Promise<boolean> {
  const input = `wyn-admin:${pin.trim()}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const encoded = new TextEncoder().encode(input);
      const buffer = await crypto.subtle.digest('SHA-256', encoded);
      const hex = Array.from(new Uint8Array(buffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      return hex === EXPECTED_SHA256;
    } catch {
      // Fallback below
    }
  }
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0') === EXPECTED_FNV;
}

export function loadAppearance(): SiteAppearance {
  try {
    const raw = window.localStorage.getItem(APPEARANCE_KEY);
    if (!raw) return DEFAULT_APPEARANCE;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_APPEARANCE;
    return {
      avatarUrl:
        typeof parsed.avatarUrl === 'string'
          ? sanitizeImageSrc(parsed.avatarUrl) ?? ''
          : '',
      pageBgUrl:
        typeof parsed.pageBgUrl === 'string'
          ? sanitizeMediaSrc(parsed.pageBgUrl) ?? ''
          : '',
      frameBgUrl:
        typeof parsed.frameBgUrl === 'string'
          ? sanitizeMediaSrc(parsed.frameBgUrl) ?? ''
          : '',
      loadingBgUrl:
        typeof parsed.loadingBgUrl === 'string' && parsed.loadingBgUrl.trim()
          ? sanitizeMediaSrc(parsed.loadingBgUrl) ?? DEFAULT_APPEARANCE.loadingBgUrl
          : DEFAULT_APPEARANCE.loadingBgUrl,
      pageBgOpacity:
        typeof parsed.pageBgOpacity === 'number'
          ? Math.min(1, Math.max(0.15, parsed.pageBgOpacity))
          : DEFAULT_APPEARANCE.pageBgOpacity,
      frameBgOpacity:
        typeof parsed.frameBgOpacity === 'number'
          ? Math.min(1, Math.max(0.15, parsed.frameBgOpacity))
          : DEFAULT_APPEARANCE.frameBgOpacity,
      loadingBgOpacity:
        typeof parsed.loadingBgOpacity === 'number'
          ? Math.min(1, Math.max(0.15, parsed.loadingBgOpacity))
          : DEFAULT_APPEARANCE.loadingBgOpacity,
      homeAnnouncement:
        typeof parsed.homeAnnouncement === 'string'
          ? parsed.homeAnnouncement
          : DEFAULT_APPEARANCE.homeAnnouncement,
      homeGreeting:
        typeof parsed.homeGreeting === 'string' && parsed.homeGreeting.trim()
          ? parsed.homeGreeting
          : DEFAULT_APPEARANCE.homeGreeting,
      featuredCharacterId:
        typeof parsed.featuredCharacterId === 'string'
          ? parsed.featuredCharacterId
          : DEFAULT_APPEARANCE.featuredCharacterId,
    };
  } catch {
    return DEFAULT_APPEARANCE;
  }
}

const IDB_DB_NAME = 'wyn_candy_media_db';
const IDB_STORE_NAME = 'media';
const IDB_LOADING_KEY = 'loading_bg_url';

function openMediaDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      resolve(null);
      return;
    }
    try {
      const req = window.indexedDB.open(IDB_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE_NAME)) {
          db.createObjectStore(IDB_STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeIdbMedia(key: string, value: string): Promise<void> {
  const db = await openMediaDb();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE_NAME, 'readwrite');
      const store = tx.objectStore(IDB_STORE_NAME);
      if (value) {
        store.put(value, key);
      } else {
        store.delete(key);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } finally {
    db.close();
  }
}

export async function loadLoadingBgFromIdb(): Promise<string | null> {
  const db = await openMediaDb();
  if (!db) return null;
  try {
    return await new Promise<string | null>((resolve) => {
      const tx = db.transaction(IDB_STORE_NAME, 'readonly');
      const req = tx.objectStore(IDB_STORE_NAME).get(IDB_LOADING_KEY);
      req.onsuccess = () =>
        resolve(typeof req.result === 'string' ? sanitizeMediaSrc(req.result) : null);
      req.onerror = () => resolve(null);
    });
  } finally {
    db.close();
  }
}

export function saveAppearance(appearance: SiteAppearance): {
  ok: boolean;
  error?: string;
} {
  void writeIdbMedia(IDB_LOADING_KEY, appearance.loadingBgUrl);
  try {
    window.localStorage.setItem(APPEARANCE_KEY, JSON.stringify(appearance));
    return { ok: true };
  } catch {
    // Retry saving without large video payload in localStorage since IndexedDB keeps loadingBgUrl safely
    try {
      window.localStorage.setItem(
        APPEARANCE_KEY,
        JSON.stringify({
          ...appearance,
          loadingBgUrl:
            appearance.loadingBgUrl.length < 180_000 ? appearance.loadingBgUrl : '',
        })
      );
      return { ok: true };
    } catch {
      return {
        ok: false,
        error:
          'Dung lượng lưu trữ trình duyệt đã đầy. Hãy chọn mức nén nhẹ hơn hoặc dùng link trực tiếp.',
      };
    }
  }
}

const VALID_EFFECT_TYPES: FallingEffectType[] = ['candy', 'blossom', 'butterfly'];
const VALID_FONTS: SiteFontFamily[] = [
  'sans',
  'rounded',
  'pixel',
  'serif',
  'elegant',
  'poetic',
  'cute',
  'notebook',
  'script',
  'mono',
];
const VALID_COLOR_THEMES: SiteColorTheme[] = [
  'rose',
  'sky',
  'lavender',
  'mint',
  'caramel',
];

export function loadDisplaySettings(): DisplaySettings {
  try {
    const raw = window.localStorage.getItem(DISPLAY_KEY);
    if (!raw) return DEFAULT_DISPLAY_SETTINGS;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_DISPLAY_SETTINGS;
    return {
      mode: parsed.mode === 'dark' ? 'dark' : 'light',
      effectsEnabled:
        typeof parsed.effectsEnabled === 'boolean'
          ? parsed.effectsEnabled
          : DEFAULT_DISPLAY_SETTINGS.effectsEnabled,
      effectIntensity:
        typeof parsed.effectIntensity === 'number'
          ? Math.min(100, Math.max(0, Math.round(parsed.effectIntensity)))
          : DEFAULT_DISPLAY_SETTINGS.effectIntensity,
      effectType: VALID_EFFECT_TYPES.includes(parsed.effectType)
        ? parsed.effectType
        : DEFAULT_DISPLAY_SETTINGS.effectType,
      fontFamily: VALID_FONTS.includes(parsed.fontFamily)
        ? parsed.fontFamily
        : DEFAULT_DISPLAY_SETTINGS.fontFamily,
      colorTheme: VALID_COLOR_THEMES.includes(parsed.colorTheme)
        ? parsed.colorTheme
        : DEFAULT_DISPLAY_SETTINGS.colorTheme,
    };
  } catch {
    return DEFAULT_DISPLAY_SETTINGS;
  }
}

export function saveDisplaySettings(settings: DisplaySettings): void {
  try {
    window.localStorage.setItem(DISPLAY_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage error
  }
}

export function loadStoredCharacters(): Character[] {
  try {
    const raw = window.localStorage.getItem(CHARACTERS_KEY);
    if (!raw) return CHARACTERS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return CHARACTERS;
    return parsed
      .filter(
        (item): item is Character =>
          Boolean(item && typeof item === 'object' && typeof item.name === 'string')
      )
      .map((item) => ({
        id: typeof item.id === 'string' && item.id ? item.id : generateId(),
        name: String(item.name).trim(),
        genre: typeof item.genre === 'string' ? item.genre.trim() : '',
        flavor: typeof item.flavor === 'string' ? item.flavor.trim() : '',
        imageUrl:
          typeof item.imageUrl === 'string'
            ? sanitizeImageSrc(item.imageUrl) ?? ''
            : '',
        backstory: typeof item.backstory === 'string' ? item.backstory : '',
        firstMessage:
          typeof item.firstMessage === 'string' ? item.firstMessage : '',
        characterLink:
          typeof item.characterLink === 'string'
            ? item.characterLink.trim()
            : '',
        likesCount:
          typeof item.likesCount === 'number' && Number.isFinite(item.likesCount)
            ? Math.max(0, Math.round(item.likesCount))
            : 0,
        createdAt:
          typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
        updatedAt:
          typeof item.updatedAt === 'number' ? item.updatedAt : Date.now(),
      }));
  } catch {
    return CHARACTERS;
  }
}

export function loadLikedCharacterIds(): string[] {
  try {
    const raw = window.localStorage.getItem(LIKED_CHARS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string' && id.length > 0);
  } catch {
    return [];
  }
}

export function saveLikedCharacterIds(ids: string[]): void {
  try {
    window.localStorage.setItem(LIKED_CHARS_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage error
  }
}

export function loadStoredMusicTracks<T>(fallback: T[]): T[] {
  try {
    const raw = window.localStorage.getItem(MUSIC_TRACKS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return fallback;
    return parsed as T[];
  } catch {
    return fallback;
  }
}

export function saveStoredMusicTracks<T>(tracks: T[]): void {
  try {
    window.localStorage.setItem(MUSIC_TRACKS_KEY, JSON.stringify(tracks));
  } catch {
    // Ignore storage error
  }
}

export function parseGenreList(raw: string): string[] {
  if (!raw || typeof raw !== 'string') return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(',')) {
    const clean = part.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }
  return result;
}

export function mergeUniqueGenres(...lists: string[][]): string[] {
  const seen = new Set<string>();
  const merged: string[] = [];
  for (const list of lists) {
    for (const item of list) {
      const clean = item.trim();
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(clean);
      }
    }
  }
  return merged.sort((a, b) => a.localeCompare(b, 'vi'));
}

export function loadSavedGenres(): string[] {
  try {
    const raw = window.localStorage.getItem(SAVED_GENRES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return mergeUniqueGenres(
      parsed.filter((item): item is string => typeof item === 'string')
    );
  } catch {
    return [];
  }
}

export function saveSavedGenres(genres: string[]): void {
  try {
    window.localStorage.setItem(
      SAVED_GENRES_KEY,
      JSON.stringify(mergeUniqueGenres(genres))
    );
  } catch {
    // Ignore storage error
  }
}

export interface GuestProfile {
  active: boolean;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  mode: 'firebase' | 'local';
  updatedAt: number;
}

export function loadGuestProfile(): GuestProfile | null {
  try {
    const raw = window.localStorage.getItem(USER_GUEST_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.active) return null;
    return {
      active: true,
      displayName:
        typeof parsed.displayName === 'string' && parsed.displayName.trim()
          ? parsed.displayName.trim().slice(0, 40)
          : 'Khách ghé ổ',
      avatarUrl:
        typeof parsed.avatarUrl === 'string'
          ? sanitizeImageSrc(parsed.avatarUrl) ?? ''
          : '',
      bio: typeof parsed.bio === 'string' ? parsed.bio.trim().slice(0, 200) : '',
      mode: parsed.mode === 'firebase' ? 'firebase' : 'local',
      updatedAt:
        typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveGuestProfile(profile: GuestProfile): void {
  try {
    window.localStorage.setItem(USER_GUEST_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage error
  }
}

export function clearGuestProfile(): void {
  try {
    window.localStorage.removeItem(USER_GUEST_KEY);
  } catch {
    // Ignore storage error
  }
}

export function saveStoredCharacters(characters: Character[]): {
  ok: boolean;
  error?: string;
} {
  try {
    window.localStorage.setItem(CHARACTERS_KEY, JSON.stringify(characters));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'Dung lượng lưu trữ trình duyệt đã đầy. Hãy nén ảnh nhẹ hơn hoặc dùng link ảnh trực tiếp.',
    };
  }
}

const VALID_MOODS: FeedbackMood[] = [
  'sweet',
  'heart',
  'spicy',
  'touching',
  'sparkle',
];

export function loadLoveFeedbacks(): LoveFeedback[] {
  try {
    const raw = window.localStorage.getItem(FEEDBACKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is LoveFeedback =>
          Boolean(
            item &&
              typeof item === 'object' &&
              typeof item.message === 'string' &&
              item.message.trim()
          )
      )
      .map((item) => ({
        id: typeof item.id === 'string' && item.id ? item.id : generateId(),
        characterId:
          typeof item.characterId === 'string' && item.characterId
            ? item.characterId
            : 'custom',
        characterName:
          typeof item.characterName === 'string' && item.characterName.trim()
            ? item.characterName.trim()
            : 'Ổ kẹo của Wyn',
        senderName:
          typeof item.senderName === 'string' && item.senderName.trim()
            ? item.senderName.trim()
            : 'Một nàng giấu tên',
        mood: VALID_MOODS.includes(item.mood) ? item.mood : 'heart',
        rating:
          typeof item.rating === 'number'
            ? Math.min(5, Math.max(1, Math.round(item.rating)))
            : 5,
        message: item.message.trim(),
        createdAt:
          typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
      }));
  } catch {
    return [];
  }
}

export function saveLoveFeedbacks(feedbacks: LoveFeedback[]): void {
  try {
    window.localStorage.setItem(FEEDBACKS_KEY, JSON.stringify(feedbacks));
  } catch {
    // Ignore storage error
  }
}

export interface CompressionResult {
  url: string;
  compressed: boolean;
  originalBytes?: number;
  compressedBytes?: number;
  note: string;
}

function getCompressionSpec(
  preset: CompressionPreset,
  targetType: 'avatar' | 'background'
) {
  if (targetType === 'avatar') {
    if (preset === 'light') return { maxDim: 280, quality: 0.65 };
    if (preset === 'crisp') return { maxDim: 640, quality: 0.88 };
    return { maxDim: 420, quality: 0.78 };
  }
  if (preset === 'light') return { maxDim: 1024, quality: 0.6 };
  if (preset === 'crisp') return { maxDim: 1920, quality: 0.86 };
  return { maxDim: 1440, quality: 0.74 };
}

function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const base64 = dataUrl.slice(commaIdx + 1);
  return Math.round((base64.length * 3) / 4);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function renderCompressedCanvas(
  img: HTMLImageElement,
  maxDim: number,
  quality: number
): string {
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Trình duyệt không hỗ trợ nén ảnh.');
  }
  ctx.drawImage(img, 0, 0, width, height);
  const webp = canvas.toDataURL('image/webp', quality);
  if (webp.startsWith('data:image/webp')) {
    return webp;
  }
  return canvas.toDataURL('image/jpeg', quality);
}

export function compressImageFile(
  file: File,
  preset: CompressionPreset,
  targetType: 'avatar' | 'background',
  maxDataUrlChars?: number
): Promise<CompressionResult> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Vui lòng chọn hoặc kéo thả tệp hình ảnh hợp lệ.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh này.'));
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) {
        reject(new Error('Tệp ảnh trống hoặc bị lỗi.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Không thể giải mã tệp ảnh này.'));
      img.onload = () => {
        try {
          const spec = getCompressionSpec(preset, targetType);
          let currentMaxDim = spec.maxDim;
          let currentQuality = spec.quality;
          let compressedDataUrl = renderCompressedCanvas(
            img,
            currentMaxDim,
            currentQuality
          );

          if (maxDataUrlChars && maxDataUrlChars > 0) {
            let attempts = 0;
            while (compressedDataUrl.length > maxDataUrlChars && attempts < 6) {
              attempts += 1;
              currentQuality = Math.max(0.38, Number((currentQuality - 0.1).toFixed(2)));
              if (attempts >= 2) {
                currentMaxDim = Math.max(320, Math.round(currentMaxDim * 0.78));
              }
              compressedDataUrl = renderCompressedCanvas(
                img,
                currentMaxDim,
                currentQuality
              );
            }
          }

          const originalBytes = file.size;
          const compressedBytes = estimateDataUrlBytes(compressedDataUrl);
          const savedPercent =
            originalBytes > 0
              ? Math.max(0, Math.round((1 - compressedBytes / originalBytes) * 100))
              : 0;

          resolve({
            url: compressedDataUrl,
            compressed: true,
            originalBytes,
            compressedBytes,
            note: `Đã nén từ ${formatBytes(originalBytes)} xuống ${formatBytes(
              compressedBytes
            )}${savedPercent > 0 ? ` (giảm ${savedPercent}%)` : ''}.`,
          });
        } catch (err) {
          reject(
            err instanceof Error ? err : new Error('Không thể nén ảnh đã chọn.')
          );
        }
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function compressImageFromUrl(
  rawUrl: string,
  preset: CompressionPreset,
  targetType: 'avatar' | 'background'
): Promise<CompressionResult> {
  return new Promise((resolve, reject) => {
    const safeUrl = sanitizeImageSrc(rawUrl);
    if (!safeUrl) {
      reject(new Error('Đường dẫn ảnh không hợp lệ (cần bắt đầu bằng https:// hoặc http://).'));
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';

    img.onload = () => {
      try {
        const { maxDim, quality } = getCompressionSpec(preset, targetType);
        const compressedDataUrl = renderCompressedCanvas(img, maxDim, quality);
        const compressedBytes = estimateDataUrlBytes(compressedDataUrl);
        resolve({
          url: compressedDataUrl,
          compressed: true,
          compressedBytes,
          note: `Đã tải và nén ảnh từ link xuống còn ${formatBytes(compressedBytes)}.`,
        });
      } catch {
        resolve({
          url: safeUrl,
          compressed: false,
          note: 'Đã áp dụng link ảnh trực tiếp (máy chủ ảnh không cho phép nén chéo miền, không tốn dung lượng bộ nhớ).',
        });
      }
    };

    img.onerror = () => {
      // Retry without crossOrigin check so valid non-CORS URLs still work directly
      const fallbackImg = new Image();
      fallbackImg.referrerPolicy = 'no-referrer';
      fallbackImg.onload = () => {
        resolve({
          url: safeUrl,
          compressed: false,
          note: 'Đã áp dụng link ảnh trực tiếp (không tốn dung lượng lưu trữ).',
        });
      };
      fallbackImg.onerror = () => {
        reject(new Error('Không thể tải ảnh từ đường dẫn này. Hãy kiểm tra lại link.'));
      };
      fallbackImg.src = safeUrl;
    };

    img.src = safeUrl;
  });
}

function getVideoCompressionSpec(preset: CompressionPreset) {
  if (preset === 'light') {
    return { maxWidth: 640, fps: 30, bitrate: 950_000, maxSeconds: 30 };
  }
  if (preset === 'crisp') {
    return { maxWidth: 1280, fps: 60, bitrate: 2_600_000, maxSeconds: 60 };
  }
  return { maxWidth: 960, fps: 30, bitrate: 1_650_000, maxSeconds: 45 };
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Không thể đọc dữ liệu video đã nén.'));
      }
    };
    reader.onerror = () => reject(new Error('Không thể chuyển đổi video đã nén.'));
    reader.readAsDataURL(blob);
  });
}

type VideoFrameCallbackHandle = number;
type VideoWithFrameCallback = HTMLVideoElement & {
  requestVideoFrameCallback?: (cb: () => void) => VideoFrameCallbackHandle;
  cancelVideoFrameCallback?: (handle: VideoFrameCallbackHandle) => void;
};

export async function compressVideoFile(
  file: File,
  preset: CompressionPreset,
  onProgress?: (percent: number) => void
): Promise<CompressionResult> {
  if (!file.type.startsWith('video/') && !isVideoMediaUrl(file.name)) {
    throw new Error('Vui lòng chọn tệp video hợp lệ (.mp4, .webm, .mov).');
  }

  const originalBytes = file.size;
  const spec = getVideoCompressionSpec(preset);
  const objectUrl = URL.createObjectURL(file);

  const readOriginalFallback = async (reasonNote: string): Promise<CompressionResult> => {
    if (originalBytes > 12 * 1024 * 1024) {
      throw new Error(
        `Video (${formatBytes(originalBytes)}) hơi lớn khi trình duyệt không hỗ trợ nén. Hãy chọn video ngắn hơn (< 12 MB) hoặc dán link .mp4 trực tiếp.`
      );
    }
    const rawUrl = await blobToDataUrl(file);
    return {
      url: rawUrl,
      compressed: false,
      originalBytes,
      compressedBytes: originalBytes,
      note: `${reasonNote} (${formatBytes(originalBytes)}).`,
    };
  };

  try {
    // Keep already-compact videos native so browser MP4 keyframes & loop smoothness aren't lost
    const nativeKeepLimit =
      preset === 'light' ? 3.5 * 1024 * 1024 : 8 * 1024 * 1024;
    if (originalBytes <= nativeKeepLimit) {
      onProgress?.(100);
      return await readOriginalFallback('Video đã gọn nhẹ, giữ nguyên độ mượt gốc');
    }

    if (typeof MediaRecorder === 'undefined') {
      return await readOriginalFallback('Đã áp dụng video trực tiếp');
    }

    const mimeCandidates = [
      'video/mp4;codecs=avc1.42E01E',
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ];
    const mimeType =
      mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

    if (!mimeType) {
      return await readOriginalFallback('Đã áp dụng video trực tiếp');
    }

    const video = document.createElement('video') as VideoWithFrameCallback;
    video.src = objectUrl;
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';

    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error('Không thể giải mã tệp video này.'));
    });

    const scale = Math.min(1, spec.maxWidth / Math.max(1, video.videoWidth));
    const width = Math.max(2, Math.round((video.videoWidth * scale) / 2) * 2);
    const height = Math.max(2, Math.round((video.videoHeight * scale) / 2) * 2);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      return await readOriginalFallback('Đã áp dụng video trực tiếp');
    }

    const stream = canvas.captureStream(spec.fps);
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: spec.bitrate,
    });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const targetDuration = Math.min(
      spec.maxSeconds,
      Number.isFinite(video.duration) && video.duration > 0 ? video.duration : spec.maxSeconds
    );

    const recordedBlob = await new Promise<Blob>((resolve, reject) => {
      let stopped = false;
      let rafId = 0;
      let vfcId = 0;

      const finish = () => {
        if (stopped) return;
        stopped = true;
        window.cancelAnimationFrame(rafId);
        if (vfcId && video.cancelVideoFrameCallback) {
          video.cancelVideoFrameCallback(vfcId);
        }
        video.pause();
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
      };

      recorder.onstop = () => {
        resolve(new Blob(chunks, { type: mimeType.split(';')[0] }));
      };
      recorder.onerror = () => reject(new Error('Lỗi khi nén video.'));

      const renderAndScheduleNext = () => {
        if (stopped) return;
        ctx.drawImage(video, 0, 0, width, height);
        const pct = Math.min(99, Math.round((video.currentTime / targetDuration) * 100));
        onProgress?.(pct);

        if (video.ended || video.currentTime >= targetDuration) {
          finish();
          return;
        }

        if (typeof video.requestVideoFrameCallback === 'function') {
          vfcId = video.requestVideoFrameCallback(renderAndScheduleNext);
        } else {
          rafId = window.requestAnimationFrame(renderAndScheduleNext);
        }
      };

      video.currentTime = 0;
      recorder.start(100);
      video
        .play()
        .then(() => {
          renderAndScheduleNext();
        })
        .catch(() => reject(new Error('Trình duyệt chặn phát nền để nén video.')));
    });

    onProgress?.(100);
    const useRecorded =
      recordedBlob.size > 0 &&
      (recordedBlob.size < originalBytes * 0.92 || originalBytes > 6 * 1024 * 1024);
    const chosenBlob = useRecorded ? recordedBlob : file;
    const dataUrl = await blobToDataUrl(chosenBlob);
    const compressedBytes = chosenBlob.size;
    const savedPercent =
      originalBytes > 0
        ? Math.max(0, Math.round((1 - compressedBytes / originalBytes) * 100))
        : 0;

    return {
      url: dataUrl,
      compressed: chosenBlob === recordedBlob,
      originalBytes,
      compressedBytes,
      note:
        chosenBlob === recordedBlob
          ? `Đã nén video mượt từ ${formatBytes(originalBytes)} xuống ${formatBytes(
              compressedBytes
            )}${savedPercent > 0 ? ` (giảm ${savedPercent}%)` : ''}.`
          : `Video đã gọn nhẹ (${formatBytes(originalBytes)}), giữ nguyên độ mượt gốc.`,
    };
  } catch (err) {
    if (originalBytes <= 6 * 1024 * 1024) {
      return await readOriginalFallback('Đã áp dụng video gốc');
    }
    throw err instanceof Error ? err : new Error('Không thể xử lý tệp video này.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

