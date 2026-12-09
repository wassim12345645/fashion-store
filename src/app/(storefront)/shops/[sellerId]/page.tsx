'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useLanguageStore } from '@/store/useLanguageStore';
import { sellerById, sellerIdOfProduct } from '@/lib/sellers';
import { useShopsStore } from '@/store/useShopsStore';
import productService from '@/services/productService';
import { ProductGrid } from '@/components/storefront/ProductGrid';
import { cn } from '@/lib/utils';

interface ShopPageProps {
  params: { sellerId: string };
}

/** A seller's shopfront: all of his products (mixed garment types). */
export default function ShopPage({ params }: ShopPageProps) {
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);
  const branding = useShopsStore((s) => s.branding[params.sellerId]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLanguage = mounted ? language : 'ar';
  const isRTL = currentLanguage === 'ar';
  const label = (ar: string, fr: string, en: string) =>
    isRTL ? ar : currentLanguage === 'fr' ? fr : en;

  const profile = sellerById(params.sellerId);

  const products = useMemo(
    () =>
      productService
        .getMockProducts()
        .products.filter((p) => sellerIdOfProduct(p) === params.sellerId),
    [params.sellerId]
  );

  if (!profile) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4" dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="text-center">
          <p className={cn('text-lg font-semibold text-neutral-900', isRTL && 'font-arabic')}>
            {label('هذا المتجر غير موجود', 'Boutique introuvable', 'Shop not found')}
          </p>
          <Link
            href="/categories"
            className={cn('mt-4 inline-block text-sm font-semibold text-primary-600 hover:underline', isRTL && 'font-arabic')}
          >
            {label('العودة إلى التصنيفات', 'Retour aux catégories', 'Back to categories')}
          </Link>
        </div>
      </div>
    );
  }

  const displayName = branding?.displayName?.trim() || profile.name;
  const cover = branding?.image?.trim() || products[0]?.images[0]?.url;

  return (
    <div className="min-h-screen bg-white" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Shop hero */}
      <section className="relative overflow-hidden bg-neutral-950 text-white">
        <div className="absolute inset-0">
          {cover && <img src={cover} alt="" className="h-full w-full object-cover opacity-35" />}
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/70 to-neutral-950/40" />
        </div>

        <div className="container-custom relative z-10 py-14">
          <nav className="mb-6 flex items-center gap-2 text-sm text-neutral-400" aria-label="Breadcrumb">
            <Link href="/" className="transition-colors hover:text-primary-400">
              {label('الرئيسية', 'Accueil', 'Home')}
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/categories" className="transition-colors hover:text-primary-400">
              {label('التصنيفات', 'Catégories', 'Categories')}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white">{displayName}</span>
          </nav>

          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-primary-500 px-3 py-1 text-xs font-bold text-neutral-950">
            {label('متجر', 'Boutique', 'Shop')}
          </span>
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-6xl">{displayName}</h1>
          <p className="mt-4 text-sm font-semibold text-primary-400">
            {products.length} {label('منتج', products.length === 1 ? 'produit' : 'produits', products.length === 1 ? 'product' : 'products')}
          </p>
        </div>
      </section>

      <ProductGrid
        products={products}
        loading={false}
        title={label(`منتجات ${displayName}`, `Produits ${displayName}`, `${displayName} products`)}
        subtitle={label(
          'تشكيلة مختارة من هذا المتجر — جوغر، جاكيتات، هودي وأكثر.',
          'Sélection de cette boutique — joggings, vestes, hoodies et plus.',
          'A curated mix from this shop — joggers, jackets, hoodies and more.'
        )}
      />
    </div>
  );
}
