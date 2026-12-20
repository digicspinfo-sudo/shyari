import {
  ArrowRight,
  Bookmark,
  Building2,
  Check,
  Download,
  Film,
  Languages,
  LayoutGrid,
  Lock,
  LogOut,
  Music2,
  Plus,
  Search,
  Settings,
  Share2,
  Trash2,
  UserRound,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { BrandEmblem, BrandWordmark } from './components/BrandLogo';
import { FrameCardPreview } from './components/FrameCardPreview';
import { HeroCardDeck } from './components/HeroCardDeck';
import { PolicyModal } from './components/PolicyModal';
import { SettingsModal } from './components/SettingsModal';
import { SongPickerModal } from './components/SongPickerModal';
import { StudioModal } from './components/StudioModal';
import { TopBar } from './components/TopBar';
import {
  CATEGORIES,
  DEFAULT_AVATAR_URL,
  DEFAULT_PROFILE,
  LANGUAGES,
  SHOWCASE_CATEGORIES,
  TEMPLATES,
  TEMPLATE_COUNTS_BY_CATEGORY,
  TEMPLATE_COUNTS_BY_LANGUAGE,
  THEME_FILTERS,
  getBackgroundById,
  getCategoryLabel,
  getLanguageLabel,
} from './data/templates';
import {
  AuthUser,
  CategoryId,
  LanguageId,
  SavedFrame,
  StudioConfig,
  TemplateItem,
  TemplateTheme,
  UserProfile,
} from './types';
import { PlaybackSnapshot, audioEngine } from './utils/audioEngine';
import {
  exportCanvasAsPngBlob,
  recordAnimatedStatusVideo,
  slugifyFilename,
  triggerBlobDownload,
} from './utils/canvasRenderer';
import {
  ActiveSong,
  StoredSong,
  createSongId,
  deleteSongFromLibrary,
  loadSavedSongs,
  probeAudioDuration,
  saveSongToLibrary,
  updateSongTrimInLibrary,
} from './utils/songLibrary';
import { getHeroDeckTemplates, getTimeAndSeasonContext } from './utils/timeSeason';
import {
  getCurrentSession,
  loadProfile,
  loadSavedFrames,
  logoutLocalAccount,
  persistSavedFrames,
  saveProfile,
} from './utils/storage';

type PendingAction =
  | { type: 'open-studio' }
  | { type: 'open-template'; template: TemplateItem }
  | { type: 'select-category'; category: CategoryId }
  | { type: 'select-language'; language: LanguageId }
  | { type: 'open-business' }
  | null;

function templateToStudioConfig(
  template: TemplateItem,
  profile: UserProfile
): StudioConfig {
  const bg = getBackgroundById(template.backgroundId);
  return {
    templateId: template.id,
    title: template.title,
    category: template.category,
    language: template.language,
    theme: template.theme,
    lines: template.lines,
    attribution: template.attribution,
    kicker: template.kicker,
    backgroundId: template.backgroundId,
    accentColor: template.accentColor || bg.defaultAccent,
    frameStyle:
      profile.mode === 'business'
        ? 'business-strip'
        : profile.defaultFrameStyle || template.recommendedFrame,
    aspectRatio: '4:5',
    fontStyle: template.fontStyle,
    textAlign: template.textAlign,
    fontSizeScale: 1,
    scrimOpacity: bg.defaultScrim,
  };
}

function blankStudioConfig(profile: UserProfile): StudioConfig {
  return {
    templateId: 'custom',
    title: 'My Custom Shayari',
    category: 'shayari',
    language: 'english',
    kicker: 'Original Verse',
    lines:
      'Write the lines that stay with you,\nframe them with your own name,\nand share them in one tap.',
    attribution: 'My Words',
    backgroundId: 'img-shayari-night',
    accentColor: '#E0BA6F',
    frameStyle: profile.mode === 'business' ? 'business-strip' : profile.defaultFrameStyle,
    aspectRatio: '9:16',
    fontStyle: 'serif',
    textAlign: 'center',
    fontSizeScale: 1,
    scrimOpacity: 0.56,
  };
}

const FEATURE_ITEMS = [
  {
    icon: LayoutGrid,
    title: 'Ready-made templates',
    body: 'Festivals, good morning & night, motivation, shayari, devotion, and astrology — ready to personalize anytime.',
  },
  {
    icon: UserRound,
    title: 'Your name & photo, built in',
    body: 'Add them once. Every frame you open is already personalized — no manual editing or cropping required.',
  },
  {
    icon: Building2,
    title: 'Made for personal & business',
    body: 'Share wishes with your photo, or switch to Business mode to stamp your photo, phone number, and city.',
  },
  {
    icon: Languages,
    title: 'In your language',
    body: 'Express yourself naturally across English, Hinglish, and Hindi Devanagari typography with crisp contrast.',
  },
  {
    icon: Share2,
    title: 'Download & share in one tap',
    body: 'Export high-resolution 1080p PNG cards sized for WhatsApp Status (9:16), Portrait (4:5), and Square (1:1).',
  },
];

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(() => getCurrentSession());
  const [profile, setProfile] = useState<UserProfile>(() => {
    const existing = getCurrentSession();
    return existing ? loadProfile(existing.id) : DEFAULT_PROFILE;
  });
  const [savedFrames, setSavedFrames] = useState<SavedFrame[]>(() => {
    const existing = getCurrentSession();
    return existing ? loadSavedFrames(existing.id) : [];
  });

  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [activeTheme, setActiveTheme] = useState<TemplateTheme | null>(null);
  const [activeLanguage, setActiveLanguage] = useState<LanguageId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [forNowOnly, setForNowOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(24);
  const [now, setNow] = useState(() => new Date());

  // Persistent real-song library (NO fake/synthetic tunes!)
  const [songs, setSongs] = useState<ActiveSong[]>([]);
  const [activeSongId, setActiveSongId] = useState<string | null>(null);
  const [isSongMuted, setIsSongMuted] = useState(true);
  const [songVolume, setSongVolume] = useState(0.9);
  const [songPickerOpen, setSongPickerOpen] = useState(false);
  const [playbackSnap, setPlaybackSnap] = useState<PlaybackSnapshot>(() =>
    audioEngine.getSnapshot()
  );
  const [recordingCard, setRecordingCard] = useState<{ id: string; pct: number } | null>(null);

  const activeSong = useMemo(
    () => songs.find((s) => s.id === activeSongId) ?? null,
    [songs, activeSongId]
  );

  // Load saved real songs from IndexedDB on mount
  useEffect(() => {
    let mounted = true;
    const createdUrls: string[] = [];
    void loadSavedSongs().then((list) => {
      if (!mounted) return;
      const hydrated: ActiveSong[] = list.map((s) => {
        const url = URL.createObjectURL(s.blob);
        createdUrls.push(url);
        return { ...s, url };
      });
      setSongs(hydrated);
      if (hydrated.length > 0) {
        setActiveSongId(hydrated[0].id);
        audioEngine.setActiveSong(hydrated[0], false);
      }
    });
    const unsub = audioEngine.subscribe((snap) => setPlaybackSnap(snap));
    return () => {
      mounted = false;
      unsub();
      audioEngine.stopAll();
      createdUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(id);
  }, []);

  const contextMeta = useMemo(() => getTimeAndSeasonContext(now), [now]);
  const heroDeckTemplates = useMemo(
    () => getHeroDeckTemplates(TEMPLATES, contextMeta),
    [contextMeta]
  );

  useEffect(() => {
    setVisibleCount(24);
  }, [activeCategory, activeTheme, activeLanguage, searchQuery, forNowOnly]);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'signup'>('login');
  const [authReason, setAuthReason] = useState<string | undefined>(undefined);
  const pendingActionRef = useRef<PendingAction>(null);

  const [policyModal, setPolicyModal] = useState<'privacy' | 'terms' | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'profile' | 'terms'>('profile');
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioConfig, setStudioConfig] = useState<StudioConfig>(() =>
    templateToStudioConfig(TEMPLATES[0], DEFAULT_PROFILE)
  );
  const [toast, setToast] = useState<string | null>(null);

  const notify = (message: string) => setToast(message);
  const handleCloseStudio = useCallback(() => setStudioOpen(false), []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(id);
  }, [toast]);

  const scrollToWorkspace = () => {
    setTimeout(() => {
      document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const openProfileSettings = () => {
    setSettingsTab('profile');
    setSettingsOpen(true);
  };

  const requireLogin = (
    action: PendingAction,
    reason?: string,
    mode: 'login' | 'signup' = 'login'
  ): boolean => {
    if (user) return true;
    pendingActionRef.current = action;
    setAuthReason(reason);
    setAuthInitialMode(mode);
    setAuthModalOpen(true);
    return false;
  };

  const handleProfileChange = (next: UserProfile) => {
    setProfile(next);
    if (user) {
      saveProfile(user.id, next);
    }
  };

  const executePendingAction = (
    action: PendingAction,
    loadedProfile: UserProfile
  ) => {
    if (!action) {
      scrollToWorkspace();
      return;
    }
    switch (action.type) {
      case 'open-studio':
        setStudioConfig(blankStudioConfig(loadedProfile));
        setStudioOpen(true);
        break;
      case 'open-template':
        setStudioConfig(templateToStudioConfig(action.template, loadedProfile));
        setStudioOpen(true);
        break;
      case 'select-category':
        setActiveCategory(action.category);
        scrollToWorkspace();
        break;
      case 'select-language':
        setActiveLanguage(action.language);
        scrollToWorkspace();
        break;
      case 'open-business': {
        const nextBiz: UserProfile = {
          ...loadedProfile,
          mode: 'business',
          defaultFrameStyle: 'business-strip',
        };
        setProfile(nextBiz);
        const currentUser = getCurrentSession();
        if (currentUser) saveProfile(currentUser.id, nextBiz);
        setActiveCategory('business');
        openProfileSettings();
        break;
      }
    }
  };

  const handleAuthSuccess = (loggedInUser: AuthUser) => {
    const loadedProfile = loadProfile(loggedInUser.id);
    const loadedSaved = loadSavedFrames(loggedInUser.id);
    setUser(loggedInUser);
    setProfile(loadedProfile);
    setSavedFrames(loadedSaved);
    setAuthModalOpen(false);
    notify(`Welcome back, ${loggedInUser.name.split(' ')[0]}!`);

    const pending = pendingActionRef.current;
    pendingActionRef.current = null;
    executePendingAction(pending, loadedProfile);
  };

  const handleLogout = () => {
    audioEngine.stopAll();
    setIsSongMuted(true);
    logoutLocalAccount();
    setUser(null);
    setStudioOpen(false);
    setProfile(DEFAULT_PROFILE);
    setSavedFrames([]);
    notify('Signed out successfully.');
  };

  const handlePrimaryAction = () => {
    if (!requireLogin({ type: 'open-studio' }, 'Sign in to access the full ShayariFrame Studio in your browser.')) {
      return;
    }
    if (profile.mode === 'personal') {
      scrollToWorkspace();
      notify('Personal mode uses ready-made templates. Switch to Business mode to edit custom frames.');
      return;
    }
    setStudioConfig(blankStudioConfig(profile));
    setStudioOpen(true);
  };

  const handleUploadSong = async (file: File) => {
    if (!file.type.startsWith('audio/') && !/\.(mp3|wav|m4a|ogg|aac)$/i.test(file.name)) {
      notify('Please pick an MP3, M4A, WAV, or OGG song file.');
      return;
    }
    const totalDurationSec = await probeAudioDuration(file);
    const clipDurationSec: 10 | 12 | 15 = totalDurationSec >= 12 ? 12 : 10;
    const stored: StoredSong = {
      id: createSongId(),
      name: file.name.replace(/\.[^.]+$/, ''),
      mimeType: file.type || 'audio/mpeg',
      totalDurationSec,
      startSec: 0,
      clipDurationSec,
      addedAt: Date.now(),
      blob: file,
    };
    await saveSongToLibrary(stored);
    const active: ActiveSong = { ...stored, url: URL.createObjectURL(file) };
    setSongs((prev) => [active, ...prev]);
    setActiveSongId(active.id);
    setIsSongMuted(false);
    audioEngine.setActiveSong(active, false);
    audioEngine.setMuted(false);
    notify(`Playing your song: "${active.name}"`);
  };

  const handleSelectSong = (song: ActiveSong) => {
    setActiveSongId(song.id);
    setIsSongMuted(false);
    audioEngine.setActiveSong(song, false);
    audioEngine.setMuted(false);
    notify(`Playing: "${song.name}"`);
  };

  const handleDeleteSong = async (id: string) => {
    const target = songs.find((s) => s.id === id);
    await deleteSongFromLibrary(id);
    setSongs((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (activeSongId === id) {
        const fallback = next[0] ?? null;
        setActiveSongId(fallback?.id ?? null);
        audioEngine.setActiveSong(fallback, false);
        if (!fallback) setIsSongMuted(true);
      }
      return next;
    });
    if (target) {
      URL.revokeObjectURL(target.url);
      notify(`Removed "${target.name}" from My Songs.`);
    }
  };

  const handleUpdateSongTrim = (
    id: string,
    patch: Partial<Pick<ActiveSong, 'startSec' | 'clipDurationSec'>>
  ) => {
    setSongs((prev) =>
      prev.map((song) => {
        if (song.id !== id) return song;
        const nextDur = patch.clipDurationSec ?? song.clipDurationSec;
        const maxStart = Math.max(0, Math.floor(song.totalDurationSec - nextDur));
        const nextStart = Math.max(0, Math.min(maxStart, patch.startSec ?? song.startSec));
        const updated: ActiveSong = {
          ...song,
          startSec: nextStart,
          clipDurationSec: nextDur,
        };
        void updateSongTrimInLibrary(id, { startSec: nextStart, clipDurationSec: nextDur });
        if (activeSongId === id) {
          audioEngine.setActiveSong(updated, !isSongMuted);
        }
        return updated;
      })
    );
  };

  const handleToggleSongMute = () => {
    if (!activeSong) {
      setSongPickerOpen(true);
      notify('Choose or upload a real song (MP3/M4A/WAV) to play.');
      return;
    }
    const nextMuted = !isSongMuted;
    setIsSongMuted(nextMuted);
    audioEngine.setMuted(nextMuted);
    notify(nextMuted ? 'Song muted.' : `Playing: "${activeSong.name}"`);
  };

  const handleSongVolumeChange = (nextVol: number) => {
    setSongVolume(nextVol);
    audioEngine.setVolume(nextVol);
  };

  const handleReplaySong = () => {
    audioEngine.replayFromStart();
  };

  const handleCategoryClick = (categoryId: CategoryId) => {
    if (
      !requireLogin(
        { type: 'select-category', category: categoryId },
        `Sign in to personalize and download ${getCategoryLabel(categoryId)} templates.`
      )
    ) {
      return;
    }
    setActiveCategory(categoryId);
    scrollToWorkspace();
  };

  const handleLanguageClick = (languageId: LanguageId) => {
    if (
      !requireLogin(
        { type: 'select-language', language: languageId },
        `Sign in to browse ${getLanguageLabel(languageId)} templates with your name & photo.`
      )
    ) {
      return;
    }
    setActiveLanguage(languageId);
    scrollToWorkspace();
  };

  const handleBusinessClick = () => {
    if (
      !requireLogin(
        { type: 'open-business' },
        'Sign in to set up your business profile, photo, and branded posters.'
      )
    ) {
      return;
    }
    handleProfileChange({
      ...profile,
      mode: 'business',
      defaultFrameStyle: 'business-strip',
    });
    setActiveCategory('business');
    openProfileSettings();
  };

  const openTemplateInStudio = (template: TemplateItem) => {
    if (
      !requireLogin(
        { type: 'open-template', template },
        `Sign in to edit and download "${template.title}".`
      )
    ) {
      return;
    }
    setStudioConfig(templateToStudioConfig(template, profile));
    setStudioOpen(true);
  };

  const openSavedInStudio = (frame: SavedFrame) => {
    setStudioConfig({ ...frame });
    setStudioOpen(true);
  };

  const handleSaveFrame = (config: StudioConfig) => {
    if (!user) return;
    const existsIndex = savedFrames.findIndex(
      (item) =>
        (config.id && item.id === config.id) ||
        (item.templateId === config.templateId &&
          item.lines === config.lines &&
          item.frameStyle === config.frameStyle &&
          item.backgroundId === config.backgroundId)
    );
    if (existsIndex >= 0) {
      const updated = savedFrames.filter((_, idx) => idx !== existsIndex);
      setSavedFrames(updated);
      persistSavedFrames(user.id, updated);
      notify('Removed from saved collection.');
      return;
    }
    const newEntry: SavedFrame = {
      ...config,
      id: `sf-${Date.now()}`,
      savedAt: Date.now(),
    };
    const updated = [newEntry, ...savedFrames];
    setSavedFrames(updated);
    persistSavedFrames(user.id, updated);
    setStudioConfig({ ...config, id: newEntry.id });
    notify('Saved to your account.');
  };

  const handleDeleteSaved = (id: string) => {
    if (!user) return;
    const updated = savedFrames.filter((item) => item.id !== id);
    setSavedFrames(updated);
    persistSavedFrames(user.id, updated);
    notify('Removed saved frame.');
  };

  const handleQuickDownload = async (template: TemplateItem) => {
    if (!requireLogin({ type: 'open-template', template })) return;
    const cfg = templateToStudioConfig(template, profile);
    const blob = await exportCanvasAsPngBlob(cfg, profile);
    if (!blob) {
      notify('Could not export image.');
      return;
    }
    triggerBlobDownload(blob, `${slugifyFilename(template.title)}.png`);
    notify(`Downloaded "${template.title}" PNG.`);
  };

  const handleQuickVideoDownload = async (template: TemplateItem) => {
    if (!requireLogin({ type: 'open-template', template })) return;
    if (recordingCard) {
      notify('Please wait — another Status Video is currently recording.');
      return;
    }
    const cfg = templateToStudioConfig(template, profile);
    const durationSec = activeSong ? activeSong.clipDurationSec : 10;
    const withRealSong = Boolean(activeSong && !isSongMuted);
    setRecordingCard({ id: template.id, pct: 0 });
    try {
      if (withRealSong) {
        audioEngine.replayFromStart();
        await new Promise((r) => setTimeout(r, 120));
      }
      notify(
        withRealSong
          ? `Recording ${durationSec}s video with "${activeSong!.name}"...`
          : `Recording ${durationSec}s animated status video...`
      );
      const result = await recordAnimatedStatusVideo(cfg, profile, durationSec, (pct) => {
        setRecordingCard({ id: template.id, pct });
      });
      if (!result) {
        notify('Status Video recording is not supported on this browser. Try Chrome or Edge.');
        return;
      }
      triggerBlobDownload(
        result.blob,
        `${slugifyFilename(template.title)}-${durationSec}s-status.${result.ext}`
      );
      notify(
        withRealSong
          ? `Downloaded "${template.title}" video with your song (.${result.ext})!`
          : `Downloaded "${template.title}" ${durationSec}s video (.${result.ext})!`
      );
    } catch {
      notify('Could not download video. Please try again.');
    } finally {
      setRecordingCard(null);
    }
  };

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = TEMPLATES.filter((t) => {
      if (forNowOnly && !contextMeta.priorityCategories.includes(t.category)) return false;
      if (activeTheme && t.theme !== activeTheme) return false;
      if (activeCategory !== 'all' && t.category !== activeCategory) return false;
      if (activeLanguage !== 'all' && t.language !== activeLanguage) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.lines.toLowerCase().includes(q) ||
        t.kicker.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        (t.theme && t.theme.toLowerCase().includes(q))
      );
    });
    if (forNowOnly) {
      return [...list].sort(
        (a, b) =>
          contextMeta.priorityCategories.indexOf(a.category) -
          contextMeta.priorityCategories.indexOf(b.category)
      );
    }
    return list;
  }, [activeCategory, activeTheme, activeLanguage, searchQuery, forNowOnly, contextMeta]);

  const visibleTemplates = useMemo(
    () => filteredTemplates.slice(0, visibleCount),
    [filteredTemplates, visibleCount]
  );

  const hindiEnglishPct = useMemo(() => {
    const combined = TEMPLATE_COUNTS_BY_LANGUAGE.hindi + TEMPLATE_COUNTS_BY_LANGUAGE.english;
    return Math.round((combined / TEMPLATES.length) * 100);
  }, []);

  const isCurrentStudioSaved = savedFrames.some(
    (item) =>
      (studioConfig.id && item.id === studioConfig.id) ||
      (item.templateId === studioConfig.templateId &&
        item.lines === studioConfig.lines &&
        item.frameStyle === studioConfig.frameStyle &&
        item.backgroundId === studioConfig.backgroundId)
  );

  return (
    <div id="top" className="min-h-screen bg-[#0A0A09] text-[#F7F5F0]">
      <TopBar
        user={user}
        onPrimaryAction={handlePrimaryAction}
        onOpenSettings={(tab = 'profile') => {
          setSettingsTab(tab);
          setSettingsOpen(true);
        }}
        onOpenPolicy={() => setPolicyModal('privacy')}
        onLogout={handleLogout}
      />

      <main>
        {/* HERO SECTION — Obsidian Black & Gold with Animated Time & Season 3-Card Deck */}
        <section className="relative overflow-hidden">
          <div className="hero-glow animate-hero-glow pointer-events-none absolute top-10 right-0 h-[560px] w-[640px] lg:right-[4%]" />
          <div className="mx-auto max-w-[1240px] px-4 pt-10 pb-14 sm:px-8 sm:pt-20 sm:pb-24">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
              {/* Left Copy */}
              <div className="animate-fade-up relative z-10 lg:col-span-6">
                <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#E9C67B]">
                  {user
                    ? `${user.name} · ${contextMeta.timeLabel} · ${contextMeta.seasonLabel}`
                    : `${contextMeta.timeLabel} · ${contextMeta.seasonLabel} · Web studio, no app required`}
                </p>

                <h1
                  className="font-display mt-4 font-extrabold tracking-tight text-white sm:mt-5"
                  style={{ fontSize: 'clamp(2.2rem, 5.2vw, 4.4rem)', lineHeight: 1.06 }}
                >
                  Your name.
                  <br />
                  Your photo.
                  <br />
                  <span className="text-gold-gradient">On every shayari &amp; wish.</span>
                </h1>

                <p className="mt-6 max-w-lg text-base leading-relaxed text-[#C4C0B6] sm:text-[17px]">
                  Ready-made templates for festivals, good mornings, shayari, devotion, and daily business wishes — personalized with your name and photo right inside your browser after login.
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={handlePrimaryAction}
                    className="bg-gold-cta inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-7 py-3.5 text-sm font-bold text-[#12110E] shadow-[0_8px_32px_rgba(224,186,111,0.22)] transition-opacity hover:opacity-92"
                  >
                    {user ? 'Open Frame Studio' : 'Login to Start Creating'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  {!user ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAuthInitialMode('signup');
                        setAuthReason('Create your free ShayariFrame account to unlock every template and download.');
                        setAuthModalOpen(true);
                      }}
                      className="cursor-pointer whitespace-nowrap px-2 py-2 text-sm font-semibold text-[#D6D2C9] transition-colors hover:text-[#E0BA6F]"
                    >
                      Create free account
                    </button>
                  ) : (
                    <a
                      href="#workspace"
                      className="whitespace-nowrap px-2 py-2 text-sm font-semibold text-[#E0BA6F] hover:underline"
                    >
                      Go to my templates
                    </a>
                  )}
                </div>
              </div>

              {/* Right: Auto-Rotating Time & Season Aware 3-Card Deck */}
              <div className="relative lg:col-span-6">
                <HeroCardDeck
                  templates={heroDeckTemplates}
                  profile={profile}
                  context={contextMeta}
                  onSelectTemplate={openTemplateInStudio}
                />
              </div>
            </div>
          </div>
        </section>

        {/* LOGGED-IN FULL WEB STUDIO WORKSPACE */}
        {user && (
          <section
            id="workspace"
            className="scroll-mt-20 border-y border-[#E0BA6F]/20 bg-[#0F0F0D] py-14 sm:py-16"
          >
            <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
              {/* Workspace Top Header */}
              <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#E0BA6F]">
                    YOUR WEB STUDIO
                  </p>
                  <h2 className="font-display mt-1 text-3xl font-bold tracking-tight text-[#F7F5F0]">
                    Welcome, {user.name.split(' ')[0]}
                  </h2>
                  <p className="mt-1 text-sm text-[#C4C0B6]">{user.email}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSongPickerOpen(true)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                      !activeSong || isSongMuted
                        ? 'border-[#E9C67B]/40 bg-[#1A1916] text-[#F4DA9E] hover:border-[#E9C67B]'
                        : 'border-[#E9C67B] bg-[#E9C67B] text-[#12110E]'
                    }`}
                  >
                    {!activeSong ? (
                      <Music2 className="h-4 w-4" />
                    ) : isSongMuted ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                    {!activeSong
                      ? 'Choose Song'
                      : isSongMuted
                        ? 'Song Muted'
                        : 'Song Playing'}
                  </button>
                  {profile.mode === 'business' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setStudioConfig(blankStudioConfig(profile));
                        setStudioOpen(true);
                      }}
                      className="bg-gold-cta inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-bold text-[#12110E] hover:opacity-92"
                    >
                      <Plus className="h-4 w-4" />
                      Create Custom Frame
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        notify('Personal mode uses ready-made templates only. Switch to Business mode below to edit.')
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/14 bg-[#1A1916] px-3.5 py-2.5 text-sm font-medium text-[#C4C0B6]"
                    >
                      <Lock className="h-3.5 w-3.5 text-[#E9C67B]" />
                      Ready-made Only
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsTab('profile');
                      setSettingsOpen(true);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/14 bg-[#1A1916] px-3.5 py-2.5 text-sm font-semibold text-[#F4DA9E] hover:border-[#E9C67B]"
                  >
                    <Settings className="h-4 w-4" />
                    Settings
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/14 bg-[#1A1916] px-4 py-2.5 text-sm font-medium text-[#D6D2C9] hover:border-white/30 hover:text-white"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              </div>

              {/* Templates Explorer (Profile & Terms now tucked cleanly inside Settings icon) */}
              <div className="mt-4">
                <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-[#F7F5F0]">
                      Ready-made templates
                    </h3>
                    <p className="mt-1 text-sm text-[#C4C0B6]">
                      {profile.mode === 'business'
                        ? 'Click any card to edit text, customize design, play matching sound, and export 1080p PNG.'
                        : 'Ready-made mode: click any card to apply your name & photo, pick devotional/festival sound, and download PNG.'}
                    </p>
                  </div>
                  <div className="relative w-full md:w-72">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#C4C0B6]" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search shayari, wishes..."
                      aria-label="Search templates"
                      className="w-full rounded-lg border border-white/15 bg-[#141412] py-2 pr-3 pl-9 text-sm text-white placeholder-[#9E9A90] focus:border-[#E9C67B] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Filters */}
                <div className="mt-5 flex flex-col gap-3 border-b border-white/8 pb-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
                    <button
                      type="button"
                      onClick={() => {
                        setForNowOnly((prev) => !prev);
                        setActiveCategory('all');
                        setActiveTheme(null);
                      }}
                      className={`shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        forNowOnly
                          ? 'bg-gold-cta text-[#12110E]'
                          : 'border border-[#E0BA6F]/35 bg-[#191712] text-[#E0BA6F] hover:border-[#E0BA6F]'
                      }`}
                    >
                      {contextMeta.greetingLine} · {contextMeta.seasonLabel}
                    </button>
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setActiveCategory(cat.id);
                          setActiveTheme(null);
                          setForNowOnly(false);
                        }}
                        className={`shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          !forNowOnly && activeCategory === cat.id
                            ? 'bg-[#E0BA6F] text-[#12110E]'
                            : 'border border-white/10 bg-[#141412] text-[#C8C4BA] hover:border-[#E0BA6F]/40 hover:text-white'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 self-start rounded-lg bg-[#141412] p-1 lg:self-auto">
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => setActiveLanguage(lang.id)}
                        className={`shrink-0 cursor-pointer whitespace-nowrap rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                          activeLanguage === lang.id
                            ? 'bg-[#E0BA6F] text-[#12110E]'
                            : 'text-[#C4C0B6] hover:text-white'
                        }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bhakti, Bhagwan, Christmas & Festival Quick Filter Chips */}
                <div className="no-scrollbar mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
                  <span className="shrink-0 pr-1 text-[11px] font-semibold tracking-wider text-[#E9C67B]">
                    BHAKTI &amp; FESTIVALS:
                  </span>
                  {THEME_FILTERS.map((tf) => {
                    const active = activeTheme === tf.id;
                    return (
                      <button
                        key={tf.id}
                        type="button"
                        onClick={() => {
                          setActiveTheme(active ? null : tf.id);
                          setActiveCategory('all');
                          setForNowOnly(false);
                        }}
                        className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          active
                            ? 'border-[#E9C67B] bg-[#E9C67B] text-[#12110E] font-bold'
                            : 'border-white/12 bg-[#161512] text-[#D8D4CB] hover:border-[#E9C67B]/50 hover:text-white'
                        }`}
                      >
                        {tf.label}
                      </button>
                    );
                  })}
                </div>

                {/* Count & Language Breakdown */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#C4C0B6]">
                  <span className="tabular-nums">
                    Showing {visibleTemplates.length} of {filteredTemplates.length.toLocaleString()}{' '}
                    {filteredTemplates.length === 1 ? 'template' : 'templates'}
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="hidden tabular-nums sm:inline">
                      हिन्दी {TEMPLATE_COUNTS_BY_LANGUAGE.hindi} · English{' '}
                      {TEMPLATE_COUNTS_BY_LANGUAGE.english} · Hinglish{' '}
                      {TEMPLATE_COUNTS_BY_LANGUAGE.hinglish} ({hindiEnglishPct}% Hindi &amp; English)
                    </span>
                    {(activeCategory !== 'all' ||
                      activeTheme !== null ||
                      activeLanguage !== 'all' ||
                      searchQuery ||
                      forNowOnly) && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCategory('all');
                          setActiveTheme(null);
                          setActiveLanguage('all');
                          setSearchQuery('');
                          setForNowOnly(false);
                        }}
                        className="cursor-pointer font-semibold text-[#E0BA6F] hover:underline"
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                </div>

                {filteredTemplates.length === 0 ? (
                  <div className="mt-6 rounded-2xl border border-white/10 bg-[#141412] px-6 py-16 text-center">
                    <p className="font-display text-xl font-bold text-[#F7F5F0]">
                      No matching templates found
                    </p>
                    <p className="mt-2 text-sm text-[#C4C0B6]">
                      {profile.mode === 'business'
                        ? 'Try another category or start a blank card with your own lines.'
                        : 'Try another category or clear filters to browse all ready-made templates.'}
                    </p>
                    {profile.mode === 'business' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setStudioConfig(blankStudioConfig(profile));
                          setStudioOpen(true);
                        }}
                        className="bg-gold-cta mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold text-[#12110E]"
                      >
                        <Plus className="h-4 w-4" />
                        Create Custom Frame
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCategory('all');
                          setActiveTheme(null);
                          setActiveLanguage('all');
                          setSearchQuery('');
                          setForNowOnly(false);
                        }}
                        className="bg-gold-cta mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold text-[#12110E]"
                      >
                        Show All Ready-made Templates
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {visibleTemplates.map((template) => {
                      const isBookmarked = savedFrames.some(
                        (s) => s.templateId === template.id && s.lines === template.lines
                      );
                      return (
                        <article key={template.id} className="group flex flex-col">
                          <button
                            type="button"
                            onClick={() => openTemplateInStudio(template)}
                            className="block w-full cursor-pointer overflow-hidden rounded-xl border border-white/10 bg-[#141412] text-left transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:border-[#E0BA6F]/50"
                            aria-label={`Edit ${template.title}`}
                          >
                            <FrameCardPreview
                              kicker={template.kicker}
                              lines={template.lines}
                              attribution={template.attribution}
                              backgroundId={template.backgroundId}
                              accentColor={template.accentColor}
                              frameStyle={
                                profile.mode === 'business'
                                  ? 'business-strip'
                                  : profile.defaultFrameStyle
                              }
                              textAlign={template.textAlign}
                              fontStyle={template.fontStyle}
                              profile={profile}
                              aspectClass="aspect-[4/5]"
                              animated={Boolean(
                                template.theme ||
                                  template.category === 'devotion' ||
                                  template.category === 'festivals'
                              )}
                              compact
                            />
                          </button>
                          <div className="mt-3 flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h4 className="truncate text-sm font-semibold text-[#F7F5F0]">
                                {template.title}
                              </h4>
                              <p className="mt-0.5 text-xs text-[#C4C0B6]">
                                {getCategoryLabel(template.category)} · {getLanguageLabel(template.language)}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleSaveFrame(templateToStudioConfig(template, profile))}
                                className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
                                  isBookmarked
                                    ? 'border-[#E0BA6F] bg-[#E0BA6F] text-[#12110E]'
                                    : 'border-white/12 bg-[#1A1916] text-[#C4C0B6] hover:text-white'
                                }`}
                                aria-label={isBookmarked ? 'Remove from saved' : 'Save template'}
                              >
                                <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQuickVideoDownload(template)}
                                disabled={recordingCard !== null}
                                title="Download animated Status Video"
                                className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-lg border px-2 text-[10px] font-bold transition-colors ${
                                  recordingCard?.id === template.id
                                    ? 'border-[#E9C67B] bg-[#E9C67B] text-[#12110E]'
                                    : 'border-[#E9C67B]/35 bg-[#1A1916] text-[#F4DA9E] hover:border-[#E9C67B] hover:bg-[#242018]'
                                } disabled:opacity-60`}
                                aria-label={`Download Status Video for ${template.title}`}
                              >
                                <Film className="h-3.5 w-3.5" />
                                {recordingCard?.id === template.id
                                  ? `${recordingCard.pct}%`
                                  : 'Video'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQuickDownload(template)}
                                title="Download PNG Image"
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-[#1A1916] text-[#C4C0B6] hover:border-[#E0BA6F] hover:text-[#E0BA6F]"
                                aria-label={`Download ${template.title} PNG`}
                              >
                                <Download className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                      })}
                    </div>

                    {visibleCount < filteredTemplates.length && (
                      <div className="mt-10 flex flex-col items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setVisibleCount((prev) => prev + 24)}
                          className="bg-gold-cta cursor-pointer rounded-full px-8 py-3 text-sm font-bold text-[#12110E] transition-opacity hover:opacity-92"
                        >
                          Load More Templates ({(filteredTemplates.length - visibleCount).toLocaleString()} left)
                        </button>
                        <span className="text-xs text-[#C4C0B6] tabular-nums">
                          {visibleTemplates.length} of {filteredTemplates.length.toLocaleString()} loaded
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Saved Frames */}
              {savedFrames.length > 0 && (
                <div className="mt-14 border-t border-white/8 pt-10">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-2xl font-bold text-[#F7F5F0]">
                      Saved frames ({savedFrames.length})
                    </h3>
                  </div>
                  <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
                    {savedFrames.map((frame) => (
                      <article key={frame.id} className="group flex flex-col">
                        <button
                          type="button"
                          onClick={() => openSavedInStudio(frame)}
                          className="block w-full cursor-pointer overflow-hidden rounded-xl border border-white/10 bg-[#141412] text-left transition-transform duration-200 group-hover:-translate-y-0.5"
                        >
                          <FrameCardPreview
                            kicker={frame.kicker}
                            lines={frame.lines}
                            attribution={frame.attribution}
                            backgroundId={frame.backgroundId}
                            customBgUrl={frame.customBgUrl}
                            accentColor={frame.accentColor}
                            frameStyle={frame.frameStyle}
                            textAlign={frame.textAlign}
                            fontStyle={frame.fontStyle}
                            profile={profile}
                            modeOverride={frame.modeOverride}
                            scrimOpacity={frame.scrimOpacity}
                            aspectClass="aspect-[4/5]"
                            compact
                          />
                        </button>
                        <div className="mt-3 flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h4 className="truncate text-sm font-semibold text-[#F7F5F0]">
                              {frame.title}
                            </h4>
                            <p className="mt-0.5 text-xs text-[#C4C0B6]">
                              {frame.aspectRatio} · {getCategoryLabel(frame.category)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteSaved(frame.id)}
                            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-[#1A1916] text-[#C4C0B6] hover:border-red-400 hover:text-red-300"
                            aria-label={`Delete ${frame.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* SECTION: "A template for every moment" (12 Category Tiles) */}
        <section id="categories" className="scroll-mt-20 mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-20">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F7F5F0] sm:text-4xl">
              A template for every moment
            </h2>
            <p className="text-sm text-[#C4C0B6] tabular-nums">
              {TEMPLATES.length.toLocaleString()}+ designs · {hindiEnglishPct}% Hindi &amp; English
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
            {SHOWCASE_CATEGORIES.map((cat) => {
              const realCount = TEMPLATE_COUNTS_BY_CATEGORY[cat.id] || 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat.id)}
                  className="group flex cursor-pointer flex-col items-start rounded-2xl border border-white/8 bg-[#161614] p-5 text-left transition-all duration-150 hover:border-[#E0BA6F]/55 hover:bg-[#1D1C18]"
                >
                  <span className="font-display text-[15px] font-bold text-[#F7F5F0] group-hover:text-[#E0BA6F]">
                    {cat.label}
                  </span>
                  <span className="mt-1.5 text-xs text-[#C4C0B6] tabular-nums">
                    {realCount} designs
                  </span>
                </button>
              );
            })}
          </div>

          {/* Language Selector Row */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-[#C4C0B6]">Available in</span>
            {LANGUAGES.filter((l) => l.id !== 'all').map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => handleLanguageClick(lang.id)}
                className="cursor-pointer rounded-full border border-white/14 bg-[#161614] px-4 py-1.5 text-sm font-medium text-[#F7F5F0] transition-colors hover:border-[#E0BA6F] hover:text-[#E0BA6F]"
              >
                {lang.label}
              </button>
            ))}
            {!user && (
              <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-[#C4C0B6]">
                <Lock className="h-3.5 w-3.5 text-[#E0BA6F]" />
                Login required to edit &amp; download
              </span>
            )}
          </div>
        </section>

        {/* SECTION: "WHY SHAYARIFRAME — Everything you'd post today, already designed." */}
        <section className="mx-auto max-w-[1240px] px-5 pt-4 pb-20 sm:px-8">
          <p className="text-xs font-semibold tracking-widest text-[#E0BA6F]">WHY SHAYARIFRAME</p>
          <h2 className="font-display mt-3 max-w-2xl text-3xl font-bold tracking-tight text-[#F7F5F0] sm:text-5xl sm:leading-[1.08]">
            Everything you’d post today, already designed.
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {FEATURE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex flex-col rounded-2xl border border-white/8 bg-[#151513] p-6"
                >
                  <div className="bg-gold-cta mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#12110E]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold leading-snug text-[#F7F5F0]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#C4C0B6]">{item.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION: High-Contrast Ivory Rounded "HOW IT WORKS" Panel */}
        <section id="how-it-works" className="scroll-mt-20 mx-auto max-w-[1240px] px-5 pb-20 sm:px-8">
          <div className="rounded-3xl bg-[#FAF8F4] px-5 py-10 text-[#151310] sm:px-14 sm:py-16">
            <p className="text-xs font-bold tracking-widest text-[#8A621E]">HOW IT WORKS</p>
            <h2 className="font-display mt-3 max-w-xl text-3xl font-extrabold tracking-tight text-[#151310] sm:text-5xl sm:leading-[1.06]">
              Four steps from sign-in to shared.
            </h2>

            <div className="mt-12 grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
              {[
                {
                  num: '01',
                  title: 'Sign in on the web',
                  body: 'Create your free ShayariFrame account in seconds — everything runs directly in your browser with no app download.',
                },
                {
                  num: '02',
                  title: 'Add your name & photo',
                  body: 'Enter your personal details or upload your photo, phone number, and city once in Settings.',
                },
                {
                  num: '03',
                  title: 'Pick & customize a template',
                  body: 'Browse Shayari, Good Morning, Festivals, Devotion, or Business offers and adjust text, font, or background.',
                },
                {
                  num: '04',
                  title: 'Download & share',
                  body: 'Export sharp 1080p PNG images sized for WhatsApp Status, Instagram stories, or feed posts instantly.',
                },
              ].map((step) => (
                <div key={step.num} className="border-t border-[#12110E]/12 pt-6">
                  <div className="font-poetry text-2xl font-bold text-[#A67C2E] tabular-nums">
                    {step.num}
                  </div>
                  <h3 className="font-display mt-3 text-xl font-bold text-[#12110E]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E5B53]">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION: "FOR BUSINESS" Split Showcase */}
        <section id="business" className="scroll-mt-20 mx-auto max-w-[1240px] px-5 pb-20 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Live Branded Card Showcase */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-white/8 bg-[#181713] p-6 sm:p-10">
                <div className="mx-auto max-w-[360px] rounded-2xl bg-white p-5 text-[#12110E] shadow-2xl">
                  {/* Card header */}
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#12110E] text-sm font-bold text-[#E0BA6F]">
                      {(profile.businessName || 'SS')
                        .split(/\s+/)
                        .map((w) => w[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="font-display truncate text-sm font-bold text-[#12110E]">
                        {profile.businessName || 'Sharma Sweets'}
                      </div>
                      <div className="truncate text-xs text-[#5E5B53] tabular-nums">
                        {profile.phone || '+91 98765 43210'} · {profile.handle || 'Jaipur'}
                      </div>
                    </div>
                  </div>

                  {/* Embedded artwork */}
                  <div className="overflow-hidden rounded-xl">
                    <FrameCardPreview
                      kicker="Shubh Deepawali"
                      lines="Wishing your family warmth,\njoy, and lasting prosperity."
                      attribution=""
                      backgroundId="img-festival-diwali"
                      accentColor="#E8B85C"
                      frameStyle="business-strip"
                      textAlign="center"
                      fontStyle="serif"
                      profile={{
                        ...profile,
                        mode: 'business',
                        businessName: profile.businessName || 'Sharma Sweets',
                        phone: profile.phone || '+91 98765 43210',
                        handle: profile.handle || 'Jaipur',
                        photoUrl: profile.businessLogoUrl || DEFAULT_AVATAR_URL,
                        showPhoto: false,
                      }}
                      aspectClass="aspect-[4/3]"
                      compact
                    />
                  </div>

                  {/* Clean unboxed metadata strip */}
                  <div className="mt-4 flex items-center justify-center gap-2 text-[11px] font-medium text-[#5E5B53]">
                    <span>Logo</span>
                    <span aria-hidden="true">·</span>
                    <span>Phone</span>
                    <span aria-hidden="true">·</span>
                    <span>City</span>
                    <span aria-hidden="true">·</span>
                    <span>Tagline</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Copy */}
            <div className="lg:col-span-6">
              <p className="text-xs font-bold tracking-widest text-[#E0BA6F]">FOR BUSINESS</p>
              <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#F7F5F0] sm:text-5xl sm:leading-[1.08]">
                Set up your business profile once. Every template becomes your ad.
              </h2>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-[#C4C0B6]">
                Add your photo, shop name, phone number, and city in Settings. Festival greetings, customer thank-you notes, and devotional status posts come out branded and ready for WhatsApp — no designer needed.
              </p>

              <ul className="mt-7 space-y-3.5 text-sm text-[#D6D2C9]">
                {[
                  'Branded templates for offers, openings, and festival wishes',
                  'Logo and contact details placed automatically on every frame',
                  'Download and share to status, groups, and customers in one tap',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E0BA6F] text-[#12110E]">
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={handleBusinessClick}
                className="bg-gold-cta mt-9 inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-6 py-3 text-sm font-bold text-[#12110E] hover:opacity-92"
              >
                {user ? 'Switch to Business Mode' : 'Set Up Business Profile'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* SECTION: Warm Gold Final CTA Banner */}
        <section className="mx-auto max-w-[1240px] px-5 pb-20 sm:px-8">
          <div className="bg-gold-cta flex flex-col items-center rounded-3xl px-6 py-14 text-center text-[#12110E] sm:px-12 sm:py-20">
            <BrandEmblem
              size={64}
              className="rounded-2xl border-[#12110E]/15 shadow-[0_14px_34px_rgba(0,0,0,0.28)]"
            />
            <h2 className="font-display mt-7 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-[1.06]">
              Start sharing with your name today.
            </h2>
            <p className="mt-4 max-w-md text-sm font-medium text-[#12110E]/80 sm:text-base">
              Everything works right here on the website after login — no app download required.
            </p>
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="mt-8 inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#0E0E0C] px-8 py-3.5 text-sm font-bold text-[#F7F5F0] shadow-xl transition-transform hover:-translate-y-0.5"
            >
              {user ? 'Open Frame Studio' : 'Login to ShayariFrame'}
              <ArrowRight className="h-4 w-4 text-[#E0BA6F]" />
            </button>
          </div>
        </section>
      </main>

      {/* Quiet Dark Footer */}
      <footer className="border-t border-white/8 bg-[#0A0A09]">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <a href="#top" className="shrink-0">
            <BrandWordmark emblemSize={28} textClassName="text-lg" />
          </a>

          <nav
            className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#C4C0B6]"
            aria-label="Footer navigation"
          >
            <a href="#categories" className="hover:text-[#F7F5F0]">
              Categories
            </a>
            <a href="#how-it-works" className="hover:text-[#F7F5F0]">
              How It Works
            </a>
            <a href="#business" className="hover:text-[#F7F5F0]">
              Business
            </a>
            <button
              type="button"
              onClick={() => setPolicyModal('privacy')}
              className="cursor-pointer hover:text-[#F7F5F0]"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => setPolicyModal('terms')}
              className="cursor-pointer hover:text-[#F7F5F0]"
            >
              Terms
            </button>
          </nav>

          <p className="text-xs text-[#9E9A90]">© 2026 ShayariFrame</p>
        </div>
      </footer>

      {/* Login / Create Account Modal */}
      <AuthModal
        isOpen={authModalOpen}
        initialMode={authInitialMode}
        reason={authReason}
        onSuccess={handleAuthSuccess}
        onClose={() => {
          setAuthModalOpen(false);
          pendingActionRef.current = null;
        }}
      />

      {/* Privacy / Terms Policy Modal */}
      <PolicyModal policy={policyModal} onClose={() => setPolicyModal(null)} />

      {/* High-Res Studio Editor Modal (only reachable when logged in) */}
      {user && (
        <StudioModal
          isOpen={studioOpen}
          config={studioConfig}
          profile={profile}
          isSaved={isCurrentStudioSaved}
          songs={songs}
          activeSong={activeSong}
          isSongMuted={isSongMuted}
          songVolume={songVolume}
          playbackSnap={playbackSnap}
          onToggleSongMute={handleToggleSongMute}
          onSelectSong={handleSelectSong}
          onUploadSong={handleUploadSong}
          onUpdateSongTrim={handleUpdateSongTrim}
          onDeleteSong={handleDeleteSong}
          onSongVolumeChange={handleSongVolumeChange}
          onReplaySong={handleReplaySong}
          onChange={setStudioConfig}
          onProfileChange={handleProfileChange}
          onSave={handleSaveFrame}
          onClose={handleCloseStudio}
          onNotify={notify}
        />
      )}

      {/* Real Song Chooser Modal (NO fake tunes) */}
      <SongPickerModal
        isOpen={songPickerOpen}
        songs={songs}
        activeSong={activeSong}
        isMuted={isSongMuted}
        volume={songVolume}
        snapshot={playbackSnap}
        onClose={() => setSongPickerOpen(false)}
        onUploadSong={handleUploadSong}
        onSelectSong={handleSelectSong}
        onDeleteSong={handleDeleteSong}
        onUpdateTrim={handleUpdateSongTrim}
        onToggleMute={handleToggleSongMute}
        onReplay={handleReplaySong}
        onVolumeChange={handleSongVolumeChange}
      />

      {/* Account Settings Modal (Profile, Photo, Personal/Business Mode, Terms & Conditions) */}
      {user && (
        <SettingsModal
          isOpen={settingsOpen}
          initialTab={settingsTab}
          user={user}
          profile={profile}
          onChangeProfile={handleProfileChange}
          onLogout={handleLogout}
          onClose={() => setSettingsOpen(false)}
          onNotify={notify}
        />
      )}

      {/* Subtle Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#E0BA6F]/30 bg-[#181713] px-5 py-2.5 text-sm font-medium text-[#F7F5F0] shadow-2xl"
        >
          <Check className="h-4 w-4 text-[#E0BA6F]" />
          <span className="whitespace-nowrap">{toast}</span>
        </div>
      )}
    </div>
  );
}
