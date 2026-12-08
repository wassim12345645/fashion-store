'use client';

import React from 'react';
import Link from 'next/link';
import type { TextWithImageSection } from '@/types/builder';
import type { Language } from '@/types/types';

interface TextWithImageProps {
  section: TextWithImageSection;
  language: Language;
}

export const TextWithImage = ({ section, language }: TextWithImageProps) => {
  const { settings } = section;

  const title =
    language === 'ar'
      ? settings.title_ar
      : language === 'fr'
      ? settings.title_fr
      : settings.title_en;

  const content =
    language === 'ar'
      ? settings.content_ar
      : language === 'fr'
      ? settings.content_fr
      : settings.content_en;

  const buttonText =
    language === 'ar'
      ? settings.button_text_ar
      : language === 'fr'
      ? settings.button_text_fr
      : settings.button_text_en;

  const isImageRight = settings.image_position === 'right';

  return (
    <section className="py-20 px-4 bg-neutral-50 overflow-hidden">
      <div className="container-custom max-w-7xl mx-auto">
        <div
          className={`flex flex-col gap-12 lg:gap-16 items-center ${
            isImageRight ? 'lg:flex-row' : 'lg:flex-row-reverse'
          }`}
        >
          {/* Text Content */}
          <div className="flex-1 space-y-6 text-center lg:text-start">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold text-neutral-900 leading-tight">
              {title}
            </h2>
            <div className="text-neutral-600 text-base sm:text-lg leading-relaxed whitespace-pre-line font-light">
              {content}
            </div>

            {buttonText && settings.button_url && (
              <div className="pt-4">
                <Link
                  href={settings.button_url}
                  className="inline-block px-8 py-3.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-full text-sm font-medium tracking-wide uppercase shadow-lg hover:shadow-xl transition-all"
                >
                  {buttonText}
                </Link>
              </div>
            )}
          </div>

          {/* Image */}
          <div className="flex-1 w-full max-w-lg lg:max-w-none">
            <div className="relative aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl border border-white">
              <img
                src={settings.image_url || '/placeholder.png'}
                alt={title}
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
