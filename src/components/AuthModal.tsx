import { Eye, EyeOff, Lock, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { AuthUser } from '../types';
import { loginLocalAccount, registerLocalAccount } from '../utils/storage';
import { BrandEmblem } from './BrandLogo';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'signup';
  reason?: string;
  onSuccess: (user: AuthUser) => void;
  onClose: () => void;
}

export function AuthModal({
  isOpen,
  initialMode = 'login',
  reason,
  onSuccess,
  onClose,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError(null);
      document.body.style.overflow = 'hidden';
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', onKey);
      return () => {
        window.removeEventListener('keydown', onKey);
        document.body.style.overflow = '';
      };
    }
  }, [isOpen, initialMode, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result =
        mode === 'signup'
          ? await registerLocalAccount(name, email, password)
          : await loginLocalAccount(email, password);

      if (result.error || !result.user) {
        setError(result.error || 'Could not complete request.');
        return;
      }

      setName('');
      setEmail('');
      setPassword('');
      onSuccess(result.user);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'login' ? 'Sign in to ShayariFrame' : 'Create ShayariFrame account'}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[440px] rounded-2xl border border-[#E0BA6F]/25 bg-[#141412] p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-[#A3A097] transition-colors hover:bg-white/5 hover:text-white"
          aria-label="Close login modal"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <BrandEmblem size={56} className="rounded-xl shadow-[0_0_24px_rgba(224,186,111,0.2)]" />
          <h2 className="font-display mt-4 text-2xl font-bold tracking-tight text-[#F7F5F0]">
            {mode === 'login' ? 'Sign in to ShayariFrame' : 'Create your account'}
          </h2>
          <p className="mt-1.5 text-sm text-[#A3A097]">
            {reason || 'All templates, editing, and downloads work right here on the website after login.'}
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-[#0B0B0A] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`cursor-pointer rounded-lg py-2 text-xs font-semibold transition-colors ${
              mode === 'login'
                ? 'bg-[#E0BA6F] text-[#12110E]'
                : 'text-[#A3A097] hover:text-[#F7F5F0]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
            }}
            className={`cursor-pointer rounded-lg py-2 text-xs font-semibold transition-colors ${
              mode === 'signup'
                ? 'bg-[#E0BA6F] text-[#12110E]'
                : 'text-[#A3A097] hover:text-[#F7F5F0]'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-name" className="mb-1.5 block text-xs font-medium text-[#D6D2C9]">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Riya Sharma"
                className="w-full rounded-lg border border-white/12 bg-[#0B0B0A] px-3.5 py-2.5 text-sm text-[#F7F5F0] placeholder-[#6E6B63] focus:border-[#E0BA6F] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="mb-1.5 block text-xs font-medium text-[#D6D2C9]">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-white/12 bg-[#0B0B0A] px-3.5 py-2.5 text-sm text-[#F7F5F0] placeholder-[#6E6B63] focus:border-[#E0BA6F] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="mb-1.5 block text-xs font-medium text-[#D6D2C9]">
              Password
            </label>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'signup' ? 'Minimum 6 characters' : 'Enter your password'}
                className="w-full rounded-lg border border-white/12 bg-[#0B0B0A] py-2.5 pr-10 pl-3.5 text-sm text-[#F7F5F0] placeholder-[#6E6B63] focus:border-[#E0BA6F] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer p-1 text-[#A3A097] hover:text-white"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="bg-gold-cta w-full cursor-pointer rounded-lg px-4 py-3 text-sm font-bold text-[#12110E] transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In & Continue'
                : 'Create Free Account'}
          </button>
        </form>

        <div className="mt-5 flex items-start gap-2 border-t border-white/8 pt-4 text-[11px] leading-relaxed text-[#A3A097]">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E0BA6F]" />
          <span>
            Your account, photos, and saved frames are stored securely in this browser with hashed passwords — no external app needed.
          </span>
        </div>
      </div>
    </div>
  );
}
