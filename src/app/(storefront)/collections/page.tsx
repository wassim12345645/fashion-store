'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useLanguageStore } from '@/store/useLanguageStore';
import { collectionName, collectionDescription, type CollectionMeta } from '@/data/collections';
import { useCategoriesStore } from '@/store/useCategoriesStore';
import { findSellerByCategory } from '@/lib/sellers';
import { Store } from 'lucide-react';
import productService from '@/services/productService';

interface CountEntry {
  slug: string;
  count: number;
}

export default function CollectionsPage() {
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const collections = useCategoriesStore((s) => s.collections);

  useEffect(() => {
    setMounted(true);
    const entries: CountEntry[] = collections.map((collection) => ({
      slug: collection.slug,
      count: productService.countByCollection(collection.slug),
    }));
    setCounts(Object.fromEntries(entries.map((entry) => [entry.slug, entry.count])));
  }, [collections]);

  const currentLanguage = mounted ? language : 'ar';
  const isRTL = currentLanguage === 'ar';

  const label = (ar: string, fr: string, en: string) =>
    isRTL ? ar : currentLanguage === 'fr' ? fr : en;

  const categories = collections.filter((collection) => collection.kind === 'category');
  const edits = collections.filter((collection) => collection.kind === 'edit');
  const sellerBySlug = Object.fromEntries(
    collections.map((c) => [c.slug, findSellerByCategory(c.slug)?.name])
  );

  const renderCard = (collection: CollectionMeta, index: number) => {
    const count = counts[collection.slug];
    return (
      <motion.div
        key={collection.slug}
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.5, delay: (index % 3) * 0.08, ease: 'easeOut' }}
        style={{ perspective: 900 }}
      >
        <Link
          href={`/collections/${collection.slug}`}
          className="group relative block aspect-[4/3] overflow-hidden rounded-3xl bg-neutral-900 shadow-lg shadow-neutral-900/10 transition-transform duration-500 hover:-translate-y-1"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <img
            src={collection.image}
            alt={collectionName(collection, currentLanguage)}
            className="absolute inset-0 h-full w-full object-cover object-center opacity-90 transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/50 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 p-5 text-white" style={{ transform: 'translateZ(30px)' }}>
            {sellerBySlug[collection.slug] && (
              <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-primary-500 px-2.5 py-1 text-[11px] font-bold text-neutral-950">
                <Store className="h-3.5 w-3.5" />
                {sellerBySlug[collection.slug]}
              </span>
            )}
            <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-300">
              {count !== undefined
                ? `${count} ${label('قطعة', count === 1 ? 'pièce' : 'pièces', count === 1 ? 'item' : 'items')}`
                : '\u00A0'}
            </span>
            <h2 className="mt-1 font-display text-xl font-bold sm:text-2xl">
              {collectionName(collection, currentLanguage)}
            </h2>
            <p className="mt-1 line-clamp-2 text-sm text-neutral-300">
              {collectionDescription(collection, currentLanguage)}
            </p>
            <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-300 transition-all group-hover:gap-2.5">
              {label('تسوّقي الآن', 'Découvrir', 'Shop now')}
              <svg
                className={`h-4 w-4 ${isRTL ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </span>
          </div>
        </Link>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-white" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <section className="relative overflow-hidden bg-neutral-950 py-14 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,rgba(198,242,60,0.22)_0%,transparent_55%),radial-gradient(ellipse_at_80%_80%,rgba(99,102,241,0.18)_0%,transparent_55%)]" />
        <div className="container-custom relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-400">
              {label('تسوّق حسب المجموعة', 'Achetez par collection', 'Shop by collection')}
            </p>
            <h1 className="mt-3 max-w-2xl font-display text-3xl font-bold leading-tight sm:text-5xl">
              {label('كل ما تحتاجينه في مكان واحد', 'Tout ce qu’il vous faut au même endroit', 'Everything you need, in one place')}
            </h1>
            <p className="mt-4 max-w-xl text-neutral-400">
              {label(
                'تسوّقي حسب الفئة أو اختاري من تشكيلاتنا المختارة بعناية.',
                'Achetez par catégorie ou parcourez nos sélections soigneusement choisies.',
                'Browse by category or explore our carefully curated edits.'
              )}
            </p>
          </motion.div>
        </div>
      </section>

      <main className="container-custom py-12">
        <section aria-labelledby="categories-heading">
          <h2 id="categories-heading" className="font-display text-2xl font-bold text-neutral-900">
            {label('الفئات', 'Catégories', 'Categories')}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map(renderCard)}
          </div>
        </section>

        <section aria-labelledby="edits-heading" className="mt-14">
          <h2 id="edits-heading" className="font-display text-2xl font-bold text-neutral-900">
            {label('تشكيلات مختارة', 'Sélections', 'Curated edits')}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {edits.map(renderCard)}
          </div>
        </section>
      </main>
    </div>
  );
}
