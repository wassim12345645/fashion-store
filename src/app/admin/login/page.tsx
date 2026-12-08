'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { KeyRound, Loader2, Lock } from 'lucide-react';
import { BrandMark } from '@/components/brand/BrandMark';
import { setRoleCookie } from '@/lib/roleGate';
import { useLanguageStore } from '@/store/useLanguageStore';
import { cn } from '@/lib/utils';

const ADMIN_EMAIL = 'admin@elbasni.dz';

const TEXT = {
  ar: {
    title: 'دخول الأدمن',
    subtitle: 'أدخل رمز الدخول للوصول إلى لوحة التحكم الخاصة بمتجر البسني.',
    label: 'رمز الدخول',
    placeholder: '••••',
    button: 'دخول لوحة التحكم',
    checking: 'جاري التحقق…',
    error: 'رمز غير صحيح، حاول مرة أخرى.',
    back: 'العودة إلى المتجر',
  },
  fr: {
    title: 'Connexion admin',
    subtitle: 'Entrez le code d’accès pour ouvrir le tableau de bord Elbasni.',
    label: 'Code d’accès',
    placeholder: '••••',
    button: 'Ouvrir le tableau de bord',
    checking: 'Vérification…',
    error: 'Code incorrect, réessayez.',
    back: 'Retour à la boutique',
  },
  en: {
    title: 'Admin sign in',
    subtitle: 'Enter the access code to open the Elbasni dashboard.',
    label: 'Access code',
    placeholder: '••••',
    button: 'Open dashboard',
    checking: 'Checking…',
    error: 'Wrong code, please try again.',
    back: 'Back to the shop',
  },
} as const;

/**
 * Small admin sign-in — a single code field. The code is checked against
 * ADMIN_CODE in .env (default "16") by the NextAuth credentials provider
 * in src/lib/auth.ts, which signs you in as the built-in ADMIN user.
 */
export default function AdminLoginPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Already signed in as admin? Straight to the dashboard.
  useEffect(() => {
    if (status === 'authenticated' && session?.user?.role === 'ADMIN') {
      router.replace('/admin');
    }
  }, [status, session, router]);

  const currentLanguage = mounted ? language : 'ar';
  const t = TEXT[currentLanguage];
  const isRTL = currentLanguage === 'ar';

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const result = await signIn('credentials', {
        email: ADMIN_EMAIL,
        password: code.trim(),
        redirect: false,
      });

      if (result?.error) {
        setError(t.error);
      } else {
        setRoleCookie('admin');
        router.push('/admin');
        router.refresh();
        return;
      }
    } catch {
      setError(t.error);
    }
    setIsLoading(false);
  };

  return (
    <main
      dir={isRTL ? 'rtl' : 'ltr'}
      className="flex min-h-screen items-center justify-center bg-neutral-950 px-4 py-12"
    >
      {/* Soft volt glow behind the card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(198,242,60,0.12)_0%,transparent_55%)]"
      />

      <div className="relative w-full max-w-sm animate-fade-up">
        <div className="mb-8 text-center">
          <Link href="/intro" className="inline-flex items-center gap-2.5" aria-label="Elbasni">
            <BrandMark className="h-11 w-11" />
            <span className={cn('font-display text-2xl font-bold tracking-tight text-white', isRTL && 'font-arabic')}>
              {isRTL ? 'البسني' : 'Elbasni'}
            </span>
          </Link>
        </div>

        <div
          className={cn(
            'rounded-3xl border border-white/10 bg-neutral-900/80 p-8 shadow-2xl shadow-black/50 backdrop-blur',
            error && 'animate-shake'
          )}
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-500/15 text-primary-400">
            <Lock className="h-6 w-6" />
          </div>

          <h1 className={cn('mt-5 text-center font-display text-2xl font-bold text-white', isRTL && 'font-arabic')}>
            {t.title}
          </h1>
          <p className={cn('mt-2 text-center text-sm leading-relaxed text-neutral-400', isRTL && 'font-arabic')}>
            {t.subtitle}
          </p>

          {error && (
            <p
              role="alert"
              className={cn(
                'mt-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-center text-sm font-medium text-red-300',
                isRTL && 'font-arabic'
              )}
            >
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-code"
                className={cn('mb-2 block text-sm font-medium text-neutral-300', isRTL && 'font-arabic')}
              >
                {t.label}
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500 start-3.5" />
                <input
                  id="admin-code"
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  autoFocus
                  required
                  value={code}
                  onChange={(event) => {
                    setCode(event.target.value);
                    if (error) setError('');
                  }}
                  placeholder={t.placeholder}
                  disabled={isLoading}
                  className="w-full rounded-2xl border border-neutral-700 bg-neutral-950 py-3.5 ps-11 pe-4 text-center text-lg font-bold tracking-[0.3em] text-white placeholder:text-neutral-600 transition-all focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/40 disabled:opacity-60"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !code.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-500 py-3.5 text-base font-bold text-neutral-950 shadow-lg shadow-primary-500/25 transition-all hover:bg-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 focus:ring-offset-neutral-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  {t.checking}
                </>
              ) : (
                t.button
              )}
            </button>
          </form>

          <Link
            href="/"
            className={cn(
              'mt-5 block text-center text-xs text-neutral-500 transition-colors hover:text-primary-400',
              isRTL && 'font-arabic'
            )}
          >
            {t.back}
          </Link>
        </div>
      </div>
    </main>
  );
}
