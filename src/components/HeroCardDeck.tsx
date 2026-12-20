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
      {/* Fanned animated stage */}
      <div className="relative flex h-[385px] w-full max-w-[540px] items-center justify-center sm:h-[445px]">
        {templates.map((template, idx) => {
          // Circular shortest offset relative to activeIndex
          let offset = idx - activeIndex;
          if (offset > count / 2) offset -= count;
          if (offset < -count / 2) offset += count;

          // Position states for Left (-1), Center (0), Right (+1), and Hidden background cards
          let transformClass = 'translate-x-0 scale-90 opacity-0 pointer-events-none z-0';
          let isInteractive = false;

          if (offset === 0) {
            transformClass =
              'translate-x-0 translate-y-0 rotate-0 scale-100 opacity-100 z-30 shadow-[0_32px_70px_rgba(0,0,0,0.78)]';
            isInteractive = true;
          } else if (offset === -1) {
            transformClass =
              '-translate-x-[58%] translate-y-3 -rotate-[10deg] scale-[0.86] opacity-95 z-20 shadow-[0_24px_54px_rgba(0,0,0,0.68)] hover:scale-[0.9] hover:-rotate-[7deg]';
            isInteractive = true;
          } else if (offset === 1) {
            transformClass =
              'translate-x-[58%] translate-y-3 rotate-[10deg] scale-[0.86] opacity-95 z-20 shadow-[0_24px_54px_rgba(0,0,0,0.68)] hover:scale-[0.9] hover:rotate-[7deg]';
            isInteractive = true;
          } else if (offset === -2) {
            transformClass =
              '-translate-x-[74%] translate-y-6 -rotate-[16deg] scale-[0.76] opacity-0 z-10 pointer-events-none';
          } else {
            transformClass =
              'translate-x-[74%] translate-y-6 rotate-[16deg] scale-[0.76] opacity-0 z-10 pointer-events-none';
          }

          const bg = getBackgroundById(template.backgroundId);
          const footerColor = getCategoryFooterColor(template.category);
          const swatchColor = getCategorySwatchColor(template.category);
          const isLight = Boolean(bg.isLight);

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
              className={`absolute w-[236px] cursor-pointer overflow-hidden rounded-[22px] bg-[#FAF8F4] p-2.5 text-left transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform sm:w-[274px] sm:p-3 ${transformClass}`}
            >
              {/* Crisp top header inside white card mat (matching reference screenshots) */}
              <div className="mb-2 flex items-center gap-2 px-0.5">
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-[5px]"
                  style={{ backgroundColor: swatchColor }}
                />
                <span className="truncate text-[12px] font-bold tracking-tight text-[#1A1916]">
                  {getCategoryLabel(template.category)}
                </span>
              </div>

              {/* Clean rounded artwork window */}
              <div className="overflow-hidden rounded-[14px]">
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
                        : 'linear-gradient(to bottom, rgba(10,12,16,0.38) 0%, rgba(10,12,16,0.58) 55%, rgba(10,12,16,0.72) 100%)',
                    }}
                  />

                  <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 text-center">
                    <span
                      className="mb-2 text-[10px] font-semibold tracking-wider"
                      style={{ color: template.accentColor || '#F0CA7A' }}
                    >
                      {template.kicker}
                    </span>
                    <p
                      className={`font-poetry line-clamp-4 whitespace-pre-line text-[15px] leading-[1.48] font-semibold sm:text-[17px] ${
                        isLight ? 'text-[#141310]' : 'text-white'
                      }`}
                      style={!isLight ? { textShadow: '0 2px 10px rgba(0,0,0,0.42)' } : undefined}
                    >
                      {template.lines}
                    </p>
                  </div>
                </div>

                {/* Solid crisp Magic Share-style footer bar with Name + Circular Photo */}
                <div
                  className="flex items-center justify-between gap-2.5 px-3.5 py-2.5 text-white"
                  style={{ backgroundColor: footerColor }}
                >
                  <span className="truncate text-[12px] font-semibold tracking-tight text-white/95">
                    {displayName}
                  </span>
                  {avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      className="h-7 w-7 shrink-0 rounded-full border-2 border-[#FAF8F4]/90 object-cover object-top"
                    />
                  ) : (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[#FAF8F4]/90 bg-[#E0BA6F] text-[9px] font-bold text-[#12110E]">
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
      <div className="mt-4 flex flex-col items-center gap-2.5">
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
                className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                  active ? 'w-7 bg-[#E0BA6F]' : 'w-1.5 bg-white/25 hover:bg-white/45'
                }`}
              />
            );
          })}
        </div>
        <p className="text-xs text-[#A3A097]">
          {context.greetingLine} · {context.seasonLabel}
        </p>
      </div>
    </div>
  );
}
