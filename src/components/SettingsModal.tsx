import {
  Building2,
  FileText,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Upload,
  User,
  X,
} from 'lucide-react';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { DEFAULT_AVATAR_URL, DEFAULT_PROFILE, FRAME_STYLES } from '../data/templates';
import { AuthUser, FrameStyleId, ProfileMode, UserProfile } from '../types';
import { readImageFileAsDataUrl } from '../utils/storage';

interface SettingsModalProps {
  isOpen: boolean;
  initialTab?: 'profile' | 'terms';
  user: AuthUser;
  profile: UserProfile;
  onChangeProfile: (next: UserProfile) => void;
  onLogout: () => void;
  onClose: () => void;
  onNotify: (message: string) => void;
}

export function SettingsModal({
  isOpen,
  initialTab = 'profile',
  user,
  profile,
  onChangeProfile,
  onLogout,
  onClose,
  onNotify,
}: SettingsModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<'profile' | 'terms'>(initialTab);

  useEffect(() => {
    if (isOpen) setTab(initialTab);
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isBusiness = profile.mode === 'business';
  const currentPhoto = profile.photoUrl || profile.businessLogoUrl;

  const setMode = (mode: ProfileMode) => {
    onChangeProfile({
      ...profile,
      mode,
      defaultFrameStyle:
        mode === 'business'
          ? 'business-strip'
          : profile.defaultFrameStyle === 'business-strip'
            ? 'portrait-badge'
            : profile.defaultFrameStyle,
    });
    onNotify(
      mode === 'business'
        ? 'Business mode active — full template editing unlocked.'
        : 'Personal mode active — ready-made templates with your photo.'
    );
  };

  const handlePhotoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file, 600);
      onChangeProfile({
        ...profile,
        photoUrl: dataUrl,
        businessLogoUrl: dataUrl,
        showPhoto: true,
      });
      onNotify('Your photo is now updated across all frames.');
    } catch {
      onNotify('Please choose a valid JPG, PNG, or WebP image.');
    } finally {
      event.target.value = '';
    }
  };

  const handleReset = () => {
    onChangeProfile(DEFAULT_PROFILE);
    onNotify('Profile reset to default sample.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/82 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Account Settings"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-[680px] flex-col overflow-hidden rounded-t-2xl border border-[#E9C67B]/25 bg-[#141412] text-[#F7F5F0] shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="min-w-0">
            <h3 className="font-display text-xl font-bold text-white">Settings</h3>
            <p className="truncate text-xs text-[#C4C0B6]">
              {user.name} · {user.email}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/12 text-[#C4C0B6] hover:bg-white/5 hover:text-white"
            aria-label="Close settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-white/10 bg-[#0F0F0D] px-5 py-2.5">
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === 'profile'
                ? 'bg-[#E9C67B] text-[#12110E]'
                : 'text-[#C4C0B6] hover:bg-white/5 hover:text-white'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            Profile &amp; Photo
          </button>
          <button
            type="button"
            onClick={() => setTab('terms')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === 'terms'
                ? 'bg-[#E9C67B] text-[#12110E]'
                : 'text-[#C4C0B6] hover:bg-white/5 hover:text-white'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            Terms &amp; Conditions
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {tab === 'profile' ? (
            <div className="space-y-5">
              {/* Account Mode Toggle */}
              <div>
                <span className="mb-2 block text-xs font-semibold text-[#E9C67B]">
                  Account Mode
                </span>
                <div className="inline-flex w-full items-center gap-1 rounded-xl bg-[#0B0B0A] p-1 sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setMode('personal')}
                    className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:flex-initial ${
                      !isBusiness ? 'bg-[#E9C67B] text-[#12110E]' : 'text-[#C4C0B6] hover:text-white'
                    }`}
                  >
                    <User className="h-3.5 w-3.5" />
                    Personal (Ready-made)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('business')}
                    className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:flex-initial ${
                      isBusiness ? 'bg-[#E9C67B] text-[#12110E]' : 'text-[#C4C0B6] hover:text-white'
                    }`}
                  >
                    <Building2 className="h-3.5 w-3.5" />
                    Business (Full Editor)
                  </button>
                </div>
                <p className="mt-1.5 text-xs text-[#C4C0B6]">
                  {isBusiness
                    ? 'Business accounts can edit template text, colors, backgrounds, and export branded status cards.'
                    : 'Personal accounts use ready-made templates directly with their own photo, name, and matching devotional/festival sound.'}
                </p>
              </div>

              {/* Photo Upload — clearly Photo instead of Logo */}
              <div className="flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-[#0F0F0D] p-4">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#E9C67B]/55 bg-[#0B0B0A]">
                  {currentPhoto ? (
                    <img
                      src={currentPhoto}
                      alt="Your profile photo"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm font-bold text-[#E9C67B]">
                      SF
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-wrap items-center gap-2.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-gold-cta inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold text-[#12110E] hover:opacity-92"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Upload Your Photo
                  </button>
                  {currentPhoto && currentPhoto !== DEFAULT_AVATAR_URL && (
                    <button
                      type="button"
                      onClick={() =>
                        onChangeProfile({ ...profile, photoUrl: '', businessLogoUrl: '' })
                      }
                      className="cursor-pointer px-2 py-1.5 text-xs font-medium text-[#C4C0B6] hover:text-white"
                    >
                      Remove Photo
                    </button>
                  )}
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#D6D2C9]">
                    <input
                      type="checkbox"
                      checked={profile.showPhoto}
                      onChange={(e) =>
                        onChangeProfile({ ...profile, showPhoto: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#E9C67B]"
                    />
                    Show photo on every frame
                  </label>
                </div>
              </div>

              {/* Fields */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {!isBusiness ? (
                  <>
                    <div>
                      <label htmlFor="set-name" className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">
                        Your Name
                      </label>
                      <input
                        id="set-name"
                        type="text"
                        value={profile.name}
                        onChange={(e) => onChangeProfile({ ...profile, name: e.target.value })}
                        placeholder="Your full name"
                        className="w-full rounded-lg border border-white/14 bg-[#0B0B0A] px-3.5 py-2.5 text-sm text-white placeholder-[#9E9A90] focus:border-[#E9C67B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="set-tagline" className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">
                        Subtitle or City
                      </label>
                      <input
                        id="set-tagline"
                        type="text"
                        value={profile.tagline}
                        onChange={(e) => onChangeProfile({ ...profile, tagline: e.target.value })}
                        placeholder="Jaipur · @yourhandle"
                        className="w-full rounded-lg border border-white/14 bg-[#0B0B0A] px-3.5 py-2.5 text-sm text-white placeholder-[#9E9A90] focus:border-[#E9C67B] focus:outline-none"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label htmlFor="set-biz" className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">
                        Business / Shop Name
                      </label>
                      <input
                        id="set-biz"
                        type="text"
                        value={profile.businessName}
                        onChange={(e) =>
                          onChangeProfile({ ...profile, businessName: e.target.value })
                        }
                        className="w-full rounded-lg border border-white/14 bg-[#0B0B0A] px-3.5 py-2.5 text-sm text-white focus:border-[#E9C67B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="set-phone" className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">
                        Phone / WhatsApp
                      </label>
                      <input
                        id="set-phone"
                        type="text"
                        value={profile.phone}
                        onChange={(e) => onChangeProfile({ ...profile, phone: e.target.value })}
                        className="w-full rounded-lg border border-white/14 bg-[#0B0B0A] px-3.5 py-2.5 text-sm text-white focus:border-[#E9C67B] focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="set-handle" className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">
                        City or Address
                      </label>
                      <input
                        id="set-handle"
                        type="text"
                        value={profile.handle}
                        onChange={(e) => onChangeProfile({ ...profile, handle: e.target.value })}
                        className="w-full rounded-lg border border-white/14 bg-[#0B0B0A] px-3.5 py-2.5 text-sm text-white focus:border-[#E9C67B] focus:outline-none"
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Default frame layout */}
              <div>
                <span className="mb-2 block text-xs font-medium text-[#C8C4BA]">
                  Default Frame Layout
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {FRAME_STYLES.map((frame) => (
                    <button
                      key={frame.id}
                      type="button"
                      onClick={() =>
                        onChangeProfile({
                          ...profile,
                          defaultFrameStyle: frame.id as FrameStyleId,
                        })
                      }
                      className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        profile.defaultFrameStyle === frame.id
                          ? 'bg-[#E9C67B] text-[#12110E]'
                          : 'border border-white/10 bg-[#0B0B0A] text-[#C8C4BA] hover:border-[#E9C67B]/40'
                      }`}
                    >
                      {frame.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#C4C0B6] hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNotify('Profile saved!');
                    onClose();
                  }}
                  className="bg-gold-cta cursor-pointer rounded-lg px-5 py-2 text-xs font-bold text-[#12110E]"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5 text-sm leading-relaxed text-[#C4C0B6]">
              <div className="flex items-start gap-3 rounded-xl border border-[#E9C67B]/20 bg-[#1B1914] p-4">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#E9C67B]" />
                <div>
                  <h4 className="font-display text-base font-bold text-white">
                    Terms &amp; Conditions
                  </h4>
                  <p className="mt-1 text-xs text-[#C4C0B6]">
                    Last updated December 2026 · ShayariFrame Web Studio
                  </p>
                </div>
              </div>

              <section className="space-y-1.5">
                <h5 className="font-semibold text-white">1. Personal vs Business Usage</h5>
                <p>
                  Personal accounts are provided ready-made devotional, festival, shayari, and daily greeting templates personalized with your name and photo. Custom text and design editing is reserved for Business mode.
                </p>
              </section>

              <section className="space-y-1.5">
                <h5 className="font-semibold text-white">2. Privacy &amp; Your Photos</h5>
                <p>
                  Your account details, uploaded photo, and saved frames are stored locally inside your browser storage on this device. ShayariFrame never uploads or shares your personal photo with any third-party server.
                </p>
              </section>

              <section className="space-y-1.5">
                <h5 className="font-semibold text-white">3. Respectful Content &amp; Audio</h5>
                <p>
                  All built-in bhakti, Hanuman Ji, deity, Christmas, and festival sounds are muted by default and play only when you tap Unmute. Please use downloaded status images and animated videos respectfully for personal greetings and honest business promotion.
                </p>
              </section>

              <section className="space-y-1.5">
                <h5 className="font-semibold text-white">4. Account Access</h5>
                <p>
                  You can update your profile photo, switch between Personal and Business mode, or sign out anytime from this Settings menu.
                </p>
              </section>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-white/10 bg-[#0F0F0D] px-5 py-3">
          <span className="text-[11px] text-[#C4C0B6]">ShayariFrame Web</span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/14 px-3 py-1.5 text-xs font-semibold text-[#D6D2C9] hover:border-red-400/60 hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
