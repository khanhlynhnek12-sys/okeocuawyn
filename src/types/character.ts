export interface Character {
  id: string;
  name: string;
  genre: string;
  flavor: string;
  imageUrl: string;
  backstory: string;
  firstMessage: string;
  characterLink: string;
  likesCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface CharacterDraft {
  name: string;
  genre: string;
  flavor: string;
  imageUrl: string;
  backstory: string;
  firstMessage: string;
  characterLink: string;
}

export type SortMode = 'newest' | 'oldest' | 'az' | 'mostLiked';

export function sanitizeExternalUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeImageSrc(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('data:image/')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeMediaSrc(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('data:image/') || trimmed.startsWith('data:video/')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function isVideoMediaUrl(raw: string): boolean {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:video/')) return true;
  const withoutQuery = trimmed.split('#')[0].split('?')[0];
  return (
    withoutQuery.endsWith('.mp4') ||
    withoutQuery.endsWith('.webm') ||
    withoutQuery.endsWith('.mov') ||
    withoutQuery.endsWith('.m4v') ||
    withoutQuery.endsWith('.ogg')
  );
}
