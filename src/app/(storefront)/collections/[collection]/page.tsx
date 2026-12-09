'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { useLanguageStore } from '@/store/useLanguageStore';
import { getDictionary } from '@/dictionaries';
import productService from '@/services/productService';
import type { Product } from '@/types/product';
import { ProductGrid } from '@/components/storefront/ProductGrid';
import { findCollection, collectionName, collectionDescription } from '@/data/collections';
import { useCategoriesStore } from '@/store/useCategoriesStore';
import { findSellerByCategory } from '@/lib/sellers';
import { Store } from 'lucide-react';

interface CollectionPageProps {
  params: { collection: string };
}

const SORT_OPTIONS = [
  { value: 'newest', ar: 'الأحدث', fr: 'Nouveau', en: 'Newest' },
  { value: 'price_asc', ar: 'السعر: من الأقل', fr: 'Prix croissant', en: 'Price: low to high' },
  { value: 'price_desc', ar: 'السعر: من الأعلى', fr: 'Prix décroissant', en: 'Price: high to low' },
  { value: 'best_selling', ar: 'الأكثر مبيعاً', fr: 'Meilleures ventes', en: 'Best selling' },
] as const;

export default function CollectionPage({ params }: CollectionPageProps) {
  const { language } = useLanguageStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLanguage = mounted ? language : 'ar';
  const dictionary = getDictionary(currentLanguage);
  const isRTL = currentLanguage === 'ar';

  const storedCollection = useCategoriesStore((s) =>
    s.collections.find((c) => c.slug === params.collection)
  );
  const collection = storedCollection ?? findCollection(params.collection);
  const seller = findSellerByCategory(params.collection);
  const sortBy = searchParams.get('sort') || 'newest';

  useEffect(() => {
    let cancelled = false;
    async function loadCollection() {
      setLoading(true);
      setError(null);
      try {
        const result = await productService.getByCollection(params.collection, 50, sortBy);
        if (!cancelled) setProducts(result.products);
      } catch (err) {
        console.error('Failed to load collection:', err);
        if (!cancelled) setError(dictionary.common.error_loading_products);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadCollection();
    return () => {
      cancelled = true;
    };
  }, [params.collection, sortBy, language]);

  // Thin collections (1–5 items) get a "you may also like" row so the page
  // never ends on a half-empty grid.
  useEffect(() => {
    if (loading || products.length === 0 || products.length >= 6) {
      setRelated([]);
      return;
    }
    let cancelled = false;
    productService
      .getProducts(undefined, 50)
      .then((result) => {
        if (cancelled) return;
        const current = new Set(products.map((product) => product.id));
        setRelated(result.products.filter((product) => !current.has(product.id)).slice(0, 4));
      })
      .catch(() => {
        if (!cancelled) setRelated([]);
      });
    return () => {
      cancelled = true;
    };
  }, [loading, products]);

  const handleSortChange = (value: string) => {
    const query = new URLSearchParams(searchParams.toString());
    if (value === 'newest') query.delete('sort');
    else query.set('sort', value);
    router.replace(`/collections/${params.collection}${query.toString() ? `?${query}` : ''}`, {
      scroll: false,
    });
  };

  const title = collection
    ? collectionName(collection, currentLanguage)
    : params.collection.replace(/-/g, ' ');

  const description = collection
    ? collectionDescription(collection, currentLanguage)
    : dictionary.common.browse_products;

  const heroImage = collection?.image;

  return (
    <div className="min-h-screen bg-white" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Collection hero */}
      <section className="relative overflow-hidden bg-neutral-950 text-white">
        <div className="absolute inset-0">
          {heroImage && (
            <img src={heroImage} alt="" className="h-full w-full object-cover opacity-35" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/70 to-neutral-950/40" />
        </div>

        <div className="container-custom relative z-10 py-14">
          <nav className="mb-6 flex items-center gap-2 text-sm text-neutral-400" aria-label="Breadcrumb">
            <Link href="/" className="transition-colors hover:text-primary-400">
              {isRTL ? 'الرئيسية' : currentLanguage === 'fr' ? 'Accueil' : 'Home'}
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/collections" className="transition-colors hover:text-primary-400">
              {isRTL ? 'المجموعات' : currentLanguage === 'fr' ? 'Collections' : 'Collections'}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white">{title}</span>
          </nav>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            {seller && (
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-primary-500 px-3 py-1 text-xs font-bold text-neutral-950">
                <Store className="h-3.5 w-3.5" />
                {seller.name}
              </span>
            )}
            <h1 className="font-display text-3xl font-bold sm:text-5xl">{title}</h1>
            <p className="mt-3 max-w-2xl text-neutral-400">{description}</p>
            {!loading && (
              <p className="mt-4 text-sm font-semibold text-primary-400">
                {products.length}{' '}
                {isRTL ? 'منتج' : currentLanguage === 'fr' ? (products.length === 1 ? 'produit' : 'produits') : products.length === 1 ? 'product' : 'products'}
              </p>
            )}
          </motion.div>
        </div>
      </section>

      {/* Toolbar */}
      <div className="border-b border-neutral-100 bg-white">
        <div className="container-custom flex flex-wrap items-center justify-between gap-4 py-4">
          <Link
            href="/collections"
            className="text-sm font-medium text-neutral-500 transition-colors hover:text-primary-600"
          >
            ← {isRTL ? 'كل المجموعات' : currentLanguage === 'fr' ? 'Toutes les collections' : 'All collections'}
          </Link>

          <label className="flex items-center gap-2 text-sm text-neutral-600">
            <span>{isRTL ? 'ترتيب' : currentLanguage === 'fr' ? 'Trier' : 'Sort'}</span>
            <select
              value={sortBy}
              onChange={(event) => handleSortChange(event.target.value)}
              className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {isRTL ? option.ar : currentLanguage === 'fr' ? option.fr : option.en}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <main className="py-8">
        {error && (
          <div className="container-custom py-16 text-center text-red-600">
            <p>{error}</p>
          </div>
        )}

        {!error && (
          <ProductGrid
            products={products}
            loading={loading}
            emptyMessage={
              isRTL
                ? 'لا توجد منتجات في هذه المجموعة.'
                : currentLanguage === 'fr'
                ? 'Aucun produit dans cette collection.'
                : 'No products in this collection.'
            }
          />
        )}

        {!error && !loading && related.length > 0 && (
          <div className="border-t border-neutral-100 bg-neutral-50">
            <ProductGrid
              products={related}
              title={
                isRTL
                  ? 'قد يعجبك أيضاً'
                  : currentLanguage === 'fr'
                  ? 'Vous aimerez aussi'
                  : 'You may also like'
              }
            />
          </div>
        )}
      </main>
    </div>
  );
}
