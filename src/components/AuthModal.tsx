import React from 'react';
import { ShieldCheck, X, RotateCcw } from 'lucide-react';
import { useAuth } from './AuthProvider';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (isAdminUser: boolean) => void;
  intentLabel?: string;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  onClose,
  onSuccess,
  intentLabel,
}) => {
  const { profile, authBusy, authError, signInWithGoogle, reactivateAccount, logout, isAdmin } =
    useAuth();

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    const synced = await signInWithGoogle();
    if (synced && synced.status === 'active') {
      onSuccess(isAdmin || synced.email.toLowerCase() === 'abbasjanson03555@gmail.com');
      onClose();
    }
  };

  const handleReactivate = async () => {
    await reactivateAccount();
    onSuccess(isAdmin);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1f18]/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to Zenvora"
    >
      <div className="w-full max-w-md bg-[#f4f3ec] rounded-3xl border border-[#22251d]/10 p-7 relative shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in dialog"
          className="absolute top-5 right-5 w-9 h-9 rounded-full flex items-center justify-center text-[#585d4f] hover:bg-[#e7e5da] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {profile?.status === 'deleted' ? (
          <div>
            <p className="text-xs font-medium text-[#6f8c30] mb-2">Account deactivated</p>
            <h2 className="font-display text-2xl font-semibold text-[#22251d] mb-2">
              Restore your Zenvora account?
            </h2>
            <p className="text-sm text-[#585d4f] leading-relaxed mb-6">
              This account ({profile.email}) was previously marked as deleted. You can reactivate it
              any time to restore your animal profiles and reminders.
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={authBusy}
                onClick={handleReactivate}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-full bg-[#6f8c30] text-white text-sm font-medium hover:bg-[#5a7325] transition-colors disabled:opacity-60"
              >
                <RotateCcw className="w-4 h-4" />
                {authBusy ? 'Restoring...' : 'Reactivate account'}
              </button>
              <button
                type="button"
                disabled={authBusy}
                onClick={logout}
                className="py-2.5 px-5 rounded-full border border-[#22251d]/15 text-[#22251d] text-sm font-medium hover:bg-[#e7e5da] transition-colors"
              >
                Sign out
              </button>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-xs font-medium text-[#6f8c30] mb-2">Zenvora account</p>
            <h2 className="font-display text-2xl font-semibold text-[#22251d] mb-2">
              Sign in or create your account
            </h2>
            <p className="text-sm text-[#585d4f] leading-relaxed mb-6">
              {intentLabel ||
                'Save your pet and herd profiles, track vaccinations, request vet consultations, and manage your subscription.'}
            </p>

            {authError && (
              <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-800">
                {authError}
              </div>
            )}

            <button
              type="button"
              disabled={authBusy}
              onClick={handleGoogleSignIn}
              className="w-full inline-flex items-center justify-center gap-3 py-3 px-5 rounded-full bg-white border border-[#22251d]/15 text-[#22251d] text-sm font-medium hover:bg-[#eceae1] transition-colors disabled:opacity-60"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              {authBusy ? 'Signing in...' : 'Continue with Google'}
            </button>

            <div className="mt-6 pt-5 border-t border-[#22251d]/10 flex items-start gap-2.5 text-xs text-[#585d4f] leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-[#6f8c30] shrink-0 mt-0.5" />
              <span>
                Member logins and account deletions are securely tracked. Administrators sign in
                with the authorized admin Google account to unlock the separate Admin Dashboard.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
