'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import type { Language } from '@/types/types';
import type { HeroBannerSection } from '@/types/builder';

interface HeroBannerProps {
  section: HeroBannerSection;
  language: Language;
}

export const HeroBanner = ({ section, language }: HeroBannerProps) => {
  const { settings } = section;

  const title =
    language === 'ar'
      ? settings.title_ar
      : language === 'fr'
      ? settings.title_fr
      : settings.title_en;

  const subtitle =
    language === 'ar'
      ? settings.subtitle_ar
      : language === 'fr'
      ? settings.subtitle_fr
      : settings.subtitle_en;

  const cta_text =
    language === 'ar'
      ? settings.cta_text_ar
      : language === 'fr'
      ? settings.cta_text_fr
      : settings.cta_text_en;

  const text_align = settings.text_align || 'center';

  // Floating geometric shapes
  const floatingShapes = [
    { id: 1, size: 200, x: 5, y: 10, rotation: 45, duration: 20 },
    { id: 2, size: 150, x: 85, y: 15, rotation: -30, duration: 15 },
    { id: 3, size: 120, x: 15, y: 75, rotation: 60, duration: 25 },
    { id: 4, size: 180, x: 75, y: 80, rotation: -45, duration: 18 },
    { id: 5, size: 80, x: 50, y: 5, rotation: 90, duration: 12 },
    { id: 6, size: 100, x: 90, y: 60, rotation: -60, duration: 22 },
  ];

  // Floating particles
  const particles = Array.from({ length: 25 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    duration: Math.random() * 10 + 8,
    opacity: Math.random() * 0.3 + 0.1,
  }));

  return (
    <section className="relative py-24 md:py-32 bg-neutral-50 overflow-hidden">
      {/* 3D Background Effects */}
      <div className="absolute inset-0 pointer-events-none -z-10" aria-hidden="true" style={{ transformStyle: 'preserve-3d', perspective: 1000 }}>
        {/* Gradient Mesh Background */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,rgba(146,214,28,0.08)_0%,transparent_50%),radial-gradient(ellipse_at_80%_80%,rgba(146,214,28,0.05)_0%,transparent_50%),radial-gradient(ellipse_at_50%_50%,rgba(146,214,28,0.04)_0%,transparent_70%)]" 
          style={{ transform: 'translateZ(-100px) scale(1.3)' }}
        />

        {/* Floating Geometric Shapes */}
        {floatingShapes.map((shape) => (
          <motion.div
            key={shape.id}
            className="absolute border border-primary-500/10 rounded-[30%_70%_70%_30%/30%_30%_70%_70%]"
            style={{
              width: shape.size,
              height: shape.size,
              left: `${shape.x}%`,
              top: `${shape.y}%`,
              transformStyle: 'preserve-3d',
              transformOrigin: 'center',
            }}
            animate={{
              rotate: [shape.rotation, shape.rotation + 360],
              x: [0, `${Math.sin(shape.duration * 0.1) * 40}px`, 0],
              y: [0, `${Math.cos(shape.duration * 0.1) * 30}px`, 0],
              scale: [1, 1.08, 1],
              borderRadius: [
                '30% 70% 70% 30% / 30% 30% 70% 70%',
                '70% 30% 30% 70% / 70% 70% 30% 30%',
                '30% 70% 70% 30% / 30% 30% 70% 70%',
              ],
            }}
            transition={{
              duration: 20 / (shape.duration / 10),
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        ))}

        {/* Floating Particles */}
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute bg-primary-400/20 rounded-full"
            style={{
              width: particle.size,
              height: particle.size,
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              transformStyle: 'preserve-3d',
              transformOrigin: 'center',
            }}
            animate={{
              y: [0, -120, 0],
              x: [0, `${Math.sin(particle.duration * 0.5) * 50}px`, 0],
              opacity: [particle.opacity, particle.opacity * 2, particle.opacity],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 15 / (particle.duration / 10),
              delay: Math.random() * 5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}

        {/* Subtle parallax layer */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-primary-500/3 via-transparent to-transparent"
          style={{ 
            transformStyle: 'preserve-3d', 
            transformOrigin: 'center center',
            transform: 'translateZ(-200px) scale(1.5)',
          }}
          animate={{
            x: [0, 30, 0],
            y: [0, 20, 0],
            rotate: [0, 2, 0],
          }}
          transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
        />
      </div>

      <motion.div
        className="container-custom max-w-7xl mx-auto relative z-10"
        style={{ transformStyle: 'preserve-3d', perspective: 1000 }}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        <motion.div
          className={`text-center ${text_align}`}
          style={{ transformStyle: 'preserve-3d' }}
          initial={{ opacity: 0, rotateX: -10 }}
          animate={{ opacity: 1, rotateX: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: 'easeOut' }}
        >
          <motion.h1
            className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold text-neutral-900 mb-6 leading-tight"
            initial={{ opacity: 0, y: 40, rotateX: 20 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: 'easeOut' }}
            style={{
              textShadow: `
                0 1px 0 rgba(146,214,28,0.08),
                0 2px 0 rgba(146,214,28,0.08),
                0 4px 0 rgba(146,214,28,0.08),
                0 8px 0 rgba(146,214,28,0.08),
                0 16px 0 rgba(146,214,28,0.08),
                0 24px 30px rgba(0,0,0,0.1)
              `,
            }}
          >
            {title}
          </motion.h1>
          
          {subtitle && (
            <motion.p
              className="text-2xl sm:text-lg text-neutral-600 max-w-2xl mx-auto mb-10 font-light leading-relaxed"
              initial={{ opacity: 0, y: 30, rotateX: 15 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ duration: 0.8, delay: 0.6, ease: 'easeOut' }}
            >
              {subtitle}
            </motion.p>
          )}
          
          {cta_text && settings.cta_url && (
            <motion.div
              className="inline-flex items-center gap-3 px-8 py-4 bg-neutral-900 rounded-full text-white text-sm font-medium tracking-wide shadow-lg"
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.8, type: 'spring', stiffness: 100 }}
              whileHover={{ 
                scale: 1.05,
                y: -4,
                boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
                rotateX: 5,
              }}
              whileTap={{ scale: 0.95 }}
              style={{ transformStyle: 'preserve-3d', transformOrigin: 'center' }}
            >
              <Link 
                href={settings.cta_url} 
                className="hover:underline relative z-10"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {cta_text}
              </Link>
              {/* 3D Depth Layers */}
              {Array.from({ length: 4 }).map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: 'rgba(146,214,28,0.05)',
                    transform: `translateZ(-${i + 1}px)`,
                    transformStyle: 'preserve-3d',
                    borderRadius: 'inherit',
                  }}
                />
              ))}
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </section>
  );
};
