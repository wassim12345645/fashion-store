'use client';

import { useState, useEffect } from 'react';
import type { Product } from '@/types/product';
import { formatPrice } from '@/lib/utils';
import { useLanguageStore } from '@/store/useLanguageStore';
import { ShoppingBag } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product, variantId: string) => void;
  onQuickView?: (product: Product) => void;
}

export const ProductCard = ({ product, onAddToCart, onQuickView }: ProductCardProps) => {
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // SSR-safe language fallback (default to 'ar' for SSR)
  const currentLanguage = mounted ? language : 'ar';

  // Get localized title
  const title =
    currentLanguage === 'ar'
      ? product.details.title_ar || product.details.title
      : currentLanguage === 'fr'
      ? product.details.title_fr || product.details.title
      : product.details.title_en || product.details.title;

  // Get first variant for pricing
  const defaultVariant = product.variants[0];
  const primaryImage = product.images[0]?.url || '/placeholder.png';
  const secondaryImage = product.images[1]?.url || primaryImage;

  return (
    <div
      className="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-neutral-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-100">
        <img
          src={isHovered ? secondaryImage : primaryImage}
          alt={title}
          className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
        />

        {/* Badges */}
        <div className="absolute top-3 right-3 flex flex-col gap-1 items-end z-10">
          {product.details.new_arrival && (
            <span className="px-2.5 py-1 bg-neutral-900 text-white text-xs font-semibold rounded-full shadow-md">
              {currentLanguage === 'ar' ? 'جديد' : currentLanguage === 'fr' ? 'Nouveau' : 'New'}
            </span>
          )}
          {product.details.on_sale && (
            <span className="px-2.5 py-1 bg-primary-600 text-white text-xs font-semibold rounded-full shadow-md">
              {currentLanguage === 'ar' ? 'تخفيض' : currentLanguage === 'fr' ? 'Soldes' : 'Sale'}
            </span>
          )}
        </div>

        {/* Quick View Button */}
        <div className="absolute inset-x-0 bottom-4 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 px-4">
          <button
            onClick={() => onQuickView && onQuickView(product)}
            className="w-full py-2.5 bg-white/90 backdrop-blur-md text-neutral-900 rounded-xl font-medium shadow-lg hover:bg-white transition-colors text-sm"
          >
            {currentLanguage === 'ar' ? 'نظرة سريعة' : currentLanguage === 'fr' ? 'Aperçu rapide' : 'Quick View'}
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="flex flex-col flex-grow p-4">
        <div className="text-xs text-neutral-500 mb-1 font-medium tracking-wide uppercase">
          {product.details.vendor}
        </div>
        <h3 className="font-display font-semibold text-neutral-900 text-base mb-2 line-clamp-1 group-hover:text-primary-600 transition-colors">
          {title}
        </h3>

        <div className="mt-auto">
          <div className="mb-3 flex flex-wrap items-baseline gap-x-2">
            <span className="whitespace-nowrap font-bold text-neutral-900 text-lg">
              {formatPrice(defaultVariant.price, currentLanguage)}
            </span>
            {defaultVariant.compare_at_price && defaultVariant.compare_at_price > defaultVariant.price && (
              <span className="whitespace-nowrap text-sm text-neutral-400 line-through">
                {formatPrice(defaultVariant.compare_at_price, currentLanguage)}
              </span>
            )}
          </div>

          {onAddToCart && (
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onAddToCart(product, defaultVariant.id);
              }}
              className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-700 active:scale-[0.98]"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" />
              {currentLanguage === 'ar' ? 'أضف للسلة' : currentLanguage === 'fr' ? 'Ajouter au panier' : 'Add to Cart'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};