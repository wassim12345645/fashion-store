'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useLanguageStore } from '@/store/useLanguageStore';
import { getDictionary } from '@/dictionaries';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { isWebGLAvailable } from '@/lib/webgl';
import type { HeroGarment } from '@/components/three/HeroScene';

// The WebGL scene is loaded client-side only, so the hero still renders its
// gradient fallback on the server and on devices without WebGL.
const HeroScene = dynamic(() => import('@/components/three/HeroScene'), {
  ssr: false,
  loading: () => null,
});

interface Hero3DProps {
  /** Optional copy overrides (from /admin/builder); falls back to the dictionary. */
  title?: string;
  subtitle?: string;
}

export const Hero3D = ({ title, subtitle }: Hero3DProps) => {
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    setMounted(true);
    setWebglReady(isWebGLAvailable());
  }, []);

  // SSR-safe language fallback (default to 'ar' for SSR)
  const currentLanguage = mounted ? language : 'ar';
  const dictionary = getDictionary(currentLanguage);

  // Each language region of the shop leads with a different staple on the
  // rack: baggy jeans for Arabic, the black hoodie for English, the original
  // bone hoodie for French.
  const garment: HeroGarment =
    currentLanguage === 'ar' ? 'jeans' : currentLanguage === 'en' ? 'hoodie-black' : 'hoodie-bone';

  // The non-WebGL fallback cards mirror whatever is on the rack above.
  const fallbackSources =
    currentLanguage === 'ar'
      ? [
          '/images/photos/denim-jeans-008.jpg',
          '/images/photos/hoodie-020.jpg',
          '/images/photos/bomber-jacket-017.jpg',
        ]
      : currentLanguage === 'en'
      ? [
          '/images/photos/hoodie-020.jpg',
          '/images/photos/denim-jeans-008.jpg',
          '/images/photos/bomber-jacket-017.jpg',
        ]
      : [
          '/images/photos/hoodie-020.jpg',
          '/images/photos/bomber-jacket-017.jpg',
          '/images/photos/denim-jeans-008.jpg',
        ];
  const fallbackRotations = [-8, 0, 8];
  const fallbackOffsets = [-14, 0, 14];

  return (
    <section className="relative flex min-h-[92vh] items-start justify-center overflow-hidden bg-neutral-900">
      {/* Backdrop: gradient mesh + faint grid, always on behind the scene. */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">

        {/* Gradient Mesh Background - Streetwear Palette */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_15%,rgba(198,242,60,0.13)_0%,transparent_50%),radial-gradient(ellipse_at_85%_85%,rgba(99,102,241,0.15)_0%,transparent_50%),radial-gradient(ellipse_at_50%_50%,rgba(198,242,60,0.05)_0%,transparent_60%),radial-gradient(ellipse_at_30%_70%,rgba(99,102,241,0.1)_0%,transparent_40%)]" />
        
        {/* Subtle Grid Pattern Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:80px_80px]" />
      </div>

      {/* Real WebGL scene — centred stage across the lower portion of the
          hero, behind the centred copy above it. */}
      {mounted && webglReady && (
        <div className="absolute inset-x-0 bottom-0 top-[34%] z-[1] sm:top-[32%]">
          <HeroScene className="h-full w-full" garment={garment} />
        </div>
      )}

      {/* Scrim: keeps the copy on solid ground while the scene shows
          through the lower stage. */}
      <div
        className="absolute inset-0 z-[2] bg-[linear-gradient(180deg,rgba(9,9,11,0.95)_0%,rgba(9,9,11,0.72)_30%,rgba(9,9,11,0.18)_52%,rgba(9,9,11,0.42)_100%)]"
        aria-hidden="true"
      />

      {/* 3D Perspective Container */}
      <div className="relative z-10 container-custom mx-auto max-w-7xl px-4 pt-14 pb-16 lg:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="flex flex-col items-center text-center"
        >
          {/* Main Title with 3D Effect */}
          <motion.h1
            className="text-balance text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-bold text-white mb-6 tracking-tight"
            initial={{ opacity: 0, y: 30, rotateX: -15 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 1.2, delay: 0.3, ease: 'easeOut' }}
            style={{
              textShadow: `
                0 1px 0 rgba(255,255,255,0.1),
                0 2px 0 rgba(255,255,255,0.08),
                0 4px 0 rgba(255,255,255,0.06),
                0 8px 0 rgba(198,242,60,0.14),
                0 16px 20px rgba(0,0,0,0.35),
                0 32px 40px rgba(0,0,0,0.25)
              `
            }}
          >
            {title || dictionary.home.hero_title}
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            className="mx-auto max-w-xl text-base text-neutral-300 mb-10 font-light leading-relaxed sm:text-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.6, ease: 'easeOut' }}
          >
            {subtitle || dictionary.home.hero_subtitle}
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            className="flex flex-row flex-wrap justify-center gap-3 sm:gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.9, ease: 'easeOut' }}
          >
            <Link
              href="/products"
              className="group px-8 py-4 bg-primary-500 text-neutral-950 rounded-xl font-medium text-lg hover:bg-primary-400 transition-all duration-300 shadow-xl shadow-primary-500/30 hover:shadow-primary-500/50 hover:scale-105"
            >
              {dictionary.common.shop_now}
              <svg className={cn('ms-2 w-5 h-5 inline-block transition-transform', currentLanguage === 'ar' ? 'group-hover:-translate-x-1' : 'group-hover:translate-x-1')} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
            <Link
              href="/collections"
              className="px-8 py-4 bg-white/10 text-white rounded-xl font-medium text-lg border border-white/20 hover:bg-white/20 transition-all duration-300 backdrop-blur-sm hover:scale-105"
            >
              {dictionary.common.collections}
            </Link>
          </motion.div>
        </motion.div>

        {/* Non-WebGL fallback: catalogue photos in-flow under the copy, so
            they frame the hero instead of overlapping it. */}
        {!webglReady && (
          <motion.div
            className="mt-14 flex justify-center gap-3 px-2 sm:gap-5"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.1, ease: 'easeOut' }}
          >
            {fallbackSources.map((src, index) => (
              <motion.div
                key={src}
                className="h-44 w-32 overflow-hidden rounded-2xl border border-white/15 shadow-2xl shadow-black/50 sm:h-60 sm:w-44"
                initial={{ opacity: 0, x: fallbackOffsets[index], rotate: fallbackRotations[index] }}
                animate={{
                  opacity: 1,
                  x: fallbackOffsets[index],
                  rotate: fallbackRotations[index],
                  y: [0, index % 2 === 0 ? -8 : -12, 0],
                }}
                transition={{
                  opacity: { duration: 0.7, delay: 1.1 + index * 0.15 },
                  x: { duration: 0.7, delay: 1.1 + index * 0.15 },
                  rotate: { duration: 0.7, delay: 1.1 + index * 0.15 },
                  y: { duration: 5 + index * 0.6, repeat: Infinity, ease: 'easeInOut', delay: index * 0.6 },
                }}
              >
                <img
                  src={src}
                  alt=""
                  className="h-full w-full object-cover"
                  aria-hidden="true"
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Scroll Indicator */}
      <motion.div
        className="absolute bottom-6 end-6 z-10 flex flex-col items-center gap-2 text-neutral-400"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.5, ease: 'easeOut' }}
      >
        <p className="text-xs font-medium uppercase tracking-wider">{dictionary.home.scroll_down}</p>
        <motion.div
          className="w-6 h-10 border-2 border-neutral-400/50 rounded-full flex justify-center pt-2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <motion.div
            className="w-1.5 h-1.5 bg-neutral-400 rounded-full"
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.div>
      </motion.div>
    </section>
  );
};
