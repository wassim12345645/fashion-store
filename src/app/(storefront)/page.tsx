'use client';

import { Fragment, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Banknote, Loader2, MessageCircle, Sparkles, Truck } from 'lucide-react';
import { useLanguageStore } from '@/store/useLanguageStore';
import { hasRoleCookie } from '@/lib/roleGate';
import { BrandMark } from '@/components/brand/BrandMark';
import { IntroGate } from '@/components/storefront/IntroGate';
import productService from '@/services/productService';
import { ProductGrid } from '@/components/storefront/ProductGrid';
import { Hero3D } from '@/components/storefront/Hero3D';
import { usePageBuilderStore } from '@/store/usePageBuilderStore';
import type { Product } from '@/types/product';

export default function HomePage() {
  const { status } = useSession();
  const { language } = useLanguageStore();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [identified, setIdentified] = useState(false);
  const [showIntro, setShowIntro] = useState(false);

  // Section order + copy overrides edited on /admin/builder
  const builder = usePageBuilderStore();
  const langKey = language === 'fr' || language === 'en' ? language : 'ar';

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

  // Default section copy — an admin override on /admin/builder wins.
  const defaultFeaturedTitle =
    language === 'ar' ? 'منتجات مميزة' : language === 'fr' ? 'Produits en vedette' : 'Featured Products';
  const defaultFeaturedSubtitle =
    language === 'ar'
      ? 'اختياراتنا الخاصة لتألقك في كل المناسبات'
      : language === 'fr'
        ? 'Nos sélections spéciales pour toutes vos occasions'
        : 'Our special selections for every occasion';

  const features = [
    {
      icon: Truck,
      title: language === 'ar' ? 'توصيل لـ 58 ولاية' : language === 'fr' ? 'Livraison 58 wilayas' : 'Delivery to 58 wilayas',
      desc: language === 'ar' ? 'الدفع عند الاستلام في كل الولايات' : language === 'fr' ? 'Paiement à la livraison partout' : 'Cash on delivery everywhere',
    },
    {
      icon: Banknote,
      title: language === 'ar' ? 'توصيل مجاني' : language === 'fr' ? 'Livraison gratuite' : 'Free delivery',
      desc: language === 'ar' ? 'للطلبات فوق 15,000 د.ج' : language === 'fr' ? 'Pour les commandes dès 15 000 DZD' : 'On orders over 15,000 DZD',
    },
    {
      icon: MessageCircle,
      title: language === 'ar' ? 'اطلب عبر واتساب' : language === 'fr' ? 'Commandez via WhatsApp' : 'Order via WhatsApp',
      desc: language === 'ar' ? 'أكد طلبك مباشرة مع المتجر' : language === 'fr' ? 'Confirmez avec la boutique en direct' : 'Confirm directly with the shop',
    },
    {
      icon: Sparkles,
      title: language === 'ar' ? 'وصل حديثاً كل أسبوع' : language === 'fr' ? 'Nouveautés chaque semaine' : 'New drops weekly',
      desc: language === 'ar' ? 'تشكيلات جديدة باستمرار' : language === 'fr' ? 'De nouvelles pièces en continu' : 'Fresh pieces all the time',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Sections in the order configured on /admin/builder */}
      {builder.sections
        .filter((section) => section.enabled)
        .map((section) => (
          <Fragment key={section.id}>
            {section.id === 'hero' && (
              <Hero3D
                title={builder.hero[langKey].title}
                subtitle={builder.hero[langKey].subtitle}
              />
            )}

            {section.id === 'featured' && (
              <ProductGrid
                products={featuredProducts}
                loading={loading}
                title={builder.featured[langKey].title || defaultFeaturedTitle}
                subtitle={builder.featured[langKey].subtitle || defaultFeaturedSubtitle}
              />
            )}
          </Fragment>
        ))}

      {/* Trust strip */}
      <section className="border-t border-neutral-100 bg-white">
        <div className="container-custom grid grid-cols-2 gap-6 py-10 lg:grid-cols-4">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-500/15 text-primary-700">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className={`text-sm font-bold text-neutral-900 ${language === 'ar' ? 'font-arabic' : ''}`}>{f.title}</h3>
                  <p className={`mt-0.5 text-xs text-neutral-500 ${language === 'ar' ? 'font-arabic' : ''}`}>{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
