import { Building2, RotateCcw, Upload, User } from 'lucide-react';
import { ChangeEvent, useRef } from 'react';
import { DEFAULT_AVATAR_URL, DEFAULT_PROFILE, FRAME_STYLES } from '../data/templates';
import { FrameStyleId, ProfileMode, UserProfile } from '../types';
import { readImageFileAsDataUrl } from '../utils/storage';

interface ProfileBarProps {
  profile: UserProfile;
  onChange: (next: UserProfile) => void;
  onNotify: (message: string) => void;
}

export function ProfileBar({ profile, onChange, onNotify }: ProfileBarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isBusiness = profile.mode === 'business';
  const currentImage = isBusiness ? profile.businessLogoUrl || profile.photoUrl : profile.photoUrl;

  const setMode = (mode: ProfileMode) => {
    onChange({
      ...profile,
      mode,
      defaultFrameStyle:
        mode === 'business'
          ? 'business-strip'
          : profile.defaultFrameStyle === 'business-strip'
            ? 'portrait-badge'
            : profile.defaultFrameStyle,
    });
  };

  const handlePhotoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file, 600);
      if (isBusiness) {
        onChange({ ...profile, businessLogoUrl: dataUrl, showPhoto: true });
        onNotify('Business logo updated across all frames.');
      } else {
        onChange({ ...profile, photoUrl: dataUrl, showPhoto: true });
        onNotify('Your photo is now applied to every template.');
      }
    } catch {
      onNotify('Please choose a valid JPG, PNG, or WebP image.');
    } finally {
      event.target.value = '';
    }
  };

  const handleReset = () => {
    onChange(DEFAULT_PROFILE);
    onNotify('Profile reset to default sample.');
  };

  return (
    <div id="profile" className="scroll-mt-20 rounded-2xl border border-white/10 bg-[#141412] p-5 sm:p-7">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        {/* Header & Mode Switch */}
        <div className="max-w-sm">
          <p className="text-xs font-semibold tracking-wider text-[#E0BA6F]">ONE-TIME SETUP</p>
          <h3 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#F7F5F0]">
            Your identity on every frame
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#C4C0B6]">
            Update once — your name, photo, or business details apply automatically to every template you open.
          </p>

          <div className="mt-5 inline-flex items-center gap-1 rounded-xl bg-[#0B0B0A] p-1">
            <button
              type="button"
              onClick={() => setMode('personal')}
              className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ${
                !isBusiness
                  ? 'bg-[#E0BA6F] text-[#12110E]'
                  : 'text-[#C4C0B6] hover:text-[#F7F5F0]'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              Personal
            </button>
            <button
              type="button"
              onClick={() => setMode('business')}
              className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ${
                isBusiness
                  ? 'bg-[#E0BA6F] text-[#12110E]'
                  : 'text-[#C4C0B6] hover:text-[#F7F5F0]'
              }`}
            >
              <Building2 className="h-3.5 w-3.5" />
              Business
            </button>
          </div>
          <p className="mt-2 text-xs text-[#C4C0B6]">
            {isBusiness
              ? 'Business mode: full text, background, and design editing unlocked.'
              : 'Personal mode: ready-made templates only with your name & photo.'}
          </p>
        </div>

        {/* Inputs */}
        <div className="flex-1 lg:max-w-[700px]">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            {/* Photo / Logo Uploader */}
            <div className="flex items-center gap-4 sm:col-span-12">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[#E0BA6F]/40 bg-[#0B0B0A]">
                {currentImage ? (
                  <img
                    src={currentImage}
                    alt={isBusiness ? 'Business logo preview' : 'Profile photo preview'}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-[#E0BA6F]">
                    SF
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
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
                  className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-[#E0BA6F]/40 bg-[#1E1C17] px-3.5 py-2 text-xs font-semibold text-[#E0BA6F] transition-colors hover:bg-[#2A261E]"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {isBusiness ? 'Upload Logo' : 'Upload Photo'}
                </button>

                {currentImage && currentImage !== DEFAULT_AVATAR_URL && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange(
                        isBusiness
                          ? { ...profile, businessLogoUrl: '' }
                          : { ...profile, photoUrl: '' }
                      )
                    }
                    className="cursor-pointer whitespace-nowrap px-2 py-2 text-xs font-medium text-[#C4C0B6] hover:text-white"
                  >
                    Remove
                  </button>
                )}

                <label className="ml-1 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#C8C4BA]">
                  <input
                    type="checkbox"
                    checked={profile.showPhoto}
                    onChange={(e) => onChange({ ...profile, showPhoto: e.target.checked })}
                    className="h-4 w-4 rounded border-white/20 accent-[#E0BA6F]"
                  />
                  Show on frames
                </label>

                <button
                  type="button"
                  onClick={handleReset}
                  className="ml-auto inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap px-2 py-1.5 text-xs font-medium text-[#C4C0B6] hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>
            </div>

            {!isBusiness ? (
              <>
                <div className="sm:col-span-6">
                  <label htmlFor="sf-name" className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">
                    Display Name
                  </label>
                  <input
                    id="sf-name"
                    type="text"
                    value={profile.name}
                    onChange={(e) => onChange({ ...profile, name: e.target.value })}
                    placeholder="Your full name"
                    className="w-full rounded-lg border border-white/12 bg-[#0B0B0A] px-3.5 py-2.5 text-sm text-[#F7F5F0] placeholder-[#9E9A90] focus:border-[#E0BA6F] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-6">
                  <label htmlFor="sf-tagline" className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">
                    Subtitle or Handle
                  </label>
                  <input
                    id="sf-tagline"
                    type="text"
                    value={profile.tagline}
                    onChange={(e) => onChange({ ...profile, tagline: e.target.value })}
                    placeholder="Poet · @yourhandle"
                    className="w-full rounded-lg border border-white/12 bg-[#0B0B0A] px-3.5 py-2.5 text-sm text-[#F7F5F0] placeholder-[#9E9A90] focus:border-[#E0BA6F] focus:outline-none"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="sm:col-span-4">
                  <label htmlFor="sf-biz-name" className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">
                    Business Name
                  </label>
                  <input
                    id="sf-biz-name"
                    type="text"
                    value={profile.businessName}
                    onChange={(e) => onChange({ ...profile, businessName: e.target.value })}
                    placeholder="Your shop or brand"
                    className="w-full rounded-lg border border-white/12 bg-[#0B0B0A] px-3.5 py-2.5 text-sm text-[#F7F5F0] placeholder-[#9E9A90] focus:border-[#E0BA6F] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label htmlFor="sf-phone" className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">
                    Phone / WhatsApp
                  </label>
                  <input
                    id="sf-phone"
                    type="text"
                    value={profile.phone}
                    onChange={(e) => onChange({ ...profile, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-lg border border-white/12 bg-[#0B0B0A] px-3.5 py-2.5 text-sm text-[#F7F5F0] placeholder-[#9E9A90] focus:border-[#E0BA6F] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label htmlFor="sf-handle" className="mb-1.5 block text-xs font-medium text-[#C8C4BA]">
                    City or Handle
                  </label>
                  <input
                    id="sf-handle"
                    type="text"
                    value={profile.handle}
                    onChange={(e) => onChange({ ...profile, handle: e.target.value })}
                    placeholder="Jaipur · @yourbrand"
                    className="w-full rounded-lg border border-white/12 bg-[#0B0B0A] px-3.5 py-2.5 text-sm text-[#F7F5F0] placeholder-[#9E9A90] focus:border-[#E0BA6F] focus:outline-none"
                  />
                </div>
              </>
            )}

            <div className="sm:col-span-12">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-[#C8C4BA]">Default frame layout</span>
                <span className="text-xs text-[#C4C0B6]">
                  {FRAME_STYLES.find((f) => f.id === profile.defaultFrameStyle)?.description}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {FRAME_STYLES.map((frame) => {
                  const active = profile.defaultFrameStyle === frame.id;
                  return (
                    <button
                      key={frame.id}
                      type="button"
                      onClick={() =>
                        onChange({ ...profile, defaultFrameStyle: frame.id as FrameStyleId })
                      }
                      className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                        active
                          ? 'bg-[#E0BA6F] text-[#12110E]'
                          : 'border border-white/10 bg-[#0B0B0A] text-[#C8C4BA] hover:border-[#E0BA6F]/40 hover:text-white'
                      }`}
                    >
                      {frame.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
