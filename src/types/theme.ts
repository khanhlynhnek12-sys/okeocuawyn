export interface SiteAppearance {
  avatarUrl: string;
  pageBgUrl: string;
  frameBgUrl: string;
  loadingBgUrl: string;
  pageBgOpacity: number;
  frameBgOpacity: number;
  loadingBgOpacity: number;
  homeAnnouncement: string;
  homeGreeting: string;
  featuredCharacterId: string;
}

export const DEFAULT_HOME_GREETING =
  'Chiếc ổ nhỏ xinh chứa các vị kẹo ngọt, mặn, đắng và cay đợi các nàng thưởng thức';

export const DEFAULT_LOADING_BG_URL = '/assets/aistudio/image_387e9681.png';
export const DARK_MODE_FLORAL_BG_URL = '/assets/aistudio/image_87823d0a.png';
export const DARK_MODE_FRAME_BG_URL = '/assets/aistudio/image_a2207f71.png';

export const DEFAULT_APPEARANCE: SiteAppearance = {
  avatarUrl: '',
  pageBgUrl: '',
  frameBgUrl: '',
  loadingBgUrl: DEFAULT_LOADING_BG_URL,
  pageBgOpacity: 0.72,
  frameBgOpacity: 0.85,
  loadingBgOpacity: 0.9,
  homeAnnouncement: '',
  homeGreeting: DEFAULT_HOME_GREETING,
  featuredCharacterId: '',
};

export type CompressionPreset = 'light' | 'balanced' | 'crisp';

export type ThemeMode = 'light' | 'dark';

export type SiteFontFamily =
  | 'sans'
  | 'rounded'
  | 'pixel'
  | 'serif'
  | 'elegant'
  | 'poetic'
  | 'cute'
  | 'notebook'
  | 'script'
  | 'mono';

export type SiteColorTheme = 'rose' | 'sky' | 'lavender' | 'mint' | 'caramel';

export type FallingEffectType = 'candy' | 'blossom' | 'butterfly';

export interface DisplaySettings {
  mode: ThemeMode;
  effectsEnabled: boolean;
  effectIntensity: number;
  effectType: FallingEffectType;
  fontFamily: SiteFontFamily;
  colorTheme: SiteColorTheme;
}

export const DEFAULT_DISPLAY_SETTINGS: DisplaySettings = {
  mode: 'light',
  effectsEnabled: true,
  effectIntensity: 80,
  effectType: 'blossom',
  fontFamily: 'sans',
  colorTheme: 'rose',
};
