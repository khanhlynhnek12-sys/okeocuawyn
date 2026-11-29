import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  ListMusic,
  Music2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  DEFAULT_MUSIC_TRACKS,
  MusicTrack,
  getYoutubeThumbnailUrl,
  isDirectAudioTrack,
} from '../data/musicTracks';

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  loadVideoById: (videoId: string) => void;
  cueVideoById: (videoId: string) => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume: (volume: number) => void;
  mute: () => void;
  unMute: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string;
      width?: string | number;
      height?: string | number;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: {
          data: number;
          target: YTPlayerInstance;
        }) => void;
        onError?: () => void;
      };
    }
  ) => YTPlayerInstance;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace | null> | null = null;

function loadYouTubeIframeApi(): Promise<YTNamespace | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    let settled = false;
    const finish = (val: YTNamespace | null) => {
      if (settled) return;
      settled = true;
      resolve(val);
    };

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevReady?.();
      finish(window.YT ?? null);
    };

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => finish(null);
      document.head.appendChild(script);
    }

    window.setTimeout(() => {
      if (window.YT?.Player) {
        finish(window.YT);
      } else {
        finish(null);
      }
    }, 8000);
  });

  return ytApiPromise;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

interface MusicPlayerBarProps {
  tracks?: MusicTrack[];
  effectsEnabled?: boolean;
}

export function MusicPlayerBar({
  tracks = DEFAULT_MUSIC_TRACKS,
  effectsEnabled = true,
}: MusicPlayerBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'all' | 'one'>('all');
  const [volume, setVolume] = useState(75);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [statusNote, setStatusNote] = useState('');

  const playerHostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playerReadyRef = useRef(false);
  const pendingAutoPlayRef = useRef(true);
  const hasStartedPlayingRef = useRef(false);
  const userPausedRef = useRef(false);
  const tracksRef = useRef(tracks);
  tracksRef.current = tracks;
  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;
  const repeatModeRef = useRef(repeatMode);
  repeatModeRef.current = repeatMode;
  const volumeRef = useRef(volume);
  volumeRef.current = volume;
  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;

  useEffect(() => {
    if (tracks.length > 0 && currentIndex >= tracks.length) {
      setCurrentIndex(0);
    }
  }, [tracks.length, currentIndex]);

  const currentTrack = tracks[currentIndex] ?? tracks[0];
  const isCurrentAudioTrack = currentTrack ? isDirectAudioTrack(currentTrack) : false;

  const attemptAutoStart = useCallback(() => {
    if (userPausedRef.current) return;
    const active = tracksRef.current[currentIndexRef.current] ?? tracksRef.current[0];
    if (!active) return;

    if (isDirectAudioTrack(active)) {
      const audioEl = audioRef.current;
      if (!audioEl) return;
      audioEl.muted = isMutedRef.current;
      audioEl.volume = volumeRef.current / 100;
      void audioEl.play().catch(() => {
        pendingAutoPlayRef.current = true;
      });
      return;
    }

    if (!playerRef.current || !playerReadyRef.current) {
      pendingAutoPlayRef.current = true;
      return;
    }
    if (!isMutedRef.current) {
      playerRef.current.unMute();
      playerRef.current.setVolume(volumeRef.current);
    }
    playerRef.current.playVideo();
  }, []);

  const selectTrack = useCallback(
    (index: number, autoPlay = true) => {
      if (tracks.length === 0) return;
      const normalized = ((index % tracks.length) + tracks.length) % tracks.length;
      setCurrentIndex(normalized);
      setCurrentTime(0);
      setDuration(0);
      setStatusNote('');
      if (autoPlay) {
        userPausedRef.current = false;
      }
      const target = tracks[normalized];
      if (!target) return;

      if (isDirectAudioTrack(target)) {
        if (playerRef.current && playerReadyRef.current) {
          playerRef.current.pauseVideo();
        }
        const audioEl = audioRef.current;
        if (audioEl) {
          const targetUrl = target.audioUrl || target.sourceUrl;
          if (audioEl.getAttribute('src') !== targetUrl) {
            audioEl.src = targetUrl;
          }
          audioEl.currentTime = 0;
          audioEl.muted = isMutedRef.current;
          audioEl.volume = volumeRef.current / 100;
          if (autoPlay) {
            void audioEl.play().catch(() => {
              setIsPlaying(false);
            });
          } else {
            audioEl.pause();
          }
        }
        return;
      }

      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (playerRef.current && playerReadyRef.current && target.videoId) {
        if (autoPlay) {
          playerRef.current.loadVideoById(target.videoId);
        } else {
          playerRef.current.cueVideoById(target.videoId);
        }
      } else if (autoPlay) {
        pendingAutoPlayRef.current = true;
      }
    },
    [tracks]
  );

  const firstYoutubeVideoId = tracks.find((t) => Boolean(t.videoId))?.videoId ?? '';

  useEffect(() => {
    let mounted = true;
    const hostEl = playerHostRef.current;
    if (!firstYoutubeVideoId) {
      playerReadyRef.current = false;
      setIsReady(false);
      hostEl?.replaceChildren();
      const active = tracksRef.current[currentIndexRef.current];
      if (!active || !isDirectAudioTrack(active)) {
        setIsPlaying(false);
      }
      return;
    }

    void loadYouTubeIframeApi().then((YT) => {
      if (!mounted || !YT?.Player || !playerHostRef.current) return;
      if (playerRef.current) return;

      const mountTarget = document.createElement('div');
      playerHostRef.current.replaceChildren(mountTarget);

      playerRef.current = new YT.Player(mountTarget, {
        videoId: firstYoutubeVideoId,
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 0,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
        },
        events: {
          onReady: (event) => {
            if (!mounted) return;
            playerReadyRef.current = true;
            setIsReady(true);
            event.target.setVolume(volumeRef.current);
            if (isMutedRef.current) {
              event.target.mute();
            } else {
              event.target.unMute();
            }
            const activeTrack = tracksRef.current[currentIndexRef.current];
            if (
              pendingAutoPlayRef.current &&
              !userPausedRef.current &&
              activeTrack &&
              !isDirectAudioTrack(activeTrack) &&
              activeTrack.videoId
            ) {
              pendingAutoPlayRef.current = false;
              if (activeTrack.videoId === firstYoutubeVideoId) {
                event.target.playVideo();
              } else {
                event.target.loadVideoById(activeTrack.videoId);
              }
            }
          },
          onStateChange: (event) => {
            if (!mounted) return;
            const activeTrack = tracksRef.current[currentIndexRef.current];
            if (activeTrack && isDirectAudioTrack(activeTrack)) {
              return;
            }
            // 1: PLAYING, 2: PAUSED, 0: ENDED, 3: BUFFERING
            if (event.data === 1) {
              hasStartedPlayingRef.current = true;
              setIsPlaying(true);
              setStatusNote('');
              const d = event.target.getDuration?.() ?? 0;
              if (d > 0) setDuration(d);
            } else if (event.data === 2) {
              setIsPlaying(false);
            } else if (event.data === 0) {
              setIsPlaying(false);
              const list = tracksRef.current;
              if (list.length === 0) return;
              if (repeatModeRef.current === 'one') {
                event.target.seekTo(0, true);
                event.target.playVideo();
              } else {
                const nextIdx = (currentIndexRef.current + 1) % list.length;
                const nextTrack = list[nextIdx];
                setCurrentIndex(nextIdx);
                setCurrentTime(0);
                setDuration(0);
                if (nextTrack) {
                  if (isDirectAudioTrack(nextTrack)) {
                    event.target.pauseVideo();
                    const audioEl = audioRef.current;
                    if (audioEl) {
                      const nextSrc = nextTrack.audioUrl || nextTrack.sourceUrl;
                      if (audioEl.getAttribute('src') !== nextSrc) {
                        audioEl.src = nextSrc;
                      }
                      audioEl.currentTime = 0;
                      audioEl.volume = volumeRef.current / 100;
                      audioEl.muted = isMutedRef.current;
                      void audioEl.play().catch(() => {
                        pendingAutoPlayRef.current = true;
                      });
                    }
                  } else if (nextTrack.videoId) {
                    event.target.loadVideoById(nextTrack.videoId);
                  }
                }
              }
            }
          },
          onError: () => {
            if (!mounted) return;
            const activeTrack = tracksRef.current[currentIndexRef.current];
            if (activeTrack && isDirectAudioTrack(activeTrack)) return;
            setIsPlaying(false);
            setStatusNote(
              'Không thể phát trực tiếp trên trình duyệt này, hãy nhấn mở trên YouTube.'
            );
          },
        },
      });
    });

    return () => {
      mounted = false;
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore cleanup errors
        }
        playerRef.current = null;
      }
      playerReadyRef.current = false;
      setIsReady(false);
      hostEl?.replaceChildren();
    };
  }, [firstYoutubeVideoId]);

  useEffect(() => {
    const audioEl = audioRef.current;
    if (!audioEl || !currentTrack) return;

    if (isDirectAudioTrack(currentTrack)) {
      const targetSrc = currentTrack.audioUrl || currentTrack.sourceUrl;
      if (audioEl.getAttribute('src') !== targetSrc) {
        audioEl.src = targetSrc;
        audioEl.load();
      }
      audioEl.muted = isMutedRef.current;
      audioEl.volume = volumeRef.current / 100;
      if (playerRef.current && playerReadyRef.current) {
        playerRef.current.pauseVideo();
      }
      if (!userPausedRef.current && pendingAutoPlayRef.current) {
        pendingAutoPlayRef.current = false;
        void audioEl.play().catch(() => {
          pendingAutoPlayRef.current = true;
        });
      }
    } else {
      audioEl.pause();
      if (
        !userPausedRef.current &&
        pendingAutoPlayRef.current &&
        playerRef.current &&
        playerReadyRef.current &&
        currentTrack.videoId
      ) {
        pendingAutoPlayRef.current = false;
        playerRef.current.loadVideoById(currentTrack.videoId);
      }
    }
  }, [currentTrack]);

  useEffect(() => {
    const handleEnterSite = () => {
      userPausedRef.current = false;
      attemptAutoStart();
    };

    const handleFirstInteraction = () => {
      if (hasStartedPlayingRef.current || userPausedRef.current) return;
      attemptAutoStart();
    };

    window.addEventListener('wyn-start-music', handleEnterSite);
    document.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
    document.addEventListener('keydown', handleFirstInteraction, { passive: true });

    return () => {
      window.removeEventListener('wyn-start-music', handleEnterSite);
      document.removeEventListener('pointerdown', handleFirstInteraction);
      document.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [attemptAutoStart]);

  useEffect(() => {
    if (!isPlaying || isCurrentAudioTrack) return;
    const id = window.setInterval(() => {
      if (!playerRef.current || !playerReadyRef.current) return;
      const cur = playerRef.current.getCurrentTime?.() ?? 0;
      const dur = playerRef.current.getDuration?.() ?? 0;
      setCurrentTime(cur);
      if (dur > 0) setDuration(dur);
    }, 500);
    return () => window.clearInterval(id);
  }, [isPlaying, isCurrentAudioTrack]);

  if (!currentTrack) return null;

  const togglePlay = () => {
    if (isCurrentAudioTrack) {
      const audioEl = audioRef.current;
      if (!audioEl) return;
      if (isPlaying) {
        userPausedRef.current = true;
        audioEl.pause();
      } else {
        userPausedRef.current = false;
        const targetSrc = currentTrack.audioUrl || currentTrack.sourceUrl;
        if (audioEl.getAttribute('src') !== targetSrc) {
          audioEl.src = targetSrc;
        }
        audioEl.muted = isMuted;
        audioEl.volume = volume / 100;
        void audioEl.play().catch(() => {
          setStatusNote(
            'Không thể phát trực tiếp file nhạc này, hãy kiểm tra link audio.'
          );
        });
      }
      return;
    }

    if (!playerRef.current || !playerReadyRef.current) {
      userPausedRef.current = false;
      pendingAutoPlayRef.current = true;
      setIsOpen(true);
      return;
    }
    if (isPlaying) {
      userPausedRef.current = true;
      playerRef.current.pauseVideo();
    } else {
      userPausedRef.current = false;
      playerRef.current.playVideo();
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
    }
    if (playerRef.current && playerReadyRef.current) {
      if (nextMuted) {
        playerRef.current.mute();
      } else {
        playerRef.current.unMute();
      }
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    setVolume(nextVol);
    if (nextVol > 0 && isMuted) {
      setIsMuted(false);
      if (audioRef.current) {
        audioRef.current.muted = false;
      }
      if (playerRef.current && playerReadyRef.current) {
        playerRef.current.unMute();
      }
    }
    if (audioRef.current) {
      audioRef.current.volume = nextVol / 100;
    }
    if (playerRef.current && playerReadyRef.current) {
      playerRef.current.setVolume(nextVol);
    }
  };

  const handleSeek = (nextSec: number) => {
    setCurrentTime(nextSec);
    if (isCurrentAudioTrack) {
      if (audioRef.current) {
        audioRef.current.currentTime = nextSec;
      }
      return;
    }
    if (playerRef.current && playerReadyRef.current) {
      playerRef.current.seekTo(nextSec, true);
    }
  };

  return (
    <div className="fixed bottom-3 left-3 z-30 flex flex-col items-start gap-2 sm:bottom-4 sm:left-4">
      {/* Direct HTML5 audio element for .mp3 / direct audio links */}
      <audio
        ref={audioRef}
        preload="metadata"
        onPlay={() => {
          if (!isCurrentAudioTrack) return;
          hasStartedPlayingRef.current = true;
          setIsPlaying(true);
          setStatusNote('');
        }}
        onPause={() => {
          if (!isCurrentAudioTrack) return;
          setIsPlaying(false);
        }}
        onLoadedMetadata={(e) => {
          if (!isCurrentAudioTrack) return;
          const dur = e.currentTarget.duration;
          if (Number.isFinite(dur) && dur > 0) setDuration(dur);
        }}
        onTimeUpdate={(e) => {
          if (!isCurrentAudioTrack) return;
          setCurrentTime(e.currentTarget.currentTime);
          const dur = e.currentTarget.duration;
          if (Number.isFinite(dur) && dur > 0) setDuration(dur);
        }}
        onEnded={(e) => {
          if (!isCurrentAudioTrack) return;
          setIsPlaying(false);
          if (repeatModeRef.current === 'one') {
            e.currentTarget.currentTime = 0;
            void e.currentTarget.play().catch(() => undefined);
          } else {
            selectTrack(currentIndexRef.current + 1, true);
          }
        }}
        onError={() => {
          if (!isCurrentAudioTrack) return;
          setIsPlaying(false);
          setStatusNote(
            'Không thể phát trực tiếp link nhạc này, hãy mở bằng liên kết bên cạnh.'
          );
        }}
      />

      {/* Offscreen persistent YouTube audio host (kept mounted without display:none) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] top-0 h-[200px] w-[200px] overflow-hidden opacity-0"
      >
        <div
          ref={playerHostRef}
          className="h-full w-full [&_iframe]:h-full [&_iframe]:w-full"
        />
      </div>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Thanh nhạc"
          className="origin-bottom-left w-[min(calc(100vw-1.5rem),350px)] max-h-[78vh] overflow-y-auto rounded-2xl border border-[#EED9DE] bg-white/95 p-4 shadow-2xl backdrop-blur-md transition-all duration-200 dark:border-[#3D2C3A] dark:bg-[#1D1521]/95"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#F2DFE3] pb-2.5 dark:border-[#37283A]">
            <div className="flex items-center gap-2">
              <Music2 className="h-4 w-4 site-accent-text" aria-hidden="true" />
              <h2 className="text-sm font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                Thanh nhạc
              </h2>
              <span className="rounded-md bg-[#FAF0F2] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#7A636A] dark:bg-[#2B2030] dark:text-[#C5B2BA]">
                {currentIndex + 1}/{tracks.length}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setRepeatMode((prev) => (prev === 'all' ? 'one' : 'all'))
                }
                title={
                  repeatMode === 'one'
                    ? 'Đang lặp 1 bài'
                    : 'Đang lặp cả danh sách'
                }
                aria-label={
                  repeatMode === 'one'
                    ? 'Chuyển sang lặp danh sách'
                    : 'Chuyển sang lặp 1 bài'
                }
                className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                  repeatMode === 'one'
                    ? 'site-soft-chip border'
                    : 'text-[#6E5960] hover:bg-[#FCEEF2] hover:text-[#241B1E] dark:text-[#C5B2BA] dark:hover:bg-[#2F2335] dark:hover:text-white'
                }`}
              >
                {repeatMode === 'one' ? (
                  <Repeat1 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Thu gọn thanh nhạc"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#6E5960] hover:bg-[#FCEEF2] hover:text-[#241B1E] dark:text-[#C5B2BA] dark:hover:bg-[#2F2335] dark:hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Spinning Vinyl Turntable Stage */}
          <div className="relative mt-3 flex items-center justify-center overflow-hidden rounded-xl border border-[#F0DCE1] bg-gradient-to-br from-[#FFF6F9] via-[#F7FAFF] to-[#F4EFFF] py-5 dark:border-[#39293B] dark:from-[#261B2B] dark:via-[#1F2033] dark:to-[#281C2E]">
            {/* Soft ambient glow behind vinyl */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute h-36 w-36 rounded-full bg-[#FBCFE8]/45 blur-xl transition-opacity duration-500 dark:bg-[#EC4899]/25 ${
                isPlaying ? 'opacity-100' : 'opacity-35'
              }`}
            />

            {/* Vinyl Disc */}
            <div
              onClick={togglePlay}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  togglePlay();
                }
              }}
              aria-label={isPlaying ? 'Tạm dừng đĩa nhạc' : 'Phát đĩa nhạc'}
              className={`relative flex h-32 w-32 items-center justify-center rounded-full bg-[#1C1620] shadow-[0_10px_26px_rgba(24,24,27,0.32)] ring-4 ring-white/85 dark:ring-[#3B2C44] ${
                isPlaying ? 'animate-disc-spin' : ''
              }`}
              style={{
                backgroundImage:
                  'repeating-radial-gradient(circle at center, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 5px)',
              }}
            >
              {/* Vinyl specular highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/15 to-transparent"
              />

              {/* Center Album Art Label */}
              <div className="relative h-16 w-16 overflow-hidden rounded-full bg-gradient-to-br from-[#FCEEF2] to-[#EAF2FE] ring-2 ring-[#FBCFE8] shadow-inner dark:from-[#342038] dark:to-[#1F2740] dark:ring-[#F472B6]/60">
                {currentTrack.videoId ? (
                  <img
                    src={getYoutubeThumbnailUrl(currentTrack.videoId)}
                    alt={currentTrack.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#A80D47] dark:text-[#FB7185]">
                    <Music2 className="h-7 w-7" aria-hidden="true" />
                  </div>
                )}
              </div>

              {/* Center Spindle Hole */}
              <span
                aria-hidden="true"
                className="absolute h-3.5 w-3.5 rounded-full bg-white ring-2 ring-[#1C1620] dark:bg-[#241B29]"
              />
            </div>

            {/* Animated Tonearm Needle */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute top-3 right-8 origin-top-right transition-transform duration-500 ${
                isPlaying ? 'rotate-[22deg]' : 'rotate-[-6deg]'
              }`}
            >
              <div className="relative flex flex-col items-end">
                <span className="h-4 w-4 rounded-full border-2 border-[#C7B0B9] bg-white shadow-xs dark:border-[#5D4663] dark:bg-[#2F2335]" />
                <span className="-mt-1 mr-1.5 h-16 w-1 rounded-full bg-gradient-to-b from-[#D4C3CA] to-[#9E8894] shadow-xs dark:from-[#8C748F] dark:to-[#56435A]" />
                <span className="-mt-1 mr-1 h-2.5 w-2 rounded-xs bg-[#A80D47] dark:bg-[#FB7185]" />
              </div>
            </div>
          </div>

        {/* Current Track Info */}
        <div className="mt-3 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#241B1E] dark:text-[#F5ECF0]">
              {currentTrack.title}
            </p>
            <p className="truncate text-xs text-[#6E5960] dark:text-[#BBA4B2]">
              {currentTrack.artist}
            </p>
          </div>
          <a
            href={currentTrack.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={isOpen ? 0 : -1}
            title={isCurrentAudioTrack ? 'Mở link nhạc' : 'Mở trên YouTube'}
            aria-label={`Mở ${currentTrack.title}`}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#EAD4DA] bg-[#FDF9FA] px-2 py-1 text-[11px] font-semibold text-[#6E5960] transition-colors hover:bg-[#FCEEF2] hover:text-[#241B1E] dark:border-[#3D2C3E] dark:bg-[#271D2C] dark:text-[#C5B2BA] dark:hover:text-white"
          >
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
            <span>{isCurrentAudioTrack ? 'Audio' : 'YouTube'}</span>
          </a>
        </div>

        {statusNote && (
          <p className="mt-2 rounded-lg bg-[#FEF2F2] px-2.5 py-1.5 text-[11px] font-medium text-[#B42318] dark:bg-[#3A1E24] dark:text-[#FDA4AF]">
            {statusNote}
          </p>
        )}

        {/* Progress Bar */}
        <div className="mt-3">
          <input
            type="range"
            tabIndex={isOpen ? 0 : -1}
            min={0}
            max={duration > 0 ? Math.floor(duration) : 100}
            value={duration > 0 ? Math.min(Math.floor(currentTime), Math.floor(duration)) : 0}
            disabled={(!isReady && !isCurrentAudioTrack) || duration <= 0}
            onChange={(e) => handleSeek(Number(e.target.value))}
            aria-label="Tua thời gian bài hát"
            className="h-1.5 w-full accent-[#A80D47] disabled:opacity-45 dark:accent-[#FB7185]"
          />
          <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-[#7A636A] tabular-nums dark:text-[#BBA4B2]">
            <span>{formatTime(currentTime)}</span>
            <span>{duration > 0 ? formatTime(duration) : '--:--'}</span>
          </div>
        </div>

        {/* Transport & Volume Controls */}
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              tabIndex={isOpen ? 0 : -1}
              onClick={() => selectTrack(currentIndex - 1, true)}
              aria-label="Bài trước"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAD4DA] bg-[#FDF6F7] text-[#241B1E] transition-colors hover:bg-[#FCEEF2] dark:border-[#3D2C3E] dark:bg-[#2A1F2D] dark:text-[#F5ECF0] dark:hover:bg-[#37293B]"
            >
              <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              tabIndex={isOpen ? 0 : -1}
              onClick={togglePlay}
              aria-label={isPlaying ? 'Tạm dừng' : 'Phát nhạc'}
              className="site-accent-btn flex h-9 w-9 items-center justify-center rounded-full text-white shadow-sm transition-transform hover:scale-105"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 translate-x-[1px]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              tabIndex={isOpen ? 0 : -1}
              onClick={() => selectTrack(currentIndex + 1, true)}
              aria-label="Bài tiếp theo"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAD4DA] bg-[#FDF6F7] text-[#241B1E] transition-colors hover:bg-[#FCEEF2] dark:border-[#3D2C3E] dark:bg-[#2A1F2D] dark:text-[#F5ECF0] dark:hover:bg-[#37293B]"
            >
              <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              tabIndex={isOpen ? 0 : -1}
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Bật tiếng' : 'Tắt tiếng'}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#6E5960] hover:bg-[#FCEEF2] hover:text-[#241B1E] dark:text-[#C5B2BA] dark:hover:bg-[#2F2335] dark:hover:text-white"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
            <input
              type="range"
              tabIndex={isOpen ? 0 : -1}
              min={0}
              max={100}
              step={5}
              value={isMuted ? 0 : volume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              aria-label="Âm lượng"
              className="h-1.5 w-16 accent-[#A80D47] dark:accent-[#FB7185]"
            />
          </div>
        </div>

        {/* Playlist */}
        <div className="mt-3.5 space-y-1.5 border-t border-[#F2DFE3] pt-3 dark:border-[#37283A]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A636A] dark:text-[#BBA4B2]">
            Danh sách phát
          </p>
          {tracks.map((track, idx) => {
            const active = idx === currentIndex;
            return (
              <button
                key={track.id}
                type="button"
                tabIndex={isOpen ? 0 : -1}
                onClick={() => {
                  if (active) {
                    togglePlay();
                  } else {
                    selectTrack(idx, true);
                  }
                }}
                className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-colors ${
                  active
                    ? 'site-soft-chip shadow-xs'
                    : 'border-[#F0DCE1] bg-[#FDF9FA] text-[#241B1E] hover:bg-[#FCEEF2]/70 dark:border-[#37293B] dark:bg-[#251C2A] dark:text-[#F5ECF0] dark:hover:bg-[#312538]'
                }`}
              >
                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-[#FCEEF2] dark:bg-[#38293D]">
                  {track.videoId ? (
                    <img
                      src={getYoutubeThumbnailUrl(track.videoId)}
                      alt={track.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#A80D47] dark:text-[#FB7185]">
                      <Music2 className="h-4 w-4" aria-hidden="true" />
                    </div>
                  )}
                  {active && isPlaying && (
                    <span className="absolute inset-0 flex items-end justify-center gap-0.5 bg-black/45 p-1.5">
                      <span className="animate-eq-bar-1 h-full w-1 rounded-xs bg-white" />
                      <span className="animate-eq-bar-2 h-full w-1 rounded-xs bg-white" />
                      <span className="animate-eq-bar-3 h-full w-1 rounded-xs bg-white" />
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold leading-tight">
                    {track.title}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] opacity-80">
                    {track.artist}
                  </p>
                </div>

                <span className="shrink-0 font-mono text-[10px] font-semibold opacity-70">
                  {active ? (isPlaying ? 'Đang phát' : 'Tạm dừng') : `#${idx + 1}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      )}

      {/* Compact Floating Pill Bar (Bottom-Left) */}
      <div className="flex items-center gap-1.5 rounded-full border border-[#EED9DE] bg-white/95 p-1 shadow-lg backdrop-blur-md dark:border-[#3D2C3A] dark:bg-[#1F1722]/95">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={
            isPlaying ? `Tạm dừng ${currentTrack.title}` : `Phát ${currentTrack.title}`
          }
          className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full site-accent-btn text-white shadow-xs transition-transform hover:scale-105"
        >
          {currentTrack.videoId && (
            <img
              src={getYoutubeThumbnailUrl(currentTrack.videoId)}
              alt=""
              className={`absolute inset-0 h-full w-full object-cover opacity-70 ${
                isPlaying ? 'animate-disc-spin' : ''
              }`}
            />
          )}
          <span className="relative z-10 flex h-5 w-5 items-center justify-center rounded-full bg-black/45">
            {isPlaying ? (
              <Pause className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Play className="h-3 w-3 translate-x-[0.5px]" aria-hidden="true" />
            )}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="flex min-w-0 items-center gap-1.5 rounded-full px-2 py-1 text-left transition-colors hover:bg-[#FCEEF2] dark:hover:bg-[#2C2030]"
        >
          <div className="min-w-0">
            <p className="max-w-[82px] truncate text-xs font-bold leading-tight text-[#241B1E] sm:max-w-[140px] dark:text-[#F5ECF0]">
              {currentTrack.title}
            </p>
            <p className="hidden max-w-[140px] truncate text-[10px] leading-tight text-[#6E5960] sm:block dark:text-[#BBA4B2]">
              {currentTrack.artist}
            </p>
          </div>
          <ListMusic
            className="h-3.5 w-3.5 shrink-0 site-accent-text"
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={() => selectTrack(currentIndex + 1, true)}
          aria-label="Bài tiếp theo"
          className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#6E5960] transition-colors hover:bg-[#FCEEF2] hover:text-[#241B1E] sm:flex dark:text-[#C5B2BA] dark:hover:bg-[#2C2030] dark:hover:text-white"
        >
          <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
