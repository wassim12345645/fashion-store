'use client';

import { motion } from 'framer-motion';
import type { Product } from '@/types/product';
import { ProductCard3D } from './ProductCard3D';
import { useLanguageStore } from '@/store/useLanguageStore';
import { useCartStore } from '@/store/useCartStore';
import { Container3D } from './Section3D';
import { useState, useEffect } from 'react';

interface ProductGridProps {
  products: Product[];
  title?: string;
  subtitle?: string;
  loading?: boolean;
  emptyMessage?: string;
}

export const ProductGrid = ({
  products,
  title,
  subtitle,
  loading,
  emptyMessage,
}: ProductGridProps) => {
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // SSR-safe language fallback (default to 'ar' for SSR)
  const currentLanguage = mounted ? language : 'ar';

  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  const handleAddToCart = (product: Product, variantId: string) => {
    const variant = product.variants.find((item) => item.id === variantId) ?? product.variants[0];
    if (!variant) return;
    addItem(product, variant);
    openCart();
  };

  if (loading) {
    return (
      <section className="container-custom py-12" aria-busy="true" aria-live="polite">
        {(title || subtitle) && (
          <div className="mb-10 space-y-3 text-center">
            {title && (
              <div className="mx-auto h-9 w-64 max-w-full animate-pulse rounded-lg bg-neutral-200" />
            )}
            {subtitle && (
              <div className="mx-auto h-4 w-80 max-w-full animate-pulse rounded bg-neutral-200" />
            )}
          </div>
        )}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-neutral-100 bg-white"
            >
              <div className="aspect-[3/4] w-full animate-pulse bg-neutral-200" />
              <div className="space-y-2.5 p-4">
                <div className="h-3 w-20 animate-pulse rounded bg-neutral-200" />
                <div className="h-4 w-3/4 animate-pulse rounded bg-neutral-200" />
                <div className="h-5 w-24 animate-pulse rounded bg-neutral-200" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-neutral-500 text-lg">
          {emptyMessage ??
            (currentLanguage === 'ar'
              ? 'لا توجد منتجات متاحة حالياً.'
              : currentLanguage === 'fr'
              ? 'Aucun produit disponible.'
              : 'No products available.')}
        </p>
      </div>
    );
  }

  return (
    <section className="container-custom py-12">
      {(title || subtitle) && (
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          {title && (
            <motion.h2
              className="text-3xl font-display font-bold text-neutral-900 mb-2"
              initial={{ opacity: 0, y: 20, rotateX: -10 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
            >
              {title}
            </motion.h2>
          )}
          {subtitle && (
            <motion.p
              className="text-neutral-600 max-w-xl mx-auto"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' }}
            >
              {subtitle}
            </motion.p>
          )}
        </motion.div>
      )}

      <Container3D 
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8"
        stagger={0.08}
        perspective={1200}
      >
        {products.map((product) => (
          <ProductCard3D key={product.id} product={product} onAddToCart={handleAddToCart} />
        ))}
      </Container3D>
    </section>
  );
};