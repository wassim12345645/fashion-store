'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useLanguageStore } from '@/store/useLanguageStore';
import { getDictionary } from '@/dictionaries';
import { collectionName, collectionDescription } from '@/data/collections';
import { useCategoriesStore } from '@/store/useCategoriesStore';
import { useShopsStore } from '@/store/useShopsStore';
import { SELLER_PROFILES, sellerIdOfProduct } from '@/lib/sellers';
import productService from '@/services/productService';

export default function CategoriesPage() {
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const collections = useCategoriesStore((s) => s.collections);
  const branding = useShopsStore((s) => s.branding);

  useEffect(() => {
    setMounted(true);
    setCounts(
      Object.fromEntries(
        collections.map((collection) => [
          collection.slug,
          productService.countByCollection(collection.slug),
        ])
      )
    );
  }, [collections]);

  const currentLanguage = mounted ? language : 'ar';
  const dictionary = getDictionary(currentLanguage);
  const isRTL = currentLanguage === 'ar';

  const label = (ar: string, fr: string, en: string) =>
    isRTL ? ar : currentLanguage === 'fr' ? fr : en;

  const categories = collections.filter((collection) => collection.kind === 'category');
  const edits = collections.filter((collection) => collection.kind === 'edit');
  // Each shop = one seller with his own mixed catalog (joggers, jackets, …)
  const allProducts = productService.getMockProducts().products;
  const shops = SELLER_PROFILES.map((seller) => {
    const products = allProducts.filter((p) => sellerIdOfProduct(p) === seller.id);
    return {
      seller,
      displayName: branding[seller.id]?.displayName?.trim() || seller.name,
      cover: branding[seller.id]?.image?.trim() || products[0]?.images[0]?.url,
      count: products.length,
    };
  });

  return (
    <div className="min-h-screen bg-neutral-950 text-white" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Hero */}
      <section className="relative overflow-hidden bg-neutral-900 py-16">
        <div className="absolute inset-0 bg-[radial-gradient(#c6f23c_1px,transparent_1px)] opacity-20 [background-size:16px_16px]" />
        <div className="container-custom relative z-10 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary-500/30 bg-primary-500/20 px-4 py-1.5 text-xs font-medium text-primary-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{label('كل التصنيفات', 'Toutes les catégories', 'All categories')}</span>
          </div>
          <h1 className="mb-4 font-display text-5xl font-bold tracking-tight md:text-6xl">
            {label('تصفّحي التشكيلة', 'Explorez la sélection', 'Browse the lineup')}
          </h1>
          <p className="mx-auto max-w-2xl text-base text-neutral-400">
            {label(
              'هودي، جاكيتات، جينز وقمصان — كل ما تحتاجه لإطلالة كاجوال، مع توصيل إلى 58 ولاية والدفع عند الاستلام.',
              'Hoodies, vestes, jeans et chemises — tout pour un look casual, avec livraison dans les 58 wilayas.',
              'Hoodies, jackets, jeans and shirts — everything for an easy fit, with delivery across 58 wilayas.'
            )}
          </p>
        </div>
      </section>

      <main className="container-custom py-14">
        {/* Shops — each seller's own storefront (mixed products) */}
        <section aria-labelledby="shops-heading" className="mb-16">
          <h2 id="shops-heading" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {label('متاجرنا', 'Nos boutiques', 'Our shops')}
          </h2>
          <p className="mt-2 text-sm text-neutral-400">
            {label(
              'كل متجر يبيع تشكيلته الخاصة — جوغر، جاكيتات، هودي وأكثر.',
              'Chaque boutique vend sa propre sélection — joggings, vestes, hoodies et plus.',
              'Each shop sells its own mix — joggers, jackets, hoodies and more.'
            )}
          </p>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shops.map((shop, index) => (
              <motion.div
                key={shop.seller.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
              >
                <Link
                  href={`/shops/${shop.seller.id}`}
                  className="group block overflow-hidden rounded-3xl border border-white/10 bg-neutral-900 transition-all duration-500 hover:-translate-y-1 hover:border-primary-500/50 hover:shadow-2xl hover:shadow-primary-500/10"
                >
                  <div className="aspect-[16/9] overflow-hidden bg-neutral-800">
                    {shop.cover && (
                      <img
                        src={shop.cover}
                        alt={shop.displayName}
                        className="h-full w-full object-cover opacity-80 transition-all duration-700 group-hover:scale-105 group-hover:opacity-100"
                      />
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-xl font-bold transition-colors group-hover:text-primary-300">
                      {shop.displayName}
                    </h3>
                    <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-400">
                      {shop.count}{' '}
                      {label('منتج', shop.count === 1 ? 'produit' : 'produits', shop.count === 1 ? 'product' : 'products')}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-400 transition-all group-hover:gap-2.5">
                      {label('دخول المتجر', 'Visiter la boutique', 'Visit shop')}
                      <span aria-hidden="true">{isRTL ? '←' : '→'}</span>
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Real product categories */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((collection, index) => (
            <motion.div
              key={collection.slug}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: (index % 3) * 0.08, ease: 'easeOut' }}
            >
              <Link
                href={`/collections/${collection.slug}`}
                className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-3xl border border-white/10 bg-neutral-900 p-6 transition-all duration-500 hover:border-primary-500/50 hover:shadow-2xl hover:shadow-primary-500/10"
              >
                <img
                  src={collection.image}
                  alt={collectionName(collection, currentLanguage)}
                  className="absolute inset-0 h-full w-full object-cover opacity-60 transition-all duration-700 group-hover:scale-110 group-hover:opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/60 to-transparent" />

                <div className="relative z-10">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-400">
                    {counts[collection.slug] ?? 0}{' '}
                    {label('قطعة', counts[collection.slug] === 1 ? 'pièce' : 'pièces', counts[collection.slug] === 1 ? 'item' : 'items')}
                  </span>
                  <h2 className="mt-1.5 font-display text-2xl font-bold transition-colors group-hover:text-primary-300">
                    {collectionName(collection, currentLanguage)}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm text-neutral-400">
                    {collectionDescription(collection, currentLanguage)}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Curated edits */}
        <section className="mt-16" aria-labelledby="edits">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="edits" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                {label('تشكيلات مختارة', 'Sélections', 'Curated edits')}
              </h2>
              <p className="mt-2 text-sm text-neutral-400">
                {label(
                  'اختياراتنا لكل مناسبة.',
                  'Nos sélections pour chaque occasion.',
                  'Our picks for every occasion.'
                )}
              </p>
            </div>
            <Link
              href="/collections"
              className="shrink-0 text-sm font-semibold text-primary-400 transition-colors hover:text-primary-300"
            >
              {label('عرض الكل', 'Tout voir', 'View all')} {isRTL ? '←' : '→'}
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-5 lg:grid-cols-4">
            {edits.map((collection, index) => (
              <motion.div
                key={collection.slug}
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: index * 0.06, ease: 'easeOut' }}
              >
                <Link
                  href={`/collections/${collection.slug}`}
                  className="group block overflow-hidden rounded-2xl border border-white/10 bg-neutral-900 transition-all duration-300 hover:border-primary-500/40 hover:-translate-y-1"
                >
                  <div className="aspect-square overflow-hidden bg-neutral-800">
                    <img
                      src={collection.image}
                      alt={collectionName(collection, currentLanguage)}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-base font-bold sm:text-lg">
                      {collectionName(collection, currentLanguage)}
                    </h3>
                    <p className="mt-1 text-xs text-neutral-400">
                      {counts[collection.slug] ?? 0}{' '}
                      {label('قطعة', counts[collection.slug] === 1 ? 'pièce' : 'pièces', counts[collection.slug] === 1 ? 'item' : 'items')}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mt-16 overflow-hidden rounded-3xl border border-primary-500/20 bg-gradient-to-r from-primary-600/15 via-neutral-900 to-accent-600/15 p-8 text-center sm:p-12">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {label('ما زلت تبحث عن قطعة ناقصة؟', 'Toujours à la recherche de la pièce parfaite ?', 'Still looking for the perfect piece?')}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-neutral-400">
            {dictionary.common.browse_products}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/products"
              className="rounded-xl bg-primary-500 px-7 py-3 text-sm font-semibold text-neutral-950 transition-all hover:bg-primary-400 hover:shadow-lg hover:shadow-primary-500/30"
            >
              {label('تصفّحي كل المنتجات', 'Voir tous les produits', 'Browse all products')}
            </Link>
            <Link
              href="/collections"
              className="rounded-xl border border-white/20 bg-white/5 px-7 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/10"
            >
              {label('كل المجموعات', 'Toutes les collections', 'All collections')}
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
