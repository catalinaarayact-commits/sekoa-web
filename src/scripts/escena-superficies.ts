/**
 * Escena 3D de la portada: «Una marca, todas sus superficies».
 *
 * Una sola marca ficticia (Taller Arcilla, ejemplo conceptual) vive en los soportes que diseña Sekoa:
 * sitio web en pantalla grande y en celular, identidad impresa, publicaciones para redes y anuncios.
 * Cada pestaña del hero recompone las mismas piezas sobre un piso blanco: las pantallas y las piezas
 * impresas son objetos con espesor, cantos, atril y sombra real. No hay objetos flotando.
 *
 * Las texturas son interfaces HTML reales capturadas con Playwright (fuente en
 * scripts/referencias/arcilla/), no imágenes generadas con texto ilegible.
 *
 * Interacción: la cámara responde al cursor, se puede arrastrar para girar la mesa (solo en
 * horizontal en pantallas táctiles, para no secuestrar el desplazamiento), y un clic en una pieza la
 * acerca. Escape o un segundo clic vuelven. Con movimiento reducido las transiciones son inmediatas.
 *
 * La imagen estática del hero es un render de esta misma escena (scripts/render-escena.mjs), así que
 * al activarse WebGL no hay salto: la escena aparece exactamente donde estaba la imagen.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type Estado = 'web' | 'identidad' | 'redes' | 'anuncios' | 'sistema';
export const ESTADOS: Estado[] = ['web', 'identidad', 'redes', 'anuncios'];

type Tipo = 'pantalla' | 'celular' | 'papel' | 'carton';
interface DefPieza {
  id: string;
  tipo: Tipo;
  w: number;
  h: number;
  /** Texturas posibles de la cara frontal (la primera es la inicial). */
  tex: string[];
}
/** Pose de una pieza en un estado. `lean`: inclinación hacia atrás (de pie). `flat`: tendida en el piso. */
interface Pose {
  x: number;
  z: number;
  yaw: number;
  lean?: number;
  flat?: boolean;
  lift?: number;
  tex?: string;
}

const PIEZAS: DefPieza[] = [
  { id: 'pantalla', tipo: 'pantalla', w: 2.84, h: 1.82, tex: ['web'] },
  { id: 'celular', tipo: 'celular', w: 0.6, h: 1.25, tex: ['movil', 'perfil', 'feed'] },
  { id: 'tarjeta', tipo: 'carton', w: 1.6, h: 1.036, tex: ['tarjeta'] },
  { id: 'tarjeta2', tipo: 'carton', w: 0.85, h: 0.55, tex: ['tarjeta2'] },
  { id: 'hoja', tipo: 'carton', w: 0.95, h: 1.343, tex: ['hoja'] },
  { id: 'muestras', tipo: 'papel', w: 1.26, h: 0.525, tex: ['muestras'] },
  { id: 'post1', tipo: 'carton', w: 0.92, h: 1.15, tex: ['post1'] },
  { id: 'post2', tipo: 'carton', w: 0.92, h: 1.15, tex: ['post2'] },
  { id: 'post3', tipo: 'carton', w: 0.8, h: 1.0, tex: ['post3'] },
  { id: 'historia', tipo: 'carton', w: 0.98, h: 1.742, tex: ['historia'] },
  // Ficha de Sekoa: acompaña cada composición y dice qué se está viendo (y que es un ejemplo conceptual).
  { id: 'ficha', tipo: 'carton', w: 0.66, h: 0.383, tex: ['ficha-web', 'ficha-identidad', 'ficha-redes', 'ficha-anuncios'] },
];

const L = 0.13; // inclinación habitual de una pieza de pie
const COMPOSICION: Record<Estado, Record<string, Pose>> = {
  // Todas las superficies juntas: se usa como imagen fija en Soluciones integradas.
  sistema: {
    pantalla: { x: -0.45, z: -0.5, yaw: 0.12, lean: L },
    post2: { x: -2.35, z: 0.3, yaw: 0.45, lean: L },
    tarjeta: { x: 2.2, z: -0.25, yaw: -0.36, lean: 0.15 },
    celular: { x: 1.2, z: 0.75, yaw: -0.2, lean: 0.12, tex: 'perfil' },
    muestras: { x: -0.7, z: 1.0, yaw: 0.05, flat: true },
    tarjeta2: { x: 2.35, z: 1.05, yaw: -0.2, flat: true },
  },

  // Pantalla de escritorio sobre su pie, celular de pie delante a la derecha.
  web: {
    pantalla: { x: -0.35, z: -0.25, yaw: 0.12, lean: 0, lift: 0.3 },
    celular: { x: 1.55, z: 0.55, yaw: -0.3, lean: 0.12, tex: 'movil' },
  },
  // Papelería de pie en dos planos y la paleta tendida delante.
  identidad: {
    hoja: { x: -1.15, z: -0.1, yaw: 0.16, lean: 0.12 },
    tarjeta: { x: 0.55, z: -0.45, yaw: -0.12, lean: 0.13 },
    tarjeta2: { x: 1.25, z: 0.55, yaw: -0.3, lean: 0.16 },
    muestras: { x: -0.2, z: 0.85, yaw: 0.04, flat: true },
  },
  redes: {
    post2: { x: -1.3, z: -0.25, yaw: 0.3, lean: L },
    celular: { x: 0.05, z: 0.35, yaw: -0.04, lean: 0.12, tex: 'perfil' },
    post1: { x: 1.35, z: -0.25, yaw: -0.3, lean: L },
  },
  anuncios: {
    celular: { x: -0.9, z: 0.4, yaw: 0.22, lean: 0.12, tex: 'feed' },
    historia: { x: 0.45, z: -0.15, yaw: -0.1, lean: 0.12 },
    post3: { x: 1.55, z: 0.45, yaw: -0.32, lean: L },
  },
};

/** Elevación de la cámara por estado (el encuadre se calcula con la caja de las piezas). */
const CAMARA: Record<Estado, { elev: number }> = {
  sistema: { elev: 0.28 },
  web: { elev: 0.2 },
  identidad: { elev: 0.34 },
  redes: { elev: 0.24 },
  anuncios: { elev: 0.22 },
};

const TEX_ASPECT: Record<string, number> = {
  web: 1440 / 900,
  movil: 390 / 844,
  perfil: 390 / 844,
  feed: 390 / 844,
  tarjeta: 1050 / 680,
  tarjeta2: 1050 / 680,
  hoja: 1240 / 1754,
  muestras: 1200 / 500,
  post1: 0.8,
  post2: 0.8,
  post3: 0.8,
  historia: 1080 / 1920,
};

/** Fondo y mesa del estudio (también es el color del escenario en la página, ver HeroSuperficies). */
export const FONDO = 0xf1f1f0;
const MESA = 0xe9e9e7;

const COLOR = {
  aluminio: new THREE.Color('#b9bcc0'), // gris frío claro, anodizado
  grafito: new THREE.Color('#2c2d30'),
  canto: new THREE.Color('#f3f1ec'),
  papel: new THREE.Color('#fbfaf7'),
};

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));

/** Rectángulo redondeado con UV de 0 a 1, para pantallas y vidrios. */
function rectRedondeado(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ShapeGeometry(s, 10);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h);
  return g;
}

/** Sombra de contacto: degradado radial suave que asienta la pieza en el piso. */
function texturaContacto() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(0,0,0,0.55)');
  grd.addColorStop(0.45, 'rgba(0,0,0,0.22)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

interface Pieza {
  def: DefPieza;
  root: THREE.Group; // posición en el piso y giro
  inner: THREE.Group; // pivote (borde inferior si está de pie, centro si está tendida)
  body: THREE.Object3D;
  stand: THREE.Object3D | null;
  pie: { cuello: THREE.Object3D; base: THREE.Object3D } | null;
  contacto: THREE.Mesh;
  pantallas: { id: string; mat: THREE.MeshBasicMaterial }[];
  frente: THREE.MeshStandardMaterial | null;
  d: number;
  // estado animado
  from: { x: number; z: number; yaw: number; tilt: number; s: number; lift: number };
  to: { x: number; z: number; yaw: number; tilt: number; s: number; lift: number };
  cur: { x: number; z: number; yaw: number; tilt: number; s: number; lift: number };
  t0: number;
  dur: number;
  texTo: string | null;
  texMix: number;
}

export interface OpcionesEscena {
  contenedor: HTMLElement;
  base: string; // carpeta de texturas, p. ej. /escena/arcilla/
  estado: Estado;
  reducido?: boolean;
  /** Para generar las imágenes estáticas: conserva el búfer y no anima. */
  captura?: boolean;
  onListo?: () => void;
  onFoco?: (id: string | null) => void;
}

export function iniciarEscena(o: OpcionesEscena) {
  const { contenedor, reducido = false, captura = false } = o;
  const canvas = document.createElement('canvas');
  canvas.className = 'escena__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  contenedor.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: captura,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(FONDO, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;
  // Mesa de estudio gris muy claro que se funde con el fondo: las piezas se leen apoyadas, no flotando.
  scene.fog = new THREE.Fog(FONDO, 11, 24);

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);

  // Luz principal de estudio, alta y a la izquierda, con sombra suave.
  const key = new THREE.DirectionalLight(0xffffff, 1.3);
  key.position.set(-3.2, 6.5, 4.2);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -4;
  key.shadow.camera.right = 4;
  key.shadow.camera.top = 4;
  key.shadow.camera.bottom = -4;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 16;
  key.shadow.radius = 9;
  key.shadow.blurSamples = 20;
  key.shadow.bias = -0.0004;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xf2f6f8, 0.35);
  fill.position.set(4, 2.5, 3);
  scene.add(fill);

  const piso = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: MESA, roughness: 1, metalness: 0 }));
  piso.rotation.x = -Math.PI / 2;
  piso.receiveShadow = true;
  scene.add(piso);

  const mesa = new THREE.Group();
  scene.add(mesa);

  // ---------- texturas ----------
  const loader = new THREE.TextureLoader();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const texturas = new Map<string, THREE.Texture>();
  const ids = [...new Set(PIEZAS.flatMap((p) => p.tex))];
  const cargas = ids.map(
    (id) =>
      new Promise<void>((res, rej) => {
        loader.load(
          `${o.base}${id}.webp`,
          (t) => {
            t.colorSpace = THREE.SRGBColorSpace;
            t.anisotropy = maxAniso;
            texturas.set(id, t);
            res();
          },
          undefined,
          () => rej(new Error(`No se pudo cargar la textura ${id}`)),
        );
      }),
  );

  // ---------- materiales comunes ----------
  const matAluminio = new THREE.MeshPhysicalMaterial({
    color: COLOR.aluminio,
    metalness: 0.9,
    roughness: 0.34,
    clearcoat: 0.3,
    clearcoatRoughness: 0.4,
  });
  const matGrafito = new THREE.MeshPhysicalMaterial({ color: COLOR.grafito, metalness: 0.2, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.06 });
  const matCanto = new THREE.MeshStandardMaterial({ color: COLOR.canto, roughness: 0.95 });
  const matPapel = new THREE.MeshStandardMaterial({ color: COLOR.papel, roughness: 0.95 });
  // Reflejo del vidrio: solo suma el brillo del entorno sobre la pantalla.
  const matVidrio = new THREE.MeshPhysicalMaterial({
    color: 0x000000,
    metalness: 0,
    roughness: 0.06,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: 0.18,
  });
  const contactoTex = texturaContacto();

  const piezas = new Map<string, Pieza>();

  function crearPieza(def: DefPieza): Pieza {
    const root = new THREE.Group();
    const inner = new THREE.Group();
    root.add(inner);
    root.rotation.order = 'YXZ';
    const pantallas: Pieza['pantallas'] = [];
    let frente: THREE.MeshStandardMaterial | null = null;
    let body: THREE.Object3D;
    let stand: THREE.Object3D | null = null;
    let pie: Pieza['pie'] = null;
    let d = 0.006;
    const { w, h } = def;

    if (def.tipo === 'pantalla' || def.tipo === 'celular') {
      const cel = def.tipo === 'celular';
      d = cel ? 0.062 : 0.05;
      const r = cel ? 0.085 : 0.05;
      const g = new THREE.Group();
      const caja = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 6, Math.min(r, d / 2 - 0.001)), matAluminio);
      caja.castShadow = true;
      g.add(caja);
      // marco frontal negro (vidrio) y pantalla inset
      const marco = new THREE.Mesh(rectRedondeado(w - 0.012, h - 0.012, r - 0.006), matGrafito);
      marco.position.z = d / 2 + 0.0008;
      g.add(marco);
      const bez = cel ? 0.022 : 0.045;
      const sw = w - bez * 2;
      const sh = cel ? sw / TEX_ASPECT.movil : sw / TEX_ASPECT.web;
      const sy = cel ? 0 : (h - sh) / 2 - bez; // pantalla grande: borde inferior algo mayor
      for (const id of def.tex) {
        const mat = new THREE.MeshBasicMaterial({ color: 0xdedede, toneMapped: false, transparent: true, opacity: id === def.tex[0] ? 1 : 0, depthWrite: false });
        const m = new THREE.Mesh(rectRedondeado(sw, sh, cel ? r - bez * 0.9 : 0.008), mat);
        m.position.set(0, sy, d / 2 + 0.0016 + pantallas.length * 0.0004);
        m.renderOrder = 2 + pantallas.length;
        g.add(m);
        pantallas.push({ id, mat });
      }
      const vidrio = new THREE.Mesh(rectRedondeado(w - 0.012, h - 0.012, r - 0.006), matVidrio);
      vidrio.position.z = d / 2 + 0.003;
      vidrio.renderOrder = 10;
      g.add(vidrio);
      if (cel) {
        // botones laterales y cámara
        const bot = new THREE.Mesh(new RoundedBoxGeometry(0.008, 0.13, 0.02, 2, 0.003), matAluminio);
        bot.position.set(w / 2 + 0.002, h * 0.18, 0);
        g.add(bot);
        const bot2 = bot.clone();
        bot2.scale.y = 0.6;
        bot2.position.set(-w / 2 - 0.002, h * 0.24, 0);
        g.add(bot2);
        const isla = new THREE.Mesh(rectRedondeado(0.1, 0.028, 0.014), new THREE.MeshBasicMaterial({ color: 0x050505 }));
        isla.position.set(0, h / 2 - 0.05, d / 2 + 0.0035);
        isla.renderOrder = 11;
        g.add(isla);
      }
      body = g;
    } else {
      // pieza impresa: papel (0,6 mm) o cartón montado (14 mm)
      d = def.tipo === 'carton' ? 0.014 : 0.003;
      frente = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: def.tipo === 'carton' ? 0.7 : 0.88 });
      const mats = [matCanto, matCanto, matCanto, matCanto, frente, matPapel];
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
      m.castShadow = true;
      m.receiveShadow = true;
      if (def.tex.length > 1) {
        // varias impresiones posibles: capas que se funden entre sí al cambiar de estado
        const g = new THREE.Group();
        g.add(m);
        for (const id of def.tex) {
          const mat = new THREE.MeshBasicMaterial({ color: 0xe4e4e4, toneMapped: false, transparent: true, opacity: id === def.tex[0] ? 1 : 0, depthWrite: false });
          const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
          pl.position.z = d / 2 + 0.0006 + pantallas.length * 0.0003;
          pl.renderOrder = 2 + pantallas.length;
          g.add(pl);
          pantallas.push({ id, mat });
        }
        body = g;
      } else body = m;
    }
    inner.add(body);

    // atril trasero para las piezas de pie (se esconde si la pieza está tendida)
    if (def.tipo === 'pantalla') {
      // pie de monitor: cuello detrás de la pantalla y base ovalada; se estira hasta la mesa según `lift`
      const sg = new THREE.Group();
      const cuello = new THREE.Mesh(new RoundedBoxGeometry(0.34, 1, 0.035, 3, 0.012), matAluminio);
      cuello.castShadow = true;
      cuello.position.y = -0.5;
      sg.add(cuello);
      inner.add(sg);
      const base = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.022, 0.5, 4, 0.01), matAluminio);
      base.castShadow = true;
      base.receiveShadow = true;
      inner.add(base);
      pie = { cuello: sg, base };
    } else if (def.tipo !== 'papel') {
      const sg = new THREE.Group();
      const plate = new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(w * 0.3, 0.34), 1, def.tipo === 'carton' ? 0.01 : 0.008),
        def.tipo === 'carton' ? matCanto : matAluminio,
      );
      plate.castShadow = true;
      plate.position.y = -0.5;
      sg.add(plate);
      inner.add(sg);
      stand = sg;
    }

    const contacto = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: contactoTex, transparent: true, depthWrite: false, opacity: 0.5 }),
    );
    contacto.rotation.x = -Math.PI / 2;
    contacto.position.y = 0.001;
    contacto.renderOrder = 1;
    mesa.add(contacto);

    mesa.add(root);
    const z = { x: 0, z: 0, yaw: 0, tilt: 0, s: 0, lift: 0 };
    return {
      def, root, inner, body, stand, contacto, pantallas, frente, d,
      from: { ...z }, to: { ...z }, cur: { ...z }, t0: 0, dur: 0, texTo: null, texMix: 1, pie,
    };
  }

  for (const def of PIEZAS) piezas.set(def.id, crearPieza(def));

  /** Aplica la pose animada actual a los objetos de una pieza. */
  function aplicar(p: Pieza) {
    const { cur, def, d } = p;
    const tilt = cur.tilt; // 0 = vertical, PI/2 = tendida
    const flatness = clamp(tilt / (Math.PI / 2), 0, 1);
    // Pivote en el borde inferior. Tendida, la pose indica el centro: el pivote se corre medio alto
    // hacia la cámara (en la dirección del giro), de forma continua mientras la pieza se recuesta.
    const off = (def.h / 2) * (1 - Math.cos(tilt));
    p.root.position.set(cur.x * escalaX + Math.sin(cur.yaw) * off, (d / 2) * Math.sin(tilt) + cur.lift, cur.z + Math.cos(cur.yaw) * off);
    p.root.rotation.y = cur.yaw;
    p.root.rotation.x = -tilt;
    p.inner.position.set(0, def.h / 2, 0);
    p.root.scale.setScalar(Math.max(cur.s, 0.0001));
    p.root.visible = cur.s > 0.002;

    if (p.pie) {
      // el cuello baja desde el centro de la pantalla hasta la mesa; la base queda en la mesa
      const alto = def.h / 2 + cur.lift;
      p.pie.cuello.position.set(0, 0, -d / 2 - 0.02);
      p.pie.cuello.scale.y = Math.max(alto, 0.001);
      p.pie.base.position.set(0, -def.h / 2 - cur.lift + 0.011, -0.08);
      p.pie.cuello.visible = p.pie.base.visible = tilt < 0.3;
    }
    if (p.stand) {
      // atril: bisagra a 55 % de la altura, pie que llega exactamente al piso
      const a = tilt;
      const s = def.h * 0.55;
      const b = Math.max(0.5, a + 0.38);
      const Llen = (s * Math.cos(a) - (d / 2) * Math.sin(a)) / Math.cos(b - a);
      p.stand.visible = tilt < 1.3 && Llen > 0.03;
      p.stand.position.set(0, s - def.h / 2, -d / 2 - 0.004);
      p.stand.rotation.x = b;
      p.stand.scale.y = Math.max(Llen, 0.001);
    }

    // sombra de contacto bajo la pieza (más ancha tendida, ligera de pie)
    const c = p.contacto;
    c.visible = p.root.visible && !p.pie;
    const ww = def.w * cur.s;
    if (flatness > 0.5) {
      c.scale.set(ww * 1.25, def.h * cur.s * 1.25, 1);
      c.position.set(cur.x * escalaX, 0.0006, cur.z);
      (c.material as THREE.MeshBasicMaterial).opacity = 0.28;
    } else {
      c.scale.set(ww * 1.18, 0.34 + def.h * Math.sin(tilt) * 1.4, 1);
      const back = (def.h * Math.sin(tilt)) / 2;
      c.position.set(cur.x * escalaX - Math.sin(cur.yaw) * back, 0.0006, cur.z - Math.cos(cur.yaw) * back);
      (c.material as THREE.MeshBasicMaterial).opacity = 0.5;
    }
    c.rotation.set(-Math.PI / 2, 0, cur.yaw);

    // mezcla de pantallas del celular
    if (p.pantallas.length > 1 && p.texTo) {
      for (const sc of p.pantallas) {
        const target = sc.id === p.texTo ? 1 : 0;
        sc.mat.opacity = target === 1 ? Math.max(sc.mat.opacity, p.texMix) : Math.min(sc.mat.opacity, 1 - p.texMix);
      }
    }
  }

  function asignarTexturas() {
    for (const p of piezas.values()) {
      for (const sc of p.pantallas) {
        const t = texturas.get(sc.id);
        if (t) {
          sc.mat.map = t;
          sc.mat.needsUpdate = true;
        }
      }
      if (p.frente) {
        const t = texturas.get(p.def.tex[0]);
        if (t) {
          p.frente.map = t;
          p.frente.needsUpdate = true;
        }
      }
    }
  }

  // ---------- estados ----------
  let estado: Estado = o.estado;
  let escalaX = 1;
  const DUR = reducido || captura ? 0 : 1100;

  function poseDe(pz: Pose | undefined, prev: Pieza['cur']) {
    if (!pz) return { ...prev, s: 0 };
    const tilt = pz.flat ? Math.PI / 2 : pz.lean ?? L;
    return { x: pz.x, z: pz.z, yaw: pz.yaw, tilt, s: 1, lift: pz.lift ?? 0 };
  }

  function irA(e: Estado, inmediato = false) {
    estado = e;
    const comp = COMPOSICION[e];
    const now = performance.now();
    let i = 0;
    for (const p of piezas.values()) {
      const pz = comp[p.def.id];
      const visibleAntes = p.cur.s > 0.01;
      p.from = { ...p.cur };
      const destino = poseDe(pz, p.cur);
      if (pz && !visibleAntes) {
        // entra: aparece en su lugar desde un poco más abajo y más chica
        p.from = { ...destino, s: 0, lift: 0 };
      }
      p.to = destino;
      const entra = pz && !visibleAntes;
      const sale = !pz && visibleAntes;
      p.dur = inmediato || DUR === 0 ? 0 : sale ? DUR * 0.45 : DUR;
      p.t0 = now + (entra ? DUR * 0.32 + i * 70 : sale ? i * 25 : i * 45);
      if (pz?.tex && p.pantallas.length > 1) {
        p.texTo = pz.tex;
        p.texMix = p.dur === 0 ? 1 : 0;
      }
      if (p.dur === 0) {
        p.cur = { ...p.to };
        if (p.texTo) p.texMix = 1;
        aplicar(p);
      }
      i++;
    }
    calcularEncuadre(inmediato || DUR === 0);
    animando = true;
    sucio = true;
  }

  // ---------- cámara ----------
  const objetivo = new THREE.Vector3(0.1, 0.62, 0.2);
  const camT = { obj: new THREE.Vector3(), dist: 9, elev: 0.27 };
  let distancia = 9;
  let elev = 0.27;
  let aspect = 1;
  const orb = { yaw: 0, pitch: 0, yawT: 0, pitchT: 0 };
  const foco = { k: 0, kT: 0, pos: new THREE.Vector3(), tgt: new THREE.Vector3(), id: null as string | null };

  function encuadrar() {
    const r = contenedor.getBoundingClientRect();
    const w = Math.max(1, r.width);
    const h = Math.max(1, r.height);
    aspect = w / h;
    renderer.setPixelRatio(captura ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = aspect;
    // composición compacta en formatos angostos (celular)
    escalaX = aspect < 1.15 ? 0.74 : 1;
    calcularEncuadre(true);
    camera.updateProjectionMatrix();
    for (const p of piezas.values()) aplicar(p);
    sucio = true;
  }

  /** Encuadre automático: caja de las piezas del estado (en su pose final) y distancia para que quepan. */
  function calcularEncuadre(inmediato: boolean) {
    const c = CAMARA[estado];
    const angosto = aspect < 1.15;
    const caja = new THREE.Box3();
    const tmp = new THREE.Box3();
    for (const p of piezas.values()) {
      if (p.to.s < 0.5) continue;
      const guard = p.cur;
      p.cur = { ...p.to };
      aplicar(p);
      p.root.updateMatrixWorld(true);
      tmp.setFromObject(p.body);
      caja.union(tmp);
      p.cur = guard;
      aplicar(p);
    }
    if (caja.isEmpty()) return;
    // Ajuste por proyección: se mira al centro, se proyectan las esquinas y se corrige el punto de
    // mira y la distancia hasta que la composición ocupe el cuadro con un margen parejo.
    const e = c.elev + (angosto ? 0.05 : 0);
    const obj = caja.getCenter(new THREE.Vector3());
    let dist = 8;
    const cam = camera.clone();
    const esquinas: THREE.Vector3[] = [];
    for (const x of [caja.min.x, caja.max.x]) for (const y of [caja.min.y, caja.max.y]) for (const z of [caja.min.z, caja.max.z]) esquinas.push(new THREE.Vector3(x, y, z));
    const ocupa = angosto ? 0.95 : 0.97; // fracción del cuadro que ocupa la composición
    for (let it = 0; it < 6; it++) {
      cam.position.set(obj.x, obj.y + Math.sin(e) * dist, obj.z + Math.cos(e) * dist);
      cam.lookAt(obj);
      cam.updateMatrixWorld(true);
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const q of esquinas) {
        const v = q.clone().project(cam);
        x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
      }
      const ext = Math.max((x1 - x0) / 2, (y1 - y0) / 2) / ocupa;
      // corre el punto de mira según el descentrado (en unidades de mundo aproximadas)
      const vfov = THREE.MathUtils.degToRad(cam.fov);
      const halfH = Math.tan(vfov / 2) * dist;
      const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
      const up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
      obj.addScaledVector(right, ((x0 + x1) / 2) * halfH * aspect);
      obj.addScaledVector(up, ((y0 + y1) / 2) * halfH);
      dist *= ext;
    }
    camT.dist = dist;
    camT.elev = e;
    camT.obj.copy(obj);
    if (inmediato || reducido) {
      distancia = camT.dist;
      elev = camT.elev;
      objetivo.copy(camT.obj);
    }
  }

  function posCamara() {
    const yaw = orb.yaw;
    const e = elev + orb.pitch;
    const base = new THREE.Vector3(
      objetivo.x + Math.sin(yaw) * Math.cos(e) * distancia,
      objetivo.y + Math.sin(e) * distancia,
      objetivo.z + Math.cos(yaw) * Math.cos(e) * distancia,
    );
    const k = easeInOut(foco.k);
    camera.position.copy(base).lerp(foco.pos, k);
    const t = objetivo.clone().lerp(foco.tgt, k);
    camera.lookAt(t);
  }

  // ---------- interacción ----------
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  let arrastre: { x: number; y: number; yaw0: number; movio: boolean; id: number; horizontal: boolean | null } | null = null;

  function piezaBajo(cx: number, cy: number) {
    const r = canvas.getBoundingClientRect();
    ptr.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hits = ray.intersectObjects(
      [...piezas.values()].filter((p) => p.root.visible).map((p) => p.root),
      true,
    );
    for (const h of hits) {
      for (const p of piezas.values()) {
        let o2: THREE.Object3D | null = h.object;
        while (o2) {
          if (o2 === p.root) return p;
          o2 = o2.parent;
        }
      }
    }
    return null;
  }

  function enfocar(p: Pieza | null) {
    if (!p || foco.id === p.def.id) {
      foco.kT = 0;
      foco.id = null;
      o.onFoco?.(null);
      sucio = true;
      animando = true;
      return;
    }
    // centro y normal de la cara frontal en el mundo
    p.root.updateMatrixWorld(true);
    const c = new THREE.Vector3(0, 0, p.d / 2).applyMatrix4(p.body.matrixWorld);
    const n = new THREE.Vector3(0, 0, 1).transformDirection(p.body.matrixWorld).normalize();
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
    const dist = Math.max((p.def.h * 0.62) / Math.tan(vfov / 2), (p.def.w * 0.62) / Math.tan(hfov / 2));
    // si está tendida, mirarla desde arriba con un poco de ángulo
    if (n.y > 0.8) n.set(0, 0.92, 0.38).normalize();
    foco.tgt.copy(c);
    foco.pos.copy(c).addScaledVector(n, dist);
    foco.kT = 1;
    foco.id = p.def.id;
    o.onFoco?.(p.def.id);
    sucio = true;
    animando = true;
  }

  function onDown(e: PointerEvent) {
    arrastre = { x: e.clientX, y: e.clientY, yaw0: orb.yawT, movio: false, id: e.pointerId, horizontal: e.pointerType === 'mouse' ? true : null };
  }
  function onMove(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    if (arrastre && e.pointerId === arrastre.id) {
      const dx = e.clientX - arrastre.x;
      const dy = e.clientY - arrastre.y;
      if (arrastre.horizontal === null && Math.hypot(dx, dy) > 8) arrastre.horizontal = Math.abs(dx) > Math.abs(dy) * 1.2;
      if (arrastre.horizontal === false) return; // gesto vertical: es desplazamiento de página
      if (Math.abs(dx) > 4) {
        if (!arrastre.movio) canvas.setPointerCapture(e.pointerId);
        arrastre.movio = true;
      }
      if (arrastre.movio) {
        orb.yawT = clamp(arrastre.yaw0 - (dx / r.width) * 1.1, -0.42, 0.42);
        sucio = animando = true;
      }
      return;
    }
    if (e.pointerType !== 'mouse' || reducido) return;
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    orb.yawT = clamp(-nx * 0.16, -0.42, 0.42);
    orb.pitchT = clamp(ny * 0.06, -0.05, 0.05);
    const p = piezaBajo(e.clientX, e.clientY);
    canvas.style.cursor = p ? 'zoom-in' : 'grab';
    if (foco.id && p?.def.id === foco.id) canvas.style.cursor = 'zoom-out';
    sucio = animando = true;
  }
  function onUp(e: PointerEvent) {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    const fue = arrastre.movio;
    arrastre = null;
    if (fue) {
      // vuelve suave a la composición
      setTimeout(() => {
        if (!arrastre) {
          orb.yawT = 0;
          sucio = animando = true;
        }
      }, 900);
      return;
    }
    const p = piezaBajo(e.clientX, e.clientY);
    if (p) enfocar(p);
    else if (foco.id) enfocar(null);
  }
  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape' && foco.id) enfocar(null);
  }
  function onLeave() {
    if (arrastre) return;
    orb.yawT = 0;
    orb.pitchT = 0;
    sucio = animando = true;
  }
  if (!captura) {
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', () => (arrastre = null));
    canvas.addEventListener('pointerleave', onLeave);
    window.addEventListener('keydown', onKey);
  }

  // ---------- bucle ----------
  let sucio = true;
  let animando = true;
  let visible = true;
  let raf = 0;
  let last = performance.now();
  let destruido = false;

  function paso(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let activo = false;
    for (const p of piezas.values()) {
      if (p.dur > 0) {
        const t = clamp((now - p.t0) / p.dur, 0, 1);
        if (t < 1) activo = true;
        const k = easeInOut(t);
        const f = p.from;
        const to = p.to;
        p.cur = {
          x: f.x + (to.x - f.x) * k,
          z: f.z + (to.z - f.z) * k,
          yaw: f.yaw + (to.yaw - f.yaw) * k,
          tilt: f.tilt + (to.tilt - f.tilt) * k,
          s: f.s + (to.s - f.s) * k,
          lift: f.lift + (to.lift - f.lift) * k,
        };
        if (p.texTo) {
          p.texMix = clamp((t - 0.25) / 0.5, 0, 1);
          if (p.texMix < 1) activo = true;
        }
        if (t >= 1) p.dur = 0;
        aplicar(p);
      }
    }
    const k = reducido ? 50 : 4.2;
    orb.yaw = damp(orb.yaw, orb.yawT, k, dt);
    orb.pitch = damp(orb.pitch, orb.pitchT, k, dt);
    foco.k = reducido ? foco.kT : damp(foco.k, foco.kT, 3.6, dt);
    distancia = damp(distancia, camT.dist, 2.6, dt);
    elev = damp(elev, camT.elev, 2.6, dt);
    objetivo.lerp(camT.obj, 1 - Math.exp(-2.6 * dt));
    if (Math.abs(distancia - camT.dist) > 0.002 || objetivo.distanceTo(camT.obj) > 0.002 || Math.abs(elev - camT.elev) > 0.0005) activo = true;
    if (Math.abs(orb.yaw - orb.yawT) > 0.0004 || Math.abs(orb.pitch - orb.pitchT) > 0.0004 || Math.abs(foco.k - foco.kT) > 0.0008) activo = true;
    return activo;
  }

  function render() {
    posCamara();
    renderer.render(scene, camera);
  }

  function bucle(now: number) {
    if (destruido) return;
    raf = requestAnimationFrame(bucle);
    if (!visible || document.hidden) return;
    if (animando || sucio) {
      animando = paso(now);
      render();
      sucio = false;
    } else last = now;
  }

  const ro = new ResizeObserver(() => encuadrar());
  ro.observe(contenedor);
  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible) sucio = true;
  });
  io.observe(contenedor);

  encuadrar();
  irA(estado, true);

  const listo = Promise.all(cargas).then(() => {
    asignarTexturas();
    renderer.compile(scene, camera);
    render();
    if (!captura) raf = requestAnimationFrame(bucle);
    o.onListo?.();
  });

  return {
    listo,
    get estado() {
      return estado;
    },
    setEstado(e: Estado) {
      if (foco.id) {
        foco.kT = 0;
        foco.id = null;
        o.onFoco?.(null);
      }
      irA(e);
    },
    /** Render inmediato de un estado y su imagen (para las imágenes estáticas del hero). */
    capturar(e: Estado, tipo = 'image/png') {
      irA(e, true);
      encuadrar();
      render();
      return canvas.toDataURL(tipo, 0.9);
    },
    destruir() {
      destruido = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('keydown', onKey);
      renderer.dispose();
      pmrem.dispose();
      canvas.remove();
    },
  };
}
