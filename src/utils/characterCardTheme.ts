import { Character } from '../types/character';

export type CharacterCardThemeId =
  | 'gothic'
  | 'sweet'
  | 'blossom'
  | 'spicy'
  | 'bitter'
  | 'ocean'
  | 'royalty'
  | 'celestial';

export interface CharacterCardThemeStyle {
  id: CharacterCardThemeId;
  cardSurfaceClass: string;
  innerFrameClass: string;
  imageBorderClass: string;
  accentTextClass: string;
  subAccentTextClass: string;
  dividerClass: string;
  storyDividerClass: string;
}

const THEME_STYLES: Record<CharacterCardThemeId, CharacterCardThemeStyle> = {
  gothic: {
    id: 'gothic',
    cardSurfaceClass:
      'border-[#E4C2CD] bg-gradient-to-br from-[#FFFFFF] via-[#FFF9FA] to-[#F9EDF1] hover:border-[#C27D93] hover:shadow-[0_12px_28px_-14px_rgba(122,19,38,0.3)] focus-visible:ring-[#7A1326] dark:border-[#522436] dark:from-[#1D1218] dark:via-[#180F14] dark:to-[#130A0F] dark:hover:border-[#943B59]',
    innerFrameClass:
      'border border-dashed border-[#DFBAC6]/70 dark:border-[#78344B]/55',
    imageBorderClass: 'border-[#EED9E0] dark:border-[#41202D]',
    accentTextClass: 'text-[#8F1633] dark:text-[#FB7185]',
    subAccentTextClass: 'text-[#734152] dark:text-[#E5B0C0]',
    dividerClass: 'border-[#F3E1E7] dark:border-[#3A1E2A]',
    storyDividerClass: 'border-[#ECD4DC] dark:border-[#442331]',
  },
  sweet: {
    id: 'sweet',
    cardSurfaceClass:
      'border-[#F4C8DC] bg-gradient-to-br from-[#FFFFFF] via-[#FFF8FB] to-[#FFEBF4] hover:border-[#E68AB3] hover:shadow-[0_12px_28px_-14px_rgba(219,39,119,0.24)] focus-visible:ring-[#DB2777] dark:border-[#592948] dark:from-[#22141F] dark:via-[#1D111A] dark:to-[#170E15] dark:hover:border-[#B5548F]',
    innerFrameClass:
      'border border-dotted border-[#F0A8C8]/85 dark:border-[#994575]/60',
    imageBorderClass: 'border-[#F7DCE7] dark:border-[#432438]',
    accentTextClass: 'text-[#BE185D] dark:text-[#F9A8D4]',
    subAccentTextClass: 'text-[#9D4E72] dark:text-[#FBCFE8]',
    dividerClass: 'border-[#F8E4ED] dark:border-[#3E2235]',
    storyDividerClass: 'border-[#F4D8E5] dark:border-[#4A283F]',
  },
  blossom: {
    id: 'blossom',
    cardSurfaceClass:
      'border-[#E7D4DE] bg-gradient-to-br from-[#FFFFFF] via-[#FFF8FA] to-[#F1FAF6] hover:border-[#D99BB4] hover:shadow-[0_12px_28px_-14px_rgba(190,75,120,0.24)] focus-visible:ring-[#BE185D] dark:border-[#3D3342] dark:from-[#1B151E] dark:via-[#18141C] dark:to-[#101C19] dark:hover:border-[#7BB59D]',
    innerFrameClass:
      'border border-[#F1C6D8]/75 dark:border-[#4D6B60]/55',
    imageBorderClass: 'border-[#F0DCE5] dark:border-[#333A3B]',
    accentTextClass: 'text-[#C22564] dark:text-[#FDA4AF]',
    subAccentTextClass: 'text-[#1E755B] dark:text-[#86EFAC]',
    dividerClass: 'border-[#F2E2EA] dark:border-[#2C3638]',
    storyDividerClass: 'border-[#EBD4DF] dark:border-[#354442]',
  },
  spicy: {
    id: 'spicy',
    cardSurfaceClass:
      'border-[#F0C6BB] bg-gradient-to-br from-[#FFFFFF] via-[#FFF8F5] to-[#FEECE7] hover:border-[#DC7B63] hover:shadow-[0_12px_28px_-14px_rgba(194,65,12,0.26)] focus-visible:ring-[#C2410C] dark:border-[#592420] dark:from-[#221312] dark:via-[#1D100F] dark:to-[#160B0A] dark:hover:border-[#B84537]',
    innerFrameClass:
      'border border-[#E89B7C]/65 dark:border-[#9E3929]/55',
    imageBorderClass: 'border-[#F4DAD3] dark:border-[#44211E]',
    accentTextClass: 'text-[#B91C1C] dark:text-[#FCA5A5]',
    subAccentTextClass: 'text-[#C2410C] dark:text-[#FDBA74]',
    dividerClass: 'border-[#F7E3DD] dark:border-[#3F1F1D]',
    storyDividerClass: 'border-[#F1D5CD] dark:border-[#4D2522]',
  },
  bitter: {
    id: 'bitter',
    cardSurfaceClass:
      'border-[#E2CEBC] bg-gradient-to-br from-[#FFFFFF] via-[#FCF7F2] to-[#F5EBDF] hover:border-[#BA916C] hover:shadow-[0_12px_28px_-14px_rgba(120,53,15,0.24)] focus-visible:ring-[#92400E] dark:border-[#4C3627] dark:from-[#1E1712] dark:via-[#19130E] dark:to-[#130E0A] dark:hover:border-[#9C6C49]',
    innerFrameClass:
      'border border-dashed border-[#C7A687]/75 dark:border-[#7A5438]/60',
    imageBorderClass: 'border-[#EDE0D3] dark:border-[#3B2B20]',
    accentTextClass: 'text-[#854D0E] dark:text-[#FCD34D]',
    subAccentTextClass: 'text-[#785336] dark:text-[#E6C5A3]',
    dividerClass: 'border-[#EFE4D8] dark:border-[#37281E]',
    storyDividerClass: 'border-[#E6D6C6] dark:border-[#443125]',
  },
  ocean: {
    id: 'ocean',
    cardSurfaceClass:
      'border-[#C3DFEE] bg-gradient-to-br from-[#FFFFFF] via-[#F6FBFF] to-[#E8F6FC] hover:border-[#6FB3DA] hover:shadow-[0_12px_28px_-14px_rgba(2,132,199,0.24)] focus-visible:ring-[#0369A1] dark:border-[#233F52] dark:from-[#121D26] dark:via-[#0F1821] dark:to-[#0B131B] dark:hover:border-[#3D82A8]',
    innerFrameClass:
      'border border-dotted border-[#8ECAE6]/80 dark:border-[#367091]/60',
    imageBorderClass: 'border-[#D9EAF5] dark:border-[#203445]',
    accentTextClass: 'text-[#0369A1] dark:text-[#7DD3FC]',
    subAccentTextClass: 'text-[#0F766E] dark:text-[#5EEAD4]',
    dividerClass: 'border-[#E2F0F8] dark:border-[#1E3140]',
    storyDividerClass: 'border-[#D2E7F4] dark:border-[#253D50]',
  },
  royalty: {
    id: 'royalty',
    cardSurfaceClass:
      'border-[#E5CF9F] bg-gradient-to-br from-[#FFFFFF] via-[#FFFCF2] to-[#FAF0D6] hover:border-[#C79C48] hover:shadow-[0_12px_28px_-14px_rgba(161,98,7,0.26)] focus-visible:ring-[#A16207] dark:border-[#574120] dark:from-[#1F1910] dark:via-[#19140D] dark:to-[#130F09] dark:hover:border-[#B58940]',
    innerFrameClass:
      'border border-double border-[#D4AF37]/65 dark:border-[#A67C32]/55',
    imageBorderClass: 'border-[#EFE1C3] dark:border-[#43331C]',
    accentTextClass: 'text-[#9A5B13] dark:text-[#FDE68A]',
    subAccentTextClass: 'text-[#991B1B] dark:text-[#FCA5A5]',
    dividerClass: 'border-[#F2E7CF] dark:border-[#3C2E1A]',
    storyDividerClass: 'border-[#E9D8B4] dark:border-[#4B3A21]',
  },
  celestial: {
    id: 'celestial',
    cardSurfaceClass:
      'border-[#D8CAEE] bg-gradient-to-br from-[#FFFFFF] via-[#FAF7FF] to-[#EFE8FC] hover:border-[#A488D9] hover:shadow-[0_12px_28px_-14px_rgba(109,40,217,0.24)] focus-visible:ring-[#6D28D9] dark:border-[#3F2E5C] dark:from-[#1A1526] dark:via-[#151020] dark:to-[#100C1A] dark:hover:border-[#8562BD]',
    innerFrameClass:
      'border border-[#C4B5FD]/70 dark:border-[#6B50A3]/55',
    imageBorderClass: 'border-[#E7DDF5] dark:border-[#322647]',
    accentTextClass: 'text-[#6D28D9] dark:text-[#C4B5FD]',
    subAccentTextClass: 'text-[#684E96] dark:text-[#FDE68A]',
    dividerClass: 'border-[#ECE4F8] dark:border-[#2F2445]',
    storyDividerClass: 'border-[#E0D4F2] dark:border-[#3A2C54]',
  },
};

const KEYWORD_RULES: Record<
  CharacterCardThemeId,
  { flavorWords: string[]; loreWords: string[] }
> = {
  blossom: {
    flavorWords: ['hoa đào', 'anh đào', 'sakura', 'bạc hà', 'trà hoa', 'đào'],
    loreWords: [
      'hoa đào',
      'hoa anh đào',
      'sakura',
      'thanh xuân',
      'vườn trường',
      'thanh mai',
      'trúc mã',
      'mùa xuân',
      'học đường',
      'cánh hoa',
    ],
  },
  gothic: {
    flavorWords: ['huyết', 'hoa hồng đen', 'rượu vang', 'máu', 'nho đen'],
    loreWords: [
      'ma cà rồng',
      'vampire',
      'ác quỷ',
      'quỷ',
      'bóng tối',
      'hắc ám',
      'huyết',
      'ngược',
      'yandere',
      'giam cầm',
      'chiếm hữu',
      'xiềng xích',
      'tử thần',
      'đêm tối',
      'cấm kỵ',
      'ám ảnh',
      'nghĩa trang',
      'rượu vang',
    ],
  },
  sweet: {
    flavorWords: ['ngọt', 'dâu', 'kẹo', 'kem', 'bánh', 'mật', 'vanilla', 'sữa'],
    loreWords: [
      'ngọt sủng',
      'sủng',
      'bánh ngọt',
      'tiệm bánh',
      'dâu tây',
      'nuông chiều',
      'chữa lành',
      'ấm áp',
      'dịu dàng',
      'hôn',
      'cưng chiều',
      'bảo bối',
      'gấu bông',
      'thỏ',
    ],
  },
  spicy: {
    flavorWords: ['cay', 'quế', 'ớt', 'gừng', 'nồng', 'tiêu'],
    loreWords: [
      'mafia',
      'sát thủ',
      'hắc bang',
      'xã hội đen',
      'trùm',
      'lửa',
      'rồng',
      'chiến tranh',
      'chiến trường',
      'đối đầu',
      'oan gia',
      'bad boy',
      'nguy hiểm',
      'kiếm',
      'súng',
      'nóng bỏng',
      'gợi cảm',
      'hoang dã',
    ],
  },
  bitter: {
    flavorWords: ['đắng', 'cà phê', 'cafe', 'socola', 'chocolate', 'ca cao', 'trà đen'],
    loreWords: [
      'cà phê',
      'cafe',
      'tổng tài',
      'lạnh lùng',
      'cô đơn',
      'hoài niệm',
      'mùa thu',
      'lá phong',
      'ly hôn',
      'chia tay',
      'nước mắt',
      'phản bội',
      'văn phòng',
      'thư ký',
      'khói thuốc',
      'bar',
      'u sầu',
    ],
  },
  ocean: {
    flavorWords: ['mặn', 'chua', 'chanh', 'muối', 'biển', 'táo', 'cam', 'lạnh'],
    loreWords: [
      'biển',
      'đại dương',
      'người cá',
      'thủy thủ',
      'hải tặc',
      'mùa hè',
      'sóng',
      'mưa',
      'bầu trời',
      'gió',
      'hồ bơi',
      'mùa hạ',
      'san hô',
      'tuyết',
      'băng',
    ],
  },
  royalty: {
    flavorWords: ['hoàng kim', 'champagne', 'vàng'],
    loreWords: [
      'hoàng tử',
      'công chúa',
      'công tước',
      'hoàng gia',
      'quý tộc',
      'vương miện',
      'vua',
      'hoàng hậu',
      'điện hạ',
      'bệ hạ',
      'lâu đài',
      'cung điện',
      'đế quốc',
      'hiệp sĩ',
      'khế ước',
      'cổ điển',
      'tộc trưởng',
    ],
  },
  celestial: {
    flavorWords: ['oải hương', 'lavender', 'ngân hà', 'trăng', 'sao'],
    loreWords: [
      'trăng',
      'ngôi sao',
      'vũ trụ',
      'thiên thần',
      'phép thuật',
      'ma pháp',
      'phù thủy',
      'hồ ly',
      'cổ đại',
      'cổ trang',
      'tiên',
      'thần',
      'giấc mơ',
      'rừng',
      'tinh linh',
      'định mệnh',
    ],
  },
};

function hashSeed(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function resolveCharacterCardTheme(
  character: Character
): CharacterCardThemeStyle {
  const flavorText = (character.flavor || '').toLowerCase();
  const loreText = `${character.genre || ''} ${character.backstory || ''} ${character.firstMessage || ''}`.toLowerCase();

  const scores: Record<CharacterCardThemeId, number> = {
    blossom: 0,
    gothic: 0,
    sweet: 0,
    spicy: 0,
    bitter: 0,
    ocean: 0,
    royalty: 0,
    celestial: 0,
  };

  (Object.keys(KEYWORD_RULES) as CharacterCardThemeId[]).forEach((themeId) => {
    const { flavorWords, loreWords } = KEYWORD_RULES[themeId];
    for (const kw of flavorWords) {
      if (flavorText.includes(kw)) {
        scores[themeId] += 8;
      }
    }
    for (const kw of loreWords) {
      if (loreText.includes(kw)) {
        scores[themeId] += 3;
      }
    }
  });

  const orderedThemes: CharacterCardThemeId[] = [
    'blossom',
    'royalty',
    'gothic',
    'celestial',
    'spicy',
    'bitter',
    'ocean',
    'sweet',
  ];

  let bestTheme: CharacterCardThemeId | null = null;
  let bestScore = 0;

  for (const themeId of orderedThemes) {
    if (scores[themeId] > bestScore) {
      bestScore = scores[themeId];
      bestTheme = themeId;
    }
  }

  if (!bestTheme || bestScore === 0) {
    const fallbackPool: CharacterCardThemeId[] = [
      'blossom',
      'sweet',
      'gothic',
      'celestial',
      'ocean',
      'royalty',
      'bitter',
      'spicy',
    ];
    const idx = hashSeed(character.id || character.name || 'wyn') % fallbackPool.length;
    bestTheme = fallbackPool[idx];
  }

  return THEME_STYLES[bestTheme];
}
