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
  animated?: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function containsDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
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
  animated = false,
}: FrameCardPreviewProps) {
  const [bgError, setBgError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const bg = getBackgroundById(backgroundId);
  const effectiveMode = modeOverride ?? profile.mode;
  const isBusiness = effectiveMode === 'business';
  const rawBgUrl = customBgUrl || (bg.type === 'image' ? bg.imageUrl : undefined);
  const rawAvatarUrl = profile.photoUrl || profile.businessLogoUrl;

  useEffect(() => {
    setBgError(false);
  }, [rawBgUrl]);

  useEffect(() => {
    setAvatarError(false);
  }, [rawAvatarUrl]);

  const isLight = !customBgUrl && Boolean(bg.isLight);
  const imgUrl = !bgError ? rawBgUrl : undefined;
  const scrim = scrimOpacity ?? bg.defaultScrim;
  const isHindi = containsDevanagari(lines);

  const displayName = isBusiness
    ? profile.businessName.trim() || profile.name.trim() || 'Your Brand'
    : profile.name.trim() || 'Your Name';
  const displaySub = isBusiness
    ? [profile.phone.trim(), profile.handle.trim()].filter(Boolean).join(' · ') || profile.tagline.trim()
    : profile.tagline.trim() || profile.handle.trim();

  const avatarSrc = profile.showPhoto && !avatarError ? rawAvatarUrl : '';

  const textColor = isLight ? 'text-[#171411]' : 'text-white';
  const subTextColor = isLight ? 'text-[#171411]/75' : 'text-white/85';
  const ruleColor = isLight ? 'border-[#171411]/16' : 'border-white/22';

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
        isLight ? 'border border-[#E2DACB]' : ''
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
              'radial-gradient(ellipse 72% 58% at 50% 34%, rgba(255,255,255,0.08) 0%, rgba(0,0,0,0) 74%)',
          }}
        />
      )}

      {/* Stronger, cleaner contrast scrim for razor-sharp text legibility */}
      {scrim > 0 && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: isLight
              ? `linear-gradient(to bottom, rgba(255,255,255,${scrim * 0.25}), rgba(255,255,255,${scrim * 0.45}))`
              : `linear-gradient(to bottom, rgba(8,9,12,${Math.max(0.32, scrim * 0.78)}) 0%, rgba(8,9,12,${Math.max(0.52, scrim * 1.06)}) 52%, rgba(8,9,12,${Math.min(0.94, scrim * 1.28)}) 100%)`,
          }}
        />
      )}

      {/* Subtle live divine aura & floating golden sparks for God / Festival status cards */}
      {animated && !isLight && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div
            className="animate-aura-breathe absolute inset-x-0 top-[8%] mx-auto h-[58%] w-[88%] rounded-full blur-2xl"
            style={{
              background: `radial-gradient(circle, ${accentColor}44 0%, transparent 72%)`,
            }}
          />
          {[0, 1, 2, 3, 4, 5].map((idx) => (
            <span
              key={idx}
              className="animate-float-spark absolute rounded-full"
              style={{
                left: `${12 + idx * 15}%`,
                bottom: `${16 + (idx % 3) * 14}%`,
                width: idx % 2 === 0 ? '4px' : '3px',
                height: idx % 2 === 0 ? '4px' : '3px',
                backgroundColor: idx % 3 === 0 ? '#FFF7DC' : accentColor,
                boxShadow: `0 0 8px ${accentColor}`,
                animationDelay: `${idx * 0.75}s`,
                animationDuration: `${4.1 + (idx % 3) * 0.9}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Clean double-line poetry frame */}
      {frameStyle === 'gallery-card' && (
        <>
          <div
            className="pointer-events-none absolute inset-3 rounded-[8px] border"
            style={{ borderColor: isLight ? 'rgba(23,20,17,0.16)' : 'rgba(255,255,255,0.26)' }}
          />
          <div
            className="pointer-events-none absolute inset-[17px] rounded-[5px] border"
            style={{ borderColor: accentColor, opacity: 0.68 }}
          />
        </>
      )}

      {/* Foreground Content */}
      <div className="relative z-10 flex h-full flex-col justify-between">
        {/* Clean poetry content with Devanagari-safe line height */}
        <div
          className={`flex flex-1 flex-col justify-center ${
            frameStyle === 'gallery-card' ? 'px-6 pt-7 pb-2 sm:px-7' : compact ? 'px-5 pt-6 pb-3' : 'px-6 pt-7 pb-3 sm:px-7'
          } ${textAlign === 'center' ? 'items-center text-center' : 'items-start text-left'}`}
        >
          {kicker && (
            <div className={`mb-3 flex flex-col ${textAlign === 'center' ? 'items-center' : 'items-start'}`}>
              <span
                className="text-[10.5px] font-bold tracking-[0.05em]"
                style={{ color: isLight ? '#8A621E' : accentColor }}
              >
                {kicker}
              </span>
              <span
                className="mt-1.5 block h-[1.5px] w-8 rounded-full opacity-90"
                style={{ backgroundColor: isLight ? '#8A621E' : accentColor }}
              />
            </div>
          )}

          <p
            className={`whitespace-pre-line ${textColor} ${
              fontStyle === 'serif' ? 'font-poetry font-semibold' : 'font-sans font-semibold'
            } ${
              isHindi
                ? compact
                  ? 'text-[14.5px] leading-[1.64] sm:text-[15.5px]'
                  : 'text-[18.5px] leading-[1.62] sm:text-[21px]'
                : compact
                  ? 'text-[14.5px] leading-[1.52] sm:text-[15.5px]'
                  : 'text-[18.5px] leading-[1.5] sm:text-[21px]'
            }`}
            style={!isLight ? { textShadow: '0 2px 14px rgba(0,0,0,0.48)' } : undefined}
          >
            {lines}
          </p>

          {attribution && (
            <p className={`mt-3 text-[11px] font-medium ${subTextColor}`}>— {attribution}</p>
          )}
        </div>

        {/* Crisp Identity Footer */}
        {frameStyle === 'business-strip' && (
          <div
            className="flex items-center gap-3 px-4 py-3 text-white"
            style={{
              backgroundColor: isLight ? '#141310' : 'rgba(14,14,12,0.94)',
              borderTop: `2px solid ${isLight ? '#E9C67B' : accentColor}`,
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
              {displaySub && <div className="truncate text-[10px] text-white/82">{displaySub}</div>}
            </div>
          </div>
        )}

        {frameStyle === 'portrait-badge' && (
          <div className="px-3 pb-3">
            <div
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 backdrop-blur-sm ${
                isLight
                  ? 'border-[#171411]/12 bg-white/92'
                  : 'border-white/20 bg-[#0E0E0C]/70'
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
                  <div className={`mt-0.5 truncate text-[10px] leading-tight ${subTextColor}`}>{displaySub}</div>
                )}
              </div>
              <span
                className="shrink-0 text-[9.5px] font-bold tracking-wide"
                style={{ color: isLight ? '#8A621E' : accentColor }}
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
                    <div className={`mt-0.5 truncate text-[10px] leading-tight ${subTextColor}`}>{displaySub}</div>
                  )}
                </div>
              </div>
              <span className={`shrink-0 text-[9.5px] font-medium ${subTextColor}`}>ShayariFrame</span>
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
                <div className={`mt-0.5 truncate text-[10px] leading-tight ${subTextColor}`}>{displaySub}</div>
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
        className={`${sizeClass} shrink-0 ${shapeClass} border-[1.5px] border-white/85 object-cover object-top`}
      />
    );
  }
  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center ${shapeClass} border border-white/45 text-[10px] font-bold text-white`}
      style={{ backgroundColor: accentColor }}
    >
      {getInitials(name)}
    </div>
  );
}
