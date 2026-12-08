'use client';

/**
 * ProductViewer3D — an interactive three.js presentation of a single product.
 *
 * The garment image is mapped onto the front face of a thin graphite-edged
 * "box", which tilts towards the cursor and idles gently. Lighting is generated
 * locally with drei <Lightformer>s, and the image is preloaded in JS so we can
 * fall back to a plain CSS-3D card if WebGL or the asset is unavailable.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { isWebGLAvailable, prefersReducedMotion } from '@/lib/webgl';

interface ProductViewer3DProps {
  src: string;
  alt: string;
  className?: string;
}

type Status = 'loading' | 'ready' | 'failed';

function CardMesh({
  src,
  pointer,
  reduced,
}: {
  src: string;
  pointer: React.MutableRefObject<THREE.Vector2>;
  reduced: boolean;
}) {
  const texture = useTexture(src);
  const group = useRef<THREE.Group>(null);

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
  }, [texture]);

  // Box material order: +x, -x, +y, -y, +z (front), -z (back)
  const materials = useMemo(() => {
    const edge = () =>
      new THREE.MeshStandardMaterial({ color: '#2b2b31', metalness: 0.9, roughness: 0.32 });
    return [
      edge(),
      edge(),
      edge(),
      edge(),
      new THREE.MeshStandardMaterial({ map: texture, roughness: 0.65, metalness: 0.05 }),
      new THREE.MeshStandardMaterial({ color: '#141418', metalness: 0.4, roughness: 0.6 }),
    ];
  }, [texture]);

  useEffect(
    () => () => {
      materials.forEach((material) => material.dispose());
    },
    [materials]
  );

  useFrame((state, delta) => {
    if (reduced || !group.current) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    const targetY = pointer.current.x * 0.75 + Math.sin(t * 0.3) * 0.2;
    const targetX = -pointer.current.y * 0.45 + Math.sin(t * 0.45) * 0.05;

    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetY, 4, dt);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetX, 4, dt);
    group.current.position.y = Math.sin(t * 0.8) * 0.07;
  });

  return (
    <group ref={group}>
      <mesh material={materials}>
        <boxGeometry args={[2.4, 3, 0.16]} />
      </mesh>
    </group>
  );
}

/** Static CSS-3D card used when WebGL or the image is unavailable. */
function FallbackCard({ src, alt }: { src: string; alt: string }) {
  return (
    <div
      className="flex h-full w-full items-center justify-center"
      style={{ perspective: '1000px' }}
    >
      <div
        className="group relative aspect-[4/5] w-[62%] max-w-[320px] transition-transform duration-500"
        style={{ transform: 'rotateY(-14deg) rotateX(3deg)', transformStyle: 'preserve-3d' }}
      >
        <div
          className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary-400/40 to-accent-500/30"
          style={{ transform: 'translateZ(-16px)' }}
        />
        <img
          src={src}
          alt={alt}
          className="relative h-full w-full rounded-2xl object-cover shadow-2xl ring-1 ring-primary-300/40"
        />
      </div>
    </div>
  );
}

function Placeholder() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="aspect-[4/5] w-[62%] max-w-[320px] animate-pulse rounded-2xl bg-neutral-200/70" />
    </div>
  );
}

export default function ProductViewer3D({ src, alt, className }: ProductViewer3DProps) {
  const wrapper = useRef<HTMLDivElement>(null);
  const pointer = useRef(new THREE.Vector2(0, 0));
  const [status, setStatus] = useState<Status>('loading');
  const [supported, setSupported] = useState<boolean | null>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setSupported(isWebGLAvailable());
    setReduced(prefersReducedMotion());
  }, []);

  // Preload so we can choose between the WebGL scene and a plain card.
  useEffect(() => {
    let cancelled = false;
    const image = new Image();
    image.onload = () => !cancelled && setStatus('ready');
    image.onerror = () => !cancelled && setStatus('failed');
    image.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  useEffect(() => {
    const element = wrapper.current;
    if (!element) return;

    const onMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      pointer.current.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -(((event.clientY - rect.top) / rect.height) * 2 - 1)
      );
    };
    const onLeave = () => pointer.current.set(0, 0);

    element.addEventListener('pointermove', onMove, { passive: true });
    element.addEventListener('pointerleave', onLeave);
    return () => {
      element.removeEventListener('pointermove', onMove);
      element.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const showScene = supported === true && status === 'ready';
  const showFallback = supported === false || status === 'failed';

  return (
    <div
      ref={wrapper}
      className={`relative overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_50%_35%,rgba(198,242,60,0.16)_0%,rgba(9,9,11,0)_65%)] ${className ?? ''}`}
      role="img"
      aria-label={alt}
    >
      {showScene ? (
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 0, 5.6], fov: 36 }}
          gl={{ antialias: true, alpha: true }}
          frameloop={reduced ? 'demand' : 'always'}
        >
          <ambientLight intensity={0.5} />
          <directionalLight position={[3, 5, 5]} intensity={1.6} color="#fff1de" />
          <directionalLight position={[-4, -1, -3]} intensity={0.9} color="#6366f1" />

          <Environment resolution={256}>
            <Lightformer form="rect" intensity={3} position={[0, 5, -7]} scale={[10, 7, 1]} color="#fff6e8" />
            <Lightformer form="circle" intensity={2.4} position={[-5, 2, 3]} scale={5} color="#f2dcb4" />
            <Lightformer form="circle" intensity={1.8} position={[5, -1, 3]} scale={4} color="#6366f1" />
          </Environment>

          <CardMesh src={src} pointer={pointer} reduced={reduced} />
          <ContactShadows
            position={[0, -1.9, 0]}
            opacity={0.45}
            scale={9}
            blur={2.8}
            far={4}
            color="#000000"
          />
        </Canvas>
      ) : showFallback ? (
        <FallbackCard src={src} alt={alt} />
      ) : (
        <Placeholder />
      )}

      {/* Marks the scene as an interactive 3D render */}
      {showScene && (
        <span className="pointer-events-none absolute top-4 left-4 rounded-full border border-white/20 bg-black/30 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/70 backdrop-blur-sm">
          3D
        </span>
      )}
    </div>
  );
}
