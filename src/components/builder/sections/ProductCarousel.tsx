'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { ProductCarouselSection } from '@/types/builder';
import type { Language } from '@/types/types';
import type { Product } from '@/types/product';
import productService from '@/services/productService';
import { ProductCard3D } from '@/components/storefront/ProductCard3D';
import { Container3D } from '@/components/storefront/Section3D';

interface ProductCarouselProps {
  section: ProductCarouselSection;
  language: Language;
}

export const ProductCarousel = ({ section, language }: ProductCarouselProps) => {
  const { settings } = section;
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const title =
    language === 'ar'
      ? settings.title_ar
      : language === 'fr'
      ? settings.title_fr
      : settings.title_en;

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        let response;
        if (settings.filter_type === 'collection' && settings.collection_id) {
          response = await productService.getByCollection(settings.collection_id, settings.limit);
        } else if (settings.filter_type === 'new_arrivals') {
          response = await productService.list({ new_arrival: true }, settings.limit);
        } else if (settings.filter_type === 'best_selling') {
          // Mock: use products with high inventory as best selling proxy
          response = await productService.list(undefined, settings.limit);
        } else if (settings.filter_type === 'featured') {
          response = await productService.list(undefined, settings.limit);
        } else {
          // Default fallback
          response = await productService.list(undefined, settings.limit);
        }
        setProducts(response.products);
      } catch (error) {
        console.error('Error fetching carousel products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [settings]);

  if (!loading && products.length === 0) return null;

  return (
    <motion.section
      className="py-16 px-4 bg-white overflow-hidden"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
    >
      <div className="container-custom max-w-7xl mx-auto">
        <motion.div
          className="flex items-center justify-between mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
        >
          <motion.h2
            className="text-2xl sm:text-3xl font-display font-bold text-neutral-900"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            {title}
          </motion.h2>
          <motion.div
            className="flex gap-2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <span className="text-xs font-semibold tracking-widest uppercase text-neutral-400">
              {language === 'ar' ? 'عرض الكل' : language === 'fr' ? 'Voir tout' : 'View All'} &rarr;
            </span>
          </motion.div>
        </motion.div>

        {loading ? (
          <motion.div
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {[1, 2, 3, 4].map((i) => (
              <motion.div
                key={i}
                className="aspect-[3/4] bg-neutral-100 rounded-2xl animate-pulse"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1, type: 'spring', stiffness: 100 }}
              />
            ))}
          </motion.div>
        ) : (
          <Container3D 
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
            stagger={0.08}
            perspective={1200}
          >
            {products.map((product) => (
              <ProductCard3D key={product.id} product={product} />
            ))}
          </Container3D>
        )}
      </div>
    </motion.section>
  );
};