/**
 * Escena 3D del personaje de Sekoa.
 * Las poses son los PNG oficiales del kit v2 vectorizados con potrace (public/3d/poses.json)
 * y extruidos con bisel. Material negro mate con luz de contorno burdeos.
 * Se carga solo cuando el contenedor entra en pantalla y el equipo puede con WebGL.
 */
import {
  ACESFilmicToneMapping,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  WebGLRenderer,
  type Shape,
} from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';

type PoseData = { t: string; d: string[]; w: number; h: number };

export interface FiguraOptions {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  poses: string[];
  start: string;
  dark?: boolean;
  offsetX?: number;
  onReady?: () => void;
}

let posesCache: Promise<Record<string, PoseData>> | null = null;
const loadPoses = () => (posesCache ??= fetch('/3d/poses.json').then((r) => r.json()));

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export async function createFigura(opts: FiguraOptions) {
  const { canvas, stage, poses, start, dark = false, offsetX = 0 } = opts;
  const data = await loadPoses();

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 1.35, 11);
  camera.lookAt(0, 1.35, 0);

  scene.add(new HemisphereLight(0xffffff, dark ? 0x222222 : 0x444444, dark ? 0.7 : 1.6));
  const key = new DirectionalLight(0xffffff, dark ? 2.6 : 2.2);
  key.position.set(3, 6, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 6;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -2 });
  scene.add(key);
  const rim = new DirectionalLight(0x780000, dark ? 5 : 6);
  rim.position.set(-5, 3, -3);
  const fill = new DirectionalLight(0xffffff, 0.8);
  fill.position.set(-4, 2, 6);
  scene.add(fill);
  scene.add(rim);

  const floor = new Mesh(new PlaneGeometry(30, 30), new ShadowMaterial({ opacity: dark ? 0.5 : 0.14 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const material = new MeshStandardMaterial({
    color: dark ? 0xf2f2f2 : 0x161616,
    roughness: 0.5,
    metalness: 0.04,
    side: DoubleSide,
  });

  const loader = new SVGLoader();
  const holder = new Group();
  holder.position.x = offsetX;
  scene.add(holder);
  const meshes = new Map<string, Mesh>();

  const build = (name: string) => {
    if (meshes.has(name)) return meshes.get(name)!;
    const p = data[name];
    if (!p) throw new Error(`Pose 3D no encontrada: ${name}`);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${p.w} ${p.h}"><g transform="${p.t}">${p.d
      .map((d: string) => `<path d="${d}"/>`)
      .join('')}</g></svg>`;
    const parsed = loader.parse(svg);
    const shapes: Shape[] = [];
    for (const path of parsed.paths) shapes.push(...SVGLoader.createShapes(path));
    const geo = new ExtrudeGeometry(shapes, {
      depth: 80,
      bevelEnabled: true,
      bevelThickness: 18,
      bevelSize: 8,
      bevelSegments: 5,
      curveSegments: 8,
    });
    geo.computeBoundingBox();
    const b = geo.boundingBox!;
    geo.translate(-(b.min.x + b.max.x) / 2, -b.max.y, -(b.min.z + b.max.z) / 2);
    const s = 2.7 / Math.max(b.max.x - b.min.x, b.max.y - b.min.y);
    geo.scale(s, -s, s);
    geo.computeVertexNormals();
    const mesh = new Mesh(geo, material);
    mesh.castShadow = true;
    mesh.visible = false;
    holder.add(mesh);
    meshes.set(name, mesh);
    return mesh;
  };

  // Construye las poses de forma diferida para no bloquear el hilo principal.
  build(start).visible = true;
  let pending = poses.filter((p) => p !== start);
  const idle = (cb: () => void) =>
    'requestIdleCallback' in window ? window.requestIdleCallback(cb, { timeout: 500 }) : setTimeout(cb, 60);
  const buildNext = () => {
    const n = pending.shift();
    if (!n) return;
    build(n);
    idle(buildNext);
  };
  idle(buildNext);

  // Tamaño
  const resize = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 40 : 30;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  resize();

  // Interacción: inclinación con el cursor y arrastre en pantallas táctiles.
  let tx = 0;
  let ty = 0;
  let rx = 0;
  let ry = 0;
  let drag: { x: number; base: number } | null = null;
  const onMove = (e: PointerEvent) => {
    const r = stage.getBoundingClientRect();
    if (drag) {
      tx = drag.base + ((e.clientX - drag.x) / r.width) * 2.4;
      return;
    }
    if (e.pointerType !== 'mouse') return;
    tx = ((e.clientX - r.left) / r.width - 0.5) * 1.1;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 0.3;
  };
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') return;
    drag = { x: e.clientX, base: tx };
  };
  const onUp = () => {
    drag = null;
  };
  const onLeave = () => {
    if (!drag) {
      tx = 0;
      ty = 0;
    }
  };
  stage.addEventListener('pointermove', onMove);
  stage.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);
  stage.addEventListener('pointerleave', onLeave);

  // Transformación entre poses: compresión, cambio y estiramiento con un rebote leve.
  let current = start;
  let next: string | null = null;
  let phase = 0;
  let t0 = 0;
  const queue: string[] = [];

  const go = (name: string) => {
    if (!data[name]) return;
    if (next) {
      queue.length = 0;
      queue.push(name);
      return;
    }
    if (name === current) return;
    build(name);
    pending = pending.filter((p) => p !== name);
    next = name;
    phase = 0;
    t0 = performance.now();
  };

  let visible = true;
  let running = true;
  let raf = 0;
  const io = new IntersectionObserver((es) => {
    visible = es[0]?.isIntersecting ?? false;
    if (visible && running && !raf) raf = requestAnimationFrame(frame);
  });
  io.observe(stage);
  const onVis = () => {
    running = !document.hidden;
    if (running && visible && !raf) raf = requestAnimationFrame(frame);
  };
  document.addEventListener('visibilitychange', onVis);

  function frame(now: number) {
    raf = 0;
    if (!visible || !running) return;
    raf = requestAnimationFrame(frame);
    rx += (tx - rx) * 0.06;
    ry += (ty - ry) * 0.06;
    holder.rotation.y = rx + Math.sin(now / 2600) * 0.12;
    holder.rotation.x = ry * 0.4;

    if (next) {
      const d = Math.min((now - t0) / 420, 1);
      const cur = meshes.get(current)!;
      if (phase === 0) {
        const k = easeOut(d);
        cur.scale.set(1 + 0.22 * k, 1 - 0.9 * k, 1 + 0.22 * k);
        if (d >= 1) {
          cur.visible = false;
          cur.scale.set(1, 1, 1);
          current = next;
          const n = meshes.get(current)!;
          n.visible = true;
          n.scale.set(1.22, 0.1, 1.22);
          phase = 1;
          t0 = now;
        }
      } else {
        const k = easeOut(d);
        const o = Math.sin(k * Math.PI) * 0.07;
        cur.scale.set(1.22 - 0.22 * k - o * 0.5, 0.1 + 0.9 * k + o, 1.22 - 0.22 * k - o * 0.5);
        if (d >= 1) {
          cur.scale.set(1, 1, 1);
          next = null;
          const q = queue.shift();
          if (q) go(q);
        }
      }
    }
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);
  opts.onReady?.();

  return {
    go,
    get current() {
      return current;
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointerup', onUp);
      renderer.dispose();
      meshes.forEach((m) => m.geometry.dispose());
      material.dispose();
    },
  };
}
