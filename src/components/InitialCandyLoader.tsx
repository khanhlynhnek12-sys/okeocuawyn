import { useEffect, useId, useRef, useState } from 'react';
import { Candy } from 'lucide-react';
import {
  isVideoMediaUrl,
  sanitizeImageSrc,
  sanitizeMediaSrc,
} from '../types/character';
import { DEFAULT_LOADING_BG_URL } from '../types/theme';

interface InitialCandyLoaderProps {
  avatarUrl?: string;
  loadingBgUrl?: string;
  loadingBgOpacity?: number;
  candyCount?: number;
  effectsEnabled?: boolean;
  onFinish: () => void;
}

function PastelButterfly({
  size = 56,
  flapDuration = '0.44s',
  effectsEnabled = true,
  className = '',
}: {
  size?: number;
  flapDuration?: string;
  effectsEnabled?: boolean;
  className?: string;
}) {
  const rawGradId = useId();
  const gradId = `bf-${rawGradId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={`overflow-visible drop-shadow-[0_3px_6px_rgba(96,165,250,0.32)] ${className}`}
    >
      <defs>
        <linearGradient id={`${gradId}-wing`} x1="10%" y1="10%" x2="90%" y2="90%">
          <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.92" />
          <stop offset="38%" stopColor="#E0F7FA" stopOpacity="0.88" />
          <stop offset="68%" stopColor="#FCE7F3" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#FEF9C3" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* Left Wing (flapping) */}
      <g
        style={{
          transformOrigin: '50px 50px',
          animationDuration: flapDuration,
        }}
        className={effectsEnabled ? 'animate-pastel-wing-l' : ''}
      >
        <path
          d="M49 46 C36 22, 12 10, 7 24 C3 36, 18 52, 47 52 Z"
          fill={`url(#${gradId}-wing)`}
          stroke="#60A5FA"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M47 53 C28 53, 12 66, 17 79 C21 88, 30 84, 34 89 C40 84, 45 71, 49 58 Z"
          fill={`url(#${gradId}-wing)`}
          stroke="#60A5FA"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M46 47 C32 34, 21 25, 14 25 M45 55 C34 64, 26 73, 24 80"
          stroke="#93C5FD"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>

      {/* Right Wing (flapping) */}
      <g
        style={{
          transformOrigin: '50px 50px',
          animationDuration: flapDuration,
        }}
        className={effectsEnabled ? 'animate-pastel-wing-r' : ''}
      >
        <path
          d="M51 46 C64 22, 88 10, 93 24 C97 36, 82 52, 53 52 Z"
          fill={`url(#${gradId}-wing)`}
          stroke="#60A5FA"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M53 53 C72 53, 88 66, 83 79 C79 88, 70 84, 66 89 C60 84, 55 71, 51 58 Z"
          fill={`url(#${gradId}-wing)`}
          stroke="#60A5FA"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M54 47 C68 34, 79 25, 86 25 M55 55 C66 64, 74 73, 76 80"
          stroke="#93C5FD"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>

      {/* Body & Antennae */}
      <ellipse cx="50" cy="53" rx="2.5" ry="12" fill="#3B82F6" />
      <circle cx="50" cy="40" r="2.7" fill="#2563EB" />
      <path
        d="M48.5 38 C45 30, 41 27, 38 28 M51.5 38 C55 30, 59 27, 62 28"
        stroke="#60A5FA"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function InitialCandyLoader({
  avatarUrl = '',
  loadingBgUrl = DEFAULT_LOADING_BG_URL,
  loadingBgOpacity = 0.9,
  effectsEnabled = true,
  onFinish,
}: InitialCandyLoaderProps) {
  const [isEntering, setIsEntering] = useState(false);
  const [enterProgress, setEnterProgress] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const safeLoadingBg =
    sanitizeMediaSrc(loadingBgUrl) || DEFAULT_LOADING_BG_URL;
  const isVideoBg = Boolean(safeLoadingBg && isVideoMediaUrl(safeLoadingBg));
  const safeAvatar = sanitizeImageSrc(avatarUrl);
  const [resolvedVideoSrc, setResolvedVideoSrc] = useState<string>('');
  const [activeSlot, setActiveSlot] = useState<0 | 1>(0);
  const [leavingSlot, setLeavingSlot] = useState<0 | 1 | null>(null);
  const [bgMediaError, setBgMediaError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [chibiError, setChibiError] = useState(false);

  useEffect(() => {
    setBgMediaError(false);
  }, [safeLoadingBg]);

  useEffect(() => {
    setAvatarError(false);
  }, [safeAvatar]);

  const videoARef = useRef<HTMLVideoElement | null>(null);
  const videoBRef = useRef<HTMLVideoElement | null>(null);
  const activeSlotRef = useRef<0 | 1>(0);
  const handoffLockRef = useRef(false);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isVideoBg || !safeLoadingBg) {
      setResolvedVideoSrc('');
      return;
    }
    if (!safeLoadingBg.startsWith('data:video/')) {
      setResolvedVideoSrc(safeLoadingBg);
      return;
    }

    let createdUrl = '';
    try {
      const commaIdx = safeLoadingBg.indexOf(',');
      if (commaIdx === -1) {
        setResolvedVideoSrc(safeLoadingBg);
        return;
      }
      const header = safeLoadingBg.slice(5, commaIdx);
      const mimeType = header.split(';')[0] || 'video/mp4';
      const isBase64 = header.includes(';base64');
      const payload = safeLoadingBg.slice(commaIdx + 1);

      let blob: Blob;
      if (isBase64) {
        const binary = window.atob(payload);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) {
          bytes[i] = binary.charCodeAt(i);
        }
        blob = new Blob([bytes], { type: mimeType });
      } else {
        blob = new Blob([decodeURIComponent(payload)], { type: mimeType });
      }

      createdUrl = URL.createObjectURL(blob);
      setResolvedVideoSrc(createdUrl);
    } catch {
      setResolvedVideoSrc(safeLoadingBg);
    }

    return () => {
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [isVideoBg, safeLoadingBg]);

  useEffect(() => {
    if (!resolvedVideoSrc) return;

    const slot0 = videoARef.current;
    const slot1 = videoBRef.current;
    if (!slot0 || !slot1) return;

    activeSlotRef.current = 0;
    setActiveSlot(0);
    setLeavingSlot(null);
    handoffLockRef.current = false;

    const primeStandby = (standby: HTMLVideoElement) => {
      try {
        standby.pause();
        if (standby.readyState >= 1) {
          standby.currentTime = 0;
        }
      } catch {
        // Ignore seek before metadata ready
      }
    };

    const startPlayback = () => {
      slot0.currentTime = 0;
      void slot0.play().catch(() => {});
      primeStandby(slot1);
    };

    const triggerSeamlessHandoff = () => {
      if (handoffLockRef.current) return;
      const currentIdx = activeSlotRef.current;
      const nextIdx: 0 | 1 = currentIdx === 0 ? 1 : 0;
      const currentEl = currentIdx === 0 ? slot0 : slot1;
      const nextEl = nextIdx === 0 ? slot0 : slot1;

      if (nextEl.readyState < 2) {
        // Standby isn't buffered yet; fallback to fast in-place replay
        currentEl.currentTime = 0;
        void currentEl.play().catch(() => {});
        return;
      }

      handoffLockRef.current = true;
      if (nextEl.currentTime > 0.08) {
        nextEl.currentTime = 0;
      }

      const playPromise = nextEl.play();
      const commitSwap = () => {
        activeSlotRef.current = nextIdx;
        setLeavingSlot(currentIdx);
        setActiveSlot(nextIdx);

        if (resetTimerRef.current !== null) {
          window.clearTimeout(resetTimerRef.current);
        }
        resetTimerRef.current = window.setTimeout(() => {
          setLeavingSlot(null);
          primeStandby(currentEl);
          handoffLockRef.current = false;
        }, 180);
      };

      const finishSwap = () => {
        let swapped = false;
        const safeCommit = () => {
          if (swapped) return;
          swapped = true;
          commitSwap();
        };
        const fallbackTimer = window.setTimeout(safeCommit, 200);
        const videoWithCb = nextEl as HTMLVideoElement & {
          requestVideoFrameCallback?: (cb: () => void) => number;
        };
        if (typeof videoWithCb.requestVideoFrameCallback === 'function') {
          videoWithCb.requestVideoFrameCallback(() => {
            window.clearTimeout(fallbackTimer);
            safeCommit();
          });
        } else {
          window.requestAnimationFrame(() => {
            window.clearTimeout(fallbackTimer);
            safeCommit();
          });
        }
      };

      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(finishSwap).catch(() => {
          handoffLockRef.current = false;
        });
      } else {
        finishSwap();
      }
    };

    const onEnded0 = () => {
      if (activeSlotRef.current === 0) triggerSeamlessHandoff();
    };
    const onEnded1 = () => {
      if (activeSlotRef.current === 1) triggerSeamlessHandoff();
    };

    let rafId = 0;
    const monitorEnd = () => {
      const currentEl = activeSlotRef.current === 0 ? slot0 : slot1;
      if (
        !handoffLockRef.current &&
        Number.isFinite(currentEl.duration) &&
        currentEl.duration > 0.4 &&
        !currentEl.paused
      ) {
        const remaining = currentEl.duration - currentEl.currentTime;
        if (remaining <= 0.04) {
          triggerSeamlessHandoff();
        }
      }
      rafId = window.requestAnimationFrame(monitorEnd);
    };

    const onLoadedData1 = () => primeStandby(slot1);
    slot0.addEventListener('ended', onEnded0);
    slot1.addEventListener('ended', onEnded1);
    slot1.addEventListener('loadeddata', onLoadedData1);

    startPlayback();
    rafId = window.requestAnimationFrame(monitorEnd);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
      slot0.removeEventListener('ended', onEnded0);
      slot1.removeEventListener('ended', onEnded1);
      slot1.removeEventListener('loadeddata', onLoadedData1);
    };
  }, [resolvedVideoSrc]);

  useEffect(() => {
    if (!isEntering) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let finishTimer = 0;
    let fadeTimer = 0;
    let rafId = 0;

    if (prefersReduced) {
      setEnterProgress(100);
      finishTimer = window.setTimeout(() => {
        setIsLeaving(true);
        fadeTimer = window.setTimeout(() => onFinishRef.current(), 320);
      }, 450);
      return () => {
        window.clearTimeout(finishTimer);
        window.clearTimeout(fadeTimer);
      };
    }

    const startTime = performance.now();
    const duration = 2100;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Smooth ease-in-out curve so the chibi starts briskly, cruises cleanly, and lands softly at 100%
      const eased =
        t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const pct = Math.min(100, eased * 100);
      setEnterProgress(pct);

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setEnterProgress(100);
        finishTimer = window.setTimeout(() => {
          setIsLeaving(true);
          fadeTimer = window.setTimeout(() => onFinishRef.current(), 360);
        }, 260);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(finishTimer);
      window.clearTimeout(fadeTimer);
    };
  }, [isEntering]);

  const handleEnter = () => {
    if (isEntering || isLeaving) return;
    window.dispatchEvent(new CustomEvent('wyn-start-music'));
    setEnterProgress(0);
    setIsEntering(true);
  };

  const handleEnterRef = useRef(handleEnter);
  handleEnterRef.current = handleEnter;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleEnterRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const roundedProgress = Math.round(enterProgress);
  const loadingStatusText =
    roundedProgress < 35
      ? 'Đang mở cửa Ổ kẹo của Wyn...'
      : roundedProgress < 75
        ? 'Đang gói những viên kẹo ngọt...'
        : roundedProgress < 100
          ? 'Sắp tới nơi rồi nè...'
          : 'Chào mừng bạn vô ổ!';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Màn hình mở đầu Ổ kẹo của Wyn"
      className={`fixed inset-0 z-50 overflow-y-auto overflow-x-hidden overscroll-contain bg-gradient-to-br from-[#8CB6EA] via-[#C3D8F9] to-[#A6C4EE] transition-all duration-400 select-none dark:from-[#16233F] dark:via-[#213158] dark:to-[#182544] ${
        isLeaving ? 'pointer-events-none scale-[1.03] opacity-0' : 'opacity-100'
      }`}
    >
      {/* Optional Admin Custom Loading Background Image or Seamless Dual-Buffered Video */}
      {safeLoadingBg && !bgMediaError && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
          {isVideoBg ? (
            resolvedVideoSrc ? (
              <>
                <video
                  ref={videoARef}
                  src={resolvedVideoSrc}
                  muted
                  playsInline
                  preload="auto"
                  disablePictureInPicture
                  onError={() => setBgMediaError(true)}
                  style={{
                    opacity:
                      activeSlot === 0 || leavingSlot === 0 ? loadingBgOpacity : 0,
                    transform: 'translateZ(0)',
                  }}
                  className={`absolute inset-0 h-full w-full object-cover will-change-transform ${
                    activeSlot === 0 ? 'z-[2]' : leavingSlot === 0 ? 'z-[1]' : 'z-0'
                  }`}
                />
                <video
                  ref={videoBRef}
                  src={resolvedVideoSrc}
                  muted
                  playsInline
                  preload="auto"
                  disablePictureInPicture
                  onError={() => setBgMediaError(true)}
                  style={{
                    opacity:
                      activeSlot === 1 || leavingSlot === 1 ? loadingBgOpacity : 0,
                    transform: 'translateZ(0)',
                  }}
                  className={`absolute inset-0 h-full w-full object-cover will-change-transform ${
                    activeSlot === 1 ? 'z-[2]' : leavingSlot === 1 ? 'z-[1]' : 'z-0'
                  }`}
                />
              </>
            ) : null
          ) : (
            <img
              src={safeLoadingBg}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setBgMediaError(true)}
              style={{ opacity: loadingBgOpacity }}
              className={`h-full w-full object-cover object-center will-change-transform motion-reduce:animate-none ${
                effectsEnabled ? 'animate-loading-bg-sway' : 'scale-110'
              }`}
            />
          )}
          <div className="absolute inset-0 z-[3] bg-[#DCEBFF]/15 dark:bg-[#131D36]/55" />
        </div>
      )}

      {/* Fixed Y2K Halftone & Ambient Ornaments */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        {/* Soft central halftone circle glow */}
        <div
          className="absolute top-1/2 left-1/2 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 dark:opacity-20"
          style={{
            backgroundImage: 'radial-gradient(#ffffff 2.2px, transparent 2.2px)',
            backgroundSize: '12px 12px',
            maskImage: 'radial-gradient(circle, black 35%, transparent 72%)',
            WebkitMaskImage: 'radial-gradient(circle, black 35%, transparent 72%)',
          }}
        />

        {/* Top-left delicate pastel scalloped lace & pearl corner trim */}
        <svg
          aria-hidden="true"
          viewBox="0 0 180 90"
          fill="none"
          className="absolute top-0 left-0 h-20 w-40 opacity-85 sm:h-24 sm:w-48"
        >
          <path
            d="M0 0H170C156 18 134 18 122 4C110 22 86 24 72 8C58 28 32 34 16 20C14 38 6 52 0 60Z"
            fill="rgba(255,255,255,0.22)"
          />
          <path
            d="M168 2C154 19 133 18 122 5C108 24 85 24 72 9C56 30 31 35 16 22C13 40 5 52 0 58"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeDasharray="3 3"
            strokeLinecap="round"
            opacity="0.8"
          />
          <circle cx="145" cy="14" r="2.6" fill="#FBCFE8" />
          <circle cx="96" cy="18" r="2.6" fill="#BAE6FD" />
          <circle cx="44" cy="27" r="2.6" fill="#FEF08A" />
          <path
            d="M158 26L160 31L165 33L160 35L158 40L156 35L151 33L156 31Z"
            fill="#FEF08A"
            opacity="0.9"
          />
        </svg>

        {/* Bottom-right delicate pastel scalloped lace & pearl corner trim */}
        <svg
          aria-hidden="true"
          viewBox="0 0 180 90"
          fill="none"
          className="absolute right-0 bottom-0 h-20 w-40 opacity-85 sm:h-24 sm:w-48"
        >
          <path
            d="M180 90H10C24 72 46 72 58 86C70 68 94 66 108 82C122 62 148 56 164 70C166 52 174 38 180 30Z"
            fill="rgba(255,255,255,0.22)"
          />
          <path
            d="M12 88C26 71 47 72 58 85C72 66 95 66 108 81C124 60 149 55 164 68C167 50 175 38 180 32"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeDasharray="3 3"
            strokeLinecap="round"
            opacity="0.8"
          />
          <circle cx="35" cy="76" r="2.6" fill="#BAE6FD" />
          <circle cx="84" cy="72" r="2.6" fill="#FBCFE8" />
          <circle cx="136" cy="63" r="2.6" fill="#FEF08A" />
          <path
            d="M22 50L24 55L29 57L24 59L22 64L20 59L15 57L20 55Z"
            fill="#FEF08A"
            opacity="0.9"
          />
        </svg>

        {/* Puffy Mint-Green 3D Hearts (top-left & bottom-right) */}
        <svg
          viewBox="0 0 36 32"
          className={`absolute top-10 left-8 h-9 w-10 drop-shadow-[0_4px_6px_rgba(30,64,175,0.2)] sm:top-14 sm:left-16 sm:h-11 sm:w-12 ${
            effectsEnabled ? 'animate-charm-sway' : ''
          }`}
        >
          <defs>
            <radialGradient id="mintHeartGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#D7FCE3" />
              <stop offset="55%" stopColor="#86DBA4" />
              <stop offset="100%" stopColor="#58AE77" />
            </radialGradient>
          </defs>
          <path
            d="M18 30C18 30 3 21 3 10.5C3 5.5 6.8 2 11.4 2C14.3 2 16.7 3.6 18 6C19.3 3.6 21.7 2 24.6 2C29.2 2 33 5.5 33 10.5C33 21 18 30 18 30Z"
            fill="url(#mintHeartGrad)"
          />
          <ellipse cx="11" cy="8.5" rx="3" ry="1.8" transform="rotate(-25 11 8.5)" fill="#FFFFFF" opacity="0.65" />
        </svg>

        <svg
          viewBox="0 0 36 32"
          className={`absolute right-8 bottom-14 h-9 w-10 drop-shadow-[0_4px_6px_rgba(30,64,175,0.2)] sm:right-20 sm:bottom-16 sm:h-11 sm:w-12 ${
            effectsEnabled ? 'animate-charm-sway-slow' : ''
          }`}
        >
          <path
            d="M18 30C18 30 3 21 3 10.5C3 5.5 6.8 2 11.4 2C14.3 2 16.7 3.6 18 6C19.3 3.6 21.7 2 24.6 2C29.2 2 33 5.5 33 10.5C33 21 18 30 18 30Z"
            fill="url(#mintHeartGrad)"
          />
          <ellipse cx="11" cy="8.5" rx="3" ry="1.8" transform="rotate(-25 11 8.5)" fill="#FFFFFF" opacity="0.65" />
        </svg>

        {/* Butter-yellow 4-point sparkles & tiny pink butterflies */}
        <svg
          viewBox="0 0 24 24"
          className={`absolute top-[20%] left-[22%] h-5 w-5 fill-[#FEF08A] ${
            effectsEnabled ? 'animate-star-twinkle' : ''
          }`}
        >
          <path d="M12 1L14.5 9.5L23 12L14.5 14.5L12 23L9.5 14.5L1 12L9.5 9.5L12 1Z" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          className={`absolute top-[18%] right-[17%] h-7 w-7 fill-[#FEF08A] ${
            effectsEnabled ? 'animate-star-twinkle' : ''
          }`}
        >
          <path d="M12 1L14.5 9.5L23 12L14.5 14.5L12 23L9.5 14.5L1 12L9.5 9.5L12 1Z" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          className={`absolute bottom-[19%] left-[19%] h-6 w-6 fill-[#FEF08A] ${
            effectsEnabled ? 'animate-star-twinkle' : ''
          }`}
        >
          <path d="M12 1L14.5 9.5L23 12L14.5 14.5L12 23L9.5 14.5L1 12L9.5 9.5L12 1Z" />
        </svg>

        {/* Tiny fluttering leaf sprigs on sides */}
        <svg
          aria-hidden="true"
          viewBox="0 0 48 48"
          fill="none"
          className={`absolute top-[30%] left-[6%] h-10 w-10 opacity-75 sm:left-[10%] sm:h-12 sm:w-12 ${
            effectsEnabled ? 'animate-leaf-flutter-a' : ''
          }`}
        >
          <path
            d="M10 38 C16 24 26 16 40 10 C35 24 27 34 10 38 Z"
            fill="#BBF7D0"
            fillOpacity="0.72"
            stroke="#6EE7B7"
            strokeWidth="1.4"
          />
          <path
            d="M12 36 C20 27 28 19 37 12"
            stroke="#FFFFFF"
            strokeOpacity="0.8"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M8 25 C12 18 19 13 26 12 C23 19 17 24 8 25 Z"
            fill="#DCFCE7"
            fillOpacity="0.75"
            stroke="#86EFAC"
            strokeWidth="1.2"
          />
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 48 48"
          fill="none"
          className={`absolute top-[34%] right-[6%] h-10 w-10 -scale-x-100 opacity-75 sm:right-[11%] sm:h-12 sm:w-12 ${
            effectsEnabled ? 'animate-leaf-flutter-b' : ''
          }`}
        >
          <path
            d="M10 38 C16 24 26 16 40 10 C35 24 27 34 10 38 Z"
            fill="#BBF7D0"
            fillOpacity="0.72"
            stroke="#6EE7B7"
            strokeWidth="1.4"
          />
          <path
            d="M12 36 C20 27 28 19 37 12"
            stroke="#FFFFFF"
            strokeOpacity="0.8"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M8 25 C12 18 19 13 26 12 C23 19 17 24 8 25 Z"
            fill="#DCFCE7"
            fillOpacity="0.75"
            stroke="#86EFAC"
            strokeWidth="1.2"
          />
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 36 36"
          fill="none"
          className={`absolute bottom-[28%] left-[12%] h-8 w-8 opacity-65 sm:left-[16%] ${
            effectsEnabled ? 'animate-leaf-flutter-b' : ''
          }`}
        >
          <path
            d="M8 28 C12 16 20 10 30 7 C26 17 20 25 8 28 Z"
            fill="#D1FAE5"
            fillOpacity="0.75"
            stroke="#6EE7B7"
            strokeWidth="1.3"
          />
          <path
            d="M10 26 C16 20 22 14 28 9"
            stroke="#FFFFFF"
            strokeOpacity="0.75"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </svg>

        {/* Flying Pastel Watercolor Butterflies across Loading Stage */}
        <div
          className={`absolute top-[16%] left-0 z-[4] will-change-transform ${
            effectsEnabled ? 'animate-butterfly-fly-1' : 'left-[14%]'
          }`}
        >
          <PastelButterfly
            size={62}
            flapDuration="0.42s"
            effectsEnabled={effectsEnabled}
          />
        </div>
        <div
          className={`absolute top-[64%] left-0 z-[4] will-change-transform ${
            effectsEnabled ? 'animate-butterfly-fly-2' : 'left-[74%]'
          }`}
        >
          <PastelButterfly
            size={54}
            flapDuration="0.38s"
            effectsEnabled={effectsEnabled}
          />
        </div>
        <div
          className={`absolute top-[22%] right-[16%] z-[4] will-change-transform ${
            effectsEnabled ? 'animate-butterfly-fly-3' : ''
          }`}
        >
          <PastelButterfly
            size={48}
            flapDuration="0.46s"
            effectsEnabled={effectsEnabled}
          />
        </div>
        <div
          className={`absolute bottom-[22%] left-[15%] z-[4] will-change-transform ${
            effectsEnabled ? 'animate-butterfly-fly-4' : ''
          }`}
        >
          <PastelButterfly
            size={52}
            flapDuration="0.4s"
            effectsEnabled={effectsEnabled}
          />
        </div>
        <div
          className={`absolute top-[46%] left-[10%] z-[4] will-change-transform ${
            effectsEnabled ? 'animate-butterfly-fly-3' : ''
          }`}
          style={{ animationDelay: '-4.2s' }}
        >
          <PastelButterfly
            size={36}
            flapDuration="0.35s"
            effectsEnabled={effectsEnabled}
          />
        </div>
        <div
          className={`absolute right-[10%] bottom-[34%] z-[4] will-change-transform ${
            effectsEnabled ? 'animate-butterfly-fly-4' : ''
          }`}
          style={{ animationDelay: '-2.1s' }}
        >
          <PastelButterfly
            size={40}
            flapDuration="0.37s"
            effectsEnabled={effectsEnabled}
          />
        </div>

        {/* Outlined white puffy stars on sides */}
        <svg
          viewBox="0 0 32 32"
          className={`absolute top-[52%] left-[10%] h-7 w-7 sm:h-8 sm:w-8 ${
            effectsEnabled ? 'animate-gacha-float' : ''
          }`}
        >
          <path
            d="M16 3L19.8 11.2L28.8 12.2L22 18.2L23.9 27L16 22.3L8.1 27L10 18.2L3.2 12.2L12.2 11.2Z"
            fill="#FFFFFF"
            stroke="#18181B"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
        <svg
          viewBox="0 0 40 40"
          className={`absolute right-[13%] bottom-[21%] h-12 w-12 sm:right-[16%] sm:h-16 sm:w-16 ${
            effectsEnabled ? 'animate-gacha-float-delayed' : ''
          }`}
        >
          <path
            d="M20 4L24.8 14.2L36 15.6L27.6 23.2L30 34.4L20 28.6L10 34.4L12.4 23.2L4 15.6L15.2 14.2Z"
            fill="#FFFFFF"
            stroke="#18181B"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Scrollable Inner Full-Height Layout */}
      <div className="relative z-10 flex min-h-full w-full flex-col justify-between p-4 sm:p-6">
        {/* Top Spacer Row */}
        <div className="min-h-4" aria-hidden="true" />

        {/* Center Hero Stage matching Reference Image */}
        <div className="relative mx-auto my-auto flex w-full max-w-xl flex-col items-center justify-center py-4 text-center sm:py-6">
          {/* Dreamy Y2K Puffy Cloud & Pastel Ribbon Crest Behind Left of Headline */}
          <svg
            aria-hidden="true"
            viewBox="0 0 180 180"
            fill="none"
            className={`pointer-events-none absolute top-[18%] left-[2%] h-40 w-40 drop-shadow-[3px_5px_0_rgba(147,197,253,0.55)] sm:left-[6%] sm:h-48 sm:w-48 ${
              effectsEnabled ? 'animate-charm-sway-slow' : ''
            }`}
          >
            {/* Fluffy pastel cloud body */}
            <path
              d="M36 122C21 122 12 110 14 96C15 84 25 75 37 74C41 56 57 44 76 46C91 47 104 56 109 70C121 67 135 74 139 87C143 101 134 117 119 121C114 122 46 122 36 122Z"
              fill="#FFFFFF"
              stroke="#18181B"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Soft sky-blue cloud highlight & underside */}
            <path
              d="M28 111C34 115 112 115 123 111"
              stroke="#BAE6FD"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            {/* Little pastel pink bow loop tucked on top-left of cloud */}
            <path
              d="M44 58C35 50 28 54 32 63C35 69 44 67 48 64C49 70 57 73 61 67C65 60 56 52 48 59Z"
              fill="#FBCFE8"
              stroke="#18181B"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="47" cy="62" r="3" fill="#F472B6" stroke="#18181B" strokeWidth="1.6" />
            {/* Tiny floating butter-yellow star */}
            <path
              d="M22 40L24.5 46L31 48L24.5 50L22 56L19.5 50L13 48L19.5 46Z"
              fill="#FEF08A"
              stroke="#18181B"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>

          {/* Cute Y2K Pastel Swirl Lollipop Accent on Lower Right */}
          <svg
            aria-hidden="true"
            viewBox="0 0 110 120"
            fill="none"
            className={`pointer-events-none absolute right-[1%] bottom-[1%] z-0 h-24 w-22 drop-shadow-[2px_4px_0_rgba(147,197,253,0.45)] sm:right-[4%] sm:bottom-[2%] sm:h-28 sm:w-24 ${
              effectsEnabled ? 'animate-charm-sway' : ''
            }`}
          >
            {/* Lollipop stick */}
            <rect
              x="51"
              y="64"
              width="7"
              height="44"
              rx="3.5"
              transform="rotate(24 54 86)"
              fill="#FFFFFF"
              stroke="#18181B"
              strokeWidth="2.2"
            />
            {/* Tiny pastel bow tied on stick */}
            <path
              d="M52 72C45 68 41 72 44 77C47 81 52 78 55 75C57 79 62 81 65 77C68 72 62 68 55 73Z"
              fill="#FBCFE8"
              stroke="#18181B"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Round pastel swirl lollipop head */}
            <circle
              cx="62"
              cy="44"
              r="24"
              fill="#DDD6FE"
              stroke="#18181B"
              strokeWidth="2.5"
            />
            {/* Creamy swirl inside lollipop */}
            <path
              d="M62 44C62 39 67 38 69 42C72 47 67 54 60 54C51 54 47 45 50 37C54 27 68 25 76 32"
              stroke="#FFFFFF"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d="M44 48C46 57 56 62 66 59"
              stroke="#FBCFE8"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {/* Glossy highlight */}
            <ellipse
              cx="53"
              cy="31"
              rx="6"
              ry="2.6"
              transform="rotate(-28 53 31)"
              fill="#FFFFFF"
              opacity="0.9"
            />
            {/* Tiny floating butter-yellow sparkle & mini heart */}
            <path
              d="M88 22L90 27L95 29L90 31L88 36L86 31L81 29L86 27Z"
              fill="#FEF08A"
              stroke="#18181B"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path
              d="M27 36C27 33 24 31 21.5 31C19.2 31 18 32.8 18 32.8C18 32.8 16.8 31 14.5 31C12 31 9 33 9 36C9 40 18 46 18 46C18 46 27 40 27 36Z"
              fill="#F9A8D4"
              stroke="#18181B"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>

          {/* Top-right small white black-outlined star next to headline */}
          <svg
            aria-hidden="true"
            viewBox="0 0 32 32"
            className={`pointer-events-none absolute top-[18%] right-[13%] h-7 w-7 sm:right-[16%] ${
              effectsEnabled ? 'animate-charm-sway' : ''
            }`}
          >
            <path
              d="M16 3L19.8 11.2L28.8 12.2L22 18.2L23.9 27L16 22.3L8.1 27L10 18.2L3.2 12.2L12.2 11.2Z"
              fill="#FFFFFF"
              stroke="#18181B"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </svg>

          {/* Centered Avatar Medallion */}
          <div className="relative z-20 mb-2 flex items-center justify-center">
            <div
              aria-hidden="true"
              className={`absolute -inset-3 rounded-full bg-gradient-to-tr from-[#FBCFE8]/75 via-[#FFFFFF]/80 to-[#BAE6FD]/75 blur-md ${
                effectsEnabled ? 'animate-halo-pulse' : ''
              }`}
            />
            <div className="relative flex h-24 w-24 items-center justify-center rounded-full border-[2.5px] border-[#18181B] bg-gradient-to-br from-[#FFE4F0] via-[#FFFFFF] to-[#DBEAFE] p-1.5 shadow-[0_10px_24px_rgba(30,64,175,0.22),3px_4px_0_#18181B] sm:h-28 sm:w-28">
              <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-[1.5px] border-[#18181B]/80 bg-gradient-to-b from-[#FFF5F8] to-[#EEF5FF]">
                {safeAvatar && !avatarError ? (
                  <img
                    src={safeAvatar}
                    alt="Avatar Ổ kẹo của Wyn"
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-[#A80D47]">
                    <Candy className="h-8 w-8 sm:h-9 sm:w-9" aria-hidden="true" />
                    <span className="mt-0.5 font-[family-name:var(--font-script)] text-xs text-[#6B5A92]">
                      Wyn
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Cute Glossy Y2K Wrapped Candy Peeking Above Headline */}
          <div
            aria-hidden="true"
            className={`relative z-20 -mt-5 -mb-4 translate-x-12 sm:-mt-6 sm:-mb-5 sm:translate-x-16 ${
              effectsEnabled ? 'animate-center-gem' : ''
            }`}
          >
            <svg
              viewBox="0 0 120 76"
              fill="none"
              className="h-16 w-24 drop-shadow-[0_4px_6px_rgba(24,24,27,0.2)] sm:h-20 sm:w-28"
            >
              {/* Left frilled wrapper */}
              <path
                d="M14 25L33 35L17 51L23 41L11 38L22 33Z"
                fill="#CBF7D8"
                stroke="#18181B"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {/* Right frilled wrapper */}
              <path
                d="M106 23L87 35L103 49L97 39L109 36L98 31Z"
                fill="#CBF7D8"
                stroke="#18181B"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {/* Wrapper tie bands */}
              <rect
                x="30"
                y="30"
                width="6"
                height="14"
                rx="3"
                transform="rotate(-8 33 37)"
                fill="#FEF08A"
                stroke="#18181B"
                strokeWidth="2.2"
              />
              <rect
                x="84"
                y="30"
                width="6"
                height="14"
                rx="3"
                transform="rotate(8 87 37)"
                fill="#FEF08A"
                stroke="#18181B"
                strokeWidth="2.2"
              />
              {/* Main candy body */}
              <rect
                x="35"
                y="17"
                width="50"
                height="38"
                rx="19"
                transform="rotate(-6 60 36)"
                fill="#F472B6"
                stroke="#18181B"
                strokeWidth="2.6"
              />
              {/* Creamy diagonal sugar stripes */}
              <path
                d="M47 20C45 30 48 43 52 52"
                stroke="#FFF1F7"
                strokeWidth="6.5"
                strokeLinecap="round"
              />
              <path
                d="M61 18C59 29 62 42 66 51"
                stroke="#FFF1F7"
                strokeWidth="6.5"
                strokeLinecap="round"
              />
              <path
                d="M75 18C73 28 75 39 78 48"
                stroke="#FBCFE8"
                strokeWidth="5"
                strokeLinecap="round"
              />
              {/* Glossy top shine */}
              <ellipse
                cx="51"
                cy="25"
                rx="10"
                ry="3.2"
                transform="rotate(-12 51 25)"
                fill="#FFFFFF"
                opacity="0.9"
              />
              <circle cx="67" cy="23.5" r="2.2" fill="#FFFFFF" opacity="0.9" />
              {/* Tiny sparkle next to candy */}
              <path
                d="M94 11L95.8 15.2L100 17L95.8 18.8L94 23L92.2 18.8L88 17L92.2 15.2Z"
                fill="#FEF08A"
                stroke="#18181B"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Main Retro Butter-Yellow Headline: VÔ LỰA KẸO NÒ */}
          <div className="relative z-10 px-2">
            <h1 className="py-1 text-4xl leading-[1.35] font-black tracking-tight text-[#FFF8B8] italic y2k-butter-title sm:text-6xl">
              VÔ LỰA KẸO NÒ
            </h1>
            <p className="mt-1 py-0.5 text-sm leading-relaxed font-black tracking-wider text-[#F48FB1] y2k-pink-sub sm:text-base">
              ♥ Ổ KẸO CỦA WYN
            </p>
          </div>

          {/* Glossy Mint-Green Pill Button -> Transforms smoothly into Interactive Chibi Loading Bar */}
          <div className="relative z-20 mt-4 flex min-h-[132px] w-full max-w-md flex-col items-center justify-end overflow-visible sm:min-h-[146px]">
            <img
              src="/assets/chibi_loader_runner.png"
              alt=""
              aria-hidden="true"
              decoding="async"
              fetchPriority="high"
              onError={() => setChibiError(true)}
              className="pointer-events-none absolute h-0 w-0 opacity-0"
            />
            {!isEntering ? (
              <button
                type="button"
                onClick={handleEnter}
                className="relative my-auto min-w-[230px] rounded-full border-[1.5px] border-[#18181B] bg-gradient-to-b from-[#FFFFFF] via-[#CBF7D8] to-[#7BE09C] px-12 py-2.5 text-base font-extrabold tracking-wide text-[#18181B] shadow-[0_6px_18px_rgba(30,64,175,0.22)] transition-all hover:scale-[1.03] hover:brightness-105 active:translate-y-0.5 sm:min-w-[270px] sm:py-3 sm:text-lg"
              >
                Vô ổ
              </button>
            ) : (
              <div
                role="progressbar"
                aria-label="Đang tải vào Ổ kẹo của Wyn"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={roundedProgress}
                className="w-full overflow-visible px-2"
              >
                {/* Track + Chibi Runner */}
                <div className="relative h-6 w-full rounded-full border-[2px] border-[#18181B] bg-white/85 p-1 shadow-[0_8px_20px_rgba(30,64,175,0.24),3px_4px_0_#18181B] backdrop-blur-xs dark:bg-[#192440]/90">
                  {/* Running background-removed chibi clamped cleanly over the progress track */}
                  <div
                    style={{
                      left: `calc(28px + (100% - 56px) * ${(enterProgress / 100).toFixed(4)})`,
                    }}
                    className="pointer-events-none absolute bottom-[calc(100%-2px)] z-30 -translate-x-1/2 select-none"
                  >
                    <div
                      className={`relative flex h-20 w-20 items-end justify-center sm:h-24 sm:w-24 ${
                        effectsEnabled ? 'animate-chibi-trot motion-reduce:animate-none' : ''
                      }`}
                    >
                      {!chibiError ? (
                        <img
                          src="/assets/chibi_loader_runner.png"
                          alt=""
                          decoding="async"
                          onError={() => setChibiError(true)}
                          className="h-full w-full object-contain drop-shadow-[0_4px_8px_rgba(30,58,138,0.28)]"
                        />
                      ) : (
                        <span className="mb-1 flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#18181B] bg-[#FFE4F0] text-[#A80D47] shadow-[2px_2px_0_#18181B]">
                          <Candy className="h-5 w-5" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Progress capsule fill */}
                  <div className="relative h-full w-full overflow-hidden rounded-full bg-[#E2EEFF]/75 dark:bg-[#24345C]">
                    <div
                      style={{
                        width: `${enterProgress}%`,
                      }}
                      className="relative h-full rounded-full bg-gradient-to-r from-[#7BE09C] via-[#93C5FD] to-[#F9A8D4]"
                    >
                      <div className="absolute inset-x-1 top-0.5 h-1 rounded-full bg-white/65" />
                    </div>
                  </div>
                </div>

                {/* Loading status caption + percentage */}
                <div className="mt-2.5 flex items-center justify-between gap-2 px-1 text-xs font-bold text-[#1E3A8A] dark:text-[#E0F2FE]">
                  <span className="truncate drop-shadow-[0_1px_2px_rgba(255,255,255,0.75)] dark:drop-shadow-none">
                    {loadingStatusText}
                  </span>
                  <span className="shrink-0 rounded-md border border-[#18181B] bg-[#FFF8B8] px-2 py-0.5 font-mono text-[11px] font-extrabold tabular-nums text-[#18181B] shadow-[2px_2px_0_#18181B]">
                    {roundedProgress}%
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Row */}
        <div className="flex items-center justify-between pt-2">
          <span className="font-mono text-[11px] font-bold text-[#1E3A8A]/75 tabular-nums dark:text-[#BAE6FD]/80">
            {isEntering ? `Loading · ${roundedProgress}%` : 'Ready · Nhấn Vô ổ'}
          </span>

          <div className="flex items-center gap-1.5">
            <div aria-hidden="true" className="flex items-center gap-1">
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className={`block h-3 w-1.5 -skew-x-[24deg] transition-colors ${
                    !isEntering || i < Math.ceil((roundedProgress / 100) * 5)
                      ? 'bg-white shadow-xs'
                      : 'bg-white/40'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
