import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  ArrowRight,
  BarChart2,
  BookOpen,
  Candy,
  ChevronDown,
  Gift,
  Heart,
  LogIn,
  Megaphone,
  Pin,
  Search,
  Sparkles,
  Tag,
  UserRound,
} from 'lucide-react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { AdminModal } from './components/AdminModal';
import { AnimatedFlowerBackdrop } from './components/AnimatedFlowerBackdrop';
import { CandyGachaSection } from './components/CandyGachaSection';
import { CandyRankingSection } from './components/CandyRankingSection';
import { CharacterCard } from './components/CharacterCard';
import { CharacterDetailModal } from './components/CharacterDetailModal';
import { CharacterImage } from './components/CharacterImage';
import { DarkFloralBackdrop } from './components/DarkFloralBackdrop';
import { DisplayControlBar } from './components/DisplayControlBar';
import { FallingPixelCandyOverlay } from './components/FallingPixelCandyOverlay';
import { GenresSection } from './components/GenresSection';
import { HeaderDecor } from './components/HeaderDecor';
import { HeroOrnamentalBanner } from './components/HeroOrnamentalBanner';
import { InitialCandyLoader } from './components/InitialCandyLoader';
import { LoveFeedbackSection } from './components/LoveFeedbackSection';
import { MusicPlayerBar } from './components/MusicPlayerBar';
import { UserAuthModal } from './components/UserAuthModal';
import { UserProfileSection } from './components/UserProfileSection';
import { VisitorWelcomeModal } from './components/VisitorWelcomeModal';
import { DEFAULT_MUSIC_TRACKS, MusicTrack } from './data/musicTracks';
import { auth } from './firebase';
import {
  GachaPullRecord,
  UserCloudProfile,
  createCharacterInCloud,
  createFeedbackInCloud,
  createGachaPullInCloud,
  deleteCharacterInCloud,
  deleteFeedbackInCloud,
  deleteGachaPullsInCloud,
  deleteGenreInCloud,
  deleteMusicTrackInCloud,
  saveGenreInCloud,
  saveMusicTrackInCloud,
  saveSiteConfigInCloud,
  saveUserProfileInCloud,
  subscribeCharacters,
  subscribeFeedbacks,
  subscribeGachaPulls,
  subscribeGenres,
  subscribeMusicTracks,
  subscribeSiteConfig,
  subscribeUserProfile,
  syncAllWebDataToCloud,
  toggleCharacterLikeInCloud,
} from './services/firestoreSync';
import {
  Character,
  SortMode,
  isVideoMediaUrl,
  sanitizeImageSrc,
  sanitizeMediaSrc,
} from './types/character';
import { LoveFeedback } from './types/feedback';
import {
  DARK_MODE_FLORAL_BG_URL,
  DARK_MODE_FRAME_BG_URL,
  DEFAULT_HOME_GREETING,
  DisplaySettings,
  SiteAppearance,
} from './types/theme';
import {
  GuestProfile,
  clearGuestProfile,
  loadAppearance,
  loadDisplaySettings,
  loadGuestProfile,
  loadLikedCharacterIds,
  loadLoadingBgFromIdb,
  loadLoveFeedbacks,
  loadSavedGenres,
  loadStoredCharacters,
  loadStoredMusicTracks,
  mergeUniqueGenres,
  parseGenreList,
  saveAppearance,
  saveDisplaySettings,
  saveGuestProfile,
  saveLikedCharacterIds,
  saveLoveFeedbacks,
  saveSavedGenres,
  saveStoredCharacters,
  saveStoredMusicTracks,
} from './utils/siteStorage';

type ActiveTab =
  | 'home'
  | 'characters'
  | 'genres'
  | 'profile'
  | 'love'
  | 'gacha'
  | 'ranking'
  | 'about';

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'home', label: 'Trang chủ' },
  { id: 'characters', label: 'Ổ chứa kẹo' },
  { id: 'profile', label: 'Hồ sơ' },
  { id: 'love', label: 'NƠI GỬI LỜI YÊU CHO CHỒNG' },
  { id: 'gacha', label: 'GACHA KẸO NGON' },
  { id: 'ranking', label: 'Bảng Xếp Hạng vị kẹo' },
];

export default function App() {
  const [characters, setCharacters] = useState<Character[]>(() =>
    loadStoredCharacters()
  );
  const [appearance, setAppearance] = useState<SiteAppearance>(() =>
    loadAppearance()
  );
  const [displaySettings, setDisplaySettings] = useState<DisplaySettings>(() =>
    loadDisplaySettings()
  );
  const [feedbacks, setFeedbacks] = useState<LoveFeedback[]>(() =>
    loadLoveFeedbacks()
  );
  const [musicTracks, setMusicTracks] = useState<MusicTrack[]>(() =>
    loadStoredMusicTracks<MusicTrack>(DEFAULT_MUSIC_TRACKS)
  );
  const [hasCloudTracks, setHasCloudTracks] = useState(false);
  const [savedGenres, setSavedGenres] = useState<string[]>(() =>
    loadSavedGenres()
  );
  const [gachaPulls, setGachaPulls] = useState<GachaPullRecord[]>([]);
  const [likedIds, setLikedIds] = useState<string[]>(() =>
    loadLikedCharacterIds()
  );

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [guestProfile, setGuestProfile] = useState<GuestProfile | null>(() =>
    loadGuestProfile()
  );
  const [isVisitorWelcomeOpen, setIsVisitorWelcomeOpen] = useState(
    () => !loadGuestProfile()
  );
  const [isUserAuthModalOpen, setIsUserAuthModalOpen] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('Tất cả');
  const [selectedFlavor, setSelectedFlavor] = useState<string>('Tất cả');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [isHeaderGenreOpen, setIsHeaderGenreOpen] = useState(false);
  const [isCharactersGenreOpen, setIsCharactersGenreOpen] = useState(false);
  const headerGenreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isHeaderGenreOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        headerGenreRef.current &&
        !headerGenreRef.current.contains(event.target as Node)
      ) {
        setIsHeaderGenreOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsHeaderGenreOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isHeaderGenreOpen]);

  const cloudProfileRef = useRef<UserCloudProfile | null>(null);
  const likedIdsRef = useRef<string[]>(likedIds);
  likedIdsRef.current = likedIds;
  const guestProfileRef = useRef<GuestProfile | null>(guestProfile);
  guestProfileRef.current = guestProfile;

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    const logSubError = (scope: string) => (err: Error) => {
      console.warn(`Firestore listener (${scope}):`, err.message);
    };

    let isFirstCharSync = true;
    const unsubChars = subscribeCharacters((cloudChars) => {
      if (isFirstCharSync) {
        isFirstCharSync = false;
        if (cloudChars.length === 0) {
          const localChars = loadStoredCharacters();
          if (localChars.length > 0) {
            setCharacters(localChars);
            for (const c of localChars) {
              void createCharacterInCloud(c).catch(() => undefined);
            }
            return;
          }
        }
      }
      setCharacters(cloudChars);
    }, logSubError('characters'));

    let isFirstFeedbackSync = true;
    const unsubFeedbacks = subscribeFeedbacks((cloudFeedbacks) => {
      if (isFirstFeedbackSync) {
        isFirstFeedbackSync = false;
        if (cloudFeedbacks.length === 0) {
          const localFeedbacks = loadLoveFeedbacks();
          if (localFeedbacks.length > 0) {
            setFeedbacks(localFeedbacks);
            for (const fb of localFeedbacks) {
              void createFeedbackInCloud(fb).catch(() => undefined);
            }
            return;
          }
        }
      }
      setFeedbacks(cloudFeedbacks);
    }, logSubError('feedbacks'));

    let isFirstTrackSync = true;
    const unsubTracks = subscribeMusicTracks((cloudTracks) => {
      if (cloudTracks.length > 0) {
        isFirstTrackSync = false;
        setHasCloudTracks(true);
        setMusicTracks(cloudTracks);
        return;
      }
      setHasCloudTracks(false);
      if (isFirstTrackSync) {
        isFirstTrackSync = false;
        const localTracks = loadStoredMusicTracks<MusicTrack>(DEFAULT_MUSIC_TRACKS);
        for (let i = 0; i < localTracks.length; i++) {
          void saveMusicTrackInCloud(localTracks[i], localTracks[i].order ?? i).catch(
            () => undefined
          );
        }
      }
    }, logSubError('music_playlist'));

    let isFirstConfigMissingSeed = true;
    const unsubConfig = subscribeSiteConfig(
      (cloudConfig) => {
        isFirstConfigMissingSeed = false;
        const keepLocalIfHeavy = (cloudVal: string, prevVal: string) =>
          cloudVal || (prevVal.startsWith('data:') ? prevVal : '');
        setAppearance((prev) => ({
          ...cloudConfig,
          avatarUrl: keepLocalIfHeavy(cloudConfig.avatarUrl, prev.avatarUrl),
          pageBgUrl: keepLocalIfHeavy(cloudConfig.pageBgUrl, prev.pageBgUrl),
          frameBgUrl: keepLocalIfHeavy(cloudConfig.frameBgUrl, prev.frameBgUrl),
          loadingBgUrl: keepLocalIfHeavy(cloudConfig.loadingBgUrl, prev.loadingBgUrl),
        }));
      },
      logSubError('site_settings'),
      () => {
        if (!isFirstConfigMissingSeed) return;
        isFirstConfigMissingSeed = false;
        void saveSiteConfigInCloud(loadAppearance()).catch(() => undefined);
      }
    );

    let isFirstGenreSync = true;
    const unsubGenres = subscribeGenres((cloudGenres) => {
      if (isFirstGenreSync) {
        isFirstGenreSync = false;
        if (cloudGenres.length === 0) {
          const localGenres = loadSavedGenres();
          if (localGenres.length > 0) {
            setSavedGenres(localGenres);
            for (const genre of localGenres) {
              void saveGenreInCloud(genre).catch(() => undefined);
            }
            return;
          }
        }
      }
      setSavedGenres(cloudGenres);
      saveSavedGenres(cloudGenres);
    }, logSubError('genres'));

    return () => {
      unsubChars();
      unsubFeedbacks();
      unsubTracks();
      unsubConfig();
      unsubGenres();
    };
  }, []);

  useEffect(() => {
    const uid = firebaseUser?.uid;
    if (!uid) {
      cloudProfileRef.current = null;
      setGachaPulls([]);
      return;
    }

    const unsubProfile = subscribeUserProfile(uid, (cloudProfile) => {
      if (cloudProfile) {
        cloudProfileRef.current = cloudProfile;
        setLikedIds(cloudProfile.likedCharacterIds);
        setGuestProfile((prev) => {
          const merged: GuestProfile = {
            active: true,
            displayName:
              cloudProfile.displayName ||
              firebaseUser.displayName ||
              prev?.displayName ||
              'Khách ghé ổ',
            avatarUrl:
              cloudProfile.avatarUrl ||
              (!firebaseUser.isAnonymous ? firebaseUser.photoURL || '' : '') ||
              prev?.avatarUrl ||
              '',
            bio: cloudProfile.bio ?? prev?.bio ?? '',
            mode: 'firebase',
            updatedAt: cloudProfile.updatedAt || Date.now(),
          };
          saveGuestProfile(merged);
          return merged;
        });
      } else {
        const currentGuest = guestProfileRef.current;
        const seedProfile: UserCloudProfile = {
          displayName:
            (!firebaseUser.isAnonymous
              ? firebaseUser.displayName?.trim() ||
                firebaseUser.email?.split('@')[0]
              : currentGuest?.displayName ||
                firebaseUser.displayName?.trim()) || 'Khách ghé ổ',
          avatarUrl:
            currentGuest?.avatarUrl ||
            (!firebaseUser.isAnonymous ? firebaseUser.photoURL || '' : ''),
          bio: currentGuest?.bio || '',
          likedCharacterIds: likedIdsRef.current,
        };
        cloudProfileRef.current = seedProfile;
        void saveUserProfileInCloud(uid, seedProfile);
      }
    });

    const unsubGacha = subscribeGachaPulls(
      uid,
      (pulls) => {
        setGachaPulls(pulls);
      },
      (err) => {
        console.warn('Firestore listener (gachaPulls):', err.message);
      }
    );

    return () => {
      unsubProfile();
      unsubGacha();
    };
  }, [firebaseUser]);

  useEffect(() => {
    saveStoredCharacters(characters);
  }, [characters]);

  useEffect(() => {
    saveStoredMusicTracks(musicTracks);
  }, [musicTracks]);

  useEffect(() => {
    saveLikedCharacterIds(likedIds);
  }, [likedIds]);

  const skipInitialAppearanceSaveRef = useRef(true);

  useEffect(() => {
    let active = true;
    void loadLoadingBgFromIdb().then((idbUrl) => {
      if (!active || !idbUrl) return;
      setAppearance((prev) =>
        prev.loadingBgUrl ? prev : { ...prev, loadingBgUrl: idbUrl }
      );
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (skipInitialAppearanceSaveRef.current) {
      skipInitialAppearanceSaveRef.current = false;
      return;
    }
    saveAppearance(appearance);
  }, [appearance]);

  useEffect(() => {
    saveLoveFeedbacks(feedbacks);
  }, [feedbacks]);

  useEffect(() => {
    saveDisplaySettings(displaySettings);
    const root = document.documentElement;
    root.classList.toggle('dark', displaySettings.mode === 'dark');
    root.dataset.font = displaySettings.fontFamily;
    root.dataset.accent = displaySettings.colorTheme;
  }, [displaySettings]);

  const uniqueGenres = useMemo(() => {
    const all: string[] = [];
    for (const char of characters) {
      all.push(...parseGenreList(char.genre));
    }
    return mergeUniqueGenres(all);
  }, [characters]);

  const uniqueFlavors = useMemo(() => {
    const set = new Set<string>();
    for (const char of characters) {
      const f = char.flavor.trim();
      if (f) set.add(f);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'));
  }, [characters]);

  useEffect(() => {
    if (selectedGenre !== 'Tất cả' && !uniqueGenres.includes(selectedGenre)) {
      setSelectedGenre('Tất cả');
    }
  }, [selectedGenre, uniqueGenres]);

  useEffect(() => {
    if (selectedFlavor !== 'Tất cả' && !uniqueFlavors.includes(selectedFlavor)) {
      setSelectedFlavor('Tất cả');
    }
  }, [selectedFlavor, uniqueFlavors]);

  const filteredCharacters = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = characters.filter((char) => {
      const matchesGenre =
        selectedGenre === 'Tất cả' ||
        parseGenreList(char.genre).some(
          (g) => g.toLowerCase() === selectedGenre.toLowerCase()
        );
      if (!matchesGenre) return false;
      const matchesFlavor =
        selectedFlavor === 'Tất cả' || char.flavor.trim() === selectedFlavor;
      if (!matchesFlavor) return false;
      if (!query) return true;
      return (
        char.name.toLowerCase().includes(query) ||
        char.genre.toLowerCase().includes(query) ||
        char.flavor.toLowerCase().includes(query) ||
        char.backstory.toLowerCase().includes(query) ||
        char.firstMessage.toLowerCase().includes(query)
      );
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'az') {
        return a.name.localeCompare(b.name, 'vi');
      }
      if (sortMode === 'oldest') {
        return a.createdAt - b.createdAt;
      }
      if (sortMode === 'mostLiked') {
        if (b.likesCount !== a.likesCount) return b.likesCount - a.likesCount;
        return b.createdAt - a.createdAt;
      }
      return b.createdAt - a.createdAt;
    });
  }, [characters, searchQuery, selectedGenre, selectedFlavor, sortMode]);

  const selectedCharacter = useMemo(
    () => characters.find((c) => c.id === selectedCharacterId) ?? null,
    [characters, selectedCharacterId]
  );

  const featuredCharacter = useMemo(
    () =>
      appearance.featuredCharacterId
        ? characters.find((c) => c.id === appearance.featuredCharacterId) ?? null
        : null,
    [characters, appearance.featuredCharacterId]
  );

  const navigateTo = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToEntrance = () => {
    const el = document.getElementById('noi-vao-o');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleToggleLikeCharacter = async (char: Character) => {
    const alreadyLiked = likedIds.includes(char.id);
    const delta: 1 | -1 = alreadyLiked ? -1 : 1;
    const nextLikedIds = alreadyLiked
      ? likedIds.filter((id) => id !== char.id)
      : [...likedIds, char.id];

    setLikedIds(nextLikedIds);
    setCharacters((prev) =>
      prev.map((item) =>
        item.id === char.id
          ? { ...item, likesCount: Math.max(0, (item.likesCount || 0) + delta) }
          : item
      )
    );

    const uid = firebaseUser?.uid || auth.currentUser?.uid;
    if (uid) {
      const baseCloud = cloudProfileRef.current;
      const updatedCloud: UserCloudProfile = {
        displayName:
          baseCloud?.displayName ||
          guestProfileRef.current?.displayName ||
          firebaseUser?.displayName ||
          'Khách ghé ổ',
        avatarUrl:
          baseCloud?.avatarUrl ??
          guestProfileRef.current?.avatarUrl ??
          (!firebaseUser?.isAnonymous ? firebaseUser?.photoURL || '' : ''),
        bio: baseCloud?.bio ?? guestProfileRef.current?.bio ?? '',
        likedCharacterIds: nextLikedIds,
      };
      cloudProfileRef.current = updatedCloud;
      void saveUserProfileInCloud(uid, updatedCloud).catch(() => undefined);
    }

    if (delta === -1 && (char.likesCount || 0) <= 0) {
      return;
    }

    try {
      await toggleCharacterLikeInCloud(char.id, delta);
    } catch {
      // Revert only if remote error is unexpected while character exists online
    }
  };

  const handleChangeAppearance = async (
    next: SiteAppearance
  ): Promise<{ ok: boolean; note?: string }> => {
    setAppearance(next);
    try {
      const res = await saveSiteConfigInCloud(next);
      return { ok: true, note: res.warning };
    } catch {
      return {
        ok: false,
        note: 'Đã lưu cục bộ trên máy này, chưa thể đồng bộ lên mạng. Hãy kiểm tra kết nối.',
      };
    }
  };

  const handleAddCharacter = async (
    char: Character
  ): Promise<{ ok: boolean; error?: string }> => {
    setCharacters((prev) => {
      const exists = prev.some((item) => item.id === char.id);
      if (exists) {
        return prev.map((item) => (item.id === char.id ? char : item));
      }
      return [char, ...prev];
    });

    try {
      await createCharacterInCloud(char);
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : 'Lỗi đồng bộ Firestore. Hãy kiểm tra kết nối.',
      };
    }
  };

  const handleDeleteCharacter = async (id: string) => {
    setCharacters((prev) => prev.filter((item) => item.id !== id));
    try {
      await deleteCharacterInCloud(id);
    } catch {
      // Handled by error logger
    }
  };

  const handleAddFeedback = async (item: LoveFeedback) => {
    setFeedbacks((prev) => [item, ...prev]);
    try {
      await createFeedbackInCloud(item);
    } catch {
      // Keep local fallback if offline
    }
  };

  const handleDeleteFeedback = async (id: string) => {
    setFeedbacks((prev) => prev.filter((fb) => fb.id !== id));
    try {
      await deleteFeedbackInCloud(id);
    } catch {
      // Handled by error logger
    }
  };

  const handleAddTrack = async (
    track: MusicTrack
  ): Promise<{ ok: boolean; error?: string }> => {
    const existingIndex = musicTracks.findIndex((t) => t.id === track.id);
    const isEdit = existingIndex >= 0;
    const nextOrder = isEdit ? track.order ?? existingIndex : musicTracks.length;

    setMusicTracks((prev) =>
      isEdit
        ? prev.map((item) => (item.id === track.id ? track : item))
        : [...prev, track]
    );

    try {
      if (!hasCloudTracks) {
        for (let i = 0; i < musicTracks.length; i++) {
          const item =
            isEdit && musicTracks[i].id === track.id ? track : musicTracks[i];
          await saveMusicTrackInCloud(item, item.order ?? i);
        }
      }
      await saveMusicTrackInCloud(track, nextOrder);
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Đã lưu trên máy nhưng chưa đồng bộ được lên Firestore. Hãy thử lại.',
      };
    }
  };

  const handleDeleteTrack = async (id: string) => {
    if (musicTracks.length <= 1) return;
    const remaining = musicTracks.filter((t) => t.id !== id);
    setMusicTracks(remaining);
    try {
      if (!hasCloudTracks) {
        for (let i = 0; i < remaining.length; i++) {
          await saveMusicTrackInCloud(remaining[i], i);
        }
        return;
      }
      await deleteMusicTrackInCloud(id);
    } catch {
      // Handled by error logger
    }
  };

  const handleResetDefaultTracks = async () => {
    const previousTracks = musicTracks;
    setMusicTracks(DEFAULT_MUSIC_TRACKS);
    try {
      for (const t of previousTracks) {
        if (!DEFAULT_MUSIC_TRACKS.some((d) => d.id === t.id)) {
          await deleteMusicTrackInCloud(t.id);
        }
      }
      for (let i = 0; i < DEFAULT_MUSIC_TRACKS.length; i++) {
        await saveMusicTrackInCloud(DEFAULT_MUSIC_TRACKS[i], i);
      }
    } catch {
      // Handled by error logger
    }
  };

  const [pageBgError, setPageBgError] = useState(false);
  const [headerAvatarError, setHeaderAvatarError] = useState(false);
  const isDarkMode = displaySettings.mode === 'dark';
  const safePageBg = sanitizeMediaSrc(appearance.pageBgUrl);
  const isDarkOnlyPageBg =
    safePageBg === DARK_MODE_FLORAL_BG_URL ||
    safePageBg === DARK_MODE_FRAME_BG_URL;
  const hasCustomPageBg = Boolean(
    safePageBg && !pageBgError && (!isDarkOnlyPageBg || isDarkMode)
  );
  const isVideoPageBg = Boolean(safePageBg && isVideoMediaUrl(safePageBg));
  const safeHeaderAvatar = sanitizeImageSrc(appearance.avatarUrl);

  useEffect(() => {
    setPageBgError(false);
  }, [safePageBg]);

  useEffect(() => {
    setHeaderAvatarError(false);
  }, [safeHeaderAvatar]);

  const displayGreeting =
    appearance.homeGreeting.trim() || DEFAULT_HOME_GREETING;

  const isGoogleUser = Boolean(firebaseUser && !firebaseUser.isAnonymous);
  const isGuestSession =
    Boolean(firebaseUser && firebaseUser.isAnonymous) ||
    Boolean(guestProfile?.active);
  const activeUserDisplayName = isGoogleUser
    ? guestProfile?.displayName?.trim() ||
      firebaseUser?.displayName?.trim() ||
      firebaseUser?.email?.split('@')[0] ||
      'Google'
    : isGuestSession
      ? guestProfile?.displayName ||
        firebaseUser?.displayName?.trim() ||
        'Khách ghé ổ'
      : '';

  const activeUserAvatar = isGoogleUser
    ? guestProfile?.avatarUrl || firebaseUser?.photoURL || ''
    : guestProfile?.avatarUrl || '';

  const handleSaveGenres = async (newGenres: string[]) => {
    const next = mergeUniqueGenres(savedGenres, newGenres);
    setSavedGenres(next);
    saveSavedGenres(next);
    try {
      await Promise.all(newGenres.map((genre) => saveGenreInCloud(genre)));
    } catch {
      // Handled by error logger
    }
  };

  const handleDeleteSavedGenre = async (genre: string) => {
    const next = savedGenres.filter(
      (item) => item.toLowerCase() !== genre.toLowerCase()
    );
    setSavedGenres(next);
    saveSavedGenres(next);
    try {
      await deleteGenreInCloud(genre);
    } catch {
      // Handled by error logger
    }
  };

  const handleRecordGachaPulls = async (pulls: GachaPullRecord[]) => {
    setGachaPulls((prev) => [...pulls, ...prev].slice(0, 30));
    const uid = firebaseUser?.uid || auth.currentUser?.uid;
    if (!uid) return;
    try {
      await Promise.all(pulls.map((pull) => createGachaPullInCloud(uid, pull)));
    } catch {
      // Handled by error logger
    }
  };

  const handleClearGachaHistory = async (pullIds: string[]) => {
    setGachaPulls([]);
    try {
      await deleteGachaPullsInCloud(pullIds);
    } catch {
      // Handled by error logger
    }
  };

  const handleSyncAllToCloud = async (): Promise<{
    ok: boolean;
    message: string;
    warning?: string;
  }> => {
    try {
      const summary = await syncAllWebDataToCloud({
        appearance,
        characters,
        tracks: musicTracks,
        genres: savedGenres,
        feedbacks,
      });
      return {
        ok: true,
        message: `Đã đồng bộ lên Firebase: Giao diện web, ${summary.charactersCount} nhân vật, ${summary.tracksCount} bài hát, ${summary.genresCount} thể loại và ${summary.feedbacksCount} lời nhắn.`,
        warning: summary.warning,
      };
    } catch {
      return {
        ok: false,
        message:
          'Chưa thể đồng bộ toàn bộ lên Firebase lúc này. Hãy kiểm tra kết nối mạng hoặc quyền Firestore.',
      };
    }
  };

  const handleGuestProfileChange = (next: GuestProfile | null) => {
    setGuestProfile(next);
    if (next) {
      saveGuestProfile(next);
      const uid = firebaseUser?.uid || auth.currentUser?.uid;
      if (uid) {
        const existingCloud = cloudProfileRef.current;
        const updatedCloud: UserCloudProfile = {
          displayName:
            next.displayName.trim().slice(0, 40) ||
            existingCloud?.displayName ||
            'Khách ghé ổ',
          avatarUrl:
            next.avatarUrl !== undefined
              ? next.avatarUrl
              : existingCloud?.avatarUrl || '',
          bio:
            next.bio !== undefined
              ? next.bio
              : existingCloud?.bio || '',
          likedCharacterIds:
            existingCloud?.likedCharacterIds ?? likedIdsRef.current,
        };
        cloudProfileRef.current = updatedCloud;
        void saveUserProfileInCloud(uid, updatedCloud).catch(() => undefined);
      }
    } else {
      clearGuestProfile();
    }
  };

  return (
    <div
      id="top"
      className="site-shell relative flex min-h-screen flex-col overflow-x-clip text-[#241B1E] transition-colors duration-200 dark:text-[#F5ECF0]"
    >
      {isDarkMode ? (
        <DarkFloralBackdrop
          enabled={displaySettings.effectsEnabled}
          opacity={appearance.pageBgOpacity}
        />
      ) : hasCustomPageBg && safePageBg ? (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          {isVideoPageBg ? (
            <video
              src={safePageBg}
              autoPlay
              loop
              muted
              playsInline
              disablePictureInPicture
              onError={() => setPageBgError(true)}
              style={{ opacity: appearance.pageBgOpacity }}
              className="h-full w-full object-cover"
            />
          ) : (
            <img
              src={safePageBg}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setPageBgError(true)}
              style={{ opacity: appearance.pageBgOpacity }}
              className={`h-full w-full object-cover will-change-transform motion-reduce:animate-none ${
                displaySettings.effectsEnabled ? 'animate-bg-flower-sway' : ''
              }`}
            />
          )}
          <div className="absolute inset-0 bg-[#FDF6F7]/45 dark:bg-[#130F15]/65" />
        </div>
      ) : (
        <AnimatedFlowerBackdrop
          variant="page"
          enabled={displaySettings.effectsEnabled}
        />
      )}

      {/* Ambient falling pixel effects */}
      <FallingPixelCandyOverlay
        enabled={displaySettings.effectsEnabled}
        intensity={displaySettings.effectIntensity}
        effectType={displaySettings.effectType}
      />

      {/* Invisible top-right corner admin trigger */}
      <button
        type="button"
        onClick={() => setIsAdminModalOpen(true)}
        aria-label="Quản trị viên"
        className="fixed top-0 right-0 z-40 h-12 w-12 cursor-default opacity-0 focus-visible:opacity-100"
      />

      <header className="site-header sticky top-0 z-30 border-b backdrop-blur-md shadow-[0_6px_22px_-12px_rgba(168,13,71,0.18)] dark:shadow-[0_8px_26px_-12px_rgba(0,0,0,0.65)]">
        <HeaderDecor
          effectsEnabled={displaySettings.effectsEnabled}
          isDarkMode={isDarkMode}
        />

        <div className="relative z-10 mx-auto flex max-w-7xl items-center justify-between gap-2.5 px-3 py-2.5 sm:px-5 xl:gap-4">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="group flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#FBC8DC] via-[#D8E7FF] to-[#E2D4FF] p-[2px] shadow-[0_0_12px_rgba(173,197,242,0.55)] transition-transform duration-200 group-hover:scale-105 dark:from-[#FF7EB3] dark:via-[#7FB5FF] dark:to-[#B78BFF] dark:shadow-[0_0_14px_rgba(147,183,255,0.35)]">
              <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#A80D47] text-white dark:bg-[#E11D48]">
                {safeHeaderAvatar && !headerAvatarError ? (
                  <img
                    src={safeHeaderAvatar}
                    alt="Avatar Ổ kẹo của Wyn"
                    referrerPolicy="no-referrer"
                    onError={() => setHeaderAvatarError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Candy className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
              <Sparkles
                className="pointer-events-none absolute -top-1 -right-1 h-3 w-3 text-[#E59A24] drop-shadow-xs dark:text-[#FDE68A]"
                aria-hidden="true"
              />
            </span>

            <span className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="text-[11px] text-[#E59A24] dark:text-[#FDE68A]"
              >
                ✦
              </span>
              <span
                className={`inline-block bg-gradient-to-r from-[#A80D47] via-[#DE3E7C] to-[#7C68D8] bg-clip-text px-0.5 py-1 -my-1 font-[family-name:var(--font-script)] text-lg leading-[1.7] tracking-wide text-transparent drop-shadow-[0_2px_6px_rgba(222,62,124,0.22)] xl:text-xl dark:from-[#FFE4EE] dark:via-[#FFF0F6] dark:to-[#FDA4AF] dark:drop-shadow-[0_2px_8px_rgba(251,113,133,0.35)] ${
                  displaySettings.effectsEnabled ? 'animate-text-shimmer' : ''
                }`}
              >
                Ổ kẹo của Wyn
              </span>
              <Heart
                className="h-3 w-3 fill-[#F472B6]/75 text-[#EC4899] dark:fill-[#FB7185]/70 dark:text-[#FDA4AF]"
                aria-hidden="true"
              />
            </span>
          </button>

          <nav
            aria-label="Điều hướng chính"
            className="hidden lg:flex min-w-0 flex-1 items-center justify-center gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden font-[family-name:var(--font-pixel)] text-[13.5px] font-semibold tracking-[0.02em] text-[#5E4A50] xl:gap-1 xl:text-[15px] dark:text-[#C8B5C2]"
          >
            {NAV_ITEMS.map((item, idx) => {
              const isActive = activeTab === item.id;
              return (
                <div key={item.id} className="flex items-center gap-0.5 xl:gap-1 shrink-0">
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className="inline-block h-1 w-1 bg-[#D7B2C2] select-none dark:bg-[#654964]"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`relative rounded-md px-1.5 py-1 transition-all whitespace-nowrap shrink-0 xl:px-2.5 ${
                      isActive
                        ? 'bg-white/90 text-[#A80D47] shadow-[2px_2px_0_0_rgba(168,13,71,0.22)] ring-1 ring-[#E4B8C9] dark:bg-[#2A1E33]/95 dark:text-[#FFD1E3] dark:shadow-[2px_2px_0_0_rgba(251,113,133,0.28)] dark:ring-[#6B4A73]'
                        : 'hover:bg-white/60 hover:text-[#241B1E] dark:hover:bg-[#241A2C]/70 dark:hover:text-white'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {isActive && (
                        <svg
                          viewBox="0 0 9 8"
                          className="h-2.5 w-2.5 shrink-0"
                          shapeRendering="crispEdges"
                          aria-hidden="true"
                        >
                          <path
                            d="M1 0h2v1h1v1h1V1h1V0h2v1h1v2H8v1H7v1H6v1H5v1H4V6H3V5H2V4H1V3H0V1h1V0z"
                            className="fill-[#DE3E7C] dark:fill-[#FB7185]"
                          />
                        </svg>
                      )}
                      <span>{item.label}</span>
                    </span>
                  </button>
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div ref={headerGenreRef} className="relative">
              <button
                type="button"
                aria-expanded={isHeaderGenreOpen}
                aria-haspopup="true"
                onClick={() => setIsHeaderGenreOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFC7DF] bg-white/90 px-3 py-1 font-[family-name:var(--font-pixel)] text-[15px] font-semibold tracking-[0.03em] text-[#7A3548] shadow-[2px_2px_0_0_rgba(168,13,71,0.14)] transition-all hover:border-[#CFA6BF] dark:border-[#49385A] dark:bg-[#241A2C]/95 dark:text-[#FDA4AF] dark:shadow-[2px_2px_0_0_rgba(253,164,175,0.18)] dark:hover:border-[#6A4F82] whitespace-nowrap shrink-0"
              >
                <Tag className="h-3.5 w-3.5 text-[#A80D47] dark:text-[#FB7185]" aria-hidden="true" />
                <span>Thể loại</span>
                {uniqueGenres.length > 0 && (
                  <span className="rounded bg-[#FCEEF2] px-1.5 py-0.5 text-[11px] font-sans font-bold tabular-nums text-[#A80D47] dark:bg-[#3A2237] dark:text-[#FDA4AF]">
                    {uniqueGenres.length}
                  </span>
                )}
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    isHeaderGenreOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isHeaderGenreOpen && (
                <div className="absolute right-0 z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#EED9DE] bg-[#FFFDFE] p-3.5 shadow-xl dark:border-[#4A3652] dark:bg-[#1E1722]">
                  <div className="flex items-center justify-between border-b border-[#F3E2E7] pb-2 dark:border-[#352639]">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-[#A80D47] dark:text-[#FDA4AF]">
                      <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Các thể loại hiện có</span>
                    </span>
                    {selectedGenre !== 'Tất cả' && (
                      <span className="rounded-md bg-[#FCEEF2] px-1.5 py-0.5 text-[10px] font-semibold text-[#A80D47] dark:bg-[#382135] dark:text-[#FDA4AF]">
                        Đang lọc: {selectedGenre}
                      </span>
                    )}
                  </div>

                  {uniqueGenres.length > 0 ? (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedGenre('Tất cả');
                          setIsCharactersGenreOpen(true);
                          setIsHeaderGenreOpen(false);
                          navigateTo('characters');
                        }}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                          selectedGenre === 'Tất cả'
                            ? 'border-[#A80D47] bg-[#A80D47] text-white dark:border-[#E11D48] dark:bg-[#E11D48]'
                            : 'border-[#EAD4DA] bg-[#FDF9FA] text-[#5E4A50] hover:border-[#D9A7B5] hover:bg-[#FCEEF2] dark:border-[#423045] dark:bg-[#261D2B] dark:text-[#D7C6CF] dark:hover:bg-[#332639]'
                        }`}
                      >
                        Tất cả ({characters.length})
                      </button>
                      {uniqueGenres.map((genre) => {
                        const count = characters.filter((c) =>
                          parseGenreList(c.genre).some(
                            (g) => g.toLowerCase() === genre.toLowerCase()
                          )
                        ).length;
                        return (
                          <button
                            key={genre}
                            type="button"
                            onClick={() => {
                              setSelectedGenre(genre);
                              setIsCharactersGenreOpen(true);
                              setIsHeaderGenreOpen(false);
                              navigateTo('characters');
                            }}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                              selectedGenre === genre
                                ? 'border-[#A80D47] bg-[#A80D47] text-white dark:border-[#E11D48] dark:bg-[#E11D48]'
                                : 'border-[#EAD4DA] bg-[#FDF9FA] text-[#5E4A50] hover:border-[#D9A7B5] hover:bg-[#FCEEF2] dark:border-[#423045] dark:bg-[#261D2B] dark:text-[#D7C6CF] dark:hover:bg-[#332639]'
                            }`}
                          >
                            {genre} ({count})
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-2.5 text-xs leading-relaxed text-[#7A636A] dark:text-[#BBA7B0]">
                      Chưa có thể loại nào được viết. Khi Admin thêm nhân vật có thể loại, mọi người sẽ thấy tại đây.
                    </p>
                  )}

                  <div className="mt-3 border-t border-[#F3E2E7] pt-2.5 dark:border-[#352639]">
                    <button
                      type="button"
                      onClick={() => {
                        setIsHeaderGenreOpen(false);
                        navigateTo('genres');
                      }}
                      className="flex w-full items-center justify-between rounded-lg bg-[#FCEEF2] px-3 py-1.5 text-xs font-bold text-[#A80D47] transition-colors hover:bg-[#F9DDE6] dark:bg-[#2F1E32] dark:text-[#FDA4AF] dark:hover:bg-[#3B253E]"
                    >
                      <span>Mở trang Thể loại riêng</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigateTo('characters')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFC7DF] bg-gradient-to-r from-[#FFF0F5] via-[#F7FAFF] to-[#F4EEFF] px-3 py-1 font-[family-name:var(--font-pixel)] text-[15px] font-semibold tracking-[0.03em] text-[#7A3548] shadow-[2px_2px_0_0_rgba(168,13,71,0.16)] transition-all hover:border-[#CFA6BF] dark:border-[#49385A] dark:from-[#2A1E2F] dark:via-[#222238] dark:to-[#2B1F36] dark:text-[#FDA4AF] dark:shadow-[2px_2px_0_0_rgba(253,164,175,0.2)] dark:hover:border-[#6A4F82] whitespace-nowrap shrink-0"
            >
              <Candy className="h-3.5 w-3.5 text-[#A80D47] dark:text-[#FB7185]" aria-hidden="true" />
              <span className="tabular-nums">{characters.length}</span>
              <span className="hidden sm:inline">nhân vật</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (isGoogleUser || isGuestSession) {
                  navigateTo('profile');
                } else {
                  setIsUserAuthModalOpen(true);
                }
              }}
              aria-label={
                activeUserDisplayName
                  ? `Hồ sơ: ${activeUserDisplayName}`
                  : 'Đăng nhập tài khoản'
              }
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                isGoogleUser || isGuestSession
                  ? 'border-[#DFC7DF] bg-white/95 text-[#241B1E] shadow-[2px_2px_0_0_rgba(168,13,71,0.14)] hover:border-[#A80D47] dark:border-[#49385A] dark:bg-[#241A2C] dark:text-[#F5ECF0] dark:hover:border-[#FF8EB8]'
                  : 'border-[#A80D47]/30 bg-[#A80D47] text-white shadow-[2px_2px_0_0_rgba(168,13,71,0.2)] hover:bg-[#8E0A3B] dark:border-[#FB7185]/40 dark:bg-[#C72462] dark:hover:bg-[#E03576]'
              }`}
            >
              {activeUserAvatar ? (
                <img
                  src={activeUserAvatar}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-4 w-4 rounded-full object-cover"
                />
              ) : isGoogleUser || isGuestSession ? (
                <UserRound
                  className="h-3.5 w-3.5 text-[#A80D47] dark:text-[#FDA4AF]"
                  aria-hidden="true"
                />
              ) : (
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="max-w-[84px] truncate sm:max-w-[110px]">
                {activeUserDisplayName || 'Đăng nhập'}
              </span>
              {!isGoogleUser && isGuestSession && (
                <span className="hidden rounded bg-[#FCEEF2] px-1 py-0.5 text-[10px] font-bold text-[#A80D47] sm:inline dark:bg-[#3A2237] dark:text-[#FDA4AF]">
                  Khách
                </span>
              )}
            </button>
          </div>
        </div>

        <nav
          aria-label="Điều hướng di động"
          className="relative z-10 flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border-t border-[#F4E6E9] px-4 py-2 font-[family-name:var(--font-pixel)] text-[15px] font-semibold tracking-[0.03em] text-[#5E4A50] lg:hidden dark:border-[#2C202A] dark:text-[#C5B2BA]"
        >
          {NAV_ITEMS.map((item, idx) => {
            const isActive = activeTab === item.id;
            return (
              <div key={item.id} className="flex items-center gap-2 shrink-0">
                {idx > 0 && (
                  <span
                    aria-hidden="true"
                    className="inline-block h-1 w-1 bg-[#D7B2C2] select-none dark:bg-[#654964]"
                  />
                )}
                <button
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-0.5 whitespace-nowrap shrink-0 transition-all ${
                    isActive
                      ? 'bg-white/90 text-[#A80D47] shadow-[2px_2px_0_0_rgba(168,13,71,0.22)] ring-1 ring-[#E4B8C9] dark:bg-[#2A1E33] dark:text-[#FFD1E3] dark:shadow-[2px_2px_0_0_rgba(251,113,133,0.28)] dark:ring-[#6B4A73]'
                      : 'hover:text-[#241B1E] dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <svg
                      viewBox="0 0 9 8"
                      className="h-2.5 w-2.5 shrink-0"
                      shapeRendering="crispEdges"
                      aria-hidden="true"
                    >
                      <path
                        d="M1 0h2v1h1v1h1V1h1V0h2v1h1v2H8v1H7v1H6v1H5v1H4V6H3V5H2V4H1V3H0V1h1V0z"
                        className="fill-[#DE3E7C] dark:fill-[#FB7185]"
                      />
                    </svg>
                  )}
                  <span>{item.label}</span>
                </button>
              </div>
            );
          })}
        </nav>
      </header>

      <main className="relative z-10 flex-1">
        {activeTab === 'home' && (
          <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
            <section aria-label="Giới thiệu Ổ kẹo của Wyn">
              <HeroOrnamentalBanner
                avatarUrl={appearance.avatarUrl}
                frameBgUrl={appearance.frameBgUrl}
                frameBgOpacity={appearance.frameBgOpacity}
                effectsEnabled={displaySettings.effectsEnabled}
                isDarkMode={isDarkMode}
              >
                <div className="max-w-lg">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B] px-2.5 py-0.5 text-white shadow-xs">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      <span>Không gian chọn nhân vật</span>
                    </span>
                    <span className="inline-flex items-center rounded-full border border-[#D4E2FA] bg-white/85 px-2.5 py-0.5 text-[#647BA8] dark:border-[#6B2D44] dark:bg-[#2A111B]/90 dark:text-[#FAD2DF]">
                      Sân khấu chính
                    </span>
                  </div>

                  {appearance.homeAnnouncement.trim() && (
                    <div className="mt-3 inline-flex max-w-full items-center gap-2 rounded-xl border border-[#F2C3D6] bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#A80D47] shadow-xs dark:border-[#633958] dark:bg-[#281A2C]/90 dark:text-[#FDA4AF]">
                      <Megaphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="break-words">{appearance.homeAnnouncement.trim()}</span>
                    </div>
                  )}

                  <div className="mt-3 inline-flex flex-col items-start">
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="text-sm text-[#E59A24] drop-shadow-xs dark:text-[#FDE68A]"
                      >
                        ✦
                      </span>
                      <h1
                        className={`inline-block bg-gradient-to-r from-[#A80D47] via-[#DE3E7C] to-[#7472DC] bg-clip-text px-1 py-1.5 -my-1.5 font-[family-name:var(--font-script)] text-3xl leading-[1.65] text-transparent drop-shadow-[0_3px_10px_rgba(222,62,124,0.22)] sm:text-4xl dark:from-[#FFE4EE] dark:via-[#FFF2F7] dark:to-[#FDA4AF] dark:drop-shadow-[0_3px_12px_rgba(251,113,133,0.35)] ${
                          displaySettings.effectsEnabled ? 'animate-text-shimmer' : ''
                        }`}
                      >
                        Ổ kẹo của Wyn
                      </h1>
                      <span
                        aria-hidden="true"
                        className="text-sm text-[#7472DC] drop-shadow-xs dark:text-[#FDA4AF]"
                      >
                        ✦
                      </span>
                    </div>
                    <svg
                      viewBox="0 0 220 12"
                      fill="none"
                      aria-hidden="true"
                      className="mt-0.5 h-2.5 w-44 sm:w-52"
                    >
                      <path
                        d="M4 7C42 2 76 11 110 6C144 1 178 10 216 5"
                        stroke={isDarkMode ? 'url(#titleFlourishDark)' : 'url(#titleFlourish)'}
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <defs>
                        <linearGradient id="titleFlourish" x1="4" y1="6" x2="216" y2="6" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#F9A8D4" stopOpacity="0.2" />
                          <stop offset="30%" stopColor="#EC4899" stopOpacity="0.75" />
                          <stop offset="70%" stopColor="#93C5FD" stopOpacity="0.85" />
                          <stop offset="100%" stopColor="#C4B5FD" stopOpacity="0.2" />
                        </linearGradient>
                        <linearGradient id="titleFlourishDark" x1="4" y1="6" x2="216" y2="6" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#FDA4AF" stopOpacity="0.25" />
                          <stop offset="30%" stopColor="#E11D48" stopOpacity="0.85" />
                          <stop offset="70%" stopColor="#FBCFE8" stopOpacity="0.9" />
                          <stop offset="100%" stopColor="#9F1239" stopOpacity="0.25" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>

                  <p className="mt-2.5 text-base font-bold leading-snug text-[#241B1E] [text-wrap:balance] sm:text-lg dark:text-[#F5ECF0]">
                    Ổ kẹo đang có{' '}
                    <span className="inline-flex items-center rounded-md bg-[#FCEEF2] px-1.5 py-0.5 font-mono text-[#A80D47] ring-1 ring-[#F3CBD9] dark:bg-[#331F32] dark:text-[#FDA4AF] dark:ring-[#5E3859]">
                      {characters.length} vị kẹo
                    </span>
                    {characters.length > 0 ? ' dành cho các nàng' : ''}
                  </p>

                  <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#5E4A50] sm:text-[13px] dark:text-[#C5B2BA]">
                    {displayGreeting}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => navigateTo('about')}
                      className="site-accent-btn inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors whitespace-nowrap shrink-0"
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>1 chút về chủ chiếc ổ này</span>
                    </button>

                    <button
                      type="button"
                      onClick={scrollToEntrance}
                      className="inline-flex items-center rounded-lg border border-[#C6D8F4] bg-white/95 px-3.5 py-2 text-xs font-semibold text-[#4B6699] transition-colors hover:bg-white dark:border-[#6B2D44] dark:bg-[#2B121C]/95 dark:text-[#FAD2DF] dark:hover:bg-[#3A1926] whitespace-nowrap shrink-0"
                    >
                      Khám phá Nơi vào ổ
                    </button>
                  </div>
                </div>
              </HeroOrnamentalBanner>
            </section>

            {/* Pinned Character Spotlight: Vị kẹo nổi bật trong tuần */}
            {featuredCharacter && (
              <section
                aria-label="Vị kẹo nổi bật trong tuần"
                className="mx-auto mt-8 max-w-4xl"
              >
                <div className="flex flex-col gap-4 rounded-2xl border-2 border-[#E9C98E] bg-gradient-to-r from-[#FFFDF7]/95 via-[#FFF6FA]/95 to-[#F6FAFF]/95 p-4 shadow-sm sm:flex-row sm:items-center sm:p-5 dark:border-[#6F582C] dark:from-[#211A15]/95 dark:via-[#221923]/95 dark:to-[#181E2E]/95">
                  <div className="h-28 w-24 shrink-0 overflow-hidden rounded-xl border border-[#EED9DE] dark:border-[#49364E]">
                    <CharacterImage
                      src={featuredCharacter.imageUrl}
                      name={featuredCharacter.name}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B] px-2.5 py-0.5 text-white">
                        <Pin className="h-3 w-3" aria-hidden="true" />
                        <span>Vị kẹo nổi bật trong tuần</span>
                      </span>
                      {featuredCharacter.flavor.trim() && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#F3CBD9] bg-[#FFF0F6] px-2.5 py-0.5 text-[#A80D47] dark:border-[#6A3E59] dark:bg-[#351F30] dark:text-[#FDA4AF]">
                          <Candy className="h-3 w-3" aria-hidden="true" />
                          <span>{featuredCharacter.flavor}</span>
                        </span>
                      )}
                      <span className="text-[#7A636A] dark:text-[#BBA7B0]">
                        {featuredCharacter.genre || 'Chưa phân loại'}
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-lg font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                      {featuredCharacter.name}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#5E4A50] dark:text-[#C5B2BA]">
                      {featuredCharacter.backstory.trim() ||
                        featuredCharacter.firstMessage.trim() ||
                        'Nhấp để mở hồ sơ vị kẹo được Wyn chọn nổi bật tuần này.'}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCharacterId(featuredCharacter.id)}
                        className="site-accent-btn inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white"
                      >
                        <span>Xem hồ sơ ngay</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleLikeCharacter(featuredCharacter)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                          likedIds.includes(featuredCharacter.id)
                            ? 'border-[#F4A4C0] bg-[#FFE8F0] text-[#C81E4B] dark:border-[#853D5E] dark:bg-[#3A1E2E] dark:text-[#FDA4AF]'
                            : 'border-[#EED9DE] bg-white text-[#6E5960] hover:text-[#A80D47] dark:border-[#3E2D3D] dark:bg-[#241B29] dark:text-[#C5B2BA]'
                        }`}
                      >
                        <Heart
                          className={`h-3.5 w-3.5 ${
                            likedIds.includes(featuredCharacter.id)
                              ? 'fill-current'
                              : ''
                          }`}
                          aria-hidden="true"
                        />
                        <span>{featuredCharacter.likesCount || 0}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            )}

            <section id="noi-vao-o" className="mx-auto mt-10 max-w-5xl">
              <div className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#FCEEF2] to-[#EAF2FE] text-xs text-[#A80D47] ring-1 ring-[#EED9DE] dark:from-[#331622] dark:to-[#230E18] dark:text-[#FDA4AF] dark:ring-[#6B2D44]"
                >
                  ✦
                </span>
                <div>
                  <h2 className="inline-block bg-gradient-to-r from-[#241B1E] via-[#A80D47] to-[#5B4F8A] bg-clip-text py-0.5 text-xl leading-snug font-bold tracking-tight text-transparent sm:text-2xl dark:from-[#FFF0F6] dark:via-[#FDA4AF] dark:to-[#F9A8D4]">
                    Nơi vào ổ
                  </h2>
                  <p className="mt-1 text-sm text-[#6E5960] dark:text-[#BBA7B0]">
                    Chọn một góc nhỏ bên dưới để khám phá Ổ kẹo của Wyn.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <button
                  type="button"
                  onClick={() => navigateTo('characters')}
                  className="group flex flex-col rounded-2xl border border-[#EED9DE] bg-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D9A7B5] hover:shadow-sm dark:border-[#392935] dark:bg-[#1E1721] dark:hover:border-[#62435A]"
                >
                  <div className="flex w-full items-center justify-between text-xs font-medium text-[#9E888F] dark:text-[#A9959E]">
                    <span className="font-mono tabular-nums">01</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-[#A80D47] transition-transform duration-200 group-hover:translate-x-0.5 dark:text-[#FB7185]"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-3 flex h-24 w-full items-center justify-center rounded-xl bg-[#FCEEF2] dark:bg-[#2B1F2E]">
                    <Archive className="h-7 w-7 text-[#A80D47] dark:text-[#FB7185]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-xs font-bold tracking-wide text-[#241B1E] dark:text-[#F5ECF0]">
                    Ổ CHỨA KẸO
                  </h3>
                  <p className="mt-1 text-xs text-[#6E5960] dark:text-[#BBA7B0]">
                    Xem trang chứa thẻ nhân vật
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('love')}
                  className="group flex flex-col rounded-2xl border border-[#EED9DE] bg-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D9A7B5] hover:shadow-sm dark:border-[#392935] dark:bg-[#1E1721] dark:hover:border-[#62435A]"
                >
                  <div className="flex w-full items-center justify-between text-xs font-medium text-[#9E888F] dark:text-[#A9959E]">
                    <span className="font-mono tabular-nums">02</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-[#A80D47] transition-transform duration-200 group-hover:translate-x-0.5 dark:text-[#FB7185]"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-3 flex h-24 w-full items-center justify-center rounded-xl bg-[#FCEEF2] dark:bg-[#2B1F2E]">
                    <Heart className="h-7 w-7 text-[#A80D47] dark:text-[#FB7185]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-xs font-bold tracking-wide text-[#241B1E] dark:text-[#F5ECF0]">
                    NƠI GỬI LỜI YÊU CHO CHỒNG
                  </h3>
                  <p className="mt-1 text-xs text-[#6E5960] dark:text-[#BBA7B0]">
                    Gửi nhận xét về char
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('gacha')}
                  className="group flex flex-col rounded-2xl border border-[#EED9DE] bg-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D9A7B5] hover:shadow-sm dark:border-[#392935] dark:bg-[#1E1721] dark:hover:border-[#62435A]"
                >
                  <div className="flex w-full items-center justify-between text-xs font-medium text-[#9E888F] dark:text-[#A9959E]">
                    <span className="font-mono tabular-nums">03</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-[#9E6B08] transition-transform duration-200 group-hover:translate-x-0.5 dark:text-[#FBBF24]"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-3 flex h-24 w-full items-center justify-center rounded-xl bg-[#FCEEF2] dark:bg-[#2B1F2E]">
                    <Gift className="h-7 w-7 text-[#9E6B08] dark:text-[#FBBF24]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-xs font-bold tracking-wide text-[#241B1E] dark:text-[#F5ECF0]">
                    GACHA KẸO NGON
                  </h3>
                  <p className="mt-1 text-xs text-[#6E5960] dark:text-[#BBA7B0]">
                    Quay thử vận may kẹo ngọt
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('ranking')}
                  className="group flex flex-col rounded-2xl border border-[#EED9DE] bg-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D9A7B5] hover:shadow-sm dark:border-[#392935] dark:bg-[#1E1721] dark:hover:border-[#62435A]"
                >
                  <div className="flex w-full items-center justify-between text-xs font-medium text-[#9E888F] dark:text-[#A9959E]">
                    <span className="font-mono tabular-nums">04</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-[#9E6B08] transition-transform duration-200 group-hover:translate-x-0.5 dark:text-[#FBBF24]"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-3 flex h-24 w-full items-center justify-center rounded-xl bg-[#FCEEF2] dark:bg-[#2B1F2E]">
                    <BarChart2 className="h-7 w-7 text-[#9E6B08] dark:text-[#FBBF24]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-xs font-bold tracking-wide text-[#241B1E] dark:text-[#F5ECF0]">
                    Bảng Xếp Hạng vị kẹo
                  </h3>
                  <p className="mt-1 text-xs text-[#6E5960] dark:text-[#BBA7B0]">
                    Các vị kẹo được yêu thích
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('genres')}
                  className="group flex flex-col rounded-2xl border border-[#EED9DE] bg-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D9A7B5] hover:shadow-sm dark:border-[#392935] dark:bg-[#1E1721] dark:hover:border-[#62435A]"
                >
                  <div className="flex w-full items-center justify-between text-xs font-medium text-[#9E888F] dark:text-[#A9959E]">
                    <span className="font-mono tabular-nums">05</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-[#A80D47] transition-transform duration-200 group-hover:translate-x-0.5 dark:text-[#FB7185]"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-3 flex h-24 w-full items-center justify-center rounded-xl bg-[#FCEEF2] dark:bg-[#2B1F2E]">
                    <Tag className="h-7 w-7 text-[#A80D47] dark:text-[#FB7185]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-xs font-bold tracking-wide text-[#241B1E] dark:text-[#F5ECF0]">
                    THỂ LOẠI
                  </h3>
                  <p className="mt-1 text-xs text-[#6E5960] dark:text-[#BBA7B0]">
                    Xem trang riêng các thể loại
                  </p>
                </button>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'characters' && (
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
            <div className="flex flex-col justify-between gap-4 border-b border-[#F0DCE1] pb-6 sm:flex-row sm:items-end dark:border-[#352632]">
              <div>
                <button
                  type="button"
                  onClick={() => navigateTo('home')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A80D47] hover:underline dark:text-[#FB7185]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Quay lại Trang chủ</span>
                </button>
                <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#241B1E] sm:text-3xl dark:text-[#F5ECF0]">
                  Ổ chứa kẹo
                </h1>
                <p className="mt-1 text-sm text-[#6E5960] dark:text-[#BBA7B0]">
                  Nhấp vào mỗi thẻ nhân vật để xem ảnh, vị kẹo, thể loại, backstory, tin nhắn đầu và link nhân vật.
                </p>
              </div>

              {characters.length > 0 && (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9E888F]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm theo tên, vị kẹo, backstory..."
                      aria-label="Tìm kiếm nhân vật"
                      className="w-full rounded-xl border border-[#EAD4DA] bg-white py-2 pr-4 pl-10 text-sm text-[#241B1E] placeholder:text-[#A89299] focus:border-[#A80D47] focus:outline-none sm:w-64 dark:border-[#3E2D3A] dark:bg-[#1E1721] dark:text-[#F5ECF0] dark:placeholder:text-[#8E7883]"
                    />
                  </div>

                  <select
                    value={sortMode}
                    onChange={(e) => setSortMode(e.target.value as SortMode)}
                    aria-label="Sắp xếp nhân vật"
                    className="rounded-xl border border-[#EAD4DA] bg-white px-3.5 py-2 text-sm font-medium text-[#241B1E] focus:border-[#A80D47] focus:outline-none dark:border-[#3E2D3A] dark:bg-[#1E1721] dark:text-[#F5ECF0]"
                  >
                    <option value="newest">Mới nhất</option>
                    <option value="mostLiked">Nhiều tim nhất ♥</option>
                    <option value="oldest">Cũ nhất</option>
                    <option value="az">Theo tên A–Z</option>
                  </select>
                </div>
              )}
            </div>

            <div className="mt-6">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-expanded={isCharactersGenreOpen}
                  onClick={() => setIsCharactersGenreOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-colors ${
                    isCharactersGenreOpen || selectedGenre !== 'Tất cả'
                      ? 'border-[#A80D47] bg-[#FCEEF2] text-[#A80D47] dark:border-[#FF8EB8] dark:bg-[#341E30] dark:text-[#FDA4AF]'
                      : 'border-[#EAD4DA] bg-white text-[#241B1E] hover:border-[#D9A7B5] dark:border-[#3E2D3A] dark:bg-[#1E1721] dark:text-[#F5ECF0] dark:hover:border-[#5D435E]'
                  }`}
                >
                  <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Thể loại</span>
                  {selectedGenre !== 'Tất cả' ? (
                    <span className="rounded-md bg-[#A80D47] px-1.5 py-0.5 text-[10px] font-semibold text-white dark:bg-[#E11D48]">
                      {selectedGenre}
                    </span>
                  ) : (
                    <span className="rounded-md bg-[#F7E8EC] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#7A636A] dark:bg-[#2E2231] dark:text-[#C8B2BF]">
                      {uniqueGenres.length}
                    </span>
                  )}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      isCharactersGenreOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                <span className="text-xs text-[#8A7178] dark:text-[#9E8796]">
                  Bấm vào ô Thể loại để xem tất cả thể loại nhân vật
                </span>
                <button
                  type="button"
                  onClick={() => navigateTo('genres')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#A80D47] hover:underline dark:text-[#FDA4AF]"
                >
                  <span>Xem trang Thể loại riêng</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>

              {isCharactersGenreOpen && (
                <div
                  className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#F0DCE1] bg-white p-2 dark:border-[#352632] dark:bg-[#1E1721]"
                  role="tablist"
                  aria-label="Lọc theo thể loại"
                >
                  {uniqueGenres.length > 0 ? (
                    <>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={selectedGenre === 'Tất cả'}
                        onClick={() => setSelectedGenre('Tất cả')}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          selectedGenre === 'Tất cả'
                            ? 'bg-[#A80D47] text-white dark:bg-[#E11D48]'
                            : 'text-[#6E5960] hover:bg-[#FCEEF2] hover:text-[#241B1E] dark:text-[#BBA7B0] dark:hover:bg-[#2B202E] dark:hover:text-white'
                        }`}
                      >
                        Tất cả thể loại ({characters.length})
                      </button>
                      {uniqueGenres.map((genre) => {
                        const count = characters.filter((c) =>
                          parseGenreList(c.genre).some(
                            (g) => g.toLowerCase() === genre.toLowerCase()
                          )
                        ).length;
                        return (
                          <button
                            key={genre}
                            type="button"
                            role="tab"
                            aria-selected={selectedGenre === genre}
                            onClick={() => setSelectedGenre(genre)}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                              selectedGenre === genre
                                ? 'bg-[#A80D47] text-white dark:bg-[#E11D48]'
                                : 'text-[#6E5960] hover:bg-[#FCEEF2] hover:text-[#241B1E] dark:text-[#BBA7B0] dark:hover:bg-[#2B202E] dark:hover:text-white'
                            }`}
                          >
                            {genre} ({count})
                          </button>
                        );
                      })}
                    </>
                  ) : (
                    <p className="px-2 py-1 text-xs text-[#7A636A] dark:text-[#BBA7B0]">
                      Chưa có thể loại nào được viết. Khi có nhân vật mới, các thể loại sẽ hiện tại đây.
                    </p>
                  )}
                </div>
              )}
            </div>

            {characters.length > 0 && uniqueFlavors.length > 0 && (
              <div
                className="mt-3 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#F0DCE1] bg-white/90 p-1.5 dark:border-[#352632] dark:bg-[#1E1721]/90"
                role="tablist"
                aria-label="Lọc theo vị kẹo"
              >
                <span className="inline-flex items-center gap-1 px-2.5 text-[11px] font-bold text-[#A80D47] dark:text-[#FDA4AF]">
                  <Candy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Vị kẹo:</span>
                </span>
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedFlavor === 'Tất cả'}
                  onClick={() => setSelectedFlavor('Tất cả')}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selectedFlavor === 'Tất cả'
                      ? 'bg-[#A80D47] text-white dark:bg-[#E11D48]'
                      : 'text-[#6E5960] hover:bg-[#FCEEF2] hover:text-[#241B1E] dark:text-[#BBA7B0] dark:hover:bg-[#2B202E] dark:hover:text-white'
                  }`}
                >
                  Tất cả vị
                </button>
                {uniqueFlavors.map((flavor) => (
                  <button
                    key={flavor}
                    type="button"
                    role="tab"
                    aria-selected={selectedFlavor === flavor}
                    onClick={() => setSelectedFlavor(flavor)}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      selectedFlavor === flavor
                        ? 'bg-[#A80D47] text-white dark:bg-[#E11D48]'
                        : 'text-[#6E5960] hover:bg-[#FCEEF2] hover:text-[#241B1E] dark:text-[#BBA7B0] dark:hover:bg-[#2B202E] dark:hover:text-white'
                    }`}
                  >
                    {flavor}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-8">
              {characters.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#E6C9D1] bg-white px-6 py-16 text-center dark:border-[#443140] dark:bg-[#1E1721]">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FCEEF2] text-[#A80D47] dark:bg-[#2B1F2E] dark:text-[#FB7185]">
                    <Archive className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h2 className="mt-5 text-xl font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                    Ổ kẹo đang có {characters.length} vị kẹo
                  </h2>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-[#6E5960] dark:text-[#BBA7B0]">
                    Khi có nhân vật mới, các thẻ sẽ hiển thị tại đây để bạn nhấp vào xem chi tiết.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigateTo('home')}
                    className="mt-6 rounded-xl border border-[#E7C6CE] bg-[#FDF6F7] px-5 py-2.5 text-xs font-semibold text-[#A80D47] transition-colors hover:bg-[#FCEEF2] dark:border-[#423040] dark:bg-[#2A1F2D] dark:text-[#FDA4AF] dark:hover:bg-[#362839]"
                  >
                    Quay lại Trang chủ
                  </button>
                </div>
              ) : filteredCharacters.length === 0 ? (
                <div className="rounded-3xl border border-[#EED9DE] bg-white px-6 py-14 text-center dark:border-[#392935] dark:bg-[#1E1721]">
                  <h2 className="text-lg font-bold text-[#241B1E] dark:text-[#F5ECF0]">
                    Không tìm thấy vị kẹo phù hợp
                  </h2>
                  <p className="mt-2 text-sm text-[#6E5960] dark:text-[#BBA7B0]">
                    Thử đổi từ khóa tìm kiếm hoặc chọn lại thể loại / vị kẹo khác.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedGenre('Tất cả');
                      setSelectedFlavor('Tất cả');
                    }}
                    className="mt-5 rounded-xl border border-[#E7C6CE] bg-[#FDF6F7] px-4 py-2 text-xs font-semibold text-[#A80D47] transition-colors hover:bg-[#FCEEF2] dark:border-[#423040] dark:bg-[#2A1F2D] dark:text-[#FDA4AF]"
                  >
                    Đặt lại bộ lọc
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-7 lg:grid-cols-2 lg:gap-7">
                  {filteredCharacters.map((character, index) => (
                    <CharacterCard
                      key={character.id}
                      character={character}
                      index={index}
                      isLiked={likedIds.includes(character.id)}
                      effectsEnabled={displaySettings.effectsEnabled}
                      onToggleLike={(item) => void handleToggleLikeCharacter(item)}
                      onSelect={(item) => setSelectedCharacterId(item.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'genres' && (
          <GenresSection
            characters={characters}
            likedIds={likedIds}
            selectedGenre={selectedGenre}
            effectsEnabled={displaySettings.effectsEnabled}
            onSelectGenre={(genre) => setSelectedGenre(genre)}
            onSelectCharacter={(char) => setSelectedCharacterId(char.id)}
            onToggleLike={(item) => void handleToggleLikeCharacter(item)}
            onGoToCharacters={() => navigateTo('characters')}
            onBackHome={() => navigateTo('home')}
          />
        )}

        {activeTab === 'profile' && (
          <UserProfileSection
            firebaseUser={firebaseUser}
            guestProfile={guestProfile}
            onGuestChange={handleGuestProfileChange}
            onOpenAuthModal={() => setIsUserAuthModalOpen(true)}
            onBackHome={() => navigateTo('home')}
            onGoToCharacters={() => navigateTo('characters')}
          />
        )}

        {activeTab === 'love' && (
          <LoveFeedbackSection
            characters={characters}
            feedbacks={feedbacks}
            isAdminUnlocked={isAdminUnlocked}
            defaultSenderName={activeUserDisplayName}
            effectsEnabled={displaySettings.effectsEnabled}
            onAddFeedback={(item) => void handleAddFeedback(item)}
            onDeleteFeedback={(id) => void handleDeleteFeedback(id)}
            onBackHome={() => navigateTo('home')}
            onGoToCharacters={() => navigateTo('characters')}
          />
        )}

        {activeTab === 'gacha' && (
          <CandyGachaSection
            characters={characters}
            effectsEnabled={displaySettings.effectsEnabled}
            cloudHistory={gachaPulls}
            isCloudSynced={Boolean(firebaseUser?.uid)}
            onRecordPulls={handleRecordGachaPulls}
            onClearHistory={handleClearGachaHistory}
            onSelectCharacter={(char) => setSelectedCharacterId(char.id)}
            onBackHome={() => navigateTo('home')}
            onGoToCharacters={() => navigateTo('characters')}
          />
        )}

        {activeTab === 'ranking' && (
          <CandyRankingSection
            characters={characters}
            feedbacks={feedbacks}
            effectsEnabled={displaySettings.effectsEnabled}
            onSelectCharacter={(char) => setSelectedCharacterId(char.id)}
            onGoToLove={() => navigateTo('love')}
            onGoToCharacters={() => navigateTo('characters')}
            onBackHome={() => navigateTo('home')}
          />
        )}

        {activeTab === 'about' && (
          <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A80D47] hover:underline dark:text-[#FB7185]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Quay lại Trang chủ</span>
            </button>

            <div className="mt-4 rounded-3xl border border-[#EED9DE] bg-white p-7 sm:p-10 leading-relaxed dark:border-[#392935] dark:bg-[#1E1721]">
              <p className="text-xs font-semibold text-[#A80D47] dark:text-[#FB7185]">
                Giới thiệu
              </p>
              <h1 className="mt-2 font-[family-name:var(--font-script)] text-3xl text-[#A80D47] sm:text-4xl dark:text-[#FB7185]">
                1 chút về chủ chiếc ổ này
              </h1>
              <div className="mt-5 space-y-2 text-sm text-[#5E4A50] sm:text-base dark:text-[#D9C7CF]">
                <p className="font-bold text-[#A80D47] dark:text-[#FB7185]">⋆୨୧˚𝓟𝓲𝓷𝓟𝓸𝓼𝓽-𝓐𝓫𝓸𝓾𝓜𝓮˚୨୧⋆</p>
                <p>જ⁀➴ ♡ Name: Lâm Hy</p>
                <p>જ⁀➴ ♡ Nickname: Wyn or Hy Hy</p>
                <p>જ⁀➴ ♡ Thể loại: Đa dạng ( chủ yếu ngọt và ngược không làm 18+/NSFW chỉ có SFW )</p>
                <p>જ⁀➴ ♡ Tâm tư giới thiệu: Chắc có lẽ là cơ duyên đưa Wyn đến với thế giới chatbot ´꒳` Từ một user vô danh, Wyn thử một lần mang những đứa con tinh thần ra mắt mọi người 🎀. Được đón nhận và ủng hộ là niềm vui của Wyn. Cảm ơn mọi người nhiều nha ᰔᩚᰔᩚᰔᩚ</p>
                <p>જ⁀➴ ♡ Wyn có sử dụng sự trợ giúp của AI</p>
                <p className="font-mono text-xs text-[#9E888F] py-1">˚𓍯𓂃𓏧𓏧𓏧𓏧𓏧𓏧𓏧𓏧𓏧𓏧𓏧𓏧𓏧♡</p>
                <p className="font-bold text-[#A80D47] dark:text-[#FB7185]">┊𝓜ộ𝓽 𝓬𝓱ú𝓽 𝓵ờ𝓲 𝔂ê𝓾┊</p>
                <p>౨ৎ Gói ghém những hương vị kẹo ngọt để bạn chọn cho mình một chiếc ổ xinh xinh, cùng đôi dòng tâm tư nhỏ nhắn gửi đến các nàng.</p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigateTo('characters')}
                  className="rounded-xl bg-[#A80D47] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#8E0A3B] dark:bg-[#E11D48] dark:hover:bg-[#BE123C]"
                >
                  Mở Ổ chứa kẹo
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('home')}
                  className="rounded-xl border border-[#E7C6CE] bg-[#FDF6F7] px-5 py-2.5 text-xs font-semibold text-[#A80D47] transition-colors hover:bg-[#FCEEF2] dark:border-[#423040] dark:bg-[#2A1F2D] dark:text-[#FDA4AF]"
                >
                  Về Trang chủ
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="relative z-10 border-t border-[#F2DFE3] bg-white/80 backdrop-blur-xs dark:border-[#2F222D] dark:bg-[#19131C]/85">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-1.5 px-4 pt-2.5 pb-14 text-xs text-[#6E5960] sm:justify-between sm:px-48 sm:py-2.5 lg:px-56 dark:text-[#BBA7B0]">
          <span className="text-[13px] leading-relaxed font-semibold text-[#241B1E] dark:text-[#F5ECF0]">
            Ổ kẹo của Wyn
          </span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="hover:text-[#A80D47] dark:hover:text-[#FB7185]"
            >
              Trang chủ
            </button>
            <button
              type="button"
              onClick={() => navigateTo('characters')}
              className="hover:text-[#A80D47] dark:hover:text-[#FB7185]"
            >
              Ổ chứa kẹo
            </button>
            <button
              type="button"
              onClick={() => navigateTo('about')}
              className="hover:text-[#A80D47] dark:hover:text-[#FB7185]"
            >
              Giới thiệu
            </button>
          </div>
        </div>
      </footer>

      <MusicPlayerBar
        tracks={musicTracks}
        effectsEnabled={displaySettings.effectsEnabled}
      />

      <DisplayControlBar
        settings={displaySettings}
        onChange={setDisplaySettings}
      />

      <CharacterDetailModal
        character={selectedCharacter}
        isLiked={
          selectedCharacter ? likedIds.includes(selectedCharacter.id) : false
        }
        onToggleLike={(item) => void handleToggleLikeCharacter(item)}
        onClose={() => setSelectedCharacterId(null)}
      />

      <UserAuthModal
        isOpen={isUserAuthModalOpen}
        firebaseUser={firebaseUser}
        guestProfile={guestProfile}
        onGuestChange={handleGuestProfileChange}
        onClose={() => setIsUserAuthModalOpen(false)}
      />

      <VisitorWelcomeModal
        isOpen={
          !isInitialLoading &&
          isVisitorWelcomeOpen &&
          !guestProfile?.active &&
          !firebaseUser
        }
        onSuccess={(profile, user) => {
          setGuestProfile(profile);
          saveGuestProfile(profile);
          if (user && user.isAnonymous) {
            const existingCloud = cloudProfileRef.current;
            if (!existingCloud) {
              const seed: UserCloudProfile = {
                displayName: profile.displayName || 'Khách ghé ổ',
                avatarUrl: profile.avatarUrl || '',
                bio: profile.bio || '',
                likedCharacterIds: likedIdsRef.current,
              };
              cloudProfileRef.current = seed;
              void saveUserProfileInCloud(user.uid, seed).catch(() => undefined);
            }
          }
          setIsVisitorWelcomeOpen(false);
        }}
      />

      <AdminModal
        isOpen={isAdminModalOpen}
        isUnlocked={isAdminUnlocked}
        appearance={appearance}
        characters={characters}
        tracks={musicTracks}
        savedGenres={savedGenres}
        onUnlock={() => setIsAdminUnlocked(true)}
        onLock={() => setIsAdminUnlocked(false)}
        onClose={() => setIsAdminModalOpen(false)}
        onChangeAppearance={handleChangeAppearance}
        onAddCharacter={handleAddCharacter}
        onDeleteCharacter={handleDeleteCharacter}
        onAddTrack={handleAddTrack}
        onDeleteTrack={handleDeleteTrack}
        onResetDefaultTracks={handleResetDefaultTracks}
        onSaveGenres={handleSaveGenres}
        onDeleteSavedGenre={handleDeleteSavedGenre}
        onSyncAllToCloud={handleSyncAllToCloud}
      />

      {isInitialLoading && (
        <InitialCandyLoader
          avatarUrl={appearance.avatarUrl}
          loadingBgUrl={appearance.loadingBgUrl}
          loadingBgOpacity={appearance.loadingBgOpacity}
          candyCount={characters.length}
          effectsEnabled={displaySettings.effectsEnabled}
          onFinish={() => setIsInitialLoading(false)}
        />
      )}
    </div>
  );
}
