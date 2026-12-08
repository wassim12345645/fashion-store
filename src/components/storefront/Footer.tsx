'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { getDictionary } from '@/dictionaries';
import { useLanguageStore } from '@/store/useLanguageStore';
import { navLinks } from '@/data/navLinks';
import { BrandMark } from '@/components/brand/BrandMark';
import { clearRoleCookie } from '@/lib/roleGate';
import { cn } from '@/lib/utils';
import { STORE_WHATSAPP_PHONE } from '@/lib/whatsapp';

const SOCIAL_LINKS = [
  { name: 'Instagram', href: 'https://www.instagram.com/' },
  { name: 'TikTok', href: 'https://www.tiktok.com/' },
  { name: 'Facebook', href: 'https://www.facebook.com/' },
];

/** Policy pages, kept in one place so the footer and /info stay in sync. */
const SERVICE_LINKS = [
  { key: 'shipping', href: '/info#shipping' },
  { key: 'returns', href: '/info#returns' },
  { key: 'privacy_policy', href: '/info#privacy' },
  { key: 'terms_conditions', href: '/info#terms' },
] as const;

const NEWSLETTER_FEEDBACK = {
  ar: { invalid: 'أدخل بريداً إلكترونياً صحيحاً', done: 'تم الاشتراك في النشرة، شكراً لك!' },
  fr: { invalid: 'Saisissez une adresse e-mail valide', done: 'Inscription confirmée, merci !' },
  en: { invalid: 'Enter a valid email address', done: "You're on the list — thanks!" },
} as const;

export function Footer() {
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'done'>('idle');
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setMounted(true);
    setYear(new Date().getFullYear());
  }, []);

  // SSR-safe language fallback (default to 'ar' for SSR)
  const currentLanguage = mounted ? language : 'ar';
  const dictionary = getDictionary(currentLanguage);
  const isRTL = currentLanguage === 'ar';

  const storeName = isRTL
    ? dictionary.common.store_name_ar
    : currentLanguage === 'fr'
    ? dictionary.common.store_name_fr
    : dictionary.common.store_name_en;

  const feedback = NEWSLETTER_FEEDBACK[currentLanguage];
  const whatsappMessage = isRTL
    ? 'مرحباً، أريد أن أطلب من متجركم.'
    : currentLanguage === 'fr'
    ? 'Bonjour, je souhaite passer commande.'
    : 'Hi, I would like to place an order.';

  const handleSubscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus('error');
      return;
    }
    setStatus('done');
    setEmail('');
  };

  return (
    <footer className={cn('animate-fade-in border-t border-neutral-800 bg-neutral-950 text-neutral-300', isRTL && 'font-arabic')}>
      {/* Newsletter band */}
      <div className="border-b border-neutral-800 bg-neutral-900/50">
        <div className="container-custom flex flex-col items-start gap-6 py-10 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">{dictionary.footer.newsletter_title}</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-400">
              {dictionary.footer.description}
            </p>
          </div>

          <form onSubmit={handleSubscribe} className="w-full max-w-md" noValidate>
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder={dictionary.footer.newsletter_placeholder}
                aria-label={dictionary.footer.newsletter_placeholder}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-700"
              >
                {dictionary.footer.subscribe}
              </button>
            </div>
            <p
              aria-live="polite"
              className={cn(
                'mt-2 min-h-[1rem] text-xs',
                status === 'error' ? 'text-red-400' : 'text-primary-400'
              )}
            >
              {status === 'error' ? feedback.invalid : status === 'done' ? feedback.done : ''}
            </p>
          </form>
        </div>
      </div>

      {/* Link columns */}
      <div className="container-custom grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div className="lg:col-span-1">
          <Link href="/intro" className="group inline-flex items-center gap-2" aria-label="Elbasni">
            <BrandMark className="h-9 w-9 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3" />
            <span className="font-display text-lg font-bold tracking-tight text-white">{storeName}</span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-neutral-400">{dictionary.footer.description}</p>

          <div className="mt-5 flex flex-wrap gap-2">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-neutral-800 px-3 py-1.5 text-xs font-medium text-neutral-400 transition-colors hover:border-primary-500 hover:text-primary-400"
              >
                {social.name}
              </a>
            ))}
          </div>
        </div>

        {/* Quick links */}
        <nav aria-label={dictionary.footer.quick_links}>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            {dictionary.footer.quick_links}
          </h3>
          <ul className="mt-4 space-y-3">
            {navLinks.map((link) => (
              <li key={link.url}>
                <Link
                  href={link.url}
                  className="text-sm text-neutral-400 transition-colors hover:text-primary-400"
                >
                  {isRTL ? link.label_ar : currentLanguage === 'fr' ? link.label_fr : link.label_en}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Customer service */}
        <nav aria-label={dictionary.footer.customer_service}>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            {dictionary.footer.customer_service}
          </h3>
          <ul className="mt-4 space-y-3">
            {SERVICE_LINKS.map((link) => (
              <li key={link.key}>
                <Link
                  href={link.href}
                  className="text-sm text-neutral-400 transition-colors hover:text-primary-400"
                >
                  {dictionary.common[link.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Order on WhatsApp */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            {dictionary.common.whatsapp_order}
          </h3>
          <p className="mt-4 text-sm leading-relaxed text-neutral-400">
            {isRTL
              ? 'أرسل لنا طلبك مباشرة وسنؤكد معك قبل الشحن.'
              : currentLanguage === 'fr'
              ? 'Envoyez-nous votre commande, nous la confirmons avant expédition.'
              : 'Send us your order directly — we confirm it before shipping.'}
          </p>
          <a
            href={`https://wa.me/${STORE_WHATSAPP_PHONE}?text=${encodeURIComponent(whatsappMessage)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-700"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.04c-.24.68-1.4 1.3-1.94 1.34-.5.04-.98.23-3.3-.69-2.78-1.1-4.55-3.94-4.69-4.13-.14-.19-1.12-1.49-1.12-2.84 0-1.35.71-2.01.96-2.29.24-.27.53-.34.7-.34h.51c.16 0 .38-.06.59.45.24.58.81 2 .88 2.14.07.14.12.31.02.5-.09.19-.14.31-.28.47l-.42.49c-.14.14-.28.29-.12.57.16.27.72 1.18 1.54 1.91 1.06.95 1.95 1.24 2.23 1.38.27.14.43.12.59-.07.16-.19.68-.79.86-1.06.18-.27.36-.22.6-.13.24.09 1.55.73 1.81.86.27.14.44.2.51.31.07.11.07.64-.17 1.32z" />
            </svg>
            {dictionary.common.whatsapp_order}
          </a>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-neutral-800">
        <div className="container-custom flex flex-col items-center justify-between gap-4 py-6 text-xs text-neutral-500 sm:flex-row">
          <p>
            © {year} {storeName}. {dictionary.common.all_rights_reserved}.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Link
              href="/welcome"
              onClick={() => clearRoleCookie()}
              className="rounded-full border border-primary-500/40 px-3 py-1 font-medium text-primary-400 transition-colors hover:border-primary-400 hover:text-primary-300"
            >
              {isRTL
                ? 'تغيير نوع الدخول'
                : currentLanguage === 'fr'
                ? 'Changer de profil'
                : 'Switch profile'}
            </Link>
            <span className="rounded-full border border-neutral-800 px-3 py-1">
              {dictionary.common.cod}
            </span>
            <span className="rounded-full border border-neutral-800 px-3 py-1">
              {dictionary.common.free_delivery} · 15,000 DZD
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
