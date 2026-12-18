/**
 * Escena 3D de la portada: un computador y un celular con webs de ejemplo (marcas ficticias),
 * sobre un bloque amarillo y un fondo celadón. Misma luz y materiales que los renders estáticos
 * de la biblioteca de referencias, para que el 3D y las imágenes se vean como una sola serie.
 * Las pantallas rotan entre los ejemplos; el puntero inclina levemente la escena.
 */
import {
  ACESFilmicToneMapping,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  TextureLoader,
  WebGLRenderer,
  type Texture,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export interface EstudioOptions {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  pantallas: string[];
  base: string;
  onReady?: () => void;
  onChange?: (i: number) => void;
}

const C = {
  celadon: '#7dc4ce',
  amarillo: '#ede7b3',
  negro: '#111111',
  gris: '#6f6f71',
};

const mat = (color: string, o: Partial<MeshPhysicalMaterial> = {}) =>
  new MeshPhysicalMaterial({ color: new Color(color), roughness: 0.6, metalness: 0, ...o });

function shadowed(o: Group | Mesh) {
  o.traverse((n) => {
    if ((n as Mesh).isMesh) {
      n.castShadow = true;
      n.receiveShadow = true;
    }
  });
  return o;
}

/** Pantalla con dos capas para hacer fundido entre ejemplos. */
function screenPair(w: number, h: number) {
  const g = new Group();
  const a = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ toneMapped: false }));
  const b = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0 }));
  b.position.z = 0.001;
  g.add(a, b);
  return { g, a, b };
}

function laptop() {
  const g = new Group();
  const body = mat(C.gris, { metalness: 0.55, roughness: 0.38 });
  const base = new Mesh(new RoundedBoxGeometry(3.2, 0.09, 2.15, 4, 0.04), body);
  base.position.y = 0.045;
  const deck = new Mesh(new PlaneGeometry(2.9, 1.05), mat('#2a2a2c', { roughness: 0.8 }));
  deck.rotation.x = -Math.PI / 2;
  deck.position.set(0, 0.092, -0.38);
  const pad = new Mesh(new PlaneGeometry(1.1, 0.62), mat('#5d5d60', { metalness: 0.4, roughness: 0.45 }));
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(0, 0.092, 0.55);
  const lid = new Group();
  const shell = new Mesh(new RoundedBoxGeometry(3.2, 2.06, 0.06, 4, 0.03), body);
  shell.position.y = 1.03;
  const bezel = new Mesh(new PlaneGeometry(3.12, 1.98), mat('#0c0c0c', { roughness: 0.3 }));
  bezel.position.set(0, 1.03, 0.031);
  const scr = screenPair(2.96, 1.85);
  scr.g.position.set(0, 1.05, 0.033);
  lid.add(shell, bezel, scr.g);
  lid.position.set(0, 0.09, -1.05);
  lid.rotation.x = -0.18;
  g.add(base, deck, pad, lid);
  return { g: shadowed(g), scr };
}

function phone() {
  const g = new Group();
  const body = new Mesh(new RoundedBoxGeometry(0.86, 1.78, 0.08, 6, 0.1), mat(C.negro, { roughness: 0.35, clearcoat: 0.6 }));
  const scr = screenPair(0.78, 1.69);
  scr.g.position.z = 0.041;
  g.add(body, scr.g);
  return { g: shadowed(g), scr };
}

export async function createEstudio(opts: EstudioOptions) {
  const { canvas, stage, pantallas, base } = opts;

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;

  const camera = new PerspectiveCamera(26, 1, 0.1, 100);

  const key = new DirectionalLight(0xfff6ea, 2.6);
  key.position.set(-4, 8, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 30 });
  scene.add(key);
  const fill = new DirectionalLight(0xeaf2ff, 0.5);
  fill.position.set(6, 3, 4);
  scene.add(fill);

  const floor = new Mesh(new PlaneGeometry(60, 60), new ShadowMaterial({ opacity: 0.2, color: 0x0b2a30 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const root = new Group();
  scene.add(root);

  const lap = laptop();
  lap.g.position.set(-0.55, 0, 0);
  lap.g.rotation.y = 0.32;

  const block = shadowed(new Mesh(new RoundedBoxGeometry(1.25, 0.62, 1.25, 4, 0.03), mat(C.amarillo, { roughness: 0.9 })));
  block.position.set(1.75, 0.31, 0.75);

  const ph = phone();
  ph.g.position.set(1.72, 0.62 + 0.9, 0.78);
  ph.g.rotation.set(-0.06, -0.38, 0.02);

  root.add(lap.g, block, ph.g);

  // Texturas
  const loader = new TextureLoader();
  const load = (src: string) =>
    new Promise<Texture>((res, rej) =>
      loader.load(
        src,
        (t) => {
          t.colorSpace = SRGBColorSpace;
          t.anisotropy = 8;
          res(t);
        },
        undefined,
        rej,
      ),
    );
  const desk = await Promise.all(pantallas.map((p) => load(`${base}${p}-escritorio.webp`)));
  const mob = await Promise.all(pantallas.map((p) => load(`${base}${p}-movil.webp`)));

  let current = 0;
  const setNow = (i: number) => {
    (lap.scr.a.material as MeshBasicMaterial).map = desk[i]!;
    (ph.scr.a.material as MeshBasicMaterial).map = mob[(i + 1) % mob.length]!;
    (lap.scr.a.material as MeshBasicMaterial).needsUpdate = true;
    (ph.scr.a.material as MeshBasicMaterial).needsUpdate = true;
  };
  setNow(0);

  // Encuadre según el tamaño del contenedor
  const resize = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Encuadres: el contenido (de x -2.2 a 2.4, de y 0 a 2.1) queda centrado en cualquier proporción.
    const a = camera.aspect;
    if (a > 1.15) {
      camera.fov = 22;
      camera.position.set(0.6, 2.9, 10.2);
    } else if (a > 0.85) {
      camera.fov = 27;
      camera.position.set(0.4, 2.8, 11.2);
    } else {
      camera.fov = 34;
      camera.position.set(0.4, 3.2, 11);
    }
    camera.lookAt(0.08, 1.05, 0);
    camera.updateProjectionMatrix();
    render();
  };

  let tx = 0;
  let ty = 0;
  let rx = 0;
  let ry = 0;
  let fade = -1;
  let fadeStart = 0;
  let next = 0;
  let raf = 0;
  let visible = true;

  const render = () => renderer.render(scene, camera);

  const frame = (now: number) => {
    raf = 0;
    rx += (tx - rx) * 0.06;
    ry += (ty - ry) * 0.06;
    root.rotation.y = rx * 0.18;
    root.rotation.x = ry * 0.05;
    let busy = Math.abs(tx - rx) > 0.001 || Math.abs(ty - ry) > 0.001;
    if (fade >= 0) {
      const t = Math.min(1, (now - fadeStart) / 700);
      (lap.scr.b.material as MeshBasicMaterial).opacity = t;
      (ph.scr.b.material as MeshBasicMaterial).opacity = t;
      if (t >= 1) {
        current = next;
        setNow(current);
        (lap.scr.b.material as MeshBasicMaterial).opacity = 0;
        (ph.scr.b.material as MeshBasicMaterial).opacity = 0;
        fade = -1;
      } else busy = true;
    }
    render();
    if (busy && visible) raf = requestAnimationFrame(frame);
  };
  const kick = () => {
    if (!raf && visible) raf = requestAnimationFrame(frame);
  };

  const go = (i: number) => {
    if (fade >= 0 || i === current) return;
    next = i;
    const lb = lap.scr.b.material as MeshBasicMaterial;
    const pb = ph.scr.b.material as MeshBasicMaterial;
    lb.map = desk[i]!;
    pb.map = mob[(i + 1) % mob.length]!;
    lb.needsUpdate = pb.needsUpdate = true;
    fade = 0;
    fadeStart = performance.now();
    opts.onChange?.(i);
    kick();
  };

  const onMove = (e: PointerEvent) => {
    const r = stage.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    kick();
  };
  const onLeave = () => {
    tx = ty = 0;
    kick();
  };
  stage.addEventListener('pointermove', onMove);
  stage.addEventListener('pointerleave', onLeave);

  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  const io = new IntersectionObserver((en) => {
    visible = !!en[0]?.isIntersecting;
    if (visible) kick();
  });
  io.observe(stage);

  let timer = window.setInterval(() => visible && document.visibilityState === 'visible' && go((current + 1) % pantallas.length), 4200);

  resize();
  opts.onReady?.();

  return {
    go,
    pause() {
      clearInterval(timer);
      timer = 0;
    },
    destroy() {
      clearInterval(timer);
      ro.disconnect();
      io.disconnect();
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
      renderer.dispose();
    },
  };
}
