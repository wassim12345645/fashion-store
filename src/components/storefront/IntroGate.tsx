'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Banknote, MessageCircle, Phone, Sparkles, Truck } from 'lucide-react';
import { BrandMark } from '@/components/brand/BrandMark';
import { useLanguageStore } from '@/store/useLanguageStore';
import { cn } from '@/lib/utils';

const TEXT = {
  ar: {
    brand: 'البسني',
    tagline: 'ستريت وير كاجوال جزائري',
    pitch:
      'هودي، جاكيتات، جينز وقمصان بجودة تدوم — قصّات عصرية للاستخدام اليومي. اطلب الآن وادفع عند الاستلام، مع التوصيل إلى 58 ولاية.',
    cod: 'الدفع عند الاستلام',
    wilayas: 'توصيل 58 ولاية',
    drops: 'تشكيلات جديدة كل أسبوع',
    whatsapp: 'طلب مباشر عبر واتساب',
    cta: 'ابدأ — اختر نوع الدخول',
    callUs: 'اتصل بنا',
    rights: 'جميع الحقوق محفوظة',
  },
  fr: {
    brand: 'Elbasni',
    tagline: 'Streetwear casual algérien',
    pitch:
      'Hoodies, vestes, jeans et t-shirts de qualité qui dure — des coupes modernes pour tous les jours. Commandez et payez à la livraison, livrés dans les 58 wilayas.',
    cod: 'Paiement à la livraison',
    wilayas: 'Livraison 58 wilayas',
    drops: 'Nouveautés chaque semaine',
    whatsapp: 'Commande directe WhatsApp',
    cta: 'Commencer — choisir mon profil',
    callUs: 'Appelez-nous',
    rights: 'Tous droits réservés',
  },
  en: {
    brand: 'Elbasni',
    tagline: 'Casual Algerian streetwear',
    pitch:
      'Hoodies, jackets, jeans and tees built to last — modern cuts for everyday wear. Order now and pay on delivery, shipped to all 58 wilayas.',
    cod: 'Cash on delivery',
    wilayas: 'Delivery to 58 wilayas',
    drops: 'New drops every week',
    whatsapp: 'Order directly on WhatsApp',
    cta: 'Start — choose how to enter',
    callUs: 'Call us',
    whatsappShort: 'WhatsApp',
    rights: 'All rights reserved',
  },
} as const;

// Real product photos peeking on the landing screen (uploaded by the owner).
const STRIP_PHOTOS: { src: string; label: { ar: string; fr: string; en: string } }[] = [
  { src: '/images/photos/intro-3.jpg', label: { ar: 'جاكيتات', fr: 'Vestes', en: 'Jackets' } },
  { src: '/images/photos/intro-2.png', label: { ar: 'ستريت وير', fr: 'Streetwear', en: 'Streetwear' } },
  { src: '/images/photos/intro-1.jpg', label: { ar: 'ستريت وير', fr: 'Streetwear', en: 'Streetwear' } },
];

const PHONE_NUMBERS = [
  { display: '+213 793 538 952', href: 'tel:+213793538952' },
];

const WHATSAPP_URL = 'https://wa.me/213793538952';

/**
 * First screen of the shop, shown before the role gate: its own slim header
 * (brand + language switcher), the Elbasni concept pitch with real product
 * photos, a single call-to-action to /welcome (admin / seller / customer),
 * and a footer with phone numbers + WhatsApp.
 */
export function IntroGate() {
  const router = useRouter();
  const { language, setLanguage } = useLanguageStore();
  const [mounted, setMounted] = useState(false);
  const [pitchTick, setPitchTick] = useState(0);
  const [headlineTick, setHeadlineTick] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLanguage = mounted ? language : 'ar';
  const t = TEXT[currentLanguage];
  const isRTL = currentLanguage === 'ar';

  const features = [
    { icon: Banknote, label: t.cod },
    { icon: Truck, label: t.wilayas },
    { icon: Sparkles, label: t.drops },
    { icon: MessageCircle, label: t.whatsapp },
  ];

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative flex min-h-[100dvh] flex-col overflow-hidden bg-neutral-950"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(198,242,60,0.13)_0%,transparent_55%)]"
      />
      {/* Film grain + vignette — the cinematic frame */}
      <div
        aria-hidden="true"
        className="animate-film-grain pointer-events-none absolute -inset-[8%] opacity-[0.05]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)' opacity='0.6'/%3E%3C/svg%3E\")",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_52%,rgba(0,0,0,0.55)_100%)]"
      />

      {/* Header — brand + language switcher */}
      <header className="relative z-10 border-b border-white/10">
        <div className="container-custom flex items-center justify-between py-4">
          <Link href="/intro" className="group flex animate-cinematic-in items-center gap-2.5" aria-label="Elbasni">
            <BrandMark className="h-9 w-9 transition-transform duration-300 group-hover:scale-105" />
            <span
              className={cn(
                'font-display text-lg font-bold tracking-tight text-white',
                isRTL && 'font-arabic'
              )}
            >
              {t.brand}
            </span>
          </Link>

          <div
            className="flex animate-cinematic-in items-center gap-1"
            style={{ animationDelay: '150ms' }}
            role="group"
            aria-label="Language"
          >
            {(['ar', 'fr', 'en'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                aria-pressed={currentLanguage === lang}
                className={cn(
                  'rounded-lg px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-all duration-200',
                  currentLanguage === lang
                    ? 'bg-primary-500 text-neutral-950 shadow-md shadow-primary-500/30'
                    : 'text-neutral-400 hover:bg-white/10 hover:text-white',
                  lang === 'ar' && 'font-arabic'
                )}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main pitch */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl text-center">
          <div>
            <BrandMark className="mx-auto h-16 w-16 animate-cinematic-in sm:h-20 sm:w-20" />
            <h1
              key={`${currentLanguage}-${headlineTick}`}
              onMouseEnter={() => setHeadlineTick((tick) => tick + 1)}
              className={cn(
                'mt-5 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl',
                isRTL ? 'animate-cinematic-title-ar' : 'animate-cinematic-title',
                isRTL && 'font-arabic'
              )}
            >
              {t.brand}
            </h1>
            <p
              key={`tag-${currentLanguage}-${headlineTick}`}
              onMouseEnter={() => setHeadlineTick((tick) => tick + 1)}
              className={cn(
                'mt-3 font-display text-lg font-semibold text-primary-400 animate-cinematic-in sm:text-2xl',
                isRTL && 'font-arabic'
              )}
              style={{ animationDelay: headlineTick === 0 ? '450ms' : '0ms' }}
            >
              {t.tagline}
            </p>
          </div>

          <p
            aria-label={t.pitch}
            onMouseEnter={() => setPitchTick((tick) => tick + 1)}
            className={cn(
              'mx-auto mt-4 max-w-xl text-sm leading-relaxed text-neutral-400 sm:text-base',
              isRTL && 'font-arabic'
            )}
          >
            {t.pitch.split(' ').map((word, i, words) => (
              <span
                key={`${currentLanguage}-${pitchTick}-${i}`}
                aria-hidden="true"
                className="animate-cinematic-word"
                style={{ animationDelay: `${(pitchTick === 0 ? 650 : 0) + i * 45}ms` }}
              >
                {word}
                {i < words.length - 1 ? '\u00A0' : ''}
              </span>
            ))}
          </p>

          {/* Real products peek — cinematic entrance, then a slow Ken Burns drift */}
          <div className="mx-auto mt-8 grid max-w-lg grid-cols-3 gap-3" aria-hidden="true">
            {STRIP_PHOTOS.map((photo, i) => (
              <div
                key={photo.src}
                className={cn(
                  'group relative animate-cinematic-in overflow-hidden rounded-2xl border border-white/15 shadow-2xl shadow-black/50 ring-1 ring-white/10 transition-all duration-500 hover:-translate-y-1.5 hover:border-primary-500/50 hover:shadow-primary-500/20 hover:ring-primary-500/40',
                  i === 1 && 'translate-y-2 hover:translate-y-0.5'
                )}
                style={{ animationDelay: `${1200 + i * 150}ms` }}
              >
                <img
                  src={photo.src}
                  alt=""
                  loading="lazy"
                  className="animate-kenburns h-44 w-full object-cover group-hover:[animation-play-state:paused] sm:h-56"
                  style={{ animationDelay: `${i * -4.5}s`, animationDuration: `${13 + i * 2.5}s` }}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <span
                  key={currentLanguage}
                  className={cn(
                    'absolute bottom-2.5 start-2.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm',
                    currentLanguage === 'ar' && 'font-arabic'
                  )}
                >
                  {photo.label[currentLanguage]}
                </span>
                {/* Volt corner — ties the strip to the brand */}
                <span className="absolute end-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-primary-400 shadow-[0_0_8px_rgba(198,242,60,0.9)]" />
              </div>
            ))}
          </div>

          {/* Concept chips */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {features.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <span
                  key={feature.label}
                  className="inline-flex animate-cinematic-in items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-neutral-300 transition-colors hover:border-primary-500/40 hover:text-white"
                  style={{ animationDelay: `${1500 + i * 120}ms` }}
                >
                  <Icon className="h-3.5 w-3.5 text-primary-400" />
                  <span className={cn(isRTL && 'font-arabic')}>{feature.label}</span>
                </span>
              );
            })}
          </div>

          <div className="animate-cinematic-in" style={{ animationDelay: '1800ms' }}>
            <button
              type="button"
              data-testid="intro-cta"
              onClick={() => router.push('/welcome')}
              className={cn(
                'group mt-10 inline-flex animate-cta-glow items-center gap-2.5 rounded-2xl bg-primary-500 px-8 py-4 text-base font-bold text-neutral-950 transition-all duration-300 hover:scale-[1.03] hover:bg-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 focus:ring-offset-neutral-950',
                isRTL && 'font-arabic'
              )}
            >
              {t.cta}
              <ArrowRight className={cn('h-5 w-5 transition-transform duration-300', isRTL ? '-scale-x-100 group-hover:-translate-x-1' : 'group-hover:translate-x-1')} />
            </button>
          </div>
        </div>
      </main>

      {/* Footer — numbers + WhatsApp */}
      <footer className="relative z-10 border-t border-white/10">
        <div className="container-custom flex flex-col items-center justify-between gap-4 py-5 sm:flex-row">
          <div
            className="flex animate-cinematic-in flex-wrap items-center justify-center gap-x-5 gap-y-2"
            style={{ animationDelay: '2000ms' }}
          >
            <span
              className={cn(
                'inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-400',
                isRTL && 'font-arabic'
              )}
            >
              <Phone className="h-3.5 w-3.5 text-primary-400" />
              {t.callUs}
            </span>
            {PHONE_NUMBERS.map((phone) => (
              <a
                key={phone.href}
                href={phone.href}
                dir="ltr"
                className="text-sm font-medium text-neutral-200 transition-colors hover:text-primary-400"
              >
                {phone.display}
              </a>
            ))}
          </div>

          <p
            className={cn('order-last animate-cinematic-in text-xs text-neutral-500 sm:order-none', isRTL && 'font-arabic')}
            style={{ animationDelay: '2150ms' }}
          >
            © 2026 {t.brand} — {t.rights}
          </p>

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 animate-cinematic-in items-center gap-2 rounded-full border border-primary-500/40 bg-primary-500/10 px-4 py-2 text-sm font-semibold text-primary-300 transition-all duration-300 hover:bg-primary-500 hover:text-neutral-950"
            style={{ animationDelay: '2300ms' }}
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
            <span dir="ltr" className="hidden sm:inline">+213 793 538 952</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
