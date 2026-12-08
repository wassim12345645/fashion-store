/**
 * Small helpers used to decide whether it is safe to mount a WebGL (three.js)
 * scene on the current device, and whether the user asked for less motion.
 *
 * Both checks are client-only, so they must be called from inside an effect
 * (or behind a `mounted` guard) to stay hydration-safe.
 */

let cachedWebGL: boolean | null = null;

export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  if (cachedWebGL !== null) return cachedWebGL;

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    cachedWebGL = !!gl;
  } catch {
    cachedWebGL = false;
  }

  // Release the probing context immediately.
  return cachedWebGL;
}

let cachedReducedMotion: boolean | null = null;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  if (cachedReducedMotion !== null) return cachedReducedMotion;

  cachedReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return cachedReducedMotion;
}
