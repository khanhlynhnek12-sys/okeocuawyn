export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  videoId?: string;
  audioUrl?: string;
  sourceUrl: string;
  order?: number;
}

export const DEFAULT_MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'hen-em-duoi-phao-hoa',
    title: 'Hẹn em dưới pháo hoa',
    artist: 'Ân Ngờ và Kphuong',
    videoId: 'Smc6V5xNa0I',
    sourceUrl: 'https://youtu.be/Smc6V5xNa0I?si=6kRmyAuWezgQXFT6',
    order: 0,
  },
  {
    id: 'take-my-hand',
    title: 'Take my hand',
    artist: 'Daishi Dance & Cécile Corbel',
    videoId: 'oE6n_AG9j0Q',
    sourceUrl: 'https://youtu.be/oE6n_AG9j0Q?si=kasANyHFCDUoRQy0',
    order: 1,
  },
  {
    id: 'love-my-friend',
    title: 'Love my friend',
    artist: 'Shayda',
    videoId: 'jDsgGt9pV94',
    sourceUrl: 'https://youtu.be/jDsgGt9pV94?si=L34Fojo2LbZ62NV1',
    order: 2,
  },
  {
    id: 'savage-love',
    title: 'SAVAGE LOVE',
    artist: 'Jason Derulo',
    videoId: 'fRrkXJu4OeE',
    sourceUrl: 'https://youtu.be/fRrkXJu4OeE?si=ElmDWgJQwOWnxTA1',
    order: 3,
  },
  {
    id: 'i-wish-my-mind-would-shut-up',
    title: 'i 𝙬𝙞𝙨𝙝 𝙢𝙮 𝙢𝙞𝙣𝙙 𝙬𝙤𝙪𝙡𝙙 𝙨𝙝𝙪𝙩 𝙪𝙥',
    artist: '𝙄𝙫𝙤𝙧𝙞𝙨',
    videoId: 'ZUUiu3A_4kE',
    sourceUrl: 'https://youtu.be/ZUUiu3A_4kE?si=RUS67LL37N4gPNrT',
    order: 4,
  },
  {
    id: 'la-da-dee',
    title: 'La da dee',
    artist: 'Cody Simpson',
    videoId: 'KdEA5Y3VphA',
    sourceUrl: 'https://youtu.be/KdEA5Y3VphA?si=-27afi2SvdnSfmgn',
    order: 5,
  },
];

export function getYoutubeThumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

export function extractYoutubeVideoId(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }
  try {
    const candidate = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const parsed = new URL(candidate);
    const host = parsed.hostname.toLowerCase();

    if (host === 'youtu.be' || host.endsWith('.youtu.be')) {
      const seg = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
      return /^[a-zA-Z0-9_-]{5,32}$/.test(seg) ? seg : null;
    }

    if (
      host.includes('youtube.com') ||
      host.includes('youtube-nocookie.com')
    ) {
      const vParam = parsed.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{5,32}$/.test(vParam)) {
        return vParam;
      }
      const segments = parsed.pathname.split('/').filter(Boolean);
      if (
        segments.length >= 2 &&
        (segments[0] === 'shorts' ||
          segments[0] === 'embed' ||
          segments[0] === 'live')
      ) {
        const id = segments[1];
        return /^[a-zA-Z0-9_-]{5,32}$/.test(id) ? id : null;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function normalizeYoutubeUrl(videoId: string): string {
  return `https://youtu.be/${videoId}`;
}

export type ParsedMusicSource =
  | { kind: 'youtube'; videoId: string; sourceUrl: string }
  | { kind: 'audio'; audioUrl: string; sourceUrl: string };

export function parseMusicSource(raw: string): ParsedMusicSource | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const ytId = extractYoutubeVideoId(trimmed);
  if (ytId) {
    return {
      kind: 'youtube',
      videoId: ytId,
      sourceUrl: normalizeYoutubeUrl(ytId),
    };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return {
        kind: 'audio',
        audioUrl: parsed.href,
        sourceUrl: parsed.href,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function isDirectAudioTrack(track: MusicTrack): boolean {
  return Boolean(track.audioUrl && !track.videoId);
}

