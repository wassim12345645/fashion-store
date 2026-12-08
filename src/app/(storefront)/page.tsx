'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Loader2 } from 'lucide-react';
import { useLanguageStore } from '@/store/useLanguageStore';
import { getDictionary } from '@/dictionaries';
import { hasRoleCookie } from '@/lib/roleGate';
import { BrandMark } from '@/components/brand/BrandMark';
import { IntroGate } from '@/components/storefront/IntroGate';
import productService from '@/services/productService';
import { ProductGrid } from '@/components/storefront/ProductGrid';
import { Hero3D } from '@/components/storefront/Hero3D';
import type { Product } from '@/types/product';

export default function HomePage() {
  const { status } = useSession();
  const { language } = useLanguageStore();
  const dictionary = getDictionary(language);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [identified, setIdentified] = useState(false);
  const [showIntro, setShowIntro] = useState(false);

  /**
   * Entry flow: a first-time visitor lands on the intro screen (brand +
   * concept + button), continues to /welcome to pick admin / seller /
   * customer / guest, and only then reaches the shop. Returning visitors
   * are recognised by the elbasni_role cookie, or by an active session
   * (e.g. after Google sign-in), and skip straight to the shop.
   */
  useEffect(() => {
    if (hasRoleCookie() || status === 'authenticated') {
      setIdentified(true);
    } else if (status === 'unauthenticated') {
      setShowIntro(true);
    }
  }, [status]);

  useEffect(() => {
    async function loadProducts() {
      try {
        const featured = await productService.getFeatured(8);
        setFeaturedProducts(featured);
      } catch (error) {
        console.error('Failed to load products:', error);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  if (!identified) {
    if (showIntro) {
      return <IntroGate />;
    }
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-neutral-950 text-neutral-300">
        <BrandMark className="h-16 w-16 animate-pulse" />
        <Loader2 className="h-6 w-6 animate-spin text-primary-400" />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* 3D Hero Section */}
      <Hero3D />

      {/* Featured Products Section with 3D background */}
      <ProductGrid
        products={featuredProducts}
        loading={loading}
        title={language === 'ar' ? 'منتجات مميزة' : language === 'fr' ? 'Produits en vedette' : 'Featured Products'}
        subtitle={
          language === 'ar'
            ? 'اختياراتنا الخاصة لتألقك في كل المناسبات'
            : language === 'fr'
            ? 'Nos sélections spéciales pour toutes vos occasions'
            : 'Our special selections for every occasion'
        }
      />
    </div>
  );
}