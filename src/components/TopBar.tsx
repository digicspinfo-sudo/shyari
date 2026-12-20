import { Menu, Settings, X } from 'lucide-react';
import { useState } from 'react';
import { AuthUser } from '../types';
import { BrandWordmark } from './BrandLogo';

interface TopBarProps {
  user: AuthUser | null;
  onPrimaryAction: () => void;
  onOpenSettings?: (tab?: 'profile' | 'terms') => void;
  onOpenPolicy: () => void;
  onLogout: () => void;
}

export function TopBar({
  user,
  onPrimaryAction,
  onOpenSettings,
  onOpenPolicy,
  onLogout,
}: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = user
    ? [
        { href: '#workspace', label: 'Studio' },
        { href: '#categories', label: 'Categories' },
        { href: '#business', label: 'Business' },
        { href: '#how-it-works', label: 'How It Works' },
      ]
    : [
        { href: '#categories', label: 'Categories' },
        { href: '#how-it-works', label: 'How It Works' },
        { href: '#business', label: 'Business' },
        { href: '#policies', label: 'Policies', action: onOpenPolicy },
      ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0A09]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-8">
        {/* Zone 1: Brand mark */}
        <a href="#top" className="shrink-0 whitespace-nowrap focus-visible:rounded-lg">
          <BrandWordmark emblemSize={32} textClassName="text-[19px] sm:text-xl" />
        </a>

        {/* Zone 2: Clean single-line text links (desktop) */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {navLinks.map((link) =>
            link.action ? (
              <button
                key={link.label}
                type="button"
                onClick={link.action}
                className="shrink-0 cursor-pointer whitespace-nowrap border-b border-transparent py-1 text-sm font-medium text-[#D8D4CB] transition-colors duration-150 hover:border-[#E9C67B] hover:text-white"
              >
                {link.label}
              </button>
            ) : (
              <a
                key={link.label}
                href={link.href}
                className="shrink-0 whitespace-nowrap border-b border-transparent py-1 text-sm font-medium text-[#D8D4CB] transition-colors duration-150 hover:border-[#E9C67B] hover:text-white"
              >
                {link.label}
              </a>
            )
          )}
        </nav>

        {/* Zone 3: Settings icon (logged in) + 1 primary gold action */}
        <div className="flex shrink-0 items-center gap-2">
          {user && onOpenSettings && (
            <button
              type="button"
              onClick={() => onOpenSettings('profile')}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#161512] text-[#E9C67B] transition-colors hover:border-[#E9C67B] hover:bg-[#1F1D17]"
              aria-label="Open Settings, Profile & Terms"
              title="Settings · Profile & Terms"
            >
              <Settings className="h-4.5 w-4.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onPrimaryAction}
            className="bg-gold-cta inline-flex shrink-0 cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold text-[#12110E] shadow-[0_0_20px_rgba(233,198,123,0.2)] transition-opacity duration-150 hover:opacity-92 sm:px-5 sm:text-sm"
          >
            {user ? 'Studio' : 'Login'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-white md:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#121210] px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map((link) =>
              link.action ? (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    link.action?.();
                  }}
                  className="min-h-[44px] rounded-lg px-3 py-2.5 text-left text-sm font-medium text-white hover:bg-white/5"
                >
                  {link.label}
                </button>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center rounded-lg px-3 py-2.5 text-sm font-medium text-white hover:bg-white/5"
                >
                  {link.label}
                </a>
              )
            )}
            {user && onOpenSettings && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenSettings('profile');
                  }}
                  className="flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#E9C67B] hover:bg-white/5"
                >
                  <Settings className="h-4 w-4" />
                  Settings · Profile &amp; Photo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenSettings('terms');
                  }}
                  className="flex min-h-[44px] items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#D8D4CB] hover:bg-white/5"
                >
                  Terms &amp; Conditions
                </button>
              </>
            )}
            {user && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onLogout();
                }}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-white/14 py-2 text-sm font-medium text-[#D8D4CB]"
              >
                Sign Out
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
