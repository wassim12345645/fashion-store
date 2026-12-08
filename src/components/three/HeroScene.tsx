'use client';

/**
 * HeroScene — the real WebGL backdrop behind the storefront hero.
 *
 * The centrepiece changes with the storefront language, because each language
 * region of the shop leads with a different staple:
 *
 *   ar → a pair of baggy indigo jeans hanging from a clip hanger
 *   en → the same hoodie cut in black
 *   fr → the original bone hoodie
 *
 * Both garments are built from real pattern pieces: extruded silhouettes with
 * a bevelled front face, separate waistband / pocket / rib components,
 * amber topstitching laid on as tube geometry, metal rivets and eyelets, and
 * procedurally generated fabric + denim twill textures (canvas-drawn at runtime,
 * so nothing is fetched from a CDN). Lighting is a three-point studio rig plus
 * locally rendered drei <Lightformer>s and a ContactShadows floor.
 *
 * The scene is always mounted with `ssr: false` (see Hero3D) and only after
 * `isWebGLAvailable()` returns true, so it never runs on the server.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { prefersReducedMotion } from '@/lib/webgl';

/* Streetwear palette ------------------------------------------------------ */
const BONE = '#e9e5db'; // garment body
const BONE_RIB = '#d6d1c4'; // cuffs + hem
const BONE_POCKET = '#cfc8b7'; // kangaroo pocket
const HOOD_OPEN = '#141418'; // inside the hood
const VOLT = '#c6f23c'; // brand accent — drawstrings, particles, print
const INDIGO = '#6366f1'; // denim accent — fill light, shell
const GRAPHITE = '#767d87'; // rack uprights
const CHROME = '#c9ced6'; // rail, hook, hanger
const STITCH = '#a06a33'; // amber denim topstitch
const COPPER = '#b87333'; // rivets + tack button

/** Which garment the hero hangs on the rack, per language region. */
export type HeroGarment = 'hoodie-bone' | 'hoodie-black' | 'jeans';

interface HoodieColorway {
  body: string;
  rib: string;
  pocket: string;
  hoodOpen: string;
  sheenColor: string;
  print: string;
}

const HOODIE_BONE: HoodieColorway = {
  body: BONE,
  rib: BONE_RIB,
  pocket: BONE_POCKET,
  hoodOpen: HOOD_OPEN,
  sheenColor: '#ffffff',
  print: '#17171a',
};

const HOODIE_BLACK: HoodieColorway = {
  body: '#1b1b20',
  rib: '#31313a',
  pocket: '#25252c',
  hoodOpen: '#050507',
  sheenColor: '#aab6c8',
  print: VOLT,
};

/** Where the camera keeps looking, so parallax never loses the subject. */
const LOOK_AT_HOODIE = new THREE.Vector3(0, -0.4, 0);
const LOOK_AT_JEANS = new THREE.Vector3(0, -0.1, 0);

/** Shared pointer in normalised device coordinates (-1 … 1). */
const pointerTarget = new THREE.Vector2(0, 0);

/** Clamp `delta` so a backgrounded tab cannot produce a giant rotation jump. */
const step = (delta: number) => Math.min(delta, 0.05);

interface SceneProps {
  reduced: boolean;
}

/* -------------------------------------------------------------------------- */
/* Procedural textures — drawn on a canvas, never fetched                       */
/* -------------------------------------------------------------------------- */

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return [canvas, canvas.getContext('2d') as CanvasRenderingContext2D];
}

function finishTexture(
  canvas: HTMLCanvasElement,
  options: { srgb?: boolean; repeat?: [number, number]; offset?: [number, number] } = {}
): THREE.Texture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  if (options.srgb) texture.colorSpace = THREE.SRGBColorSpace;
  if (options.repeat) texture.repeat.set(options.repeat[0], options.repeat[1]);
  if (options.offset) texture.offset.set(options.offset[0], options.offset[1]);
  texture.anisotropy = 4;
  return texture;
}

/** Soft cotton-fleece grain, shared by every knit piece. */
let fabricBump: THREE.Texture | null = null;
function getFabricBump(): THREE.Texture {
  if (fabricBump) return fabricBump;
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  // Loop / terry grain: thousands of tiny light and dark flecks.
  for (let i = 0; i < 5200; i++) {
    const shade = 118 + Math.random() * 60;
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 1.6, 1.6);
  }
  // A faint diagonal knit direction keeps it from reading as TV static.
  ctx.strokeStyle = 'rgba(150,150,150,0.28)';
  ctx.lineWidth = 1;
  for (let i = -256; i < 512; i += 5) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
  }
  fabricBump = finishTexture(canvas, { repeat: [0.5, 0.5] });
  return fabricBump;
}

/** Vertical rib knit for cuffs, hem and collar. */
let ribBump: THREE.Texture | null = null;
function getRibBump(): THREE.Texture {
  if (ribBump) return ribBump;
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 8) {
    const gradient = ctx.createLinearGradient(x, 0, x + 8, 0);
    gradient.addColorStop(0, '#5a5a5a');
    gradient.addColorStop(0.5, '#a6a6a6');
    gradient.addColorStop(1, '#5a5a5a');
    ctx.fillStyle = gradient;
    ctx.fillRect(x, 0, 8, 128);
  }
  for (let i = 0; i < 900; i++) {
    const shade = 120 + Math.random() * 40;
    ctx.fillStyle = `rgba(${shade},${shade},${shade},0.5)`;
    ctx.fillRect(Math.random() * 128, Math.random() * 128, 1, 2);
  }
  ribBump = finishTexture(canvas, { repeat: [1, 1] });
  return ribBump;
}

/**
 * Indigo denim: a portrait canvas whose vertical gradient (light at the hip,
 * deep at the hem, a soft knee fade in between) plus whiskering is mapped onto
 * the jeans by world-space UVs — one texture instance spans the whole leg.
 */
let denimMap: THREE.Texture | null = null;
function getDenimMap(): THREE.Texture {
  if (denimMap) return denimMap;
  const [canvas, ctx] = makeCanvas(256, 512);

  const base = ctx.createLinearGradient(0, 0, 0, 512);
  base.addColorStop(0, '#48699b');
  base.addColorStop(0.2, '#3f5e8e');
  base.addColorStop(0.38, '#436396');
  base.addColorStop(0.5, '#45679a'); // knee fade
  base.addColorStop(0.66, '#3c5b8b');
  base.addColorStop(0.84, '#33507f');
  base.addColorStop(1, '#2e4972');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 512);

  // Twill: the 45° diagonal wale that makes denim read as denim. Kept fine
  // and low-contrast so it suggests weave instead of reading as stripes.
  ctx.lineWidth = 1;
  for (let i = -512; i < 512; i += 3) {
    ctx.strokeStyle = i % 6 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(8,18,38,0.07)';
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 512, 512);
    ctx.stroke();
  }

  // Cotton slub: pale flecks where the weft shows through.
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = `rgba(226,236,255,${0.03 + Math.random() * 0.09})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 512, 1.4, 1.4);
  }

  // Whiskering across the hip, the way raw denim creases.
  ctx.strokeStyle = 'rgba(214,230,255,0.055)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const y = 70 + i * 16 + Math.random() * 6;
    ctx.beginPath();
    ctx.moveTo(10, y);
    ctx.quadraticCurveTo(128, y + 16 + Math.random() * 8, 246, y - 4);
    ctx.stroke();
  }

  denimMap = finishTexture(canvas, {
    srgb: true,
    // World UVs: one full texture spans the garment instead of tiling.
    repeat: [1 / 1.6, 1 / 3.1],
    offset: [0.5, 0.5],
  });
  return denimMap;
}

/** Matching twill height field for the denim bump map. */
let denimBump: THREE.Texture | null = null;
function getDenimBump(): THREE.Texture {
  if (denimBump) return denimBump;
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  ctx.lineWidth = 1;
  for (let i = -256; i < 512; i += 3) {
    ctx.strokeStyle = i % 6 === 0 ? '#8f8f8f' : '#727272';
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
  }
  for (let i = 0; i < 3000; i++) {
    const shade = 118 + Math.random() * 74;
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1.5);
  }
  denimBump = finishTexture(canvas, { repeat: [2.5, 5] });
  return denimBump;
}

/** Screen-printed chest graphic, drawn per colourway so it never fetches a font. */
const printCache = new Map<string, THREE.Texture>();
function getPrintTexture(label: string, color: string): THREE.Texture {
  const key = `${label}|${color}`;
  const cached = printCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(512, 256);
  ctx.clearRect(0, 0, 512, 256);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 78px "Arial Black", "Helvetica Neue", Impact, sans-serif';
  const lines = label.split('|');
  lines.forEach((line, index) => {
    ctx.fillText(line, 256, lines.length === 1 ? 116 : 78 + index * 82);
  });
  ctx.fillRect(146, lines.length === 1 ? 176 : 196, 220, 12);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  printCache.set(key, texture);
  return texture;
}

/* -------------------------------------------------------------------------- */
/* Geometry helpers                                                            */
/* -------------------------------------------------------------------------- */

/**
 * The hoodie silhouette: hood, boxy shoulders, sleeves spread out at 45° the
 * way a top is laid flat, and a hem that sags slightly under its own weight.
 * The wide V between each sleeve and the torso is what makes it read as a
 * garment rather than a blob. Traced clockwise from the top of the hood.
 */
function buildHoodieShape(): THREE.Shape {
  const shape = new THREE.Shape();

  shape.moveTo(0, 1.4);
  // Hood, right half
  shape.quadraticCurveTo(0.42, 1.4, 0.47, 1.06);
  // Hood → right shoulder
  shape.quadraticCurveTo(0.58, 0.96, 0.66, 0.86);
  // Right shoulder → wrist, along the outer sleeve edge
  shape.quadraticCurveTo(1.1, 0.62, 1.42, 0.1);
  // Right cuff
  shape.lineTo(1.12, -0.2);
  // Inner sleeve edge, back to the armpit
  shape.quadraticCurveTo(0.86, 0.06, 0.6, 0.3);
  // Right side seam, down to the hem
  shape.lineTo(0.64, -1.16);
  // Hem, with a little sag
  shape.quadraticCurveTo(0, -1.22, -0.64, -1.16);
  // Left side seam, up to the armpit
  shape.lineTo(-0.6, 0.3);
  // Inner sleeve edge, down to the left cuff
  shape.quadraticCurveTo(-0.86, 0.06, -1.12, -0.2);
  // Left cuff
  shape.lineTo(-1.42, 0.1);
  // Left wrist → left shoulder, along the outer sleeve edge
  shape.quadraticCurveTo(-1.1, 0.62, -0.66, 0.86);
  // Left shoulder → hood
  shape.quadraticCurveTo(-0.58, 0.96, -0.47, 1.06);
  // Hood, left half, back to the top
  shape.quadraticCurveTo(-0.42, 1.4, 0, 1.4);

  return shape;
}

/**
 * Baggy jeans, laid flat: high waist, relaxed hip, and legs that stay wide
 * all the way to a slight flare at the hem, with the crotch notch cut in
 * between them. Traced clockwise from the top left of the waistband.
 */
function buildJeansShape(): THREE.Shape {
  const shape = new THREE.Shape();

  shape.moveTo(-0.46, 1.35);
  // Waistband top
  shape.lineTo(0.46, 1.35);
  // Right hip
  shape.quadraticCurveTo(0.52, 1.18, 0.5, 0.95);
  // Right thigh, opening up for the baggy cut
  shape.quadraticCurveTo(0.54, 0.5, 0.56, 0.1);
  // Outer right leg down to the hem
  shape.quadraticCurveTo(0.6, -0.6, 0.64, -1.3);
  // Hem bottom, sagging a touch
  shape.lineTo(0.13, -1.35);
  // Inner right leg, up to the crotch
  shape.quadraticCurveTo(0.1, -0.7, 0.07, -0.15);
  shape.quadraticCurveTo(0.05, 0, 0, 0.15);
  // Inner left leg, back down
  shape.quadraticCurveTo(-0.05, 0, -0.07, -0.15);
  shape.quadraticCurveTo(-0.1, -0.7, -0.13, -1.35);
  // Left hem bottom
  shape.lineTo(-0.64, -1.3);
  // Outer left leg, back up to the waist
  shape.quadraticCurveTo(-0.6, -0.6, -0.56, 0.1);
  shape.quadraticCurveTo(-0.54, 0.5, -0.5, 0.95);
  shape.quadraticCurveTo(-0.52, 1.18, -0.46, 1.35);

  return shape;
}

/** The kangaroo pocket: a trapezoid sewn across the lower front. */
function buildPocketShape(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(-0.44, -1.0);
  shape.lineTo(0.44, -1.0);
  shape.lineTo(0.3, -0.52);
  shape.lineTo(-0.3, -0.52);
  shape.closePath();
  return shape;
}

/** The hood opening as seen head-on — an ellipse across the top of the chest. */
function buildHoodOpeningShape(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.absellipse(0, 0, 0.24, 0.145, 0, Math.PI * 2, false, 0);
  return shape;
}

/**
 * Extrude a garment shape and centre it on the origin, so the front face sits
 * at a predictable z (depth / 2 + bevelThickness) and details can be laid on
 * top of it.
 */
function extrudeCentred(shape: THREE.Shape, depth: number, bevel: number): THREE.ExtrudeGeometry {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel * 0.7,
    bevelSegments: 3,
    curveSegments: 18,
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * A line of topstitching: real tube geometry sitting proud of the fabric, so
 * it catches the key light the way sewn thread does.
 */
function buildStitch(points: Array<[number, number]>, z: number, radius = 0.0045): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y]) => new THREE.Vector3(x, y, z))
  );
  return new THREE.TubeGeometry(curve, Math.max(12, points.length * 8), radius, 6, false);
}

/* -------------------------------------------------------------------------- */
/* The hoodie                                                                  */
/* -------------------------------------------------------------------------- */

interface HoodieProps {
  colorway: HoodieColorway;
}

/** The hoodie: extruded body plus pocket, hood lining, ribbing and print. */
function Hoodie({ colorway }: HoodieProps) {
  const body = useMemo(() => extrudeCentred(buildHoodieShape(), 0.5, 0.05), []);
  const pocket = useMemo(() => extrudeCentred(buildPocketShape(), 0.05, 0.015), []);
  const hood = useMemo(() => extrudeCentred(buildHoodOpeningShape(), 0.02, 0.008), []);
  const hoodEdge = useMemo(() => new THREE.TorusGeometry(0.24, 0.032, 10, 44), []);
  const print = useMemo(
    () => new THREE.PlaneGeometry(0.66, 0.33),
    []
  );

  // Topstitching: pocket outline, hem seam and the hood's centre seam.
  const stitches = useMemo(
    () => ({
      pocket: buildStitch(
        [
          [-0.43, -0.99],
          [-0.3, -0.53],
          [0, -0.51],
          [0.3, -0.53],
          [0.43, -0.99],
        ],
        0.322,
        0.005
      ),
      hem: buildStitch(
        [
          [-0.6, -1.05],
          [0, -1.11],
          [0.6, -1.05],
        ],
        0.315,
        0.005
      ),
      hood: buildStitch(
        [
          [-0.4, 1.32],
          [0, 1.38],
          [0.4, 1.32],
        ],
        0.312,
        0.005
      ),
    }),
    []
  );

  const printTexture = useMemo(
    () => getPrintTexture('ELBASNI', colorway.print),
    [colorway.print]
  );

  // The two drawstring cords, bowed the way cord actually hangs.
  const cords = useMemo(
    () =>
      ([-1, 1] as const).map((side) => ({
        side,
        geometry: new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.11, 0.86, 0.318),
            new THREE.Vector3(side * 0.125, 0.72, 0.33),
            new THREE.Vector3(side * 0.1, 0.56, 0.322),
            new THREE.Vector3(side * 0.13, 0.4, 0.316),
          ]),
          24,
          0.017,
          8,
          false
        ),
      })),
    []
  );

  useEffect(
    () => () => {
      body.dispose();
      pocket.dispose();
      hood.dispose();
      hoodEdge.dispose();
      print.dispose();
      Object.values(stitches).forEach((geometry) => geometry.dispose());
      cords.forEach(({ geometry }) => geometry.dispose());
    },
    [body, pocket, hood, hoodEdge, print, stitches, cords]
  );

  const fabricBumpMap = getFabricBump();

  return (
    <group>
      {/* Body */}
      <mesh geometry={body}>
        <meshPhysicalMaterial
          color={colorway.body}
          roughness={0.88}
          metalness={0}
          sheen={0.75}
          sheenRoughness={0.65}
          sheenColor={colorway.sheenColor}
          bumpMap={fabricBumpMap}
          bumpScale={0.03}
          clearcoat={0.05}
          clearcoatRoughness={0.9}
          envMapIntensity={0.85}
        />
      </mesh>

      {/* Screen print across the chest */}
      <mesh geometry={print} position={[0, 0.28, 0.312]}>
        <meshStandardMaterial
          map={printTexture}
          transparent
          roughness={0.95}
          metalness={0}
          depthWrite={false}
        />
      </mesh>

      {/* Kangaroo pocket, sitting proud of the chest */}
      <mesh geometry={pocket} position={[0, 0, 0.29]}>
        <meshPhysicalMaterial
          color={colorway.pocket}
          roughness={0.92}
          metalness={0}
          sheen={0.5}
          sheenRoughness={0.7}
          sheenColor={colorway.sheenColor}
          bumpMap={fabricBumpMap}
          bumpScale={0.025}
        />
      </mesh>

      {/* Pocket / hem / hood topstitching */}
      {Object.values(stitches).map((geometry, index) => (
        <mesh key={index} geometry={geometry}>
          <meshStandardMaterial color={colorway.rib} roughness={0.85} metalness={0} />
        </mesh>
      ))}

      {/* Hood opening — reads as the dark inside of the hood, at the neck */}
      <mesh geometry={hood} position={[0, 0.99, 0.297]}>
        <meshStandardMaterial color={colorway.hoodOpen} roughness={0.95} metalness={0} />
      </mesh>

      {/* Rolled hood edge, so the opening has thickness instead of a hard cut */}
      <mesh geometry={hoodEdge} position={[0, 0.99, 0.3]} scale={[1, 0.62, 1]}>
        <meshPhysicalMaterial
          color={colorway.rib}
          roughness={0.9}
          metalness={0}
          bumpMap={getRibBump()}
          bumpScale={0.02}
          sheen={0.6}
          sheenColor={colorway.sheenColor}
        />
      </mesh>

      {/* Metal eyelets where the drawstrings come through */}
      {[-1, 1].map((side) => (
        <mesh key={`eyelet-${side}`} position={[side * 0.11, 0.86, 0.316]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.03, 0.011, 8, 24]} />
          <meshStandardMaterial color={CHROME} metalness={0.95} roughness={0.25} />
        </mesh>
      ))}

      {/* Drawstrings in the brand volt, with chrome cord tips */}
      {cords.map(({ side, geometry }) => (
        <group key={side}>
          <mesh geometry={geometry}>
            <meshStandardMaterial color={VOLT} roughness={0.6} metalness={0.05} />
          </mesh>
          <mesh position={[side * 0.132, 0.37, 0.316]}>
            <cylinderGeometry args={[0.026, 0.024, 0.06, 12]} />
            <meshStandardMaterial color={CHROME} metalness={0.95} roughness={0.22} />
          </mesh>
        </group>
      ))}

      {/* Ribbed hem — deep enough to wrap the front and back of the garment */}
      <mesh position={[0, -1.1, 0]}>
        <boxGeometry args={[1.32, 0.2, 0.66]} />
        <meshPhysicalMaterial
          color={colorway.rib}
          roughness={0.95}
          metalness={0}
          bumpMap={getRibBump()}
          bumpScale={0.035}
          sheen={0.55}
          sheenColor={colorway.sheenColor}
        />
      </mesh>

      {/* Ribbed cuffs, square to the sleeve angle */}
      <mesh position={[1.27, -0.05, 0]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.44, 0.15, 0.64]} />
        <meshPhysicalMaterial
          color={colorway.rib}
          roughness={0.95}
          metalness={0}
          bumpMap={getRibBump()}
          bumpScale={0.035}
          sheen={0.55}
          sheenColor={colorway.sheenColor}
        />
      </mesh>
      <mesh position={[-1.27, -0.05, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <boxGeometry args={[0.44, 0.15, 0.64]} />
        <meshPhysicalMaterial
          color={colorway.rib}
          roughness={0.95}
          metalness={0}
          bumpMap={getRibBump()}
          bumpScale={0.035}
          sheen={0.55}
          sheenColor={colorway.sheenColor}
        />
      </mesh>

      {/* Hanger stem: drops from the hook into the top of the hood */}
      <mesh position={[0, 1.64, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.48, 12]} />
        <meshStandardMaterial color={CHROME} metalness={0.95} roughness={0.22} />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* The baggy jeans                                                              */
/* -------------------------------------------------------------------------- */

function Jeans() {
  const body = useMemo(() => extrudeCentred(buildJeansShape(), 0.46, 0.05), []);

  // Topstitching: outer seams, inseams, pockets, fly, waistband and hems.
  const stitches = useMemo(
    () => [
      // Outer seams
      buildStitch(
        [
          [0.5, 0.95],
          [0.55, 0.3],
          [0.59, -0.5],
          [0.62, -1.24],
        ],
        0.286
      ),
      buildStitch(
        [
          [-0.5, 0.95],
          [-0.55, 0.3],
          [-0.59, -0.5],
          [-0.62, -1.24],
        ],
        0.286
      ),
      // Inseams
      buildStitch(
        [
          [0.15, -1.3],
          [0.11, -0.7],
          [0.075, -0.18],
        ],
        0.286
      ),
      buildStitch(
        [
          [-0.15, -1.3],
          [-0.11, -0.7],
          [-0.075, -0.18],
        ],
        0.286
      ),
      // Front pocket openings
      buildStitch(
        [
          [0.44, 1.3],
          [0.42, 1.1],
          [0.33, 0.98],
          [0.2, 0.93],
        ],
        0.29,
        0.005
      ),
      buildStitch(
        [
          [-0.44, 1.3],
          [-0.42, 1.1],
          [-0.33, 0.98],
          [-0.2, 0.93],
        ],
        0.29,
        0.005
      ),
      // Fly: the J-stitch plus the shield edge
      buildStitch(
        [
          [0.1, 1.32],
          [0.1, 0.76],
          [0.07, 0.6],
          [0, 0.54],
        ],
        0.29,
        0.005
      ),
      buildStitch(
        [
          [0.05, 1.3],
          [0.05, 0.74],
        ],
        0.29,
        0.005
      ),
      // Waistband stitching
      buildStitch(
        [
          [-0.45, 1.27],
          [0, 1.27],
          [0.45, 1.27],
        ],
        0.312,
        0.005
      ),
      // Hem stitching, both legs
      buildStitch(
        [
          [0.62, -1.24],
          [0.38, -1.27],
          [0.15, -1.29],
        ],
        0.294,
        0.005
      ),
      buildStitch(
        [
          [-0.62, -1.24],
          [-0.38, -1.27],
          [-0.15, -1.29],
        ],
        0.294,
        0.005
      ),
    ],
    []
  );

  const beltLoops = useMemo(
    () => [-0.38, -0.15, 0.15, 0.38],
    []
  );

  useEffect(
    () => () => {
      body.dispose();
      stitches.forEach((geometry) => geometry.dispose());
    },
    [body, stitches]
  );

  const denim = getDenimMap();
  const denimHeight = getDenimBump();

  return (
    <group>
      {/* Legs + seat */}
      <mesh geometry={body}>
        <meshPhysicalMaterial
          map={denim}
          bumpMap={denimHeight}
          bumpScale={0.03}
          color="#ffffff"
          roughness={0.8}
          metalness={0}
          sheen={0.3}
          sheenRoughness={0.85}
          sheenColor="#a8c0e4"
          envMapIntensity={0.75}
        />
      </mesh>

      {/* Waistband, standing proud of the hips */}
      <mesh position={[0, 1.265, 0]}>
        <boxGeometry args={[0.94, 0.17, 0.6]} />
        <meshPhysicalMaterial
          map={denim}
          bumpMap={denimHeight}
          bumpScale={0.03}
          color="#ffffff"
          roughness={0.8}
          metalness={0}
          sheen={0.3}
          sheenRoughness={0.85}
          sheenColor="#a8c0e4"
          envMapIntensity={0.75}
        />
      </mesh>

      {/* Belt loops */}
      {beltLoops.map((x) => (
        <mesh key={x} position={[x, 1.26, 0]}>
          <boxGeometry args={[0.06, 0.18, 0.62]} />
          <meshPhysicalMaterial
            map={denim}
            bumpMap={denimHeight}
            bumpScale={0.03}
            color="#ffffff"
            roughness={0.82}
            metalness={0}
            sheen={0.25}
            sheenColor="#a8c0e4"
          />
        </mesh>
      ))}

      {/* Folded hems */}
      {[-0.385, 0.385].map((x) => (
        <mesh key={x} position={[x, -1.29, 0]}>
          <boxGeometry args={[0.5, 0.1, 0.58]} />
          <meshPhysicalMaterial
            map={denim}
            bumpMap={denimHeight}
            bumpScale={0.03}
            color="#ffffff"
            roughness={0.82}
            metalness={0}
            sheen={0.25}
            sheenColor="#a8c0e4"
          />
        </mesh>
      ))}

      {/* Amber topstitching */}
      {stitches.map((geometry, index) => (
        <mesh key={index} geometry={geometry}>
          <meshStandardMaterial color={STITCH} roughness={0.65} metalness={0.05} />
        </mesh>
      ))}

      {/* Tack button */}
      <mesh position={[0.08, 1.27, 0.315]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.035, 20]} />
        <meshStandardMaterial color={COPPER} metalness={0.9} roughness={0.32} />
      </mesh>

      {/* Rivets at the pocket corners */}
      {[
        [0.44, 1.28],
        [0.2, 0.94],
        [-0.44, 1.28],
        [-0.2, 0.94],
      ].map(([x, y]) => (
        <mesh key={`${x}-${y}`} position={[x, y, 0.298]}>
          <sphereGeometry args={[0.026, 14, 14]} />
          <meshStandardMaterial color={COPPER} metalness={0.9} roughness={0.3} />
        </mesh>
      ))}

      {/* Woven brand tab on the waistband */}
      <mesh position={[0.33, 1.27, 0.312]}>
        <boxGeometry args={[0.07, 0.08, 0.012]} />
        <meshStandardMaterial color={VOLT} roughness={0.7} metalness={0} />
      </mesh>
    </group>
  );
}

/** The clip hanger the jeans hang from: stem, bar and two spring clips. */
function ClipHanger() {
  return (
    <group>
      <mesh position={[0, 1.74, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.48, 12]} />
        <meshStandardMaterial color={CHROME} metalness={0.95} roughness={0.22} />
      </mesh>
      <mesh position={[0, 1.5, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.035, 1.1, 14]} />
        <meshStandardMaterial color={CHROME} metalness={0.95} roughness={0.24} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.44, 1.44, 0]}>
          <mesh>
            <boxGeometry args={[0.09, 0.17, 0.13]} />
            <meshStandardMaterial color={GRAPHITE} metalness={0.85} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.07, 0.04]}>
            <boxGeometry args={[0.1, 0.05, 0.06]} />
            <meshStandardMaterial color={CHROME} metalness={0.95} roughness={0.25} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* The rack                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Static chrome rail, its two graphite uprights, and the ring the hanger hangs
 * from. Deliberately outside the rotating group: a ring in the XY plane would
 * flip edge-on if it spun with the garment.
 */
function GarmentRack() {
  return (
    <group>
      {/* Rail */}
      <mesh position={[0, 2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, 4.4, 16]} />
        <meshStandardMaterial color={CHROME} metalness={0.95} roughness={0.22} />
      </mesh>

      {/* Hook ring, looped over the rail */}
      <mesh position={[0, 2, 0]}>
        <torusGeometry args={[0.13, 0.028, 10, 40]} />
        <meshStandardMaterial color={CHROME} metalness={0.95} roughness={0.25} />
      </mesh>

      {/* Uprights + feet */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 2, -0.395, 0]}>
            <cylinderGeometry args={[0.055, 0.07, 4.79, 12]} />
            <meshStandardMaterial color={GRAPHITE} metalness={0.85} roughness={0.35} />
          </mesh>
          <mesh position={[side * 2, -2.76, 0]}>
            <cylinderGeometry args={[0.24, 0.26, 0.07, 20]} />
            <meshStandardMaterial color={GRAPHITE} metalness={0.85} roughness={0.42} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * The garment: swings gently on its hanger and bobs, the way real clothes do
 * on a rack, while the parallax rig does the rest of the moving.
 */
function HangingGarment({ reduced, garment }: SceneProps & { garment: HeroGarment }) {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (reduced || !group.current) return;
    const t = state.clock.elapsedTime;
    group.current.rotation.y = Math.sin(t * 0.3) * 0.55;
    group.current.rotation.z = Math.sin(t * 0.7) * 0.035;
    group.current.position.y = Math.sin(t * 0.6) * 0.05;
  });

  return (
    <group ref={group}>
      {garment === 'jeans' ? (
        <group>
          <ClipHanger />
          <Jeans />
        </group>
      ) : (
        <Hoodie colorway={garment === 'hoodie-black' ? HOODIE_BLACK : HOODIE_BONE} />
      )}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Supporting elements                                                         */
/* -------------------------------------------------------------------------- */

/** Faint wire grid — the shop floor. */
function FloorGrid() {
  return <gridHelper args={[18, 18, '#3f660c', '#1b2210']} position={[0, -2.78, 0]} />;
}

/** Soft contact shadow so the rack and garment sit on the floor. */
function FloorShadow({ reduced }: SceneProps) {
  return (
    <ContactShadows
      position={[0, -2.77, 0]}
      scale={14}
      blur={2.6}
      opacity={0.62}
      far={5}
      resolution={512}
      frames={reduced ? 1 : Infinity}
      color="#000000"
    />
  );
}

/** Drifting volt dust that gives the scene depth. */
function ParticleField({ reduced, count = 650 }: SceneProps & { count?: number }) {
  const points = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const array = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 4.5 + Math.random() * 7;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      array[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      array[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.65;
      array[i * 3 + 2] = radius * Math.cos(phi);
    }
    return array;
  }, [count]);

  useFrame((_, delta) => {
    if (reduced || !points.current) return;
    const dt = step(delta);
    points.current.rotation.y += dt * 0.025;
    points.current.rotation.x += dt * 0.008;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.048}
        color={VOLT}
        transparent
        opacity={0.5}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/** Camera drifts a little towards the cursor for a parallax feel. */
function ParallaxRig({ reduced, lookAt }: SceneProps & { lookAt: THREE.Vector3 }) {
  const { camera } = useThree();

  useFrame((_, delta) => {
    if (reduced) return;
    const dt = step(delta);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointerTarget.x * 1.4, 2.5, dt);
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      -0.35 + pointerTarget.y * 0.7,
      2.5,
      dt
    );
    camera.lookAt(lookAt);
  });

  return null;
}

/** Three-point studio rig: key, indigo fill, cool rim, plus a local env. */
function StudioLighting() {
  return (
    <>
      <ambientLight intensity={0.34} />
      {/* Key */}
      <directionalLight position={[4, 6, 5]} intensity={2.1} color="#ffffff" />
      {/* Fill, picking up the brand indigo */}
      <directionalLight position={[-5, -1, -3]} intensity={0.75} color={INDIGO} />
      {/* Rim, separating the garment from the dark backdrop */}
      <spotLight
        position={[-1.5, 5.5, -5]}
        angle={0.7}
        penumbra={1}
        intensity={55}
        color="#dbe6ff"
      />
      {/* Front bounce so the print and hardware read */}
      <pointLight position={[0, 0.4, 3.2]} intensity={12} color={BONE} distance={16} />

      {/* Locally rendered environment — gives the chrome something to reflect. */}
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 5, -8]} scale={[12, 8, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={2.2} position={[-7, 2, 2]} scale={[6, 10, 1]} color="#ffffff" />
        <Lightformer form="circle" intensity={2} position={[6, -1, 3]} scale={5} color={INDIGO} />
        <Lightformer form="rect" intensity={0.9} position={[0, -5, 4]} scale={[10, 4, 1]} color={VOLT} />
      </Environment>
    </>
  );
}

export default function HeroScene({
  className,
  garment = 'hoodie-bone',
}: {
  className?: string;
  garment?: HeroGarment;
}) {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(prefersReducedMotion());

    const onPointerMove = (event: PointerEvent) => {
      pointerTarget.set(
        (event.clientX / window.innerWidth) * 2 - 1,
        -((event.clientY / window.innerHeight) * 2 - 1)
      );
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  const isJeans = garment === 'jeans';
  const lookAt = isJeans ? LOOK_AT_JEANS : LOOK_AT_HOODIE;

  return (
    <div className={`${className ?? ''} animate-fade-in-slow`} aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, -0.35, 7], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        frameloop={reduced ? 'demand' : 'always'}
      >
        <StudioLighting />
        <GarmentRack />
        <HangingGarment reduced={reduced} garment={garment} />
        <FloorGrid />
        <FloorShadow reduced={reduced} />
        <ParticleField reduced={reduced} />
        <ParallaxRig reduced={reduced} lookAt={lookAt} />
      </Canvas>
    </div>
  );
}
