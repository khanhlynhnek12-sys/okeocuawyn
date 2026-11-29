import { ReactNode, useEffect, useState } from 'react';
import { Candy } from 'lucide-react';
import {
  isVideoMediaUrl,
  sanitizeImageSrc,
  sanitizeMediaSrc,
} from '../types/character';
import { AnimatedFlowerBackdrop } from './AnimatedFlowerBackdrop';

interface HeroOrnamentalBannerProps {
  children: ReactNode;
  avatarUrl?: string;
  frameBgUrl?: string;
  frameBgOpacity?: number;
  effectsEnabled?: boolean;
}

export function HeroOrnamentalBanner({
  children,
  avatarUrl = '',
  frameBgUrl = '',
  frameBgOpacity = 0.85,
  effectsEnabled = true,
}: HeroOrnamentalBannerProps) {
  const safeAvatar = sanitizeImageSrc(avatarUrl);
  const safeFrameBg = sanitizeMediaSrc(frameBgUrl);
  const isVideoFrame = Boolean(safeFrameBg && isVideoMediaUrl(safeFrameBg));
  const [frameBgError, setFrameBgError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setFrameBgError(false);
  }, [safeFrameBg]);

  useEffect(() => {
    setAvatarError(false);
  }, [safeAvatar]);

  return (
    <div className="relative mx-auto max-w-4xl pt-3 pb-10 sm:pt-4 sm:pb-12">
      {/* Main Hero Frame (compact proportions matching Image 2) */}
      <div className="relative rounded-[22px] border-2 border-[#A7BFE6] bg-gradient-to-b from-[#FFFFFF] via-[#F7FAFF] to-[#EAF2FE] shadow-[0_10px_28px_-14px_rgba(120,148,200,0.35)] dark:border-[#4D6494] dark:from-[#1B2236] dark:via-[#171D30] dark:to-[#121726] dark:shadow-[0_14px_34px_-14px_rgba(0,0,0,0.65)]">
        {/* Inner hairline border & soft cloud ambient glow or custom frame background */}
        <div className="pointer-events-none absolute inset-[4px] overflow-hidden rounded-[17px] border border-[#D4E2FA] dark:border-[#34466D]">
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
              <div className="absolute inset-0 bg-gradient-to-r from-white/75 via-white/50 to-white/25 dark:from-[#121726]/85 dark:via-[#121726]/60 dark:to-[#121726]/35" />
            </>
          ) : (
            <>
              <div className="absolute -bottom-10 -left-8 h-36 w-56 rounded-full bg-[#DCE9FE]/70 blur-2xl dark:bg-[#2E4272]/40" />
              <div className="absolute -right-6 -bottom-8 h-40 w-64 rounded-full bg-[#DCE7FD]/65 blur-2xl dark:bg-[#3A2D5C]/35" />
              <div className="absolute top-0 left-1/2 h-20 w-72 -translate-x-1/2 rounded-full bg-white/85 blur-xl dark:bg-[#2B3758]/30" />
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
            className="h-auto w-full overflow-visible drop-shadow-[0_2px_6px_rgba(145,185,245,0.45)] dark:drop-shadow-[0_0_8px_rgba(165,210,255,0.55)]"
          >
            <defs>
              <linearGradient id="centerHeartGem" x1="330" y1="8" x2="330" y2="48" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#D7EEFF" />
                <stop offset="48%" stopColor="#7BB3F7" />
                <stop offset="100%" stopColor="#4F89DB" />
              </linearGradient>
              <radialGradient id="pearlBead" cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="65%" stopColor="#E6EEFA" />
                <stop offset="100%" stopColor="#B8CBEB" />
              </radialGradient>
            </defs>

            <g
              style={{ transformOrigin: '170px 24px' }}
              className={effectsEnabled ? 'animate-garland-left' : ''}
            >
              <path
                d="M36 22C115 58 215 58 302 26"
                stroke="#9AB3DC"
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
                  fill="url(#pearlBead)"
                  stroke="#8EA8D5"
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
                stroke="#9AB3DC"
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
                  fill="url(#pearlBead)"
                  stroke="#8EA8D5"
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
                fill="#F4F8FF"
                stroke="#8DA6D4"
                strokeWidth="1.4"
                style={{ transformOrigin: '306px 26px' }}
                className={effectsEnabled ? 'animate-wing-flap-left' : ''}
              />
              <path
                d="M356 22C368 14 378 18 374 28C370 34 362 34 354 28Z"
                fill="#F4F8FF"
                stroke="#8DA6D4"
                strokeWidth="1.4"
                style={{ transformOrigin: '354px 26px' }}
                className={effectsEnabled ? 'animate-wing-flap-right' : ''}
              />

              <path
                d="M330 47C330 47 306 32 306 18C306 10 313 5 321 5C326 5 329 8 330 11C331 8 334 5 339 5C347 5 354 10 354 18C354 32 330 47 330 47Z"
                fill="#F5F8FF"
                stroke="#86A1D1"
                strokeWidth="2"
              />
              <path
                d="M330 41C330 41 312 29 312 19C312 13.5 316.5 10 321.5 10C325.5 10 328.5 12.5 330 15.5C331.5 12.5 334.5 10 338.5 10C343.5 10 348 13.5 348 19C348 29 330 41 330 41Z"
                fill="url(#centerHeartGem)"
                stroke="#7A97CB"
                strokeWidth="1.2"
              />
              <path d="M318 15L324 19L321 26" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.5" strokeLinecap="round" />
            </g>
          </svg>
        </div>

        {/* Top-Left Draped Satin Ribbon + Iridescent Heart-Cloud & Tassel */}
        <div className="pointer-events-none absolute -top-3.5 -left-2 z-20 w-20 sm:-top-4 sm:-left-3 sm:w-28">
          <svg
            viewBox="0 0 170 210"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="h-auto w-full overflow-visible"
          >
            <defs>
              <linearGradient id="leftRibbon" x1="10" y1="10" x2="150" y2="90" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#EFF5FF" />
                <stop offset="55%" stopColor="#C7DBFA" />
                <stop offset="100%" stopColor="#9EBCEB" />
              </linearGradient>
              <linearGradient id="cloudHeart" x1="16" y1="26" x2="94" y2="92" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFE1F0" />
                <stop offset="38%" stopColor="#FFF4D6" />
                <stop offset="72%" stopColor="#D8F3FF" />
                <stop offset="100%" stopColor="#DCCBFF" />
              </linearGradient>
              <linearGradient id="tasselGrad" x1="56" y1="128" x2="56" y2="195" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#E4D6FF" />
                <stop offset="60%" stopColor="#F8D8EA" />
                <stop offset="100%" stopColor="#CFE6FF" />
              </linearGradient>
            </defs>

            <path
              d="M42 36C66 10 112 8 154 24C132 34 102 44 74 44C58 44 48 40 42 36Z"
              fill="url(#leftRibbon)"
              stroke="#85A1D0"
              strokeWidth="1.8"
              style={{ transformOrigin: '48px 36px' }}
              className={effectsEnabled ? 'animate-leaf-flutter-a' : ''}
            />
            <path
              d="M32 48C14 78 6 108 16 132C28 118 40 94 46 66Z"
              fill="url(#leftRibbon)"
              stroke="#85A1D0"
              strokeWidth="1.8"
              style={{ transformOrigin: '38px 56px' }}
              className={effectsEnabled ? 'animate-leaf-flutter-b' : ''}
            />

            <circle cx="56" cy="24" r="3" fill="#DDE9FD" stroke="#85A1D0" strokeWidth="1.2" />

            <g
              style={{ transformOrigin: '56px 24px' }}
              className={effectsEnabled ? 'animate-charm-sway' : ''}
            >
              <g
                style={{ transformOrigin: '56px 92px' }}
                className={effectsEnabled ? 'animate-tassel-sway' : ''}
              >
                <line x1="56" y1="88" x2="56" y2="134" stroke="#85A1D0" strokeWidth="1.6" />
                <circle cx="56" cy="106" r="7" fill="#E6F2FF" stroke="#85A1D0" strokeWidth="1.5" />
                <circle cx="54" cy="104" r="2" fill="#FFFFFF" />
                <circle cx="56" cy="121" r="4.5" fill="#D5F1F7" stroke="#85A1D0" strokeWidth="1.3" />
                <path
                  d="M56 131L42 192C50 198 62 198 70 192L56 131Z"
                  fill="url(#tasselGrad)"
                  stroke="#8E9FD0"
                  strokeWidth="1.5"
                />
                <circle cx="56" cy="132" r="4" fill="#F6E9FF" stroke="#85A1D0" strokeWidth="1.3" />
              </g>

              <path
                d="M56 94C56 94 20 82 16 56C13 40 24 28 38 30C47 31 53 38 56 44C59 38 65 31 74 30C88 28 99 40 96 56C92 82 56 94 56 94Z"
                fill="url(#cloudHeart)"
                stroke="#8A9BCE"
                strokeWidth="2"
              />
              <path
                d="M32 45C36 41 42 41 45 45"
                stroke="#FFFFFF"
                strokeOpacity="0.85"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </g>
          </svg>
        </div>

        {/* Top-Right Draped Satin Ribbon + Iridescent Butterfly & Crystal Drops */}
        <div className="pointer-events-none absolute -top-3.5 -right-2 z-20 w-22 sm:-top-4 sm:-right-3 sm:w-32">
          <svg
            viewBox="0 0 180 220"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="h-auto w-full overflow-visible"
          >
            <defs>
              <linearGradient id="rightRibbon" x1="16" y1="20" x2="165" y2="120" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#EFF5FF" />
                <stop offset="55%" stopColor="#C7DBFA" />
                <stop offset="100%" stopColor="#9EBCEB" />
              </linearGradient>
              <linearGradient id="wingIridescent" x1="40" y1="25" x2="155" y2="115" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFF7DB" />
                <stop offset="35%" stopColor="#FFE5F2" />
                <stop offset="68%" stopColor="#DDF4FF" />
                <stop offset="100%" stopColor="#E4D8FF" />
              </linearGradient>
            </defs>

            <path
              d="M12 24C56 8 106 12 134 38C118 44 86 44 58 38C36 33 22 28 12 24Z"
              fill="url(#rightRibbon)"
              stroke="#85A1D0"
              strokeWidth="1.8"
              style={{ transformOrigin: '126px 36px' }}
              className={effectsEnabled ? 'animate-leaf-flutter-b' : ''}
            />
            <path
              d="M140 62C154 88 164 126 146 154C138 134 134 108 130 78Z"
              fill="url(#rightRibbon)"
              stroke="#85A1D0"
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
                <line x1="94" y1="84" x2="94" y2="156" stroke="#85A1D0" strokeWidth="1.4" />
                <circle cx="94" cy="112" r="3.5" fill="#E8F4FF" stroke="#85A1D0" strokeWidth="1.2" />
                <path d="M94 148L86 172C86 178 102 178 102 172L94 148Z" fill="#E4EEFF" stroke="#85A1D0" strokeWidth="1.4" />
              </g>

              <g
                style={{ transformOrigin: '115px 88px' }}
                className={effectsEnabled ? 'animate-tassel-sway' : ''}
              >
                <line x1="115" y1="88" x2="115" y2="178" stroke="#85A1D0" strokeWidth="1.5" />
                <path d="M115 112L120 119L115 126L110 119Z" fill="#EAF7FF" stroke="#85A1D0" strokeWidth="1.2" />
                <circle cx="115" cy="142" r="4" fill="#FFF2FA" stroke="#85A1D0" strokeWidth="1.2" />
                <path d="M115 162L104 196C104 204 126 204 126 196L115 162Z" fill="#F4DBEE" stroke="#8A9BCE" strokeWidth="1.5" />
              </g>

              <g
                style={{ transformOrigin: '136px 84px' }}
                className={effectsEnabled ? 'animate-charm-sway' : ''}
              >
                <line x1="136" y1="84" x2="136" y2="152" stroke="#85A1D0" strokeWidth="1.4" />
                <circle cx="136" cy="115" r="3.5" fill="#EAF7FF" stroke="#85A1D0" strokeWidth="1.2" />
                <path d="M136 144L129 168C129 174 143 174 143 168L136 144Z" fill="#E4D9FF" stroke="#85A1D0" strokeWidth="1.4" />
              </g>

              <path
                d="M113 56C94 34 62 20 52 34C44 46 66 72 98 68Z"
                fill="url(#wingIridescent)"
                stroke="#8A9BCE"
                strokeWidth="1.8"
              />
              <path
                d="M117 56C136 34 168 20 176 34C182 46 162 72 130 68Z"
                fill="url(#wingIridescent)"
                stroke="#8A9BCE"
                strokeWidth="1.8"
              />
              <path
                d="M112 64C88 68 68 86 78 98C86 106 104 92 112 76Z"
                fill="url(#wingIridescent)"
                stroke="#8A9BCE"
                strokeWidth="1.8"
              />
              <path
                d="M118 64C142 68 162 86 152 98C144 106 126 92 118 76Z"
                fill="url(#wingIridescent)"
                stroke="#8A9BCE"
                strokeWidth="1.8"
              />
              <ellipse cx="115" cy="65" rx="4.5" ry="15" fill="#E3ECFD" stroke="#7E97C7" strokeWidth="1.5" />
              <path d="M113 51C108 43 102 41 99 42" stroke="#7E97C7" strokeWidth="1.3" strokeLinecap="round" />
              <path d="M117 51C122 43 128 41 131 42" stroke="#7E97C7" strokeWidth="1.3" strokeLinecap="round" />
            </g>
          </svg>
        </div>

        {/* Bottom-Right Sweeping Satin Ribbon + Pink Heart */}
        <div className="pointer-events-none absolute right-0 -bottom-2 z-20 w-40 sm:w-52">
          <svg
            viewBox="0 0 280 70"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="h-auto w-full overflow-visible"
          >
            <defs>
              <linearGradient id="bottomRightRibbon" x1="20" y1="50" x2="265" y2="10" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#D8E7FE" />
                <stop offset="55%" stopColor="#B8D0FA" />
                <stop offset="100%" stopColor="#94B5EC" />
              </linearGradient>
            </defs>
            <path
              d="M14 54C78 52 142 36 188 18C214 8 242 10 264 26C236 44 196 58 142 60C88 62 44 58 14 54Z"
              fill="url(#bottomRightRibbon)"
              stroke="#85A1D0"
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
                fill="#FBC8DC"
                stroke="#B2849A"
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
              fill="#D4ECFF"
              stroke="#84A2D4"
              strokeWidth="1.2"
            />
          </svg>
        </div>
        <div className="pointer-events-none absolute bottom-4 left-32 hidden sm:flex items-center gap-2">
          <svg width="26" height="18" viewBox="0 0 34 24" fill="none" aria-hidden="true">
            <circle cx="17" cy="12" r="8" fill="#D9C6FF" stroke="#8C89C8" strokeWidth="1.3" />
            <ellipse
              cx="17"
              cy="12"
              rx="15"
              ry="4.2"
              transform="rotate(-18 17 12)"
              stroke="#8C89C8"
              strokeWidth="1.3"
            />
          </svg>
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M8 1L9.6 6.4L15 8L9.6 9.6L8 15L6.4 9.6L1 8L6.4 6.4L8 1Z" fill="#FFF3B8" stroke="#BCA56A" strokeWidth="1" />
          </svg>
        </div>

        {/* Compact Hero Content Area */}
        <div className="relative z-10 px-6 pt-8 pb-20 sm:pl-44 sm:pr-24 sm:py-7">
          {children}
        </div>
      </div>

      {/* Bottom-Left Winged Circular Frame (proportional to Image 3) */}
      <div className="pointer-events-none absolute bottom-0 left-1 z-30 sm:left-3">
        <div className="relative flex h-28 w-28 items-center justify-center sm:h-36 sm:w-36">
          <svg
            viewBox="0 0 180 180"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full drop-shadow-[0_4px_10px_rgba(130,145,195,0.3)]"
          >
            <defs>
              <linearGradient id="circleFrameRing" x1="20" y1="20" x2="160" y2="160" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="50%" stopColor="#E4ECFF" />
                <stop offset="100%" stopColor="#C9D7FA" />
              </linearGradient>
              <radialGradient id="circleInterior" cx="45%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="65%" stopColor="#F5EEFF" />
                <stop offset="100%" stopColor="#E2EBFF" />
              </radialGradient>
            </defs>

            <g
              style={{ transformOrigin: '40px 88px' }}
              className={effectsEnabled ? 'animate-wing-flap-left' : ''}
            >
              <path
                d="M34 90C18 80 10 62 20 50C28 60 36 68 42 74Z"
                fill="#F4F7FF"
                stroke="#97ACD9"
                strokeWidth="1.5"
              />
              <path
                d="M32 104C14 102 6 88 14 74C22 82 30 88 38 92Z"
                fill="#EEF3FF"
                stroke="#97ACD9"
                strokeWidth="1.5"
              />
            </g>
            <g
              style={{ transformOrigin: '140px 88px' }}
              className={effectsEnabled ? 'animate-wing-flap-right' : ''}
            >
              <path
                d="M146 90C162 80 170 62 160 50C152 60 144 68 138 74Z"
                fill="#F4F7FF"
                stroke="#97ACD9"
                strokeWidth="1.5"
              />
              <path
                d="M148 104C166 102 174 88 166 74C158 82 150 88 142 92Z"
                fill="#EEF3FF"
                stroke="#97ACD9"
                strokeWidth="1.5"
              />
            </g>

            <circle
              cx="90"
              cy="90"
              r="60"
              fill="url(#circleFrameRing)"
              stroke="#95ABD8"
              strokeWidth="2.5"
            />
            <circle
              cx="90"
              cy="90"
              r="52"
              fill="url(#circleInterior)"
              stroke="#B8C9EC"
              strokeWidth="1.5"
            />

            {[
              [90, 26],
              [90, 154],
              [26, 90],
              [154, 90],
            ].map(([x, y], idx) => (
              <path
                key={`star-${idx}`}
                d={`M${x} ${y - 8}L${x + 2.2} ${y - 2.2}L${x + 8} ${y}L${x + 2.2} ${y + 2.2}L${x} ${y + 8}L${x - 2.2} ${y + 2.2}L${x - 8} ${y}L${x - 2.2} ${y - 2.2}Z`}
                fill="#FFFFFF"
                stroke="#8FA7D7"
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
                <Candy className="h-7 w-7 text-[#A80D47] sm:h-8 sm:w-8" aria-hidden="true" />
                <span className="mt-0.5 font-[family-name:var(--font-script)] text-xs text-[#6B5A92] sm:text-sm">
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
