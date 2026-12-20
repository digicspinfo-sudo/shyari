import { useEffect, useState } from 'react';
import { getBackgroundById, getCategoryLabel } from '../data/templates';
import { TemplateItem, UserProfile } from '../types';
import {
  ContextMeta,
  getCategoryFooterColor,
  getCategorySwatchColor,
} from '../utils/timeSeason';

interface HeroCardDeckProps {
  templates: TemplateItem[];
  profile: UserProfile;
  context: ContextMeta;
  onSelectTemplate: (template: TemplateItem) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function HeroCardDeck({
  templates,
  profile,
  context,
  onSelectTemplate,
}: HeroCardDeckProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = templates.length;

  useEffect(() => {
    if (paused || count <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  if (count === 0) return null;

  const displayName =
    profile.mode === 'business'
      ? profile.businessName.trim() || profile.name.trim() || 'Your Brand'
      : profile.name.trim() || 'Riya Sharma';

  const avatarSrc =
    profile.showPhoto
      ? profile.mode === 'business'
        ? profile.businessLogoUrl || profile.photoUrl
        : profile.photoUrl
      : '';

  return (
    <div
      className="relative flex w-full flex-col items-center justify-center"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Fanned animated stage with safe mobile overflow framing */}
      <div className="relative flex h-[340px] w-full max-w-[360px] items-center justify-center overflow-hidden sm:h-[445px] sm:max-w-[540px] sm:overflow-visible">
        {templates.map((template, idx) => {
          let offset = idx - activeIndex;
          if (offset > count / 2) offset -= count;
          if (offset < -count / 2) offset += count;

          let transformClass = 'translate-x-0 scale-90 opacity-0 pointer-events-none z-0';
          let isInteractive = false;

          if (offset === 0) {
            transformClass =
              'translate-x-0 translate-y-0 rotate-0 scale-100 opacity-100 z-30 shadow-[0_24px_60px_rgba(0,0,0,0.82)]';
            isInteractive = true;
          } else if (offset === -1) {
            transformClass =
              '-translate-x-[34%] translate-y-2.5 -rotate-[7deg] scale-[0.82] opacity-90 z-20 shadow-[0_18px_42px_rgba(0,0,0,0.68)] sm:-translate-x-[58%] sm:translate-y-3 sm:-rotate-[10deg] sm:scale-[0.86] sm:opacity-95 sm:hover:scale-[0.9] sm:hover:-rotate-[7deg]';
            isInteractive = true;
          } else if (offset === 1) {
            transformClass =
              'translate-x-[34%] translate-y-2.5 rotate-[7deg] scale-[0.82] opacity-90 z-20 shadow-[0_18px_42px_rgba(0,0,0,0.68)] sm:translate-x-[58%] sm:translate-y-3 sm:rotate-[10deg] sm:scale-[0.86] sm:opacity-95 sm:hover:scale-[0.9] sm:hover:rotate-[7deg]';
            isInteractive = true;
          } else if (offset === -2) {
            transformClass =
              '-translate-x-[48%] translate-y-5 -rotate-[12deg] scale-[0.72] opacity-0 z-10 pointer-events-none sm:-translate-x-[74%]';
          } else {
            transformClass =
              'translate-x-[48%] translate-y-5 rotate-[12deg] scale-[0.72] opacity-0 z-10 pointer-events-none sm:translate-x-[74%]';
          }

          const bg = getBackgroundById(template.backgroundId);
          const footerColor = getCategoryFooterColor(template.category);
          const swatchColor = getCategorySwatchColor(template.category);
          const isLight = Boolean(bg.isLight);
          const isHindi = template.language === 'hindi';

          return (
            <button
              key={template.id}
              type="button"
              onClick={() => {
                if (offset === 0) {
                  onSelectTemplate(template);
                } else {
                  setActiveIndex(idx);
                }
              }}
              tabIndex={isInteractive ? 0 : -1}
              aria-label={
                offset === 0
                  ? `Open ${template.title} in Studio`
                  : `Preview ${template.title}`
              }
              className={`absolute w-[206px] cursor-pointer overflow-hidden rounded-[20px] bg-[#FAF8F4] p-2 text-left transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform sm:w-[274px] sm:rounded-[22px] sm:p-3 ${transformClass}`}
            >
              {/* Crisp top header inside white card mat */}
              <div className="mb-1.5 flex items-center gap-1.5 px-0.5 sm:mb-2 sm:gap-2">
                <span
                  className="h-3 w-3 shrink-0 rounded-[4px] sm:h-3.5 sm:w-3.5 sm:rounded-[5px]"
                  style={{ backgroundColor: swatchColor }}
                />
                <span className="truncate text-[11px] font-bold tracking-tight text-[#171511] sm:text-[12px]">
                  {getCategoryLabel(template.category)}
                </span>
              </div>

              {/* Clean rounded artwork window */}
              <div className="overflow-hidden rounded-[12px] sm:rounded-[14px]">
                <div
                  className="relative aspect-[4/4.35] w-full overflow-hidden"
                  style={
                    bg.type === 'gradient'
                      ? {
                          backgroundImage: `linear-gradient(155deg, ${bg.gradientStops?.[0]}, ${bg.gradientStops?.[1]})`,
                        }
                      : undefined
                  }
                >
                  {bg.type === 'image' && bg.imageUrl && (
                    <img
                      src={bg.imageUrl}
                      alt={template.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  )}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: isLight
                        ? 'linear-gradient(to bottom, rgba(255,255,255,0.22), rgba(255,255,255,0.45))'
                        : 'linear-gradient(to bottom, rgba(8,10,14,0.44) 0%, rgba(8,10,14,0.62) 55%, rgba(8,10,14,0.78) 100%)',
                    }}
                  />

                  <div className="relative z-10 flex h-full flex-col items-center justify-center px-3 text-center sm:px-4">
                    <span
                      className="mb-1.5 text-[9.5px] font-bold tracking-wider sm:mb-2 sm:text-[10px]"
                      style={{ color: template.accentColor || '#F4DA9E' }}
                    >
                      {template.kicker}
                    </span>
                    <p
                      className={`font-poetry line-clamp-4 whitespace-pre-line font-semibold ${
                        isHindi
                          ? 'text-[13.5px] leading-[1.6] sm:text-[16px] sm:leading-[1.58]'
                          : 'text-[13.5px] leading-[1.48] sm:text-[16.5px] sm:leading-[1.46]'
                      } ${isLight ? 'text-[#171411]' : 'text-white'}`}
                      style={!isLight ? { textShadow: '0 2px 12px rgba(0,0,0,0.5)' } : undefined}
                    >
                      {template.lines}
                    </p>
                  </div>
                </div>

                {/* Solid crisp footer bar with Name + Circular Photo */}
                <div
                  className="flex items-center justify-between gap-2 px-3 py-2 text-white sm:gap-2.5 sm:px-3.5 sm:py-2.5"
                  style={{ backgroundColor: footerColor }}
                >
                  <span className="truncate text-[11px] font-semibold tracking-tight text-white sm:text-[12px]">
                    {displayName}
                  </span>
                  {avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      className="h-6 w-6 shrink-0 rounded-full border-[1.5px] border-white/95 object-cover object-top sm:h-7 sm:w-7 sm:border-2"
                    />
                  ) : (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-white/95 bg-[#E9C67B] text-[8.5px] font-bold text-[#12110E] sm:h-7 sm:w-7 sm:border-2 sm:text-[9px]">
                      {getInitials(displayName)}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Subtle clean carousel indicators & time/season label */}
      <div className="mt-3 flex flex-col items-center gap-2 sm:mt-4 sm:gap-2.5">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Hero template preview selector">
          {templates.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Show ${item.title}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                  active ? 'w-7 bg-[#E9C67B]' : 'w-2 bg-white/30 hover:bg-white/55'
                }`}
              />
            );
          })}
        </div>
        <p className="text-xs font-medium text-[#C4C0B6]">
          {context.greetingLine} · {context.seasonLabel}
        </p>
      </div>
    </div>
  );
}
