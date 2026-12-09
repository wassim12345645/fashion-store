'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  LayoutTemplate,
  RotateCcw,
  Store,
  Type,
} from 'lucide-react';
import { useLanguageStore } from '@/store/useLanguageStore';
import { usePageBuilderStore, SectionId } from '@/store/usePageBuilderStore';
import { cn } from '@/lib/utils';

type Lang = 'ar' | 'fr' | 'en';

const TEXT: Record<
  Lang,
  {
    title: string;
    subtitle: string;
    viewStore: string;
    preview: string;
    reset: string;
    order: string;
    moveUp: string;
    moveDown: string;
    show: string;
    hide: string;
    copyTitle: string;
    copySubtitle: string;
    copyHint: string;
    placeholderTitle: string;
    placeholderSubtitle: string;
    sections: Record<SectionId, { label: string; hint: string }>;
  }
> = {
  ar: {
    title: 'منشئ الصفحات',
    subtitle: 'رتّب أقسام الصفحة الرئيسية، أخفِ ما لا تحتاجه، وعدّل النصوص',
    viewStore: 'عرض المتجر',
    preview: 'معاينة',
    reset: 'إعادة الضبط',
    order: 'الترتيب',
    moveUp: 'تحريك لأعلى',
    moveDown: 'تحريك لأسفل',
    show: 'إظهار',
    hide: 'إخفاء',
    copyTitle: 'العنوان',
    copySubtitle: 'النص الفرعي',
    copyHint: 'اترك الحقل فارغاً لاستعمال النص الأصلي.',
    placeholderTitle: 'النص الأصلي',
    placeholderSubtitle: 'النص الأصلي',
    sections: {
      hero: { label: 'الواجهة الرئيسية (3D)', hint: 'صورة البطل بالعنوان وزرّي الدفع.' },
      featured: { label: 'المنتجات المميزة', hint: 'شبكة المنتجات المختارة في الصفحة الرئيسية.' },
    },
  },
  fr: {
    title: 'Constructeur visuel',
    subtitle: "Ordonnez les sections de la page d'accueil, masquez-en et éditez les textes",
    viewStore: 'Voir la boutique',
    preview: 'Aperçu',
    reset: 'Réinitialiser',
    order: 'Ordre',
    moveUp: 'Monter',
    moveDown: 'Descendre',
    show: 'Afficher',
    hide: 'Masquer',
    copyTitle: 'Titre',
    copySubtitle: 'Sous-titre',
    copyHint: 'Laissez vide pour conserver le texte par défaut.',
    placeholderTitle: 'Texte par défaut',
    placeholderSubtitle: 'Texte par défaut',
    sections: {
      hero: { label: 'Hero principal (3D)', hint: "Visuel d'accueil avec titre et boutons d'action." },
      featured: { label: 'Produits en vedette', hint: 'Grille des produits sélectionnés en page d’accueil.' },
    },
  },
  en: {
    title: 'Visual builder',
    subtitle: 'Order the home sections, hide what you do not need and edit the copy',
    viewStore: 'View store',
    preview: 'Preview',
    reset: 'Reset',
    order: 'Order',
    moveUp: 'Move up',
    moveDown: 'Move down',
    show: 'Show',
    hide: 'Hide',
    copyTitle: 'Title',
    copySubtitle: 'Subtitle',
    copyHint: 'Leave empty to keep the default text.',
    placeholderTitle: 'Default text',
    placeholderSubtitle: 'Default text',
    sections: {
      hero: { label: 'Main hero (3D)', hint: 'Home visual with headline and action buttons.' },
      featured: { label: 'Featured products', hint: 'Grid of selected products on the home page.' },
    },
  },
};

export default function AdminBuilderPage() {
  const { language } = useLanguageStore();
  const { sections, hero, featured, setSectionEnabled, moveSection, setCopy, reset } =
    usePageBuilderStore();

  const [mounted, setMounted] = useState(false);
  const [lang, setLang] = useState<Lang>('ar');

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLanguage: Lang = mounted && (language === 'fr' || language === 'en') ? language : 'ar';
  const t = TEXT[currentLanguage];
  const isRTL = currentLanguage === 'ar';

  const copyFor = (id: SectionId) => (id === 'hero' ? hero : featured)[lang];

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
          <button
            type="button"
            onClick={reset}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 shadow-sm transition-all hover:border-neutral-300 hover:text-neutral-900',
              isRTL && 'font-arabic'
            )}
          >
            <RotateCcw className="h-4 w-4" />
            {t.reset}
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2.5 text-sm font-bold text-neutral-950 shadow-md shadow-primary-500/25 transition-all hover:bg-primary-400"
          >
            <Eye className="h-4 w-4" />
            <span className={cn(isRTL && 'font-arabic')}>{t.preview}</span>
          </Link>
        </div>
      </div>

      {/* Language switch for the copy fields */}
      <div className="flex animate-fade-up items-center gap-2">
        <Type className="h-4 w-4 text-neutral-400" />
        <span className={cn('text-xs font-semibold uppercase tracking-wider text-neutral-500', isRTL && 'font-arabic')}>
          {t.copyTitle}
        </span>
        <div className="ms-1 flex gap-1.5">
          {(['ar', 'fr', 'en'] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              aria-pressed={lang === code}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold transition-all',
                lang === code
                  ? 'bg-neutral-900 text-white shadow-md'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200',
                code === 'ar' && 'font-arabic'
              )}
            >
              {code.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Sections */}
      <div className="space-y-4">
        {sections.map((section, index) => {
          const meta = t.sections[section.id];
          const copy = copyFor(section.id);
          const disabled = !section.enabled;

          return (
            <section
              key={section.id}
              className={cn(
                'animate-fade-up overflow-hidden rounded-2xl border bg-white shadow-sm transition-all',
                disabled ? 'border-neutral-200 opacity-60' : 'border-neutral-200/80'
              )}
              style={{ animationDelay: `${index * 80}ms` }}
            >
              {/* Section head */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 bg-neutral-50/70 px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500/15 text-primary-700">
                    <LayoutTemplate className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className={cn('font-display text-sm font-bold text-neutral-900', isRTL && 'font-arabic')}>
                      {index + 1}. {meta.label}
                    </h2>
                    <p className={cn('mt-0.5 text-xs text-neutral-500', isRTL && 'font-arabic')}>{meta.hint}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Reorder */}
                  <div className="flex overflow-hidden rounded-lg border border-neutral-200">
                    <button
                      type="button"
                      onClick={() => moveSection(section.id, -1)}
                      disabled={index === 0}
                      aria-label={t.moveUp}
                      className="px-2.5 py-1.5 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-800 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(section.id, 1)}
                      disabled={index === sections.length - 1}
                      aria-label={t.moveDown}
                      className="border-s border-neutral-200 px-2.5 py-1.5 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-800 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Visibility */}
                  <button
                    type="button"
                    onClick={() => setSectionEnabled(section.id, !section.enabled)}
                    aria-pressed={section.enabled}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all',
                      section.enabled
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-neutral-200 text-neutral-600 hover:bg-neutral-300',
                      isRTL && 'font-arabic'
                    )}
                  >
                    {section.enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    {section.enabled ? t.show : t.hide}
                  </button>
                </div>
              </div>

              {/* Copy fields */}
              <div className="grid gap-4 px-5 py-5 sm:grid-cols-2">
                <label className="block">
                  <span className={cn('mb-1.5 block text-xs font-semibold text-neutral-500', isRTL && 'font-arabic')}>
                    {t.copyTitle}
                  </span>
                  <input
                    type="text"
                    value={copy.title}
                    placeholder={t.placeholderTitle}
                    disabled={disabled}
                    onChange={(e) => setCopy(section.id, lang, 'title', e.target.value)}
                    className={cn(
                      'w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm text-neutral-900 outline-none transition-all placeholder:text-neutral-400 focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20 disabled:cursor-not-allowed',
                      lang === 'ar' && 'font-arabic'
                    )}
                  />
                </label>

                <label className="block">
                  <span className={cn('mb-1.5 block text-xs font-semibold text-neutral-500', isRTL && 'font-arabic')}>
                    {t.copySubtitle}
                  </span>
                  <input
                    type="text"
                    value={copy.subtitle}
                    placeholder={t.placeholderSubtitle}
                    disabled={disabled}
                    onChange={(e) => setCopy(section.id, lang, 'subtitle', e.target.value)}
                    className={cn(
                      'w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm text-neutral-900 outline-none transition-all placeholder:text-neutral-400 focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20 disabled:cursor-not-allowed',
                      lang === 'ar' && 'font-arabic'
                    )}
                  />
                </label>

                <p className={cn('text-xs text-neutral-400 sm:col-span-2', isRTL && 'font-arabic')}>
                  {t.copyHint}
                </p>
              </div>
            </section>
          );
        })}
      </div>

      <div className="text-center">
        <Link
          href="/"
          className={cn('inline-flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-700', isRTL && 'font-arabic')}
        >
          <Store className="h-4 w-4" />
          {t.viewStore}
        </Link>
      </div>
    </div>
  );
}
