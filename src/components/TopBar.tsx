import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { AuthUser } from '../types';
import { BrandWordmark } from './BrandLogo';

interface TopBarProps {
  user: AuthUser | null;
  onPrimaryAction: () => void;
  onOpenPolicy: () => void;
  onLogout: () => void;
}

export function TopBar({ user, onPrimaryAction, onOpenPolicy, onLogout }: TopBarProps) {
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
    <header className="sticky top-0 z-40 border-b border-white/8 bg-[#0A0A09]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Brand mark */}
        <a href="#top" className="shrink-0 whitespace-nowrap focus-visible:rounded-lg">
          <BrandWordmark emblemSize={34} textClassName="text-xl" />
        </a>

        {/* Zone 2: 4 clean single-line text links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {navLinks.map((link) =>
            link.action ? (
              <button
                key={link.label}
                type="button"
                onClick={link.action}
                className="shrink-0 cursor-pointer whitespace-nowrap border-b border-transparent py-1 text-sm font-medium text-[#C8C4BA] transition-colors duration-150 hover:border-[#E0BA6F] hover:text-white"
              >
                {link.label}
              </button>
            ) : (
              <a
                key={link.label}
                href={link.href}
                className="shrink-0 whitespace-nowrap border-b border-transparent py-1 text-sm font-medium text-[#C8C4BA] transition-colors duration-150 hover:border-[#E0BA6F] hover:text-white"
              >
                {link.label}
              </a>
            )
          )}
        </nav>

        {/* Zone 3: 1 primary gold action */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="bg-gold-cta hidden shrink-0 cursor-pointer whitespace-nowrap rounded-full px-5 py-2 text-sm font-semibold text-[#12110E] shadow-[0_0_20px_rgba(224,186,111,0.18)] transition-opacity duration-150 hover:opacity-92 sm:inline-flex"
          >
            {user ? 'Open Studio' : 'Login'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 text-[#F7F5F0] md:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-white/8 bg-[#121210] px-5 py-4 md:hidden">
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
                  className="rounded-lg px-2 py-2.5 text-left text-sm font-medium text-[#F7F5F0] hover:bg-white/5"
                >
                  {link.label}
                </button>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-2 py-2.5 text-sm font-medium text-[#F7F5F0] hover:bg-white/5"
                >
                  {link.label}
                </a>
              )
            )}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onPrimaryAction();
              }}
              className="bg-gold-cta mt-2 w-full rounded-full px-4 py-2.5 text-sm font-semibold text-[#12110E]"
            >
              {user ? 'Open Studio' : 'Login'}
            </button>
            {user && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onLogout();
                }}
                className="mt-1 w-full rounded-lg border border-white/10 py-2 text-xs font-medium text-[#A3A097]"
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
