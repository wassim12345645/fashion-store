'use client';

import { motion, useScroll, useTransform, MotionValue, HTMLMotionProps } from 'framer-motion';
import { useRef } from 'react';
import * as React from 'react';
import { cn } from '@/lib/utils';

interface Section3DProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  backgroundType?: 'none' | 'mesh' | 'particles' | 'shapes';
  parallaxDepth?: number;
}

export const Section3D = ({ 
  children, 
  className, 
  id, 
  backgroundType = 'none',
  parallaxDepth = 0 
}: Section3DProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll({ target: ref, offset: ['start end', 'end start'] });

  // Parallax transforms for background elements
  const yTransform = useTransform(scrollY, [0, 1], [`${parallaxDepth * 100}px`, `${-parallaxDepth * 100}px`]);
  const rotateTransform = useTransform(scrollY, [0, 1], [`${parallaxDepth * 5}deg`, `${-parallaxDepth * 5}deg`]);
  const scaleTransform = useTransform(scrollY, [0, 1], [1 + parallaxDepth * 0.1, 1 - parallaxDepth * 0.1]);

  // Generate floating shapes for background
  const shapes = [
    { id: 1, size: 300, x: 5, y: 10, rotation: 45, speed: 0.3 },
    { id: 2, size: 200, x: 85, y: 20, rotation: -30, speed: 0.5 },
    { id: 3, size: 150, x: 15, y: 75, rotation: 60, speed: 0.4 },
    { id: 4, size: 250, x: 75, y: 80, rotation: -45, speed: 0.2 },
    { id: 5, size: 100, x: 50, y: 5, rotation: 90, speed: 0.6 },
    { id: 6, size: 180, x: 90, y: 60, rotation: -60, speed: 0.35 },
  ];

  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    speed: Math.random() * 0.5 + 0.2,
    opacity: Math.random() * 0.4 + 0.1,
  }));

  return (
    <motion.section
      ref={ref}
      id={id}
      className={cn('relative overflow-hidden', className)}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
    >
      {/* 3D Background Effects */}
      {backgroundType !== 'none' && (
        <div 
          className="absolute inset-0 pointer-events-none -z-10" 
          aria-hidden="true"
          style={{ transformStyle: 'preserve-3d', perspective: 1000 }}
        >
          {/* Mesh Gradients */}
          {(backgroundType === 'mesh' || backgroundType === 'shapes') && (
            <div 
              className="absolute inset-0" 
              style={{ 
                transformStyle: 'preserve-3d',
                transform: `translateZ(-100px) scale(1.2)`,
              }}
            >
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,rgba(146,214,28,0.08)_0%,transparent_50%),radial-gradient(ellipse_at_80%_80%,rgba(146,214,28,0.05)_0%,transparent_50%)]" 
                style={{ transform: 'translateZ(-50px)' }}
              />
              <motion.div
                className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(146,214,28,0.06)_0%,transparent_70%)]"
                style={{ transform: 'translateZ(-20px)', transformStyle: 'preserve-3d' }}
                animate={{
                  scale: [1, 1.02, 1],
                  rotate: [0, 2, 0],
                }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              />
            </div>
          )}

          {/* Floating Geometric Shapes */}
          {backgroundType === 'shapes' && (
            <>
              {shapes.map((shape) => (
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
                    x: [0, `${Math.sin(shape.speed * 100) * 30}px`, 0],
                    y: [0, `${Math.cos(shape.speed * 100) * 20}px`, 0],
                    scale: [1, 1.05, 1],
                    borderRadius: [
                      '30% 70% 70% 30% / 30% 30% 70% 70%',
                      '70% 30% 30% 70% / 70% 70% 30% 30%',
                      '30% 70% 70% 30% / 30% 30% 70% 70%',
                    ],
                  }}
                  transition={{
                    duration: 20 / shape.speed,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                />
              ))}
            </>
          )}

          {/* Floating Particles */}
          {(backgroundType === 'particles' || backgroundType === 'shapes') && (
            <>
              {particles.map((particle) => (
                <motion.div
                  key={particle.id}
                  className="absolute bg-primary-400/30 rounded-full"
                  style={{
                    width: particle.size,
                    height: particle.size,
                    left: `${particle.x}%`,
                    top: `${particle.y}%`,
                    transformStyle: 'preserve-3d',
                    transformOrigin: 'center',
                  }}
                  animate={{
                    y: [0, -100 * particle.speed, 0],
                    x: [0, `${Math.sin(particle.speed * 50) * 40}px`, 0],
                    opacity: [particle.opacity, particle.opacity * 2, particle.opacity],
                    scale: [1, 1.5, 1],
                  }}
                  transition={{
                    duration: 15 / particle.speed,
                    delay: Math.random() * 5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              ))}
            </>
          )}

          {/* Parallax Background Layer */}
          {parallaxDepth > 0 && (
            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-primary-500/5 via-transparent to-transparent"
              style={{ 
                transformStyle: 'preserve-3d', 
                transformOrigin: 'center center',
                transform: 'translateZ(-200px) scale(1.5)',
                y: yTransform,
                rotateX: rotateTransform,
                rotateY: rotateTransform,
                scale: scaleTransform,
              }}
            />
          )}
        </div>
      )}

      {/* Content with 3D perspective */}
      <div 
        className="relative z-10" 
        style={{ 
          transformStyle: 'preserve-3d',
          perspective: 1000,
        }}
      >
        {children}
      </div>
    </motion.section>
  );
};

// Reusable 3D Container for cards/grids
interface Container3DProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  perspective?: number;
}

export const Container3D = ({ 
  children, 
  className, 
  stagger = 0.1,
  perspective = 1000 
}: Container3DProps) => {
  return (
    <motion.div
      className={cn('grid', className)}
      style={{ 
        transformStyle: 'preserve-3d', 
        perspective,
      }}
      initial="hidden"
      animate="show"
      variants={{
        hidden: { opacity: 0 },
        show: {
          opacity: 1,
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
    >
      {React.Children.map(children, (child, index) => 
        React.isValidElement(child) ? (
          React.cloneElement(child as React.ReactElement<any>, {
            variants: {
              hidden: { opacity: 0, y: 30, rotateX: -10 },
              show: { 
                opacity: 1, 
                y: 0, 
                rotateX: 0,
                transition: { duration: 0.5, ease: 'easeOut' },
              },
            },
          })
        ) : child
      )}
    </motion.div>
  );
};

// 3D Card Wrapper
interface Card3DProps {
  children: React.ReactNode;
  className?: string;
  hoverRotate?: number;
  hoverScale?: number;
  hoverLift?: number;
}

export const Card3D = ({ 
  children, 
  className, 
  hoverRotate = 5, 
  hoverScale = 1.02,
  hoverLift = -8 
}: Card3DProps) => {
  return (
    <motion.div
      className={cn('group', className)}
      style={{ transformStyle: 'preserve-3d', perspective: 1000 }}
      whileHover={{
        y: hoverLift,
        rotateX: hoverRotate,
        rotateY: 0,
        scale: hoverScale,
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        transition: { duration: 0.3, ease: 'easeOut' },
      }}
      whileTap={{ scale: 0.98, y: hoverLift / 2 }}
    >
      {children}
    </motion.div>
  );
};

// 3D Text with depth effect
interface Text3DProps {
  children: React.ReactNode;
  className?: string;
  depth?: number;
  color?: string;
  hoverEffect?: boolean;
}

export const Text3D = ({ 
  children, 
  className, 
  depth = 20,
  color = 'transparent',
  hoverEffect = true 
}: Text3DProps) => {
  const textShadow = Array.from({ length: depth }, (_, i) => 
    `${i + 1}px ${i + 1}px 0 rgba(206, 122, 93, ${0.05 * (1 - i / depth)})`
  ).join(', ');

  return (
    <motion.span
      className={cn('inline-block', className)}
      style={{
        backgroundClip: 'text',
        WebkitBackgroundClip: 'text',
        color: color === 'transparent' ? 'transparent' : color,
        textShadow: color === 'transparent' ? textShadow : undefined,
        transformStyle: 'preserve-3d',
      }}
      whileHover={hoverEffect ? {
        textShadow: Array.from({ length: depth * 1.5 }, (_, i) => 
          `${i + 1}px ${i + 1}px 0 rgba(206, 122, 93, ${0.08 * (1 - i / (depth * 1.5))})`
        ).join(', '),
        transform: 'translateZ(20px)',
        transition: { duration: 0.3 },
      } : undefined}
    >
      {children}
    </motion.span>
  );
};

// 3D Button with press effect
interface Button3DProps extends HTMLMotionProps<'button'> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  depth?: number;
}

export const Button3D = ({ 
  children, 
  className, 
  variant = 'primary',
  depth = 4,
  ...props 
}: Button3DProps) => {
  const baseStyles = 'relative overflow-hidden px-8 py-3 rounded-xl font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2';
  
  const variants = {
    primary: `${baseStyles} bg-primary-600 text-white shadow-[0_${depth}px_0_rgba(146,214,28,0.4),0_${depth*2}px_${depth*3}px_rgba(146,214,28,0.3)] hover:shadow-[0_${depth+4}px_0_rgba(146,214,28,0.5),0_${depth*3}px_${depth*4}px_rgba(146,214,28,0.4)] focus:ring-primary-500 focus:ring-offset-neutral-900`,
    secondary: `${baseStyles} bg-neutral-100 text-neutral-900 shadow-[0_${depth}px_0_rgba(0,0,0,0.1),0_${depth*2}px_${depth*3}px_rgba(0,0,0,0.1)] hover:shadow-[0_${depth+4}px_0_rgba(0,0,0,0.15),0_${depth*3}px_${depth*4}px_rgba(0,0,0,0.15)] focus:ring-neutral-500`,
    outline: `${baseStyles} border-2 border-primary-600 text-primary-600 bg-transparent hover:bg-primary-50 shadow-[0_${depth}px_0_rgba(146,214,28,0.2)] hover:shadow-[0_${depth+4}px_0_rgba(146,214,28,0.3),0_${depth*3}px_${depth*4}px_rgba(146,214,28,0.2)] focus:ring-primary-500`,
    ghost: `${baseStyles} text-primary-600 hover:bg-primary-50 shadow-none focus:ring-primary-500`,
  };

  return (
    <motion.button
      className={cn(variants[variant], className)}
      whileHover={{ 
        y: -depth / 2,
        scale: 1.02,
        rotateX: 3,
        boxShadow: variant === 'primary' 
          ? `0 ${depth + 8}px 0 rgba(146,214,28,0.5), 0 ${depth * 4}px ${depth * 5}px rgba(146,214,28,0.4)`
          : `0 ${depth + 8}px 0 rgba(0,0,0,0.15), 0 ${depth * 4}px ${depth * 5}px rgba(0,0,0,0.15)`,
        transition: { duration: 0.2 },
      }}
      whileTap={{ 
        y: depth / 2,
        scale: 0.98,
        rotateX: -3,
        boxShadow: variant === 'primary'
          ? `0 2px 0 rgba(146,214,28,0.4), 0 4px 10px rgba(146,214,28,0.3)`
          : `0 2px 0 rgba(0,0,0,0.1), 0 4px 10px rgba(0,0,0,0.1)`,
        transition: { duration: 0.1 },
      }}
      {...props}
    >
      <span className="relative z-10" style={{ transformStyle: 'preserve-3d', transformOrigin: 'center' }}>
        {children}
      </span>
      {/* 3D Depth Layers */}
      {Array.from({ length: depth }).map((_, i) => (
        <div
          key={i}
          className="absolute inset-0"
          style={{
            background: variant === 'primary' 
              ? 'linear-gradient(135deg, rgba(146,214,28,0.1) 0%, rgba(146,214,28,0.05) 100%)'
              : 'rgba(0,0,0,0.02)',
            transform: `translateZ(-${i + 1}px)`,
            transformStyle: 'preserve-3d',
            borderRadius: 'inherit',
          }}
        />
      ))}
    </motion.button>
  );
};