'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLanguageStore } from '@/store/useLanguageStore';
import { getDictionary } from '@/dictionaries';
import type { ProductFilter } from '@/types/product';
import { COLLECTIONS, collectionName } from '@/data/collections';

interface CollectionFiltersProps {
  initialFilters?: ProductFilter;
  onFilterChange?: (filters: ProductFilter) => void;
}

const SORT_OPTIONS = [
  { value: 'newest', ar: 'الأحدث', fr: 'Nouveau', en: 'Newest' },
  { value: 'price_asc', ar: 'السعر: من الأقل', fr: 'Prix croissant', en: 'Price: low to high' },
  { value: 'price_desc', ar: 'السعر: من الأعلى', fr: 'Prix décroissant', en: 'Price: high to low' },
  { value: 'best_selling', ar: 'الأكثر مبيعاً', fr: 'Meilleures ventes', en: 'Best selling' },
] as const;

export const CollectionFilters = ({ initialFilters, onFilterChange }: CollectionFiltersProps) => {
  const { language } = useLanguageStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);
  const [filters, setFilters] = useState<ProductFilter>({
    category: undefined,
    collection: undefined,
    price_min: undefined,
    price_max: undefined,
    sort: 'newest',
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLanguage = mounted ? language : 'ar';
  const dictionary = getDictionary(currentLanguage);
  const isRTL = currentLanguage === 'ar';

  // Primitive keys: re-sync only when the URL or the incoming filters actually
  // change. Depending on the `initialFilters` object itself would re-run this
  // effect on every render (it is rebuilt inline by the caller) and loop.
  const queryString = searchParams.toString();
  const incomingKey = JSON.stringify(initialFilters ?? null);

  useEffect(() => {
    const category = searchParams.get('category') || searchParams.get('collection') || undefined;
    const min = searchParams.get('min_price');
    const max = searchParams.get('max_price');
    const sort = searchParams.get('sort');

    setFilters({
      category,
      collection: undefined,
      price_min: min ? parseFloat(min) : undefined,
      price_max: max ? parseFloat(max) : undefined,
      sort: (sort as ProductFilter['sort']) || 'newest',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryString, incomingKey]);

  const commit = (next: ProductFilter) => {
    setFilters(next);
    onFilterChange?.(next);
  };

  const updateCategory = (value: string) =>
    commit({ ...filters, category: value || undefined, collection: undefined });

  const updateSort = (value: string) =>
    commit({ ...filters, sort: value as ProductFilter['sort'] });

  const updatePrice = (key: 'price_min' | 'price_max', value: string) => {
    const parsed = parseFloat(value);
    setFilters((previous) => ({
      ...previous,
      [key]: Number.isNaN(parsed) ? undefined : parsed,
    }));
  };

  const applyPrice = () => onFilterChange?.(filters);

  const label = (ar: string, fr: string, en: string) =>
    isRTL ? ar : currentLanguage === 'fr' ? fr : en;

  return (
    <div className="border-b border-neutral-100 bg-white pt-4">
      <div className="container-custom px-4">
        <div className="grid grid-cols-1 gap-4 pb-4 md:grid-cols-4 md:items-end">
          {/* Collection / category */}
          <div>
            <label
              htmlFor="filter-collection"
              className="mb-1 block text-sm font-medium text-neutral-600"
            >
              {label('المجموعة', 'Collection', 'Collection')}
            </label>
            <select
              id="filter-collection"
              value={filters.category ?? ''}
              onChange={(event) => updateCategory(event.target.value)}
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm text-neutral-900 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30"
            >
              <option value="">{label('كل المجموعات', 'Toutes', 'All collections')}</option>
              {COLLECTIONS.map((collection) => (
                <option key={collection.slug} value={collection.slug}>
                  {collectionName(collection, currentLanguage)}
                </option>
              ))}
            </select>
          </div>

          {/* Price range */}
          <div>
            <span className="mb-1 block text-sm font-medium text-neutral-600">
              {label('نطاق السعر', 'Plage de prix', 'Price range')}
            </span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                step="500"
                inputMode="numeric"
                value={filters.price_min ?? ''}
                onChange={(event) => updatePrice('price_min', event.target.value)}
                onBlur={applyPrice}
                onKeyDown={(event) => event.key === 'Enter' && applyPrice()}
                placeholder={label('أقل', 'min', 'min')}
                aria-label={label('أقل سعر', 'Prix minimum', 'Minimum price')}
                className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm text-neutral-900 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30"
              />
              <span className="text-neutral-400" aria-hidden="true">
                –
              </span>
              <input
                type="number"
                min="0"
                step="500"
                inputMode="numeric"
                value={filters.price_max ?? ''}
                onChange={(event) => updatePrice('price_max', event.target.value)}
                onBlur={applyPrice}
                onKeyDown={(event) => event.key === 'Enter' && applyPrice()}
                placeholder={label('أعلى', 'max', 'max')}
                aria-label={label('أعلى سعر', 'Prix maximum', 'Maximum price')}
                className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm text-neutral-900 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30"
              />
            </div>
          </div>

          {/* Sort */}
          <div>
            <label
              htmlFor="filter-sort"
              className="mb-1 block text-sm font-medium text-neutral-600"
            >
              {label('ترتيب', 'Trier', 'Sort')}
            </label>
            <select
              id="filter-sort"
              value={filters.sort ?? 'newest'}
              onChange={(event) => updateSort(event.target.value)}
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm text-neutral-900 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/30"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {isRTL ? option.ar : currentLanguage === 'fr' ? option.fr : option.en}
                </option>
              ))}
            </select>
          </div>
          {/* Apply price range */}
          <button
            type="button"
            onClick={applyPrice}
            className="w-full rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-700"
          >
            {dictionary.common.apply}
          </button>
        </div>
      </div>
    </div>
  );
};
