'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, RotateCcw, Search, Store, Truck } from 'lucide-react';
import { useLanguageStore } from '@/store/useLanguageStore';
import { useShippingStore } from '@/store/useShippingStore';
import { WILAYAS } from '@/data/algeria';
import { cn } from '@/lib/utils';

type Lang = 'ar' | 'fr' | 'en';

const TEXT: Record<
  Lang,
  {
    title: string;
    subtitle: string;
    viewStore: string;
    baseFee: string;
    baseFeeHint: string;
    freeThreshold: string;
    freeThresholdHint: string;
    preview: string;
    previewHint: string;
    wilayas: string;
    wilaya: string;
    fee: string;
    defaultLabel: string;
    overrideLabel: string;
    search: string;
    reset: string;
    saved: string;
    sampleCart: string;
    delivery: string;
    free: string;
    showAll: string;
  }
> = {
  ar: {
    title: 'الولايات والشحن',
    subtitle: 'سعري التوصيل وعتبة التوصيل المجاني — تُطبَّق مباشرة على الدفع',
    viewStore: 'عرض المتجر',
    baseFee: 'سعر التوصيل الأساسي',
    baseFeeHint: 'يُطبَّق على كل ولاية ليس لها سعر خاص.',
    freeThreshold: 'التوصيل المجاني ابتداءً من',
    freeThresholdHint: 'الطلبات التي تصل لهذا المبلغ تُشحن مجاناً.',
    preview: 'معاينة',
    previewHint: 'معاينة فورية لسعر التوصيل حسب الإعدادات.',
    wilayas: 'الولايات',
    wilaya: 'الولاية',
    fee: 'سعر التوصيل',
    defaultLabel: 'أساسي',
    overrideLabel: 'مخصص',
    search: 'ابحث عن ولاية...',
    reset: 'إعادة الضبط',
    saved: 'تم الحفظ',
    sampleCart: 'سلة تجريبية',
    delivery: 'التوصيل',
    free: 'مجاني',
    showAll: 'عرض كل الولايات',
  },
  fr: {
    title: 'Wilayas & livraison',
    subtitle: "Tarifs de livraison et seuil de livraison gratuite — appliqués directement au paiement",
    viewStore: 'Voir la boutique',
    baseFee: 'Tarif de base',
    baseFeeHint: "S'applique à toute wilaya sans tarif spécifique.",
    freeThreshold: 'Livraison gratuite à partir de',
    freeThresholdHint: 'Les commandes atteignant ce montant sont livrées gratuitement.',
    preview: 'Aperçu',
    previewHint: 'Aperçu instantané du tarif selon vos réglages.',
    wilayas: 'Wilayas',
    wilaya: 'Wilaya',
    fee: 'Tarif',
    defaultLabel: 'Défaut',
    overrideLabel: 'Personnalisé',
    search: 'Rechercher une wilaya...',
    reset: 'Réinitialiser',
    saved: 'Enregistré',
    sampleCart: 'Panier exemple',
    delivery: 'Livraison',
    free: 'Gratuit',
    showAll: 'Voir toutes les wilayas',
  },
  en: {
    title: 'Wilayas & shipping',
    subtitle: 'Delivery rates and free-shipping threshold — applied straight at checkout',
    viewStore: 'View store',
    baseFee: 'Base delivery fee',
    baseFeeHint: 'Applies to every wilaya without a custom rate.',
    freeThreshold: 'Free shipping from',
    freeThresholdHint: 'Carts reaching this amount ship for free.',
    preview: 'Preview',
    previewHint: 'Instant preview of the delivery rate from your settings.',
    wilayas: 'Wilayas',
    wilaya: 'Wilaya',
    fee: 'Delivery fee',
    defaultLabel: 'Default',
    overrideLabel: 'Custom',
    search: 'Search a wilaya...',
    reset: 'Reset',
    saved: 'Saved',
    sampleCart: 'Sample cart',
    delivery: 'Delivery',
    free: 'Free',
    showAll: 'Show all wilayas',
  },
};

const SAMPLE_SUBTOTAL = 9500;

export default function AdminShippingPage() {
  const { language } = useLanguageStore();
  const {
    defaultFee,
    freeThreshold,
    wilayaFees,
    setDefaultFee,
    setFreeThreshold,
    setWilayaFee,
    clearWilayaFee,
    reset,
  } = useShippingStore();

  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLanguage: Lang = mounted && (language === 'fr' || language === 'en') ? language : 'ar';
  const t = TEXT[currentLanguage];
  const isRTL = currentLanguage === 'ar';

  const wilayaName = (code: string) => {
    const w = WILAYAS.find((x) => x.code === code);
    if (!w) return code;
    return currentLanguage === 'ar' ? w.name_ar : currentLanguage === 'fr' ? w.name_fr : w.name_en;
  };

  const flagSaved = () => {
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1600);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WILAYAS;
    return WILAYAS.filter(
      (w) =>
        w.code.includes(q) ||
        w.name_ar.includes(query.trim()) ||
        w.name_fr.toLowerCase().includes(q) ||
        w.name_en.toLowerCase().includes(q)
    );
  }, [query]);

  const visible = showAll ? filtered : filtered.slice(0, 12);
  const overrideCount = Object.keys(wilayaFees).length;

  const sampleShipping =
    SAMPLE_SUBTOTAL >= freeThreshold
      ? 0
      : wilayaFees['16'] !== undefined
        ? wilayaFees['16']
        : defaultFee;

  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex animate-fade-up flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={cn('font-display text-2xl font-bold text-neutral-900 sm:text-3xl', isRTL && 'font-arabic')}>
            {t.title}
          </h1>
          <p className={cn('mt-1 text-sm text-neutral-500', isRTL && 'font-arabic')}>{t.subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <span
            aria-live="polite"
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-opacity',
              justSaved ? 'opacity-100' : 'opacity-0',
              isRTL && 'font-arabic'
            )}
          >
            <Check className="h-3.5 w-3.5" />
            {t.saved}
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 shadow-sm transition-all hover:border-neutral-300 hover:text-neutral-900"
          >
            <Store className="h-4 w-4" />
            <span className={cn(isRTL && 'font-arabic')}>{t.viewStore}</span>
          </Link>
        </div>
      </div>

      {/* Global rules */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="animate-fade-up rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500/15 text-primary-700">
              <Truck className="h-5 w-5" />
            </span>
            <h2 className={cn('font-display text-sm font-semibold text-neutral-700', isRTL && 'font-arabic')}>
              {t.baseFee}
            </h2>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <input
              type="number"
              min={0}
              step={50}
              value={defaultFee}
              onChange={(e) => {
                setDefaultFee(Math.max(0, Number(e.target.value) || 0));
                flagSaved();
              }}
              aria-label={t.baseFee}
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-lg font-bold text-neutral-900 outline-none transition-all focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20"
            />
            <span className={cn('shrink-0 text-sm font-semibold text-neutral-500', isRTL && 'font-arabic')}>
              DZD
            </span>
          </div>
          <p className={cn('mt-2 text-xs text-neutral-500', isRTL && 'font-arabic')}>{t.baseFeeHint}</p>
        </div>

        <div className="animate-fade-up rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-sm" style={{ animationDelay: '80ms' }}>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700">
              <Check className="h-5 w-5" />
            </span>
            <h2 className={cn('font-display text-sm font-semibold text-neutral-700', isRTL && 'font-arabic')}>
              {t.freeThreshold}
            </h2>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <input
              type="number"
              min={0}
              step={500}
              value={freeThreshold}
              onChange={(e) => {
                setFreeThreshold(Math.max(0, Number(e.target.value) || 0));
                flagSaved();
              }}
              aria-label={t.freeThreshold}
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-lg font-bold text-neutral-900 outline-none transition-all focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20"
            />
            <span className={cn('shrink-0 text-sm font-semibold text-neutral-500', isRTL && 'font-arabic')}>
              DZD
            </span>
          </div>
          <p className={cn('mt-2 text-xs text-neutral-500', isRTL && 'font-arabic')}>{t.freeThresholdHint}</p>
        </div>

        {/* Live preview */}
        <div className="animate-fade-up rounded-2xl border border-neutral-200/80 bg-neutral-950 p-6 text-white shadow-sm" style={{ animationDelay: '160ms' }}>
          <h2 className={cn('font-display text-sm font-semibold text-neutral-300', isRTL && 'font-arabic')}>
            {t.preview}
          </h2>
          <p className={cn('mt-1 text-xs text-neutral-500', isRTL && 'font-arabic')}>{t.previewHint}</p>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className={cn('text-neutral-400', isRTL && 'font-arabic')}>{t.sampleCart}</span>
              <span className="font-semibold">{SAMPLE_SUBTOTAL.toLocaleString('fr-DZ')} DZD</span>
            </div>
            <div className="flex items-center justify-between">
              <span className={cn('text-neutral-400', isRTL && 'font-arabic')}>{t.delivery}</span>
              <span className={cn('font-bold text-primary-400', isRTL && 'font-arabic')}>
                {sampleShipping === 0 ? t.free : `${sampleShipping.toLocaleString('fr-DZ')} DZD`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Wilaya table */}
      <section className="animate-fade-up overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 px-5 py-4">
          <h2 className={cn('font-display text-lg font-semibold text-neutral-900', isRTL && 'font-arabic')}>
            {t.wilayas}
            <span className="ms-2 text-xs font-medium text-neutral-400">
              ({overrideCount > 0 ? `${overrideCount} ${t.overrideLabel}` : t.defaultLabel})
            </span>
          </h2>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className={cn('pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400', isRTL ? 'right-3' : 'left-3')} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.search}
                aria-label={t.search}
                className={cn(
                  'w-44 rounded-xl border border-neutral-200 bg-neutral-50 py-2 text-sm outline-none transition-all placeholder:text-neutral-400 focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20 sm:w-56',
                  isRTL ? 'pr-9 font-arabic' : 'pl-9'
                )}
              />
            </div>
            <button
              type="button"
              onClick={() => {
                reset();
                flagSaved();
              }}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-600 transition-colors hover:border-neutral-300 hover:bg-neutral-50',
                isRTL && 'font-arabic'
              )}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.reset}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th className={cn('px-5 py-3 text-start text-xs font-semibold uppercase tracking-wider text-neutral-500', isRTL && 'font-arabic')}>
                  #
                </th>
                <th className={cn('px-5 py-3 text-start text-xs font-semibold uppercase tracking-wider text-neutral-500', isRTL && 'font-arabic')}>
                  {t.wilaya}
                </th>
                <th className={cn('px-5 py-3 text-start text-xs font-semibold uppercase tracking-wider text-neutral-500', isRTL && 'font-arabic')}>
                  {t.fee}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {visible.map((w) => {
                const custom = wilayaFees[w.code] !== undefined;
                const value = custom ? String(wilayaFees[w.code]) : '';
                return (
                  <tr key={w.code} className="transition-colors hover:bg-neutral-50/70">
                    <td className="px-5 py-2.5 font-mono text-xs font-bold text-neutral-400">{w.code}</td>
                    <td className={cn('px-5 py-2.5 font-medium text-neutral-800', isRTL && 'font-arabic')}>
                      {wilayaName(w.code)}
                      {custom && (
                        <span className={cn('ms-2 rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-bold text-primary-700', isRTL && 'font-arabic')}>
                          {t.overrideLabel}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-2.5">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={0}
                          step={50}
                          value={value}
                          placeholder={String(defaultFee)}
                          onChange={(e) => {
                            const raw = e.target.value;
                            if (raw === '') {
                              clearWilayaFee(w.code);
                            } else {
                              setWilayaFee(w.code, Math.max(0, Number(raw) || 0));
                            }
                            flagSaved();
                          }}
                          aria-label={`${wilayaName(w.code)} — ${t.fee}`}
                          className="w-28 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm font-semibold text-neutral-900 outline-none transition-all placeholder:text-neutral-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                        />
                        <span className="text-xs text-neutral-400">DZD</span>
                        {custom && (
                          <button
                            type="button"
                            onClick={() => {
                              clearWilayaFee(w.code);
                              flagSaved();
                            }}
                            aria-label={`${wilayaName(w.code)} — ${t.defaultLabel}`}
                            className={cn('rounded-lg px-2 py-1 text-[11px] font-semibold text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700', isRTL && 'font-arabic')}
                          >
                            {t.defaultLabel}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {!showAll && filtered.length > 12 && (
          <div className="border-t border-neutral-100 px-5 py-3 text-center">
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className={cn('text-sm font-semibold text-primary-600 transition-colors hover:text-primary-700', isRTL && 'font-arabic')}
            >
              {t.showAll} ({filtered.length})
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
