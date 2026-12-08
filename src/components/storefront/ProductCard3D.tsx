'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Product } from '@/types/product';
import { formatPrice } from '@/lib/utils';
import { useLanguageStore } from '@/store/useLanguageStore';
import { ShoppingBag } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product, variantId: string) => void;
  onQuickView?: (product: Product) => void;
}

export const ProductCard3D = ({ product, onAddToCart, onQuickView }: ProductCardProps) => {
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
  const href = `/products/${product.slug || product.handle}`;

  return (
    <motion.div
      className="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-neutral-100 shadow-sm"
      style={{ 
        transformStyle: 'preserve-3d',
        perspective: 1000,
      }}
      initial={{ opacity: 0, y: 30, rotateX: -10 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-100">
        {/* 3D Image Container with parallax effect */}
        <motion.div
          className="absolute inset-0"
          style={{ transformStyle: 'preserve-3d' }}
          animate={{
            rotateY: isHovered ? 5 : 0,
            rotateX: isHovered ? -5 : 0,
            scale: isHovered ? 1.05 : 1,
          }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        >
          <motion.img
            src={isHovered ? secondaryImage : primaryImage}
            alt={title}
            className="h-full w-full object-cover object-center"
            style={{ transformStyle: 'preserve-3d' }}
            animate={{
              scale: isHovered ? 1.1 : 1,
              z: isHovered ? 20 : 0,
            }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          />

          {/* 3D Glossy overlay on hover */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-primary-400/10 via-transparent to-transparent"
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.3 }}
            style={{ transformStyle: 'preserve-3d', zIndex: 1 }}
          />

          {/* Whole image area links to the product page */}
          <Link
            href={href}
            aria-label={title}
            className="absolute inset-0 z-[5]"
          />

          {/* Badges with 3D pop effect */}
          <motion.div
            className="absolute top-3 right-3 flex flex-col gap-1 items-end z-10"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {product.details.new_arrival && (
              <motion.span
                className="px-2.5 py-1 bg-neutral-900 text-white text-xs font-semibold rounded-full shadow-md"
                initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 0.4, delay: 0.2, type: 'spring', stiffness: 200 }}
                whileHover={{ scale: 1.1, rotate: 3 }}
              >
                {currentLanguage === 'ar' ? 'جديد' : currentLanguage === 'fr' ? 'Nouveau' : 'New'}
              </motion.span>
            )}
            {product.details.on_sale && (
              <motion.span
                className="px-2.5 py-1 bg-primary-600 text-white text-xs font-semibold rounded-full shadow-md"
                initial={{ opacity: 0, scale: 0.5, rotate: 20 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 0.4, delay: 0.3, type: 'spring', stiffness: 200 }}
                whileHover={{ scale: 1.1, rotate: -3 }}
              >
                {currentLanguage === 'ar' ? 'تخفيض' : currentLanguage === 'fr' ? 'Soldes' : 'Sale'}
              </motion.span>
            )}
          </motion.div>

          {/* Quick View Button with 3D slide up */}
          <motion.div
            className="absolute inset-x-0 bottom-4 flex justify-center z-10 px-4"
            style={{ transformStyle: 'preserve-3d' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 20 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <motion.button
              onClick={() => onQuickView && onQuickView(product)}
              className="w-full py-2.5 bg-white/90 backdrop-blur-md text-neutral-900 rounded-xl font-medium shadow-lg hover:bg-white transition-colors text-sm"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              {currentLanguage === 'ar' ? 'نظرة سريعة' : currentLanguage === 'fr' ? 'Aperçu rapide' : 'Quick View'}
            </motion.button>
          </motion.div>
        </motion.div>
      </div>

      {/* Product Info with 3D entrance */}
      <motion.div
        className="flex flex-col flex-grow p-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
      >
        <motion.div
          className="text-xs text-neutral-500 mb-1 font-medium tracking-wide uppercase"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          {product.details.vendor}
        </motion.div>
        <motion.h3
          className="font-display font-semibold text-neutral-900 text-base mb-2 line-clamp-1 group-hover:text-primary-600 transition-colors"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Link href={href} className="transition-colors hover:text-primary-600">
            {title}
          </Link>
        </motion.h3>

        <motion.div
          className="mt-auto"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
        >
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

          {/* Add to Cart Button with 3D press effect */}
          {onAddToCart && (
            <motion.button
              onClick={() => onAddToCart(product, defaultVariant.id)}
              className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:shadow-lg"
              whileHover={{
                y: -2,
                scale: 1.01,
                boxShadow: '0 8px 20px rgba(146,214,28,0.4)',
                rotateX: 3,
              }}
              whileTap={{
                scale: 0.98,
                y: 0,
                rotateX: 0,
              }}
              style={{ transformStyle: 'preserve-3d', transformOrigin: 'center' }}
            >
              <ShoppingBag className="h-4 w-4 shrink-0" />
              {currentLanguage === 'ar' ? 'أضف للسلة' : currentLanguage === 'fr' ? 'Ajouter au panier' : 'Add to Cart'}
            </motion.button>
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  );
};