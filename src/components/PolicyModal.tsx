import { X } from 'lucide-react';
import { useEffect } from 'react';

interface PolicyModalProps {
  policy: 'privacy' | 'terms' | null;
  onClose: () => void;
}

export function PolicyModal({ policy, onClose }: PolicyModalProps) {
  useEffect(() => {
    if (!policy) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [policy, onClose]);

  if (!policy) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={policy === 'privacy' ? 'Privacy Policy' : 'Terms of Use'}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl border border-white/12 bg-[#141412] p-6 text-[#F7F5F0] shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 text-[#C4C0B6] hover:bg-white/5 hover:text-white"
          aria-label="Close policy dialog"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-xs font-semibold tracking-wider text-[#E0BA6F]">ShayariFrame</p>
        <h2 className="font-display mt-1.5 text-2xl font-bold">
          {policy === 'privacy' ? 'Privacy Policy' : 'Terms of Use'}
        </h2>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#B8B4AA]">
          {policy === 'privacy' ? (
            <>
              <p>
                ShayariFrame runs directly in your browser. Your profile name, uploaded photo or business logo, saved frames, and login details are stored locally on your device.
              </p>
              <p>
                Passwords are salted and hashed with SHA-256 before being saved locally. Images you upload are rendered directly on your device to create downloadable PNG cards and are never uploaded to third-party servers.
              </p>
            </>
          ) : (
            <>
              <p>
                By using ShayariFrame, you can personalize, download, and share greetings, shayari, and business posters for personal or commercial social media status updates.
              </p>
              <p>
                Please ensure any custom text, logos, or photos you upload belong to you or are authorized for your use. All tools are accessible right on the website after signing in.
              </p>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full cursor-pointer rounded-lg border border-white/12 bg-[#1F1E1A] py-2.5 text-sm font-semibold text-[#F7F5F0] hover:bg-[#2A2823]"
        >
          Close
        </button>
      </div>
    </div>
  );
}
