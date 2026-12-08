'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLanguageStore } from '@/store/useLanguageStore';
import { getDictionary } from '@/dictionaries';
import productService from '@/services/productService';
import type { Product, ProductFilter } from '@/types/product';
import { ProductGrid } from '@/components/storefront/ProductGrid';
import { CollectionFilters } from '@/components/storefront/CollectionFilters';

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);

  const category = searchParams.get('category') || undefined;
  const collection = searchParams.get('collection') || undefined;
  const search = searchParams.get('search') || undefined;
  const minPrice = searchParams.get('min_price') ? parseFloat(searchParams.get('min_price')!) : undefined;
  const maxPrice = searchParams.get('max_price') ? parseFloat(searchParams.get('max_price')!) : undefined;
  const sortBy = searchParams.get('sort') || 'newest';

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLanguage = mounted ? language : 'ar';
  const dictionary = getDictionary(currentLanguage);
  const isRTL = currentLanguage === 'ar';

  useEffect(() => {
    let cancelled = false;
    async function loadProducts() {
      setLoading(true);
      setError(null);
      try {
        const filter: ProductFilter = {
          category,
          collection,
          search,
          price_min: minPrice,
          price_max: maxPrice,
          sort: sortBy,
        };
        const result = await productService.getProducts(filter, 50, 1);
        if (!cancelled) {
          setProducts(result.products);
          setTotal(result.total);
        }
      } catch (err) {
        console.error('Failed to load products:', err);
        if (!cancelled) setError(dictionary.common.error_loading_products);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadProducts();
    return () => {
      cancelled = true;
    };
  }, [category, collection, search, minPrice, maxPrice, sortBy, language]);

  /** Push the current filter state into the URL so links stay shareable. */
  const applyFilters = (filters: ProductFilter) => {
    const query = new URLSearchParams();
    if (filters.category) query.set('category', filters.category);
    if (filters.collection) query.set('collection', filters.collection);
    if (search) query.set('search', search);
    if (filters.price_min !== undefined) query.set('min_price', String(filters.price_min));
    if (filters.price_max !== undefined) query.set('max_price', String(filters.price_max));
    if (filters.sort && filters.sort !== 'newest') query.set('sort', filters.sort);
    router.replace(`/products${query.toString() ? `?${query}` : ''}`, { scroll: false });
  };

  const clearAll = () => router.replace('/products', { scroll: false });

  const hasActiveFilters =
    Boolean(category || collection || search || minPrice || maxPrice) || sortBy !== 'newest';

  const activeCollection = category || collection;

  return (
    <div className="min-h-screen bg-white" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Page header */}
      <section className="border-b border-neutral-100 bg-neutral-50/60 py-8">
        <div className="container-custom">
          <nav className="mb-3 flex items-center gap-2 text-sm text-neutral-500" aria-label="Breadcrumb">
            <Link href="/" className="transition-colors hover:text-primary-600">
              {isRTL ? 'الرئيسية' : currentLanguage === 'fr' ? 'Accueil' : 'Home'}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-neutral-900">
              {isRTL ? 'المنتجات' : currentLanguage === 'fr' ? 'Produits' : 'Products'}
            </span>
          </nav>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-neutral-900 sm:text-3xl">
                {isRTL ? 'كل المنتجات' : currentLanguage === 'fr' ? 'Tous les produits' : 'All products'}
              </h1>
              <p className="mt-1 text-sm text-neutral-500">
                {search
                  ? `${isRTL ? 'نتائج البحث عن' : currentLanguage === 'fr' ? 'Résultats pour' : 'Results for'} “${search}”`
                  : dictionary.common.browse_products}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {!loading && (
                <span className="text-sm text-neutral-500">
                  {total} {isRTL ? 'منتج' : currentLanguage === 'fr' ? (total === 1 ? 'produit' : 'produits') : total === 1 ? 'product' : 'products'}
                </span>
              )}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="rounded-full border border-neutral-200 px-4 py-1.5 text-sm font-medium text-neutral-600 transition-colors hover:border-neutral-400 hover:text-neutral-900"
                >
                  {isRTL ? 'مسح الفلاتر' : currentLanguage === 'fr' ? 'Effacer' : 'Clear filters'}
                </button>
              )}
            </div>
          </div>

          {/* Active search chip */}
          {search && (
            <div className="mt-4">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-4 py-2 text-sm font-medium text-primary-700 transition-colors hover:bg-primary-100"
              >
                “{search}”
                <span aria-hidden="true">×</span>
                <span className="sr-only">
                  {isRTL ? 'إزالة البحث' : currentLanguage === 'fr' ? 'Effacer la recherche' : 'Clear search'}
                </span>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Filters */}
      <CollectionFilters
        initialFilters={{
          category,
          collection,
          search,
          price_min: minPrice,
          price_max: maxPrice,
          sort: sortBy,
        }}
        onFilterChange={applyFilters}
      />

      {/* Results */}
      <main className="flex-1 py-8">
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
                ? 'لا توجد منتجات مطابقة للتصفية.'
                : currentLanguage === 'fr'
                ? 'Aucun produit ne correspond aux filtres.'
                : 'No products match the filters.'
            }
          />
        )}
      </main>
    </div>
  );
}
