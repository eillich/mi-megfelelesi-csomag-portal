import React, { useState } from 'react';
import { LogIn, ShieldCheck } from 'lucide-react';

interface LoginScreenProps {
  onSignIn: () => Promise<void>;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onSignIn }) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleClick = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      await onSignIn();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMsg(`Sikertelen bejelentkezés: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-6">
      <div className="bg-surface-container-lowest rounded-xl shadow-sm p-8 max-w-md w-full flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="font-display text-base font-semibold text-on-surface">
              …………… Ügyvédi Iroda
            </div>
            <div className="text-xs font-medium text-on-surface-variant">
              MI-megfelelési csomag portál (demó)
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="font-display text-2xl font-semibold text-on-surface">
            Ügyvédi bejelentkezés
          </h1>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Lépjen be Google-fiókjával az MI-rendelet szerinti megfelelési ügyek
            kezeléséhez, valamint az ügyfél- és munkavállalói előnézetek
            megtekintéséhez.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-error-container text-on-error-container text-xs font-medium">
            {errorMsg}
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={handleClick}
          className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-sm font-medium shadow-sm transition-colors cursor-pointer disabled:opacity-60"
        >
          <LogIn className="w-4 h-4" />
          <span>
            {loading ? 'Bejelentkezés folyamatban…' : 'Bejelentkezés Google-fiókkal'}
          </span>
        </button>
      </div>
    </div>
  );
};
