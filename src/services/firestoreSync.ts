import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  increment,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { MusicTrack } from '../data/musicTracks';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Character } from '../types/character';
import { FeedbackMood, LoveFeedback } from '../types/feedback';
import { DEFAULT_APPEARANCE, SiteAppearance } from '../types/theme';

const VALID_MOODS: FeedbackMood[] = [
  'sweet',
  'heart',
  'spicy',
  'touching',
  'sparkle',
];

const FIRESTORE_URL_LIMIT = 480_000;

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) {
    return val.toMillis();
  }
  if (typeof val === 'number' && Number.isFinite(val)) {
    return val;
  }
  return Date.now();
}

export function toValidFirestoreId(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-');
  if (cleaned.length >= 1 && cleaned.length <= 120) return cleaned;
  return `wyn-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function subscribeSiteConfig(
  onData: (config: SiteAppearance) => void,
  onError?: (err: Error) => void,
  onMissing?: () => void
): () => void {
  const path = 'site_settings/main';
  return onSnapshot(
    doc(db, 'site_settings', 'main'),
    (snap) => {
      if (!snap.exists()) {
        onMissing?.();
        return;
      }
      const d = snap.data();
      onData({
        avatarUrl: typeof d.avatarUrl === 'string' ? d.avatarUrl : '',
        pageBgUrl: typeof d.pageBgUrl === 'string' ? d.pageBgUrl : '',
        frameBgUrl: typeof d.frameBgUrl === 'string' ? d.frameBgUrl : '',
        loadingBgUrl:
          typeof d.loadingBgUrl === 'string' && d.loadingBgUrl.trim()
            ? d.loadingBgUrl
            : DEFAULT_APPEARANCE.loadingBgUrl,
        pageBgOpacity:
          typeof d.pageBgOpacity === 'number'
            ? Math.min(1, Math.max(0.15, d.pageBgOpacity))
            : DEFAULT_APPEARANCE.pageBgOpacity,
        frameBgOpacity:
          typeof d.frameBgOpacity === 'number'
            ? Math.min(1, Math.max(0.15, d.frameBgOpacity))
            : DEFAULT_APPEARANCE.frameBgOpacity,
        loadingBgOpacity:
          typeof d.loadingBgOpacity === 'number'
            ? Math.min(1, Math.max(0.15, d.loadingBgOpacity))
            : DEFAULT_APPEARANCE.loadingBgOpacity,
        homeAnnouncement:
          typeof d.homeAnnouncement === 'string' ? d.homeAnnouncement : '',
        homeGreeting:
          typeof d.homeGreeting === 'string' && d.homeGreeting.trim()
            ? d.homeGreeting
            : DEFAULT_APPEARANCE.homeGreeting,
        featuredCharacterId:
          typeof d.featuredCharacterId === 'string'
            ? d.featuredCharacterId
            : '',
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function saveSiteConfigInCloud(
  appearance: SiteAppearance
): Promise<{ ok: boolean; warning?: string }> {
  const path = 'site_settings/main';
  let warning = '';
  let remainingTotalBudget = 860_000;

  const clampOpacity = (val: unknown, fallback: number): number => {
    const num = Number(val);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(1, Math.max(0.15, num));
  };

  const safeString = (val: string, limit: number, label: string): string => {
    const clean = typeof val === 'string' ? val : '';
    if (clean.length > limit || clean.length > remainingTotalBudget) {
      warning =
        warning ||
        `${label} quá nặng để đồng bộ trực tuyến (>480 KB hoặc vượt giới hạn 1 MB của tài liệu), đã lưu cục bộ trên máy này. Hãy dán link https:// trực tiếp để mọi người cùng thấy.`;
      return '';
    }
    remainingTotalBudget -= clean.length;
    return clean;
  };

  try {
    await setDoc(doc(db, 'site_settings', 'main'), {
      avatarUrl: safeString(appearance.avatarUrl, FIRESTORE_URL_LIMIT, 'AVT web'),
      frameBgUrl: safeString(appearance.frameBgUrl, FIRESTORE_URL_LIMIT, 'Nền khung'),
      pageBgUrl: safeString(appearance.pageBgUrl, FIRESTORE_URL_LIMIT, 'Nền web'),
      loadingBgUrl: safeString(
        appearance.loadingBgUrl,
        FIRESTORE_URL_LIMIT,
        'Nền loading'
      ),
      pageBgOpacity: clampOpacity(
        appearance.pageBgOpacity,
        DEFAULT_APPEARANCE.pageBgOpacity
      ),
      frameBgOpacity: clampOpacity(
        appearance.frameBgOpacity,
        DEFAULT_APPEARANCE.frameBgOpacity
      ),
      loadingBgOpacity: clampOpacity(
        appearance.loadingBgOpacity,
        DEFAULT_APPEARANCE.loadingBgOpacity
      ),
      homeAnnouncement: appearance.homeAnnouncement.trim().slice(0, 300),
      homeGreeting: appearance.homeGreeting.trim().slice(0, 300),
      featuredCharacterId: appearance.featuredCharacterId.trim().slice(0, 128),
      updatedAt: serverTimestamp(),
    });
    return { ok: true, warning: warning || undefined };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeCharacters(
  onData: (characters: Character[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'characters';
  const q = query(collection(db, path), where('isPublic', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Character[] = snapshot.docs
        .map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            name: typeof d.name === 'string' ? d.name : '',
            genre: typeof d.genre === 'string' ? d.genre : '',
            flavor: typeof d.flavor === 'string' ? d.flavor : '',
            imageUrl: typeof d.imageUrl === 'string' ? d.imageUrl : '',
            backstory: typeof d.backstory === 'string' ? d.backstory : '',
            firstMessage: typeof d.firstMessage === 'string' ? d.firstMessage : '',
            characterLink:
              typeof d.characterLink === 'string' ? d.characterLink : '',
            likesCount:
              typeof d.likesCount === 'number' && Number.isFinite(d.likesCount)
                ? Math.max(0, Math.round(d.likesCount))
                : 0,
            createdAt: toMillis(d.createdAt),
            updatedAt: toMillis(d.updatedAt),
          };
        })
        .filter((c) => Boolean(c.name.trim()))
        .sort((a, b) => b.createdAt - a.createdAt);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createCharacterInCloud(char: Character): Promise<void> {
  const id = toValidFirestoreId(char.id);
  const path = `characters/${id}`;
  const cleanImageUrl = char.imageUrl.trim();
  if (cleanImageUrl.startsWith('data:') && cleanImageUrl.length > 580_000) {
    throw new Error(
      'Ảnh nhân vật vượt quá giới hạn đồng bộ (~580 KB). Hãy chọn mức nén "Nhẹ nhất" hoặc dán link ảnh trực tiếp.'
    );
  }
  const validCreatedAt =
    typeof char.createdAt === 'number' &&
    Number.isFinite(char.createdAt) &&
    char.createdAt > 0
      ? Timestamp.fromMillis(Math.round(char.createdAt))
      : serverTimestamp();
  try {
    await setDoc(doc(db, 'characters', id), {
      name: char.name.trim().slice(0, 120) || 'Nhân vật',
      genre: char.genre.trim().slice(0, 80),
      flavor: char.flavor.trim().slice(0, 80),
      imageUrl: cleanImageUrl.slice(0, 580_000),
      backstory: char.backstory.trim().slice(0, 6000),
      firstMessage: char.firstMessage.trim().slice(0, 4000),
      characterLink: char.characterLink.trim().slice(0, 1000),
      likesCount: Math.max(0, Math.round(char.likesCount || 0)),
      isPublic: true,
      createdAt: validCreatedAt,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCharacterInCloud(characterId: string): Promise<void> {
  const id = toValidFirestoreId(characterId);
  const path = `characters/${id}`;
  try {
    await deleteDoc(doc(db, 'characters', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function toggleCharacterLikeInCloud(
  characterId: string,
  delta: 1 | -1
): Promise<void> {
  const id = toValidFirestoreId(characterId);
  const path = `characters/${id}`;
  try {
    await updateDoc(doc(db, 'characters', id), {
      likesCount: increment(delta),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeFeedbacks(
  onData: (feedbacks: LoveFeedback[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'feedbacks';
  const q = query(collection(db, path), where('isPublic', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: LoveFeedback[] = snapshot.docs
        .map((docSnap) => {
          const d = docSnap.data();
          const mood: FeedbackMood = VALID_MOODS.includes(d.mood)
            ? d.mood
            : 'heart';
          return {
            id: docSnap.id,
            characterId:
              typeof d.characterId === 'string' && d.characterId
                ? d.characterId
                : 'custom',
            characterName:
              typeof d.characterName === 'string' && d.characterName.trim()
                ? d.characterName.trim()
                : 'Ổ kẹo của Wyn',
            senderName:
              typeof d.senderName === 'string' && d.senderName.trim()
                ? d.senderName.trim()
                : 'Một nàng giấu tên',
            mood,
            rating:
              typeof d.rating === 'number'
                ? Math.min(5, Math.max(1, Math.round(d.rating)))
                : 5,
            message: typeof d.message === 'string' ? d.message.trim() : '',
            createdAt: toMillis(d.createdAt),
          };
        })
        .filter((f) => Boolean(f.message))
        .sort((a, b) => b.createdAt - a.createdAt);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createFeedbackInCloud(fb: LoveFeedback): Promise<void> {
  const id = toValidFirestoreId(fb.id);
  const path = `feedbacks/${id}`;
  const validCreatedAt =
    typeof fb.createdAt === 'number' &&
    Number.isFinite(fb.createdAt) &&
    fb.createdAt > 0
      ? Timestamp.fromMillis(Math.round(fb.createdAt))
      : serverTimestamp();
  try {
    await setDoc(doc(db, 'feedbacks', id), {
      characterId: fb.characterId.trim().slice(0, 128) || 'custom',
      characterName: fb.characterName.trim().slice(0, 120) || 'Ổ kẹo của Wyn',
      senderName: fb.senderName.trim().slice(0, 60) || 'Một nàng giấu tên',
      mood: VALID_MOODS.includes(fb.mood) ? fb.mood : 'heart',
      rating: Math.min(5, Math.max(1, Math.round(fb.rating || 5))),
      message: fb.message.trim().slice(0, 600),
      isPublic: true,
      createdAt: validCreatedAt,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteFeedbackInCloud(feedbackId: string): Promise<void> {
  const id = toValidFirestoreId(feedbackId);
  const path = `feedbacks/${id}`;
  try {
    await deleteDoc(doc(db, 'feedbacks', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeMusicTracks(
  onData: (tracks: MusicTrack[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'music_playlist';
  const q = query(collection(db, path), where('isPublic', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: MusicTrack[] = snapshot.docs
        .map((docSnap) => {
          const d = docSnap.data();
          const videoId =
            typeof d.videoId === 'string' && d.videoId.trim()
              ? d.videoId.trim()
              : undefined;
          const audioUrl =
            typeof d.audioUrl === 'string' && d.audioUrl.trim()
              ? d.audioUrl.trim()
              : undefined;
          return {
            id: docSnap.id,
            title: typeof d.title === 'string' ? d.title : '',
            artist: typeof d.artist === 'string' ? d.artist : '',
            videoId,
            audioUrl,
            sourceUrl:
              typeof d.sourceUrl === 'string' && d.sourceUrl.trim()
                ? d.sourceUrl.trim()
                : audioUrl || (videoId ? `https://youtu.be/${videoId}` : ''),
            order: typeof d.order === 'number' ? d.order : 0,
          };
        })
        .filter((t) => Boolean(t.title && (t.videoId || t.audioUrl)))
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function saveMusicTrackInCloud(
  track: MusicTrack,
  order: number
): Promise<void> {
  const id = toValidFirestoreId(track.id);
  const path = `music_playlist/${id}`;
  const cleanVideoId = (track.videoId || '').trim().slice(0, 32);
  const cleanAudioUrl = (track.audioUrl || '').trim().slice(0, 1000);
  const fallbackSource =
    cleanAudioUrl || (cleanVideoId ? `https://youtu.be/${cleanVideoId}` : '');

  const payload: Record<string, unknown> = {
    title: track.title.trim().slice(0, 140) || 'Bài hát',
    artist: track.artist.trim().slice(0, 140) || 'Nghệ sĩ',
    sourceUrl: (track.sourceUrl || '').trim().slice(0, 1000) || fallbackSource,
    order: Math.max(0, Math.round(order)),
    isPublic: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (cleanVideoId) {
    payload.videoId = cleanVideoId;
  }
  if (cleanAudioUrl) {
    payload.audioUrl = cleanAudioUrl;
  }

  try {
    await setDoc(doc(db, 'music_playlist', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteMusicTrackInCloud(trackId: string): Promise<void> {
  const id = toValidFirestoreId(trackId);
  const path = `music_playlist/${id}`;
  try {
    await deleteDoc(doc(db, 'music_playlist', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function genreNameToDocId(name: string): string {
  const trimmed = name.trim().toLowerCase();
  let hash = 2166136261;
  for (let i = 0; i < trimmed.length; i++) {
    hash ^= trimmed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hashHex = (hash >>> 0).toString(36);
  const asciiSlug = trimmed
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `genre-${asciiSlug || 'tag'}-${hashHex}`;
}

export function subscribeGenres(
  onData: (genres: string[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'genres';
  const q = query(collection(db, path), where('isPublic', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const seen = new Map<string, string>();
      for (const docSnap of snapshot.docs) {
        const d = docSnap.data();
        const raw = typeof d.name === 'string' ? d.name.trim() : '';
        if (!raw || raw.toLowerCase() === 'chưa phân loại') continue;
        const key = raw.toLowerCase();
        if (!seen.has(key)) {
          seen.set(key, raw);
        }
      }
      const list = Array.from(seen.values()).sort((a, b) =>
        a.localeCompare(b, 'vi')
      );
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function saveGenreInCloud(name: string): Promise<void> {
  const clean = name.trim().slice(0, 60);
  if (!clean || clean.toLowerCase() === 'chưa phân loại') return;
  const id = genreNameToDocId(clean);
  const path = `genres/${id}`;
  try {
    await setDoc(doc(db, 'genres', id), {
      name: clean,
      isPublic: true,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteGenreInCloud(name: string): Promise<void> {
  const clean = name.trim();
  if (!clean) return;
  const id = genreNameToDocId(clean);
  const path = `genres/${id}`;
  try {
    await deleteDoc(doc(db, 'genres', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface UserCloudProfile {
  displayName: string;
  avatarUrl: string;
  bio: string;
  likedCharacterIds: string[];
  updatedAt?: number;
}

export function subscribeUserProfile(
  uid: string,
  onData: (profile: UserCloudProfile | null) => void,
  onError?: (err: Error) => void
): () => void {
  const safeUid = toValidFirestoreId(uid);
  const path = `userProfiles/${safeUid}`;
  return onSnapshot(
    doc(db, 'userProfiles', safeUid),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data();
      const rawLikes = Array.isArray(d.likedCharacterIds)
        ? d.likedCharacterIds.filter((x): x is string => typeof x === 'string')
        : [];
      onData({
        displayName:
          typeof d.displayName === 'string' && d.displayName.trim()
            ? d.displayName.trim()
            : 'Khách ghé ổ',
        avatarUrl: typeof d.avatarUrl === 'string' ? d.avatarUrl : '',
        bio: typeof d.bio === 'string' ? d.bio : '',
        likedCharacterIds: rawLikes.slice(0, 500),
        updatedAt: toMillis(d.updatedAt),
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function saveUserProfileInCloud(
  uid: string,
  profile: UserCloudProfile
): Promise<void> {
  const safeUid = toValidFirestoreId(uid);
  const path = `userProfiles/${safeUid}`;
  const cleanAvatar =
    typeof profile.avatarUrl === 'string' && profile.avatarUrl.length <= 390_000
      ? profile.avatarUrl.trim()
      : '';
  const cleanLikes = Array.from(
    new Set(
      (profile.likedCharacterIds || [])
        .filter((id): id is string => typeof id === 'string' && Boolean(id.trim()))
    )
  ).slice(0, 500);

  try {
    await setDoc(doc(db, 'userProfiles', safeUid), {
      displayName: profile.displayName.trim().slice(0, 40) || 'Khách ghé ổ',
      avatarUrl: cleanAvatar,
      bio: (profile.bio || '').trim().slice(0, 200),
      likedCharacterIds: cleanLikes,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export type CandyRarity = 'SSR' | 'SR' | 'R';

export interface GachaPullRecord {
  id: string;
  rarity: CandyRarity;
  title: string;
  subtitle: string;
  flavor: string;
  note: string;
  characterId?: string;
  imageUrl?: string;
  capsuleTop: string;
  capsuleBottom: string;
  pulledAt: number;
}

const VALID_RARITIES: CandyRarity[] = ['SSR', 'SR', 'R'];

export function subscribeGachaPulls(
  uid: string,
  onData: (pulls: GachaPullRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'gachaPulls';
  const q = query(collection(db, path), where('ownerUid', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: GachaPullRecord[] = snapshot.docs
        .map((docSnap) => {
          const d = docSnap.data();
          const rarity: CandyRarity = VALID_RARITIES.includes(d.rarity)
            ? d.rarity
            : 'R';
          const record: GachaPullRecord = {
            id: docSnap.id,
            rarity,
            title: typeof d.title === 'string' ? d.title : '',
            subtitle: typeof d.subtitle === 'string' ? d.subtitle : '',
            flavor: typeof d.flavor === 'string' ? d.flavor : '',
            note: typeof d.note === 'string' ? d.note : '',
            capsuleTop:
              typeof d.capsuleTop === 'string' ? d.capsuleTop : '#FB7185',
            capsuleBottom:
              typeof d.capsuleBottom === 'string' ? d.capsuleBottom : '#FFE4E6',
            pulledAt:
              typeof d.pulledAt === 'number' && Number.isFinite(d.pulledAt)
                ? Math.max(0, Math.round(d.pulledAt))
                : Date.now(),
          };
          if (typeof d.characterId === 'string' && d.characterId.trim()) {
            record.characterId = d.characterId.trim();
          }
          if (typeof d.imageUrl === 'string' && d.imageUrl.trim()) {
            record.imageUrl = d.imageUrl.trim();
          }
          return record;
        })
        .filter((item) => Boolean(item.title.trim()))
        .sort((a, b) => b.pulledAt - a.pulledAt)
        .slice(0, 30);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createGachaPullInCloud(
  uid: string,
  pull: GachaPullRecord
): Promise<void> {
  const id = toValidFirestoreId(pull.id);
  const path = `gachaPulls/${id}`;
  const payload: Record<string, unknown> = {
    ownerUid: uid,
    rarity: VALID_RARITIES.includes(pull.rarity) ? pull.rarity : 'R',
    title: pull.title.trim().slice(0, 120) || 'Kẹo ngọt',
    subtitle: (pull.subtitle || '').trim().slice(0, 80),
    flavor: (pull.flavor || '').trim().slice(0, 80),
    note: (pull.note || '').trim().slice(0, 400),
    capsuleTop: (pull.capsuleTop || '#FB7185').trim().slice(0, 20),
    capsuleBottom: (pull.capsuleBottom || '#FFE4E6').trim().slice(0, 20),
    pulledAt: Math.max(0, Math.round(pull.pulledAt || Date.now())),
  };
  if (pull.characterId && pull.characterId.trim()) {
    payload.characterId = pull.characterId.trim().slice(0, 128);
  }
  if (
    pull.imageUrl &&
    pull.imageUrl.trim() &&
    pull.imageUrl.trim().length <= 490_000
  ) {
    payload.imageUrl = pull.imageUrl.trim();
  }

  try {
    await setDoc(doc(db, 'gachaPulls', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteGachaPullsInCloud(pullIds: string[]): Promise<void> {
  if (pullIds.length === 0) return;
  try {
    await Promise.all(
      pullIds.map((rawId) =>
        deleteDoc(doc(db, 'gachaPulls', toValidFirestoreId(rawId)))
      )
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'gachaPulls');
  }
}

export interface FullCloudSyncSummary {
  charactersCount: number;
  tracksCount: number;
  genresCount: number;
  feedbacksCount: number;
  warning?: string;
}

export async function syncAllWebDataToCloud(params: {
  appearance: SiteAppearance;
  characters: Character[];
  tracks: MusicTrack[];
  genres: string[];
  feedbacks: LoveFeedback[];
}): Promise<FullCloudSyncSummary> {
  const siteRes = await saveSiteConfigInCloud(params.appearance);

  await Promise.all([
    ...params.characters.map((char) => createCharacterInCloud(char)),
    ...params.tracks.map((track, idx) =>
      saveMusicTrackInCloud(track, track.order ?? idx)
    ),
    ...params.genres
      .filter((g) => g.trim() && g.trim().toLowerCase() !== 'chưa phân loại')
      .map((genre) => saveGenreInCloud(genre)),
    ...params.feedbacks.map((fb) => createFeedbackInCloud(fb)),
  ]);

  return {
    charactersCount: params.characters.length,
    tracksCount: params.tracks.length,
    genresCount: params.genres.length,
    feedbacksCount: params.feedbacks.length,
    warning: siteRes.warning,
  };
}

