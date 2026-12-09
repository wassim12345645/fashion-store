'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLanguageStore } from '@/store/useLanguageStore';
import { BrandMark } from '@/components/brand/BrandMark';
import { cn } from '@/lib/utils';

const dictionaries = {
  ar: {
    title: 'نسيت كلمة المرور؟',
    subtitle: 'أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور.',
    email: 'البريد الإلكتروني',
    submit: 'إرسال الرابط',
    sending: 'جاري الإرسال...',
    sentTitle: 'تم إرسال الرابط!',
    sentBody:
      'إذا كان هناك حساب بهذا البريد الإلكتروني، فستصلك رسالة فيها رابط إعادة تعيين كلمة المرور خلال دقائق. تحقق أيضاً من مجلد الرسائل غير المرغوب فيها (Spam).',
    backToSignin: 'العودة لتسجيل الدخول',
    error: 'حدث خطأ، يرجى المحاولة مرة أخرى',
  },
  fr: {
    title: 'Mot de passe oublié ?',
    subtitle: 'Entrez votre e-mail, nous vous enverrons un lien pour réinitialiser votre mot de passe.',
    email: 'E-mail',
    submit: 'Envoyer le lien',
    sending: 'Envoi en cours...',
    sentTitle: 'Lien envoyé !',
    sentBody:
      'Si un compte existe avec cet e-mail, vous recevrez un lien de réinitialisation dans quelques minutes. Pensez à vérifier vos spams.',
    backToSignin: 'Retour à la connexion',
    error: 'Une erreur est survenue, veuillez réessayer',
  },
  en: {
    title: 'Forgot your password?',
    subtitle: 'Enter your email and we will send you a link to reset your password.',
    email: 'Email',
    submit: 'Send reset link',
    sending: 'Sending...',
    sentTitle: 'Reset link sent!',
    sentBody:
      'If an account exists with this email, you will receive a password reset link within a few minutes. Please also check your spam folder.',
    backToSignin: 'Back to sign-in',
    error: 'Something went wrong, please try again',
  },
} as const;

export default function ForgotPasswordPage() {
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLanguage = mounted ? language : 'ar';
  const dict = dictionaries[currentLanguage];
  const isRTL = currentLanguage === 'ar';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error('request failed');
      setSent(true);
    } catch {
      setError(dict.error);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-neutral-950 px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(198,242,60,0.13)_0%,transparent_55%)]"
      />
      <div className="relative w-full max-w-md animate-fade-up">
        <div className="text-center mb-8">
          <Link href="/intro" className="inline-flex items-center gap-2.5 text-2xl font-display font-bold text-white">
            <BrandMark className="h-10 w-10" />
            {isRTL ? 'البسني' : 'Elbasni'}
          </Link>
          <h1 className={cn('mt-6 text-3xl font-display font-bold text-white', isRTL && 'font-arabic')}>
            {dict.title}
          </h1>
          <p className={cn('mt-2 text-neutral-400', isRTL && 'font-arabic')}>{dict.subtitle}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 card-base">
          {sent ? (
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl" aria-hidden="true">
                ✓
              </div>
              <h2 className={cn('text-xl font-bold text-neutral-900', isRTL && 'font-arabic')}>{dict.sentTitle}</h2>
              <p className={cn('mt-2 text-sm leading-relaxed text-neutral-600', isRTL && 'font-arabic')}>
                {dict.sentBody}
              </p>
              <Link
                href="/auth/signin"
                className={cn(
                  'mt-6 inline-block rounded-xl bg-primary-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-700',
                  isRTL && 'font-arabic'
                )}
              >
                {dict.backToSignin}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div role="alert" className={cn('rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700', isRTL && 'font-arabic')}>
                  {error}
                </div>
              )}
              <div>
                <label htmlFor="email" className={cn('mb-2 block text-sm font-medium text-neutral-700', isRTL && 'font-arabic')}>
                  {dict.email}
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  placeholder={dict.email}
                  disabled={sending}
                  className="w-full rounded-xl border border-neutral-300 px-4 py-3 focus:border-transparent focus:ring-2 focus:ring-primary-500 focus:ring-offset-0 transition-shadow"
                />
              </div>
              <button
                type="submit"
                disabled={sending}
                className={cn(
                  'w-full rounded-xl bg-primary-600 px-6 py-3.5 text-lg font-semibold text-white transition-colors hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50',
                  isRTL && 'font-arabic'
                )}
              >
                {sending ? dict.sending : dict.submit}
              </button>
              <div className="pt-1 text-center">
                <Link href="/auth/signin" className={cn('text-sm font-medium text-primary-600 hover:text-primary-700 hover:underline', isRTL && 'font-arabic')}>
                  {dict.backToSignin}
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
