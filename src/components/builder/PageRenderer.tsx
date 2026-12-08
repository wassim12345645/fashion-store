'use client';

import React from 'react';
import type { PageSection } from '@/types/builder';
import type { Language } from '@/types/types';
import { AnnouncementBar } from './sections/AnnouncementBar';
import { HeroBanner } from './sections/HeroBanner';
import { ProductCarousel } from './sections/ProductCarousel';
import { TextWithImage } from './sections/TextWithImage';
import Link from 'next/link';

interface PageRendererProps {
  sections: PageSection[];
  language: Language;
}

export const PageRenderer = ({ sections, language }: PageRendererProps) => {
  const sortedSections = [...sections].sort((a, b) => a.order - b.order);

  return (
    <div className="flex flex-col min-h-screen">
      {sortedSections
        .filter((s) => s.enabled)
        .map((section) => {
          switch (section.type) {
            case 'announcement_bar':
              return <AnnouncementBar key={section.id} section={section} language={language} />;
            case 'hero_banner':
              return <HeroBanner key={section.id} section={section} language={language} />;
            case 'product_carousel':
              return <ProductCarousel key={section.id} section={section} language={language} />;
            case 'text_with_image':
              return <TextWithImage key={section.id} section={section} language={language} />;
            case 'category_grid':
              return <CategoryGridSectionView key={section.id} section={section} language={language} />;
            case 'features_grid':
              return <FeaturesGridView key={section.id} section={section} language={language} />;
            default:
              return null;
          }
        })}
    </div>
  );
};

const CategoryGridSectionView = ({ section, language }: { section: any; language: Language }) => {
  const { settings } = section;
  const title = language === 'ar' ? settings.title_ar : language === 'fr' ? settings.title_fr : settings.title_en;

  return (
    <section className="py-16 px-4 bg-neutral-50">
      <div className="container-custom max-w-7xl mx-auto">
        {title && <h2 className="text-2xl sm:text-3xl font-display font-bold text-center mb-10 text-neutral-900">{title}</h2>}
        <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-${settings.columns || 3} gap-6`}>
          {settings.categories?.map((cat: any) => {
            const catTitle = language === 'ar' ? cat.title_ar : language === 'fr' ? cat.title_fr : cat.title_en;
            return (
              <Link key={cat.id} href={cat.link_url || '#'} className="group relative rounded-2xl overflow-hidden aspect-[4/5] bg-neutral-200 shadow-sm hover:shadow-xl transition-all">
                {cat.image_url && <div className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-500" style={{ backgroundImage: `url(${cat.image_url})` }} />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-white">
                  <h3 className="text-xl font-display font-semibold mb-1">{catTitle}</h3>
                  <span className="text-xs uppercase tracking-wider text-primary-300 font-medium">
                    {language === 'ar' ? 'استكشف المجموعة' : language === 'fr' ? 'Explorer' : 'Explore Collection'} &rarr;
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const FeaturesGridView = ({ section, language }: { section: any; language: Language }) => {
  const { settings } = section;

  return (
    <section className="py-12 bg-white border-y border-neutral-100">
      <div className="container-custom max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {settings.items?.map((item: any, idx: number) => {
            const itemTitle = language === 'ar' ? item.title_ar : language === 'fr' ? item.title_fr : item.title_en;
            const itemDesc = language === 'ar' ? item.desc_ar : language === 'fr' ? item.desc_fr : item.desc_en;
            return (
              <div key={idx} className="flex flex-col items-center text-center p-4">
                <div className="w-12 h-12 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center mb-4 text-xl font-bold">
                  ✓
                </div>
                <h4 className="font-display font-semibold text-neutral-900 mb-1">{itemTitle}</h4>
                <p className="text-xs text-neutral-500">{itemDesc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
