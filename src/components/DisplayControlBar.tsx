import { useState } from 'react';
import {
  Check,
  Moon,
  Palette,
  RotateCcw,
  Settings2,
  Sparkles,
  Sun,
  Type,
  X,
} from 'lucide-react';
import {
  DEFAULT_DISPLAY_SETTINGS,
  DisplaySettings,
  FallingEffectType,
  SiteColorTheme,
  SiteFontFamily,
} from '../types/theme';

interface DisplayControlBarProps {
  settings: DisplaySettings;
  onChange: (next: DisplaySettings) => void;
}

const FONT_OPTIONS: {
  id: SiteFontFamily;
  label: string;
  preview: string;
  cssFamily: string;
}[] = [
  {
    id: 'sans',
    label: 'Mềm mại',
    preview: 'Plus Jakarta',
    cssFamily: 'var(--font-sans)',
  },
  {
    id: 'rounded',
    label: 'Bo tròn',
    preview: 'Quicksand',
    cssFamily: 'var(--font-rounded)',
  },
  {
    id: 'pixel',
    label: 'Pixel 8-bit',
    preview: 'Handjet',
    cssFamily: 'var(--font-pixel)',
  },
  {
    id: 'serif',
    label: 'Tiểu thuyết',
    preview: 'Lora Serif',
    cssFamily: 'var(--font-serif)',
  },
  {
    id: 'elegant',
    label: 'Quý tộc',
    preview: 'Playfair',
    cssFamily: 'var(--font-elegant)',
  },
  {
    id: 'poetic',
    label: 'Thơ mộng',
    preview: 'Cormorant',
    cssFamily: 'var(--font-poetic)',
  },
  {
    id: 'cute',
    label: 'Chữ tay kẹo',
    preview: 'Mali Cute',
    cssFamily: 'var(--font-cute)',
  },
  {
    id: 'notebook',
    label: 'Vở viết',
    preview: 'Patrick Hand',
    cssFamily: 'var(--font-notebook)',
  },
  {
    id: 'script',
    label: 'Thư tay',
    preview: 'Dancing Script',
    cssFamily: 'var(--font-handwriting)',
  },
  {
    id: 'mono',
    label: 'Đánh máy',
    preview: 'JetBrains Mono',
    cssFamily: 'var(--font-mono)',
  },
];

const COLOR_THEMES: {
  id: SiteColorTheme;
  label: string;
  swatch: string;
  bgPreview: string;
}[] = [
  { id: 'rose', label: 'Hồng dâu', swatch: '#A80D47', bgPreview: '#FCEEF2' },
  { id: 'sky', label: 'Xanh trời', swatch: '#1D63B8', bgPreview: '#E6F0FF' },
  { id: 'lavender', label: 'Tím mộng', swatch: '#6D3CC4', bgPreview: '#EFE9FF' },
  { id: 'mint', label: 'Bạc hà', swatch: '#147A58', bgPreview: '#E2F7ED' },
  { id: 'caramel', label: 'Caramel', swatch: '#A65214', bgPreview: '#FAECD9' },
];

const EFFECT_TYPES: {
  id: FallingEffectType;
  label: string;
}[] = [
  { id: 'candy', label: 'Kẹo & Tim' },
  { id: 'blossom', label: 'Hoa & Sao' },
  { id: 'butterfly', label: 'Bướm & Nơ' },
];

export function DisplayControlBar({
  settings,
  onChange,
}: DisplayControlBarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const isDark = settings.mode === 'dark';

  return (
    <div className="fixed right-3 bottom-3 z-30 flex flex-col items-end gap-2 sm:right-4 sm:bottom-4">
      {isOpen && (
        <div
          role="dialog"
          aria-label="Cài đặt web"
          className="w-[min(calc(100vw-1.5rem),340px)] max-h-[78vh] overflow-y-auto rounded-2xl border border-[#EED9DE] bg-white/95 p-4 shadow-2xl backdrop-blur-md dark:border-[#3D2C3A] dark:bg-[#1D1521]/95"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#F2DFE3] pb-2.5 dark:border-[#37283A]">
            <div className="flex items-center gap-2">
              <Settings2 className="h-4 w-4 site-accent-text" aria-hidden="true" />
              <h2 className="text-sm font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                Cài đặt web
              </h2>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onChange(DEFAULT_DISPLAY_SETTINGS)}
                title="Đặt lại mặc định"
                aria-label="Đặt lại mặc định"
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#6E5960] hover:bg-[#FCEEF2] hover:text-[#241B1E] dark:text-[#C5B2BA] dark:hover:bg-[#2F2335] dark:hover:text-white"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Mặc định</span>
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Đóng cài đặt web"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#6E5960] hover:bg-[#FCEEF2] hover:text-[#241B1E] dark:text-[#C5B2BA] dark:hover:bg-[#2F2335] dark:hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mt-3.5 space-y-4">
            {/* 1. Light / Dark Mode */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A636A] dark:text-[#BBA4B2]">
                Chế độ Tối / Sáng
              </p>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5 rounded-xl border border-[#EAD4DA] bg-[#FAF4F6] p-1 dark:border-[#3D2C3E] dark:bg-[#140F18]">
                <button
                  type="button"
                  onClick={() => onChange({ ...settings, mode: 'light' })}
                  aria-pressed={!isDark}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all ${
                    !isDark
                      ? 'bg-white text-[#241B1E] shadow-xs'
                      : 'text-[#6E5960] hover:text-[#241B1E] dark:text-[#B9A4B1] dark:hover:text-white'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
                  <span>Sáng</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ ...settings, mode: 'dark' })}
                  aria-pressed={isDark}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all ${
                    isDark
                      ? 'bg-[#2D2134] text-[#F5ECF0] shadow-xs'
                      : 'text-[#6E5960] hover:text-[#241B1E]'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
                  <span>Tối</span>
                </button>
              </div>
            </div>

            {/* 2. Web Color Theme */}
            <div>
              <div className="flex items-center gap-1.5">
                <Palette className="h-3.5 w-3.5 site-accent-text" aria-hidden="true" />
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A636A] dark:text-[#BBA4B2]">
                  Màu web
                </p>
              </div>
              <div className="mt-1.5 grid grid-cols-5 gap-1.5">
                {COLOR_THEMES.map((theme) => {
                  const active = settings.colorTheme === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() =>
                        onChange({ ...settings, colorTheme: theme.id })
                      }
                      aria-pressed={active}
                      title={theme.label}
                      className={`flex flex-col items-center gap-1 rounded-xl border px-1 py-2 text-center transition-all ${
                        active
                          ? 'border-[#241B1E] bg-[#FDF9FA] shadow-xs dark:border-white dark:bg-[#2A2030]'
                          : 'border-[#EAD4DA] bg-white/70 hover:bg-[#FAF4F6] dark:border-[#3D2C3E] dark:bg-[#19131D] dark:hover:bg-[#261D2B]'
                      }`}
                    >
                      <span
                        style={{
                          background: `linear-gradient(135deg, ${theme.bgPreview} 35%, ${theme.swatch} 100%)`,
                        }}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-black/10 shadow-xs"
                      >
                        {active && (
                          <Check className="h-3.5 w-3.5 text-white drop-shadow-xs" aria-hidden="true" />
                        )}
                      </span>
                      <span className="text-[10px] font-semibold leading-tight text-[#423237] dark:text-[#E2D3DC]">
                        {theme.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Font Family */}
            <div>
              <div className="flex items-center gap-1.5">
                <Type className="h-3.5 w-3.5 site-accent-text" aria-hidden="true" />
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A636A] dark:text-[#BBA4B2]">
                  Font chữ
                </p>
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {FONT_OPTIONS.map((font) => {
                  const active = settings.fontFamily === font.id;
                  return (
                    <button
                      key={font.id}
                      type="button"
                      onClick={() =>
                        onChange({ ...settings, fontFamily: font.id })
                      }
                      aria-pressed={active}
                      style={{ fontFamily: font.cssFamily }}
                      className={`flex flex-col items-start rounded-xl border px-2.5 py-2 text-left transition-all ${
                        active
                          ? 'site-soft-chip font-bold shadow-xs'
                          : 'border-[#EAD4DA] bg-white/80 text-[#241B1E] hover:bg-[#FAF4F6] dark:border-[#3D2C3E] dark:bg-[#19131D] dark:text-[#F5ECF0] dark:hover:bg-[#261D2B]'
                      }`}
                    >
                      <span className="text-xs leading-tight">{font.label}</span>
                      <span className="mt-0.5 text-[10px] opacity-75">
                        {font.preview}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Falling Effects */}
            <div className="border-t border-[#F2DFE3] pt-3 dark:border-[#37283A]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 site-accent-text" aria-hidden="true" />
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A636A] dark:text-[#BBA4B2]">
                    Hiệu ứng rơi
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...settings,
                      effectsEnabled: !settings.effectsEnabled,
                    })
                  }
                  aria-pressed={settings.effectsEnabled}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    settings.effectsEnabled
                      ? 'site-accent-btn text-white'
                      : 'border border-[#EAD4DA] bg-[#FAF5F6] text-[#6E5960] dark:border-[#423040] dark:bg-[#2A1F2D] dark:text-[#BBA7B0]'
                  }`}
                >
                  {settings.effectsEnabled ? 'Đang bật' : 'Đã tắt'}
                </button>
              </div>

              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {EFFECT_TYPES.map((item) => {
                  const active = settings.effectType === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!settings.effectsEnabled}
                      onClick={() =>
                        onChange({ ...settings, effectType: item.id })
                      }
                      aria-pressed={active}
                      className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors disabled:opacity-45 ${
                        active
                          ? 'site-soft-chip shadow-xs'
                          : 'border-[#EAD4DA] bg-white/80 text-[#5E4A50] hover:bg-[#FAF4F6] dark:border-[#3D2C3E] dark:bg-[#19131D] dark:text-[#C5B2BA]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 flex items-center gap-2.5">
                <span className="text-[11px] font-medium text-[#6E5960] whitespace-nowrap dark:text-[#C5B2BA]">
                  Mật độ rơi
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={10}
                  aria-label="Mức độ hiệu ứng rơi"
                  disabled={!settings.effectsEnabled}
                  value={settings.effectIntensity}
                  onChange={(e) =>
                    onChange({
                      ...settings,
                      effectIntensity: Number(e.target.value),
                    })
                  }
                  className="h-1.5 flex-1 accent-[#A80D47] disabled:opacity-40 dark:accent-[#FB7185]"
                />
                <span className="w-8 text-right font-mono text-[11px] font-semibold tabular-nums text-[#6E5960] dark:text-[#C5B2BA]">
                  {settings.effectsEnabled ? `${settings.effectIntensity}%` : '0%'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Compact Floating Trigger Bar */}
      <div className="flex items-center gap-1.5 rounded-full border border-[#EED9DE] bg-white/95 p-1 shadow-lg backdrop-blur-md dark:border-[#3D2C3A] dark:bg-[#1F1722]/95">
        <button
          type="button"
          onClick={() =>
            onChange({
              ...settings,
              mode: isDark ? 'light' : 'dark',
            })
          }
          aria-label={isDark ? 'Chuyển sang chế độ Sáng' : 'Chuyển sang chế độ Tối'}
          title={isDark ? 'Chế độ Tối (nhấn đổi Sáng)' : 'Chế độ Sáng (nhấn đổi Tối)'}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDF6F7] text-[#241B1E] transition-colors hover:bg-[#FCEEF2] dark:bg-[#2A1F2D] dark:text-[#F5ECF0] dark:hover:bg-[#38293D]"
        >
          {isDark ? (
            <Moon className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
          ) : (
            <Sun className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[#241B1E] transition-colors hover:bg-[#FCEEF2] dark:text-[#F5ECF0] dark:hover:bg-[#2C2030] whitespace-nowrap"
        >
          <Settings2 className="h-3.5 w-3.5 site-accent-text" aria-hidden="true" />
          <span>Cài đặt web</span>
        </button>
      </div>
    </div>
  );
}
