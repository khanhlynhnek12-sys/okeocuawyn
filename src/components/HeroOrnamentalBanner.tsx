import { ReactNode, useEffect, useId, useState } from 'react';
import { Candy } from 'lucide-react';
import {
  isVideoMediaUrl,
  sanitizeImageSrc,
  sanitizeMediaSrc,
} from '../types/character';
import { DARK_MODE_FRAME_BG_URL } from '../types/theme';
import { AnimatedFlowerBackdrop } from './AnimatedFlowerBackdrop';

interface HeroOrnamentalBannerProps {
  children: ReactNode;
  avatarUrl?: string;
  frameBgUrl?: string;
  frameBgOpacity?: number;
  effectsEnabled?: boolean;
  isDarkMode?: boolean;
}

export function HeroOrnamentalBanner({
  children,
  avatarUrl = '',
  frameBgUrl = '',
  frameBgOpacity = 0.85,
  effectsEnabled = true,
  isDarkMode = false,
}: HeroOrnamentalBannerProps) {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');
  const modeKey = isDarkMode ? `d-${uid}` : `l-${uid}`;
  const safeAvatar = sanitizeImageSrc(avatarUrl);
  const effectiveFrameBgUrl = isDarkMode ? DARK_MODE_FRAME_BG_URL : frameBgUrl;
  const safeFrameBg = sanitizeMediaSrc(effectiveFrameBgUrl);
  const isVideoFrame = Boolean(safeFrameBg && isVideoMediaUrl(safeFrameBg));
  const [frameBgError, setFrameBgError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setFrameBgError(false);
  }, [safeFrameBg]);

  useEffect(() => {
    setAvatarError(false);
  }, [safeAvatar]);

  const strokePrimary = isDarkMode ? '#A84863' : '#85A1D0';
  const strokeCord = isDarkMode ? '#9E3E59' : '#9AB3DC';
  const strokePearl = isDarkMode ? '#9A405A' : '#8EA8D5';
  const strokeHeart = isDarkMode ? '#B85470' : '#8A9BCE';
  const strokeWing = isDarkMode ? '#B4506C' : '#97ACD9';
  const wingFillUpper = isDarkMode ? '#2F111C' : '#F4F7FF';
  const wingFillLower = isDarkMode ? '#240B14' : '#EEF3FF';

  return (
    <div className="relative mx-auto max-w-4xl pt-3 pb-10 sm:pt-4 sm:pb-12">
      {/* Main Hero Frame */}
      <div className="relative rounded-[22px] border-2 border-[#A7BFE6] bg-gradient-to-b from-[#FFFFFF] via-[#F7FAFF] to-[#EAF2FE] shadow-[0_10px_28px_-14px_rgba(120,148,200,0.35)] dark:border-[#7B283F] dark:from-[#211017] dark:via-[#190C12] dark:to-[#12080D] dark:shadow-[0_14px_34px_-14px_rgba(0,0,0,0.72)]">
        {/* Inner hairline border & soft ambient glow or custom frame background */}
        <div className="pointer-events-none absolute inset-[4px] overflow-hidden rounded-[17px] border border-[#D4E2FA] dark:border-[#5C1F32]">
          {safeFrameBg && !frameBgError ? (
            <>
              {isVideoFrame ? (
                <video
                  src={safeFrameBg}
                  autoPlay
                  loop
                  muted
                  playsInline
                  disablePictureInPicture
                  onError={() => setFrameBgError(true)}
                  style={{ opacity: frameBgOpacity }}
                  className="h-full w-full object-cover"
                />
              ) : (
                <img
                  src={safeFrameBg}
                  alt=""
                  referrerPolicy="no-referrer"
                  onError={() => setFrameBgError(true)}
                  style={{ opacity: frameBgOpacity }}
                  className={`h-full w-full object-cover will-change-transform motion-reduce:animate-none ${
                    effectsEnabled ? 'animate-frame-flower-sway' : ''
                  }`}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-white/75 via-white/50 to-white/25 dark:from-[#12080D]/82 dark:via-[#14090F]/55 dark:to-[#12080D]/32" />
            </>
          ) : (
            <>
              <div className="absolute -bottom-10 -left-8 h-36 w-56 rounded-full bg-[#DCE9FE]/70 blur-2xl dark:bg-[#6E162F]/40" />
              <div className="absolute -right-6 -bottom-8 h-40 w-64 rounded-full bg-[#DCE7FD]/65 blur-2xl dark:bg-[#4E1025]/35" />
              <div className="absolute top-0 left-1/2 h-20 w-72 -translate-x-1/2 rounded-full bg-white/85 blur-xl dark:bg-[#5E1A30]/30" />
              <AnimatedFlowerBackdrop variant="frame" enabled={effectsEnabled} />
            </>
          )}
        </div>

        {/* Top-Center Heart Jewel + Pearl Bead Garlands */}
        <div className="pointer-events-none absolute -top-3 left-1/2 z-20 w-[72%] max-w-[460px] -translate-x-1/2">
          <svg
            viewBox="0 0 660 72"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="h-auto w-full overflow-visible drop-shadow-[0_2px_6px_rgba(145,185,245,0.45)] dark:drop-shadow-[0_2px_10px_rgba(190,45,88,0.5)]"
          >
            <defs>
              <linearGradient id={`centerHeartGem-${modeKey}`} x1="330" y1="8" x2="330" y2="48" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isDarkMode ? '#FDA4AF' : '#D7EEFF'} />
                <stop offset="48%" stopColor={isDarkMode ? '#BE184B' : '#7BB3F7'} />
                <stop offset="100%" stopColor={isDarkMode ? '#590A1F' : '#4F89DB'} />
              </linearGradient>
              <radialGradient id={`pearlBead-${modeKey}`} cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor={isDarkMode ? '#FFF1F4' : '#FFFFFF'} />
                <stop offset="65%" stopColor={isDarkMode ? '#E5BAC6' : '#E6EEFA'} />
                <stop offset="100%" stopColor={isDarkMode ? '#93415A' : '#B8CBEB'} />
              </radialGradient>
            </defs>

            <g
              style={{ transformOrigin: '170px 24px' }}
              className={effectsEnabled ? 'animate-garland-left' : ''}
            >
              <path
                d="M36 22C115 58 215 58 302 26"
                stroke={strokeCord}
                strokeWidth="1.5"
                strokeDasharray="1 6"
                strokeLinecap="round"
              />
              {[
                [48, 27, 3.8], [68, 34, 4.2], [90, 40, 4], [114, 45, 4.4],
                [138, 48, 4], [164, 49, 4.5], [190, 48, 4.2], [216, 45, 4.4],
                [242, 41, 4], [266, 36, 4.2], [288, 30, 3.8],
              ].map(([cx, cy, r], i) => (
                <circle
                  key={`lp-${i}`}
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={`url(#pearlBead-${modeKey})`}
                  stroke={strokePearl}
                  strokeWidth="1"
                  style={{
                    transformOrigin: `${cx}px ${cy}px`,
                    animationDelay: effectsEnabled ? `${i * 0.18}s` : undefined,
                  }}
                  className={effectsEnabled ? 'animate-garland-bead' : ''}
                />
              ))}
            </g>

            <g
              style={{ transformOrigin: '490px 24px' }}
              className={effectsEnabled ? 'animate-garland-right' : ''}
            >
              <path
                d="M624 22C545 58 445 58 358 26"
                stroke={strokeCord}
                strokeWidth="1.5"
                strokeDasharray="1 6"
                strokeLinecap="round"
              />
              {[
                [612, 27, 3.8], [592, 34, 4.2], [570, 40, 4], [546, 45, 4.4],
                [522, 48, 4], [496, 49, 4.5], [470, 48, 4.2], [444, 45, 4.4],
                [418, 41, 4], [394, 36, 4.2], [372, 30, 3.8],
              ].map(([cx, cy, r], i) => (
                <circle
                  key={`rp-${i}`}
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={`url(#pearlBead-${modeKey})`}
                  stroke={strokePearl}
                  strokeWidth="1"
                  style={{
                    transformOrigin: `${cx}px ${cy}px`,
                    animationDelay: effectsEnabled ? `${i * 0.18 + 0.25}s` : undefined,
                  }}
                  className={effectsEnabled ? 'animate-garland-bead' : ''}
                />
              ))}
            </g>

            <g
              style={{ transformOrigin: '330px 22px' }}
              className={effectsEnabled ? 'animate-center-gem' : ''}
            >
              <path
                d="M304 22C292 14 282 18 286 28C290 34 298 34 306 28Z"
                fill={wingFillUpper}
                stroke={strokeHeart}
                strokeWidth="1.4"
                style={{ transformOrigin: '306px 26px' }}
                className={effectsEnabled ? 'animate-wing-flap-left' : ''}
              />
              <path
                d="M356 22C368 14 378 18 374 28C370 34 362 34 354 28Z"
                fill={wingFillUpper}
                stroke={strokeHeart}
                strokeWidth="1.4"
                style={{ transformOrigin: '354px 26px' }}
                className={effectsEnabled ? 'animate-wing-flap-right' : ''}
              />

              <path
                d="M330 47C330 47 306 32 306 18C306 10 313 5 321 5C326 5 329 8 330 11C331 8 334 5 339 5C347 5 354 10 354 18C354 32 330 47 330 47Z"
                fill={isDarkMode ? '#2B0D18' : '#F5F8FF'}
                stroke={isDarkMode ? '#B85470' : '#86A1D1'}
                strokeWidth="2"
              />
              <path
                d="M330 41C330 41 312 29 312 19C312 13.5 316.5 10 321.5 10C325.5 10 328.5 12.5 330 15.5C331.5 12.5 334.5 10 338.5 10C343.5 10 348 13.5 348 19C348 29 330 41 330 41Z"
                fill={`url(#centerHeartGem-${modeKey})`}
                stroke={isDarkMode ? '#E4A8BA' : '#7A97CB'}
                strokeWidth="1.2"
              />
              <path d="M318 15L324 19L321 26" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.5" strokeLinecap="round" />
            </g>
          </svg>
        </div>

        {/* Top-Left Draped Satin Ribbon + Heart-Cloud & Tassel */}
        <div className="pointer-events-none absolute -top-3.5 -left-2 z-20 w-20 sm:-top-4 sm:-left-3 sm:w-28">
          <svg
            viewBox="0 0 170 210"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="h-auto w-full overflow-visible"
          >
            <defs>
              <linearGradient id={`leftRibbon-${modeKey}`} x1="10" y1="10" x2="150" y2="90" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isDarkMode ? '#921D3A' : '#EFF5FF'} />
                <stop offset="55%" stopColor={isDarkMode ? '#5E0F23' : '#C7DBFA'} />
                <stop offset="100%" stopColor={isDarkMode ? '#2C0510' : '#9EBCEB'} />
              </linearGradient>
              <linearGradient id={`cloudHeart-${modeKey}`} x1="16" y1="26" x2="94" y2="92" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isDarkMode ? '#B4264C' : '#FFE1F0'} />
                <stop offset="45%" stopColor={isDarkMode ? '#7C132D' : '#FFF4D6'} />
                <stop offset="78%" stopColor={isDarkMode ? '#560A1D' : '#D8F3FF'} />
                <stop offset="100%" stopColor={isDarkMode ? '#380512' : '#DCCBFF'} />
              </linearGradient>
              <linearGradient id={`tasselGrad-${modeKey}`} x1="56" y1="128" x2="56" y2="195" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isDarkMode ? '#841835' : '#E4D6FF'} />
                <stop offset="60%" stopColor={isDarkMode ? '#560D21' : '#F8D8EA'} />
                <stop offset="100%" stopColor={isDarkMode ? '#2C0611' : '#CFE6FF'} />
              </linearGradient>
            </defs>

            <path
              d="M42 36C66 10 112 8 154 24C132 34 102 44 74 44C58 44 48 40 42 36Z"
              fill={`url(#leftRibbon-${modeKey})`}
              stroke={strokePrimary}
              strokeWidth="1.8"
              style={{ transformOrigin: '48px 36px' }}
              className={effectsEnabled ? 'animate-leaf-flutter-a' : ''}
            />
            <path
              d="M32 48C14 78 6 108 16 132C28 118 40 94 46 66Z"
              fill={`url(#leftRibbon-${modeKey})`}
              stroke={strokePrimary}
              strokeWidth="1.8"
              style={{ transformOrigin: '38px 56px' }}
              className={effectsEnabled ? 'animate-leaf-flutter-b' : ''}
            />

            <circle
              cx="56"
              cy="24"
              r="3"
              fill={isDarkMode ? '#EAD5DF' : '#DDE9FD'}
              stroke={strokePrimary}
              strokeWidth="1.2"
            />

            <g
              style={{ transformOrigin: '56px 24px' }}
              className={effectsEnabled ? 'animate-charm-sway' : ''}
            >
              <g
                style={{ transformOrigin: '56px 92px' }}
                className={effectsEnabled ? 'animate-tassel-sway' : ''}
              >
                <line x1="56" y1="88" x2="56" y2="134" stroke={strokePrimary} strokeWidth="1.6" />
                <circle cx="56" cy="106" r="7" fill={isDarkMode ? '#431121' : '#E6F2FF'} stroke={strokePrimary} strokeWidth="1.5" />
                <circle cx="54" cy="104" r="2" fill={isDarkMode ? '#FBCFE8' : '#FFFFFF'} />
                <circle cx="56" cy="121" r="4.5" fill={isDarkMode ? '#E7CCD6' : '#D5F1F7'} stroke={strokePrimary} strokeWidth="1.3" />
                <path
                  d="M56 131L42 192C50 198 62 198 70 192L56 131Z"
                  fill={`url(#tasselGrad-${modeKey})`}
                  stroke={strokePrimary}
                  strokeWidth="1.5"
                />
                <circle cx="56" cy="132" r="4" fill={isDarkMode ? '#EED7E0' : '#F6E9FF'} stroke={strokePrimary} strokeWidth="1.3" />
              </g>

              <path
                d="M56 94C56 94 20 82 16 56C13 40 24 28 38 30C47 31 53 38 56 44C59 38 65 31 74 30C88 28 99 40 96 56C92 82 56 94 56 94Z"
                fill={`url(#cloudHeart-${modeKey})`}
                stroke={isDarkMode ? '#E5C6D1' : '#8A9BCE'}
                strokeWidth="2"
              />
              <path
                d="M32 45C36 41 42 41 45 45"
                stroke="#FFFFFF"
                strokeOpacity={isDarkMode ? '0.6' : '0.85'}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </g>
          </svg>
        </div>

        {/* Top-Right Draped Satin Ribbon + Butterfly & Crystal Drops */}
        <div className="pointer-events-none absolute -top-3.5 -right-2 z-20 w-22 sm:-top-4 sm:-right-3 sm:w-32">
          <svg
            viewBox="0 0 180 220"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="h-auto w-full overflow-visible"
          >
            <defs>
              <linearGradient id={`rightRibbon-${modeKey}`} x1="16" y1="20" x2="165" y2="120" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isDarkMode ? '#921D3A' : '#EFF5FF'} />
                <stop offset="55%" stopColor={isDarkMode ? '#5E0F23' : '#C7DBFA'} />
                <stop offset="100%" stopColor={isDarkMode ? '#2C0510' : '#9EBCEB'} />
              </linearGradient>
              <linearGradient id={`wingIridescent-${modeKey}`} x1="40" y1="25" x2="155" y2="115" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isDarkMode ? '#F6E5EB' : '#FFF7DB'} />
                <stop offset="38%" stopColor={isDarkMode ? '#C26E87' : '#FFE5F2'} />
                <stop offset="72%" stopColor={isDarkMode ? '#741C36' : '#DDF4FF'} />
                <stop offset="100%" stopColor={isDarkMode ? '#3B0C1B' : '#E4D8FF'} />
              </linearGradient>
            </defs>

            <path
              d="M12 24C56 8 106 12 134 38C118 44 86 44 58 38C36 33 22 28 12 24Z"
              fill={`url(#rightRibbon-${modeKey})`}
              stroke={strokePrimary}
              strokeWidth="1.8"
              style={{ transformOrigin: '126px 36px' }}
              className={effectsEnabled ? 'animate-leaf-flutter-b' : ''}
            />
            <path
              d="M140 62C154 88 164 126 146 154C138 134 134 108 130 78Z"
              fill={`url(#rightRibbon-${modeKey})`}
              stroke={strokePrimary}
              strokeWidth="1.8"
              style={{ transformOrigin: '136px 68px' }}
              className={effectsEnabled ? 'animate-leaf-flutter-a' : ''}
            />

            <g
              style={{ transformOrigin: '115px 65px' }}
              className={effectsEnabled ? 'animate-butterfly-sway' : ''}
            >
              <g
                style={{ transformOrigin: '94px 84px' }}
                className={effectsEnabled ? 'animate-charm-sway-slow' : ''}
              >
                <line x1="94" y1="84" x2="94" y2="156" stroke={strokePrimary} strokeWidth="1.4" />
                <circle cx="94" cy="112" r="3.5" fill={isDarkMode ? '#EAD2DC' : '#E8F4FF'} stroke={strokePrimary} strokeWidth="1.2" />
                <path d="M94 148L86 172C86 178 102 178 102 172L94 148Z" fill={isDarkMode ? '#6B132C' : '#E4EEFF'} stroke={strokePrimary} strokeWidth="1.4" />
              </g>

              <g
                style={{ transformOrigin: '115px 88px' }}
                className={effectsEnabled ? 'animate-tassel-sway' : ''}
              >
                <line x1="115" y1="88" x2="115" y2="178" stroke={strokePrimary} strokeWidth="1.5" />
                <path d="M115 112L120 119L115 126L110 119Z" fill={isDarkMode ? '#F4D4DF' : '#EAF7FF'} stroke={strokePrimary} strokeWidth="1.2" />
                <circle cx="115" cy="142" r="4" fill={isDarkMode ? '#E5BAC6' : '#FFF2FA'} stroke={strokePrimary} strokeWidth="1.2" />
                <path d="M115 162L104 196C104 204 126 204 126 196L115 162Z" fill={isDarkMode ? '#8E1B3A' : '#F4DBEE'} stroke={strokeHeart} strokeWidth="1.5" />
              </g>

              <g
                style={{ transformOrigin: '136px 84px' }}
                className={effectsEnabled ? 'animate-charm-sway' : ''}
              >
                <line x1="136" y1="84" x2="136" y2="152" stroke={strokePrimary} strokeWidth="1.4" />
                <circle cx="136" cy="115" r="3.5" fill={isDarkMode ? '#EAD2DC' : '#EAF7FF'} stroke={strokePrimary} strokeWidth="1.2" />
                <path d="M136 144L129 168C129 174 143 174 143 168L136 144Z" fill={isDarkMode ? '#520E21' : '#E4D9FF'} stroke={strokePrimary} strokeWidth="1.4" />
              </g>

              <path
                d="M113 56C94 34 62 20 52 34C44 46 66 72 98 68Z"
                fill={`url(#wingIridescent-${modeKey})`}
                stroke={isDarkMode ? '#D8A3B5' : '#8A9BCE'}
                strokeWidth="1.8"
              />
              <path
                d="M117 56C136 34 168 20 176 34C182 46 162 72 130 68Z"
                fill={`url(#wingIridescent-${modeKey})`}
                stroke={isDarkMode ? '#D8A3B5' : '#8A9BCE'}
                strokeWidth="1.8"
              />
              <path
                d="M112 64C88 68 68 86 78 98C86 106 104 92 112 76Z"
                fill={`url(#wingIridescent-${modeKey})`}
                stroke={isDarkMode ? '#D8A3B5' : '#8A9BCE'}
                strokeWidth="1.8"
              />
              <path
                d="M118 64C142 68 162 86 152 98C144 106 126 92 118 76Z"
                fill={`url(#wingIridescent-${modeKey})`}
                stroke={isDarkMode ? '#D8A3B5' : '#8A9BCE'}
                strokeWidth="1.8"
              />
              <ellipse
                cx="115"
                cy="65"
                rx="4.5"
                ry="15"
                fill={isDarkMode ? '#3E1120' : '#E3ECFD'}
                stroke={isDarkMode ? '#D498AC' : '#7E97C7'}
                strokeWidth="1.5"
              />
              <path d="M113 51C108 43 102 41 99 42" stroke={isDarkMode ? '#D498AC' : '#7E97C7'} strokeWidth="1.3" strokeLinecap="round" />
              <path d="M117 51C122 43 128 41 131 42" stroke={isDarkMode ? '#D498AC' : '#7E97C7'} strokeWidth="1.3" strokeLinecap="round" />
            </g>
          </svg>
        </div>

        {/* Bottom-Right Sweeping Satin Ribbon + Heart */}
        <div className="pointer-events-none absolute right-0 -bottom-2 z-20 w-40 sm:w-52">
          <svg
            viewBox="0 0 280 70"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="h-auto w-full overflow-visible"
          >
            <defs>
              <linearGradient id={`bottomRightRibbon-${modeKey}`} x1="20" y1="50" x2="265" y2="10" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isDarkMode ? '#8B1A36' : '#D8E7FE'} />
                <stop offset="55%" stopColor={isDarkMode ? '#5B0F23' : '#B8D0FA'} />
                <stop offset="100%" stopColor={isDarkMode ? '#2D0611' : '#94B5EC'} />
              </linearGradient>
            </defs>
            <path
              d="M14 54C78 52 142 36 188 18C214 8 242 10 264 26C236 44 196 58 142 60C88 62 44 58 14 54Z"
              fill={`url(#bottomRightRibbon-${modeKey})`}
              stroke={strokePrimary}
              strokeWidth="1.7"
              style={{ transformOrigin: '24px 55px' }}
              className={effectsEnabled ? 'animate-leaf-flutter-a' : ''}
            />
            <g
              style={{
                transformOrigin: '162px 38px',
                animationDelay: effectsEnabled ? '-0.6s' : undefined,
              }}
              className={effectsEnabled ? 'animate-center-gem' : ''}
            >
              <path
                d="M162 42C162 42 149 34 149 26C149 21.5 152.5 18 157 18C159.8 18 161.5 19.6 162 21.4C162.5 19.6 164.2 18 167 18C171.5 18 175 21.5 175 26C175 34 162 42 162 42Z"
                fill={isDarkMode ? '#9E173B' : '#FBC8DC'}
                stroke={isDarkMode ? '#F2B8C9' : '#B2849A'}
                strokeWidth="1.5"
              />
              <path d="M153 24C154 22 156 21.5 158 22" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
            </g>
          </svg>
        </div>

        {/* Interior Decorative Sparkles & Planet */}
        <div className="pointer-events-none absolute top-10 right-28 hidden sm:block">
          <svg width="20" height="20" viewBox="0 0 26 26" fill="none" aria-hidden="true">
            <path
              d="M13 1L15.6 10.4L25 13L15.6 15.6L13 25L10.4 15.6L1 13L10.4 10.4L13 1Z"
              fill={isDarkMode ? '#FFD8E6' : '#D4ECFF'}
              stroke={isDarkMode ? '#B85C78' : '#84A2D4'}
              strokeWidth="1.2"
            />
          </svg>
        </div>
        <div className="pointer-events-none absolute bottom-4 left-32 hidden sm:flex items-center gap-2">
          <svg width="26" height="18" viewBox="0 0 34 24" fill="none" aria-hidden="true">
            <circle
              cx="17"
              cy="12"
              r="8"
              fill={isDarkMode ? '#8F1D3A' : '#D9C6FF'}
              stroke={isDarkMode ? '#E098AE' : '#8C89C8'}
              strokeWidth="1.3"
            />
            <ellipse
              cx="17"
              cy="12"
              rx="15"
              ry="4.2"
              transform="rotate(-18 17 12)"
              stroke={isDarkMode ? '#E098AE' : '#8C89C8'}
              strokeWidth="1.3"
            />
          </svg>
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M8 1L9.6 6.4L15 8L9.6 9.6L8 15L6.4 9.6L1 8L6.4 6.4L8 1Z"
              fill={isDarkMode ? '#FDE68A' : '#FFF3B8'}
              stroke={isDarkMode ? '#C58F4B' : '#BCA56A'}
              strokeWidth="1"
            />
          </svg>
        </div>

        {/* Compact Hero Content Area */}
        <div className="relative z-10 px-6 pt-8 pb-20 sm:pl-44 sm:pr-24 sm:py-7">
          {children}
        </div>
      </div>

      {/* Bottom-Left Winged Circular Frame */}
      <div className="pointer-events-none absolute bottom-0 left-2 z-30 sm:left-4">
        <div className="relative flex h-28 w-28 items-center justify-center sm:h-36 sm:w-36">
          <svg
            viewBox="0 0 180 180"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full overflow-visible drop-shadow-[0_4px_10px_rgba(130,145,195,0.3)] dark:drop-shadow-[0_4px_14px_rgba(145,25,60,0.45)]"
          >
            <defs>
              <linearGradient id={`circleFrameRing-${modeKey}`} x1="20" y1="20" x2="160" y2="160" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isDarkMode ? '#6B1F35' : '#FFFFFF'} />
                <stop offset="50%" stopColor={isDarkMode ? '#3D0F1E' : '#E4ECFF'} />
                <stop offset="100%" stopColor={isDarkMode ? '#1F0710' : '#C9D7FA'} />
              </linearGradient>
              <radialGradient id={`circleInterior-${modeKey}`} cx="45%" cy="35%" r="65%">
                <stop offset="0%" stopColor={isDarkMode ? '#3B1322' : '#FFFFFF'} />
                <stop offset="65%" stopColor={isDarkMode ? '#240B15' : '#F5EEFF'} />
                <stop offset="100%" stopColor={isDarkMode ? '#14050B' : '#E2EBFF'} />
              </radialGradient>
              <linearGradient id={`wingGradL-${modeKey}`} x1="36" y1="78" x2="-4" y2="54" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isDarkMode ? '#6E1B34' : '#FFFFFF'} />
                <stop offset="55%" stopColor={isDarkMode ? '#3E0D1D' : '#EAF2FF'} />
                <stop offset="100%" stopColor={isDarkMode ? '#220610' : '#D0E0FA'} />
              </linearGradient>
              <linearGradient id={`wingGradR-${modeKey}`} x1="144" y1="78" x2="184" y2="54" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={isDarkMode ? '#6E1B34' : '#FFFFFF'} />
                <stop offset="55%" stopColor={isDarkMode ? '#3E0D1D' : '#EAF2FF'} />
                <stop offset="100%" stopColor={isDarkMode ? '#220610' : '#D0E0FA'} />
              </linearGradient>
            </defs>

            {/* Left Layered Feathered Wing */}
            <g
              style={{ transformOrigin: '36px 86px' }}
              className={effectsEnabled ? 'animate-wing-flap-left' : ''}
            >
              {/* Lower tertiary feather */}
              <path
                d="M36 92C22 92 10 95 6 105C14 114 27 110 40 104Z"
                fill={wingFillLower}
                stroke={strokeWing}
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              {/* Middle secondary feather */}
              <path
                d="M35 84C18 81 2 76 -4 62C-7 76 4 89 36 94Z"
                fill={`url(#wingGradL-${modeKey})`}
                stroke={strokeWing}
                strokeWidth="1.45"
                strokeLinejoin="round"
              />
              {/* Upper sweeping primary feather */}
              <path
                d="M38 77C23 64 11 45 -3 32C-10 49 4 71 36 85Z"
                fill={`url(#wingGradL-${modeKey})`}
                stroke={strokeWing}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              {/* Fine inner feather quill highlights */}
              <path
                d="M32 78C20 67 11 53 3 41M32 87C20 84 10 79 3 72M33 96C23 96 16 99 12 104"
                stroke={isDarkMode ? '#F4A8BF' : '#FFFFFF'}
                strokeOpacity={isDarkMode ? '0.55' : '0.85'}
                strokeWidth="1.15"
                strokeLinecap="round"
              />
            </g>

            {/* Right Layered Feathered Wing */}
            <g
              style={{ transformOrigin: '144px 86px' }}
              className={effectsEnabled ? 'animate-wing-flap-right' : ''}
            >
              {/* Lower tertiary feather */}
              <path
                d="M144 92C158 92 170 95 174 105C166 114 153 110 140 104Z"
                fill={wingFillLower}
                stroke={strokeWing}
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              {/* Middle secondary feather */}
              <path
                d="M145 84C162 81 178 76 184 62C187 76 176 89 144 94Z"
                fill={`url(#wingGradR-${modeKey})`}
                stroke={strokeWing}
                strokeWidth="1.45"
                strokeLinejoin="round"
              />
              {/* Upper sweeping primary feather */}
              <path
                d="M142 77C157 64 169 45 183 32C190 49 176 71 144 85Z"
                fill={`url(#wingGradR-${modeKey})`}
                stroke={strokeWing}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              {/* Fine inner feather quill highlights */}
              <path
                d="M148 78C160 67 169 53 177 41M148 87C160 84 170 79 177 72M147 96C157 96 164 99 168 104"
                stroke={isDarkMode ? '#F4A8BF' : '#FFFFFF'}
                strokeOpacity={isDarkMode ? '0.55' : '0.85'}
                strokeWidth="1.15"
                strokeLinecap="round"
              />
            </g>

            <circle
              cx="90"
              cy="90"
              r="60"
              fill={`url(#circleFrameRing-${modeKey})`}
              stroke={isDarkMode ? '#B4506C' : '#95ABD8'}
              strokeWidth="2.5"
            />
            <circle
              cx="90"
              cy="90"
              r="52"
              fill={`url(#circleInterior-${modeKey})`}
              stroke={isDarkMode ? '#87354D' : '#B8C9EC'}
              strokeWidth="1.5"
            />

            {[
              [90, 26],
              [90, 154],
              [30, 90],
              [150, 90],
            ].map(([x, y], idx) => (
              <path
                key={`star-${idx}`}
                d={`M${x} ${y - 8}L${x + 2.2} ${y - 2.2}L${x + 8} ${y}L${x + 2.2} ${y + 2.2}L${x} ${y + 8}L${x - 2.2} ${y + 2.2}L${x - 8} ${y}L${x - 2.2} ${y - 2.2}Z`}
                fill={isDarkMode ? '#FFE4ED' : '#FFFFFF'}
                stroke={isDarkMode ? '#B4506C' : '#8FA7D7'}
                strokeWidth="1.3"
              />
            ))}
          </svg>

          <div className="relative z-10 flex h-[64px] w-[64px] flex-col items-center justify-center overflow-hidden rounded-full sm:h-[82px] sm:w-[82px]">
            {safeAvatar && !avatarError ? (
              <img
                src={safeAvatar}
                alt="Ảnh đại diện Ổ kẹo của Wyn"
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <>
                <Candy
                  className="h-7 w-7 text-[#A80D47] dark:text-[#FDA4AF] sm:h-8 sm:w-8"
                  aria-hidden="true"
                />
                <span className="mt-0.5 font-[family-name:var(--font-script)] text-xs text-[#6B5A92] dark:text-[#FBCFE8] sm:text-sm">
                  Wyn
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
