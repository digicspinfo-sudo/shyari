import { useEffect, useState } from 'react';
import { getBackgroundById } from '../data/templates';
import { FrameStyleId, ProfileMode, UserProfile } from '../types';

interface FrameCardPreviewProps {
  kicker: string;
  lines: string;
  attribution: string;
  backgroundId: string;
  customBgUrl?: string;
  accentColor: string;
  frameStyle: FrameStyleId;
  textAlign: 'center' | 'left';
  fontStyle: 'serif' | 'sans';
  profile: UserProfile;
  modeOverride?: ProfileMode;
  aspectClass?: string;
  compact?: boolean;
  scrimOpacity?: number;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function FrameCardPreview({
  kicker,
  lines,
  attribution,
  backgroundId,
  customBgUrl,
  accentColor,
  frameStyle,
  textAlign,
  fontStyle,
  profile,
  modeOverride,
  aspectClass = 'aspect-[4/5]',
  compact = false,
  scrimOpacity,
}: FrameCardPreviewProps) {
  const [bgError, setBgError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const bg = getBackgroundById(backgroundId);
  const effectiveMode = modeOverride ?? profile.mode;
  const isBusiness = effectiveMode === 'business';
  const rawBgUrl = customBgUrl || (bg.type === 'image' ? bg.imageUrl : undefined);
  const rawAvatarUrl = isBusiness ? profile.businessLogoUrl || profile.photoUrl : profile.photoUrl;

  useEffect(() => {
    setBgError(false);
  }, [rawBgUrl]);

  useEffect(() => {
    setAvatarError(false);
  }, [rawAvatarUrl]);
  const isLight = !customBgUrl && Boolean(bg.isLight);
  const imgUrl = !bgError ? customBgUrl || (bg.type === 'image' ? bg.imageUrl : undefined) : undefined;
  const scrim = scrimOpacity ?? bg.defaultScrim;

  const displayName = isBusiness
    ? profile.businessName.trim() || profile.name.trim() || 'Your Brand'
    : profile.name.trim() || 'Your Name';
  const displaySub = isBusiness
    ? [profile.phone.trim(), profile.handle.trim()].filter(Boolean).join(' · ') || profile.tagline.trim()
    : profile.tagline.trim() || profile.handle.trim();

  const avatarSrc =
    profile.showPhoto && !avatarError
      ? isBusiness
        ? profile.businessLogoUrl || profile.photoUrl
        : profile.photoUrl
      : '';

  const textColor = isLight ? 'text-[#14161A]' : 'text-white';
  const subTextColor = isLight ? 'text-[#14161A]/70' : 'text-white/75';
  const ruleColor = isLight ? 'border-[#14161A]/15' : 'border-white/20';

  const gradientStyle = !imgUrl
    ? {
        backgroundImage: `linear-gradient(155deg, ${bg.gradientStops?.[0] || '#0F172A'} 0%, ${
          bg.gradientStops?.[1] || '#1E293B'
        } 55%, ${bg.gradientStops?.[2] || '#0B1120'} 100%)`,
      }
    : undefined;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl ${aspectClass} select-none ${
        isLight ? 'border border-[#E5E7EB]' : ''
      }`}
      style={gradientStyle}
    >
      {/* Background Photography */}
      {imgUrl && (
        <img
          src={imgUrl}
          alt={kicker || 'Template background'}
          referrerPolicy="no-referrer"
          onError={() => setBgError(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      {/* Measured contrast scrim */}
      {scrim > 0 && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: isLight
              ? `linear-gradient(to bottom, rgba(255,255,255,${scrim * 0.35}), rgba(255,255,255,${scrim * 0.55}))`
              : `linear-gradient(to bottom, rgba(8,10,14,${scrim * 0.68}) 0%, rgba(8,10,14,${scrim}) 52%, rgba(8,10,14,${Math.min(0.92, scrim * 1.18)}) 100%)`,
          }}
        />
      )}

      {/* Subtle decorative double border for gallery-card frame */}
      {frameStyle === 'gallery-card' && (
        <>
          <div
            className="pointer-events-none absolute inset-3 border"
            style={{ borderColor: isLight ? 'rgba(20,22,26,0.16)' : 'rgba(255,255,255,0.28)' }}
          />
          <div
            className="pointer-events-none absolute inset-[17px] border"
            style={{ borderColor: accentColor, opacity: 0.65 }}
          />
        </>
      )}

      {/* Foreground Content */}
      <div className="relative z-10 flex h-full flex-col justify-between">
        {/* Main poetry area */}
        <div
          className={`flex flex-1 flex-col justify-center ${
            frameStyle === 'gallery-card' ? 'px-7 pt-7 pb-2' : compact ? 'px-5 pt-5 pb-2' : 'px-7 pt-7 pb-3'
          } ${textAlign === 'center' ? 'items-center text-center' : 'items-start text-left'}`}
        >
          {kicker && (
            <div className={`mb-3 flex flex-col ${textAlign === 'center' ? 'items-center' : 'items-start'}`}>
              <span
                className="text-[11px] font-semibold tracking-wide"
                style={{ color: accentColor }}
              >
                {kicker}
              </span>
              <span
                className="mt-1.5 block h-[1.5px] w-7 rounded-full opacity-80"
                style={{ backgroundColor: accentColor }}
              />
            </div>
          )}

          <p
            className={`whitespace-pre-line ${textColor} ${
              fontStyle === 'serif' ? 'font-poetry font-semibold' : 'font-sans font-semibold'
            } ${compact ? 'text-[15px] leading-[1.48] sm:text-[16px]' : 'text-[20px] leading-[1.45] sm:text-[23px]'}`}
            style={!isLight ? { textShadow: '0 2px 12px rgba(0,0,0,0.35)' } : undefined}
          >
            {lines}
          </p>

          {attribution && (
            <p className={`mt-3 text-[11px] font-medium ${subTextColor}`}>— {attribution}</p>
          )}
        </div>

        {/* Identity Footer */}
        {frameStyle === 'business-strip' && (
          <div
            className="flex items-center gap-3 px-4 py-3 text-white"
            style={{
              backgroundColor: isLight ? '#111318' : 'rgba(15,17,23,0.92)',
              borderTop: `2.5px solid ${accentColor}`,
            }}
          >
            {profile.showPhoto && (
              <AvatarThumb
                src={avatarSrc}
                name={displayName}
                accentColor={accentColor}
                shape="rounded"
                sizeClass="h-9 w-9"
                onError={() => setAvatarError(true)}
              />
            )}
            <div className="min-w-0 flex-1">
              <div className="font-poetry truncate text-sm font-semibold text-white">{displayName}</div>
              {displaySub && <div className="truncate text-[10px] text-white/75">{displaySub}</div>}
            </div>
          </div>
        )}

        {frameStyle === 'portrait-badge' && (
          <div className="px-3.5 pb-3.5">
            <div
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 backdrop-blur-sm ${
                isLight
                  ? 'border-[#14161A]/12 bg-white/85'
                  : 'border-white/18 bg-[#0E1016]/55'
              }`}
            >
              {profile.showPhoto && (
                <AvatarThumb
                  src={avatarSrc}
                  name={displayName}
                  accentColor={accentColor}
                  shape="circle"
                  sizeClass="h-8 w-8"
                  onError={() => setAvatarError(true)}
                />
              )}
              <div className="min-w-0 flex-1">
                <div className={`font-poetry truncate text-[13px] font-semibold leading-tight ${textColor}`}>
                  {displayName}
                </div>
                {displaySub && (
                  <div className={`truncate text-[10px] leading-tight ${subTextColor}`}>{displaySub}</div>
                )}
              </div>
              <span
                className="hidden shrink-0 text-[9px] font-semibold tracking-wide sm:inline"
                style={{ color: accentColor }}
              >
                SF
              </span>
            </div>
          </div>
        )}

        {frameStyle === 'editorial-bar' && (
          <div className="px-5 pb-4">
            <div className={`flex items-center justify-between gap-3 border-t pt-2.5 ${ruleColor}`}>
              <div className="flex min-w-0 items-center gap-2.5">
                {profile.showPhoto && (
                  <AvatarThumb
                    src={avatarSrc}
                    name={displayName}
                    accentColor={accentColor}
                    shape="rounded"
                    sizeClass="h-7 w-7"
                    onError={() => setAvatarError(true)}
                  />
                )}
                <div className="min-w-0">
                  <div className={`font-poetry truncate text-[13px] font-semibold leading-tight ${textColor}`}>
                    {displayName}
                  </div>
                  {displaySub && (
                    <div className={`truncate text-[10px] leading-tight ${subTextColor}`}>{displaySub}</div>
                  )}
                </div>
              </div>
              <span className={`shrink-0 text-[9px] font-medium ${subTextColor}`}>ShayariFrame</span>
            </div>
          </div>
        )}

        {(frameStyle === 'gallery-card' || frameStyle === 'minimal-sign') && (
          <div className={`flex items-center justify-center gap-2.5 ${frameStyle === 'gallery-card' ? 'px-6 pb-6' : 'px-5 pb-4'}`}>
            {profile.showPhoto && (
              <AvatarThumb
                src={avatarSrc}
                name={displayName}
                accentColor={accentColor}
                shape="circle"
                sizeClass="h-7 w-7"
                onError={() => setAvatarError(true)}
              />
            )}
            <div className="min-w-0 text-left">
              <div className={`font-poetry truncate text-[13px] font-semibold leading-tight ${textColor}`}>
                {displayName}
              </div>
              {displaySub && (
                <div className={`truncate text-[10px] leading-tight ${subTextColor}`}>{displaySub}</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function AvatarThumb({
  src,
  name,
  accentColor,
  shape,
  sizeClass,
  onError,
}: {
  src: string;
  name: string;
  accentColor: string;
  shape: 'circle' | 'rounded';
  sizeClass: string;
  onError: () => void;
}) {
  const shapeClass = shape === 'circle' ? 'rounded-full' : 'rounded-lg';
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={onError}
        className={`${sizeClass} shrink-0 ${shapeClass} border border-white/60 object-cover object-top`}
      />
    );
  }
  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center ${shapeClass} border border-white/40 text-[10px] font-semibold text-white`}
      style={{ backgroundColor: accentColor }}
    >
      {getInitials(name)}
    </div>
  );
}
