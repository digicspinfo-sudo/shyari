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
  const imgUrl = !bgError ? rawBgUrl : undefined;
  const scrim = scrimOpacity ?? bg.defaultScrim;

  const displayName = isBusiness
    ? profile.businessName.trim() || profile.name.trim() || 'Your Brand'
    : profile.name.trim() || 'Your Name';
  const displaySub = isBusiness
    ? [profile.phone.trim(), profile.handle.trim()].filter(Boolean).join(' · ') || profile.tagline.trim()
    : profile.tagline.trim() || profile.handle.trim();

  const avatarSrc = profile.showPhoto && !avatarError ? rawAvatarUrl : '';

  const textColor = isLight ? 'text-[#141310]' : 'text-[#FAF8F4]';
  const subTextColor = isLight ? 'text-[#141310]/68' : 'text-[#FAF8F4]/78';
  const ruleColor = isLight ? 'border-[#141310]/14' : 'border-white/18';

  const gradientStyle = !imgUrl
    ? {
        backgroundImage: `linear-gradient(155deg, ${bg.gradientStops?.[0] || '#0D0D0B'} 0%, ${
          bg.gradientStops?.[1] || '#1C1914'
        } 58%, ${bg.gradientStops?.[2] || '#080807'} 100%)`,
      }
    : undefined;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-[14px] ${aspectClass} select-none ${
        isLight ? 'border border-[#E6E0D4]' : ''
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
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      )}

      {/* Soft inner atmospheric light wash for gradient cards */}
      {!imgUrl && !isLight && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 55% at 50% 34%, rgba(255,255,255,0.065) 0%, rgba(0,0,0,0) 75%)',
          }}
        />
      )}

      {/* Measured contrast scrim */}
      {scrim > 0 && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: isLight
              ? `linear-gradient(to bottom, rgba(255,255,255,${scrim * 0.3}), rgba(255,255,255,${scrim * 0.5}))`
              : `linear-gradient(to bottom, rgba(8,9,12,${scrim * 0.72}) 0%, rgba(8,9,12,${Math.max(0.46, scrim)}) 52%, rgba(8,9,12,${Math.min(0.92, scrim * 1.24)}) 100%)`,
          }}
        />
      )}

      {/* Clean double-line poetry frame */}
      {frameStyle === 'gallery-card' && (
        <>
          <div
            className="pointer-events-none absolute inset-3 rounded-[8px] border"
            style={{ borderColor: isLight ? 'rgba(20,19,16,0.14)' : 'rgba(255,255,255,0.22)' }}
          />
          <div
            className="pointer-events-none absolute inset-[17px] rounded-[5px] border"
            style={{ borderColor: accentColor, opacity: 0.58 }}
          />
        </>
      )}

      {/* Foreground Content */}
      <div className="relative z-10 flex h-full flex-col justify-between">
        {/* Clean poetry content */}
        <div
          className={`flex flex-1 flex-col justify-center ${
            frameStyle === 'gallery-card' ? 'px-7 pt-7 pb-2' : compact ? 'px-5 pt-6 pb-3' : 'px-7 pt-7 pb-3'
          } ${textAlign === 'center' ? 'items-center text-center' : 'items-start text-left'}`}
        >
          {kicker && (
            <div className={`mb-3.5 flex flex-col ${textAlign === 'center' ? 'items-center' : 'items-start'}`}>
              <span
                className="text-[10px] font-bold tracking-[0.06em]"
                style={{ color: accentColor }}
              >
                {kicker}
              </span>
              <span
                className="mt-1.5 block h-[1.5px] w-8 rounded-full opacity-85"
                style={{ backgroundColor: accentColor }}
              />
            </div>
          )}

          <p
            className={`whitespace-pre-line ${textColor} ${
              fontStyle === 'serif' ? 'font-poetry font-semibold' : 'font-sans font-semibold'
            } ${compact ? 'text-[14.5px] leading-[1.55] sm:text-[15px]' : 'text-[19px] leading-[1.52] sm:text-[21px]'}`}
            style={!isLight ? { textShadow: '0 2px 14px rgba(0,0,0,0.4)' } : undefined}
          >
            {lines}
          </p>

          {attribution && (
            <p className={`mt-3 text-[10.5px] font-medium ${subTextColor}`}>— {attribution}</p>
          )}
        </div>

        {/* Crisp Identity Footer */}
        {frameStyle === 'business-strip' && (
          <div
            className="flex items-center gap-3 px-4 py-3 text-white"
            style={{
              backgroundColor: isLight ? '#12110E' : 'rgba(14,14,12,0.92)',
              borderTop: `2px solid ${accentColor}`,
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
              <div className="font-poetry truncate text-[13.5px] font-semibold text-white">{displayName}</div>
              {displaySub && <div className="truncate text-[10px] text-white/75">{displaySub}</div>}
            </div>
          </div>
        )}

        {frameStyle === 'portrait-badge' && (
          <div className="px-3 pb-3">
            <div
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 backdrop-blur-sm ${
                isLight
                  ? 'border-[#141310]/10 bg-white/88'
                  : 'border-white/16 bg-[#0E0E0C]/62'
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
                <div className={`font-poetry truncate text-[12.5px] font-semibold leading-tight ${textColor}`}>
                  {displayName}
                </div>
                {displaySub && (
                  <div className={`mt-0.5 truncate text-[9.5px] leading-tight ${subTextColor}`}>{displaySub}</div>
                )}
              </div>
              <span
                className="shrink-0 text-[9px] font-bold tracking-wide"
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
                  <div className={`font-poetry truncate text-[12.5px] font-semibold leading-tight ${textColor}`}>
                    {displayName}
                  </div>
                  {displaySub && (
                    <div className={`mt-0.5 truncate text-[9.5px] leading-tight ${subTextColor}`}>{displaySub}</div>
                  )}
                </div>
              </div>
              <span className={`shrink-0 text-[9px] font-medium ${subTextColor}`}>ShayariFrame</span>
            </div>
          </div>
        )}

        {(frameStyle === 'gallery-card' || frameStyle === 'minimal-sign') && (
          <div
            className={`flex items-center justify-center gap-2.5 ${
              frameStyle === 'gallery-card' ? 'px-6 pb-6' : 'px-5 pb-4'
            }`}
          >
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
              <div className={`font-poetry truncate text-[12.5px] font-semibold leading-tight ${textColor}`}>
                {displayName}
              </div>
              {displaySub && (
                <div className={`mt-0.5 truncate text-[9.5px] leading-tight ${subTextColor}`}>{displaySub}</div>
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
        className={`${sizeClass} shrink-0 ${shapeClass} border-[1.5px] border-white/75 object-cover object-top`}
      />
    );
  }
  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center ${shapeClass} border border-white/40 text-[10px] font-bold text-white`}
      style={{ backgroundColor: accentColor }}
    >
      {getInitials(name)}
    </div>
  );
}
