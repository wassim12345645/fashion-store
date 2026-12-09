'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useLanguageStore } from '@/store/useLanguageStore';
import { BrandMark } from '@/components/brand/BrandMark';
import { cn } from '@/lib/utils';

const dictionaries = {
  ar: {
    title: 'كلمة مرور جديدة',
    subtitle: 'اختر كلمة مرور جديدة لحسابك (8 أحرف على الأقل).',
    newPassword: 'كلمة المرور الجديدة',
    confirmPassword: 'تأكيد كلمة المرور',
    submit: 'حفظ كلمة المرور',
    saving: 'جاري الحفظ...',
    successTitle: 'تم تغيير كلمة المرور!',
    successBody: 'يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.',
    toSignin: 'تسجيل الدخول',
    errorInvalid: 'هذا الرابط غير صالح أو انتهت صلاحيته. اطلب رابطاً جديداً من صفحة نسيت كلمة المرور.',
    errorMismatch: 'كلمتا المرور غير متطابقتين.',
    errorShort: 'كلمة المرور قصيرة جداً (8 أحرف على الأقل).',
    errorGeneric: 'حدث خطأ، يرجى المحاولة مرة أخرى',
    requestNew: 'طلب رابط جديد',
  },
  fr: {
    title: 'Nouveau mot de passe',
    subtitle: 'Choisissez un nouveau mot de passe (8 caractères minimum).',
    newPassword: 'Nouveau mot de passe',
    confirmPassword: 'Confirmer le mot de passe',
    submit: 'Enregistrer le mot de passe',
    saving: 'Enregistrement...',
    successTitle: 'Mot de passe modifié !',
    successBody: 'Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.',
    toSignin: 'Se connecter',
    errorInvalid: 'Ce lien est invalide ou expiré. Demandez un nouveau lien depuis la page mot de passe oublié.',
    errorMismatch: 'Les mots de passe ne correspondent pas.',
    errorShort: 'Mot de passe trop court (8 caractères minimum).',
    errorGeneric: 'Une erreur est survenue, veuillez réessayer',
    requestNew: 'Demander un nouveau lien',
  },
  en: {
    title: 'New password',
    subtitle: 'Choose a new password for your account (at least 8 characters).',
    newPassword: 'New password',
    confirmPassword: 'Confirm password',
    submit: 'Save new password',
    saving: 'Saving...',
    successTitle: 'Password changed!',
    successBody: 'You can now sign in with your new password.',
    toSignin: 'Sign in',
    errorInvalid: 'This link is invalid or has expired. Request a new link from the forgot-password page.',
    errorMismatch: 'Passwords do not match.',
    errorShort: 'Password is too short (at least 8 characters).',
    errorGeneric: 'Something went wrong, please try again',
    requestNew: 'Request a new link',
  },
} as const;

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}

function ResetPasswordForm() {
  const { language } = useLanguageStore();
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLanguage = mounted ? language : 'ar';
  const dict = dictionaries[currentLanguage];
  const isRTL = currentLanguage === 'ar';
  const token = searchParams.get('token') || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError(dict.errorShort);
      return;
    }
    if (password !== confirm) {
      setError(dict.errorMismatch);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      if (res.status === 400) {
        setError(dict.errorInvalid);
      } else if (!res.ok) {
        setError(dict.errorGeneric);
      } else {
        setDone(true);
      }
    } catch {
      setError(dict.errorGeneric);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-neutral-300 px-4 py-3 focus:border-transparent focus:ring-2 focus:ring-primary-500 transition-shadow';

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
          {done ? (
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl" aria-hidden="true">
                ✓
              </div>
              <h2 className={cn('text-xl font-bold text-neutral-900', isRTL && 'font-arabic')}>{dict.successTitle}</h2>
              <p className={cn('mt-2 text-sm leading-relaxed text-neutral-600', isRTL && 'font-arabic')}>
                {dict.successBody}
              </p>
              <Link
                href="/auth/signin"
                className={cn(
                  'mt-6 inline-block rounded-xl bg-primary-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-700',
                  isRTL && 'font-arabic'
                )}
              >
                {dict.toSignin}
              </Link>
            </div>
          ) : !token ? (
            <div className="text-center">
              <div role="alert" className={cn('rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700', isRTL && 'font-arabic')}>
                {dict.errorInvalid}
              </div>
              <Link
                href="/auth/forgot-password"
                className={cn(
                  'mt-6 inline-block rounded-xl bg-primary-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-700',
                  isRTL && 'font-arabic'
                )}
              >
                {dict.requestNew}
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
                <label htmlFor="password" className={cn('mb-2 block text-sm font-medium text-neutral-700', isRTL && 'font-arabic')}>
                  {dict.newPassword}
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                  disabled={saving}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="confirm" className={cn('mb-2 block text-sm font-medium text-neutral-700', isRTL && 'font-arabic')}>
                  {dict.confirmPassword}
                </label>
                <input
                  id="confirm"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  autoComplete="new-password"
                  disabled={saving}
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className={cn(
                  'w-full rounded-xl bg-primary-600 px-6 py-3.5 text-lg font-semibold text-white transition-colors hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50',
                  isRTL && 'font-arabic'
                )}
              >
                {saving ? dict.saving : dict.submit}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
