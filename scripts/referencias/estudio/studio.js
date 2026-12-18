// Estudio de render para las imágenes de ejemplo (marcas ficticias).
// Se abre en Chromium sin interfaz desde scripts/referencias/generar.mjs.
// Todos los objetos comparten la misma luz, materiales mate y escala, para que
// las imágenes se vean como una sola sesión de fotos.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const q = new URLSearchParams(location.search);
const W = Number(q.get('w') || 1600);
const H = Number(q.get('h') || 1100);
const SCENE = q.get('scene') || 'cafe-hero';
const BG = q.get('bg') || null;

await document.fonts.ready;
await Promise.all(
  ['400 40px Fraunces', 'italic 400 40px Fraunces', '600 40px "DM Sans"', '400 40px "Instrument Serif"', 'italic 400 40px "Instrument Serif"', '500 40px "Inter Tight"', '700 40px Syne', '500 40px Archivo'].map((f) => document.fonts.load(f)),
);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.86;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.38;

const camera = new THREE.PerspectiveCamera(28, W / H, 0.1, 100);

// Luz principal suave, como una ventana grande a la izquierda.
const key = new THREE.DirectionalLight(0xfff6ea, 3.2);
key.position.set(-5, 8, 5);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.0004;
key.shadow.radius = 6;
const sc = key.shadow.camera;
sc.left = -6; sc.right = 6; sc.top = 6; sc.bottom = -6; sc.near = 1; sc.far = 30;
scene.add(key);
const fill = new THREE.DirectionalLight(0xeaf2ff, 0.5);
fill.position.set(6, 3, 4);
scene.add(fill);

// ---------- utilidades ----------
const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.62, metalness: 0, ...o });

function tex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// El fondo es el color exacto de la paleta (sin luz ni tono); el piso solo recibe sombras.
function floorShadow(opacity) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity, color: 0x1a1008 }));
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  return m;
}
const backdrop = () => floorShadow(0.22);
const surface = () => floorShadow(0.3);

function shadowed(o) {
  o.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
  return o;
}

function lathe(profile, material, seg = 96) {
  return new THREE.Mesh(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), seg), material);
}

// ---------- objetos ----------
function cup({ body = '#f2eadb', inside = '#f2eadb', coffee = true, handle = true } = {}) {
  const g = new THREE.Group();
  const glaze = mat(body, { roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.35 });
  const prof = [[0, 0], [0.26, 0], [0.3, 0.03], [0.34, 0.12], [0.39, 0.5], [0.41, 0.62], [0.395, 0.63], [0.37, 0.6], [0.35, 0.5], [0.3, 0.1], [0, 0.08]];
  g.add(lathe(prof, glaze));
  if (coffee) {
    const c = new THREE.Mesh(new THREE.CircleGeometry(0.36, 64), mat('#20120a', { roughness: 0.3, clearcoat: 0.6 }));
    c.rotation.x = -Math.PI / 2;
    c.position.y = 0.52;
    const crema = new THREE.Mesh(new THREE.CircleGeometry(0.13, 48), mat('#7a4a2e', { roughness: 0.5, transparent: true, opacity: 0.85 }));
    crema.rotation.x = -Math.PI / 2;
    crema.position.y = 0.521;
    g.add(c, crema);
  }
  if (handle) {
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 20, 48, Math.PI * 1.25), glaze);
    h.position.set(0.42, 0.34, 0);
    h.rotation.z = -Math.PI * 0.62;
    g.add(h);
  }
  void inside;
  return shadowed(g);
}

function saucer(color) {
  const prof = [[0, 0], [0.5, 0], [0.62, 0.04], [0.66, 0.07], [0.64, 0.08], [0.5, 0.05], [0.28, 0.04], [0, 0.04]];
  return shadowed(lathe(prof, mat(color, { roughness: 0.32, clearcoat: 0.5 })));
}

function bag({ color, label, w = 1.15, h = 1.7, d = 0.42 }) {
  const g = new THREE.Group();
  const paper = mat(color, { roughness: 0.85, sheen: 0.4, sheenColor: new THREE.Color('#ffffff') });
  const body = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 6, 0.08), paper);
  body.position.y = h / 2;
  // pliegue superior
  const top = new THREE.Mesh(new RoundedBoxGeometry(w * 0.98, 0.16, d * 0.35, 4, 0.03), paper);
  top.position.y = h + 0.06;
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.9, h * 0.86), new THREE.MeshPhysicalMaterial({ map: label, roughness: 0.8, transparent: true }));
  front.position.set(0, h * 0.47, d / 2 + 0.002);
  g.add(body, top, front);
  return shadowed(g);
}

function card({ front, back, w = 0.85, h = 0.55, t = 0.012 }) {
  const side = mat('#f4f1ea', { roughness: 0.9 });
  const m = [side, side, side, side, new THREE.MeshPhysicalMaterial({ map: front, roughness: 0.85 }), new THREE.MeshPhysicalMaterial({ map: back || front, roughness: 0.85 })];
  return shadowed(new THREE.Mesh(new THREE.BoxGeometry(w, h, t), m));
}

function sheet({ map, w = 2.1, h = 2.97 }) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.004), [0, 0, 0, 0, 0, 0].map((_, i) => (i === 4 ? new THREE.MeshPhysicalMaterial({ map, roughness: 0.9 }) : mat('#f7f5f0'))));
  return shadowed(m);
}

function bottle({ glass = '#6e7458', label, cap = '#1d1d1b', h = 1.5, r = 0.33 }) {
  const g = new THREE.Group();
  const prof = [[0, 0], [r * 0.92, 0], [r, 0.05], [r, h * 0.7], [r * 0.95, h * 0.76], [r * 0.45, h * 0.86], [r * 0.38, h * 0.9], [r * 0.38, h * 0.98], [0, h * 0.98]];
  const body = lathe(prof, mat(glass, { roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 }));
  const capm = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.44, r * 0.44, h * 0.16, 48), mat(cap, { roughness: 0.4 }));
  capm.position.y = h * 1.05;
  g.add(body, capm);
  if (label) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.004, r + 0.004, h * 0.42, 96, 1, true, -Math.PI * 0.55, Math.PI * 1.1), new THREE.MeshPhysicalMaterial({ map: label, roughness: 0.85 }));
    l.position.y = h * 0.36;
    g.add(l);
  }
  return shadowed(g);
}

function jar({ color = '#eee9e0', lid = '#c9a58a', label, r = 0.45, h = 0.5 }) {
  const g = new THREE.Group();
  const prof = [[0, 0], [r * 0.95, 0], [r, 0.04], [r, h], [0, h]];
  g.add(lathe(prof, mat(color, { roughness: 0.25, clearcoat: 0.6 })));
  const l = new THREE.Mesh(new RoundedBoxGeometry(r * 2.04, 0.16, r * 2.04, 4, 0.06), mat(lid, { roughness: 0.55 }));
  l.geometry = new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.17, 64);
  l.position.y = h + 0.085;
  g.add(l);
  if (label) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.003, r + 0.003, h * 0.62, 96, 1, true, -Math.PI * 0.5, Math.PI), new THREE.MeshPhysicalMaterial({ map: label, roughness: 0.85 }));
    m.position.y = h * 0.48;
    g.add(m);
  }
  return shadowed(g);
}

function soap({ color = '#c9a58a', w = 0.9, h = 0.28, d = 0.6, stamp }) {
  const g = new THREE.Group();
  const s = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 6, 0.09), mat(color, { roughness: 0.75, sheen: 0.3 }));
  s.position.y = h / 2;
  g.add(s);
  if (stamp) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.7, d * 0.7), new THREE.MeshPhysicalMaterial({ map: stamp, transparent: true, roughness: 0.8 }));
    p.rotation.x = -Math.PI / 2;
    p.position.y = h + 0.001;
    g.add(p);
  }
  return shadowed(g);
}

function stone({ color = '#d8d2c7', w = 2.4, h = 0.22, d = 1.4 }) {
  const s = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, 0.05), mat(color, { roughness: 0.95 }));
  s.position.y = h / 2;
  const g = new THREE.Group();
  g.add(s);
  return shadowed(g);
}

function vase({ color, prof, rough = 0.85 }) {
  return shadowed(lathe(prof, mat(color, { roughness: rough, clearcoat: rough < 0.5 ? 0.4 : 0 }), 128));
}

function plinth({ color = '#efebe4', w = 1.2, h = 1, d = 1.2, round = false }) {
  const geo = round ? new THREE.CylinderGeometry(w / 2, w / 2, h, 96) : new RoundedBoxGeometry(w, h, d, 4, 0.02);
  const m = new THREE.Mesh(geo, mat(color, { roughness: 0.92 }));
  m.position.y = h / 2;
  const g = new THREE.Group();
  g.add(m);
  return shadowed(g);
}

// ---------- etiquetas y gráficas de las marcas ficticias ----------
const CA = { crema: '#ece0c8', carbon: '#1d1b19', salvia: '#93a68c', terracota: '#b5634b' };
const SV = { hueso: '#eee9e0', oliva: '#6e7458', arcilla: '#c9a58a', negro: '#1b1b19' };

function centerText(g, txt, x, y, font, color) {
  g.font = font; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x, y);
}

const cafeBagLabel = (fondo = CA.carbon, nombre = 'Blend del puerto', acento = CA.salvia) => tex(900, 1300, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = fondo; g.fillRect(70, 260, w - 140, 760);
  centerText(g, 'Cerro', w / 2, 430, 'italic 400 150px Fraunces', CA.crema);
  centerText(g, 'Alegre', w / 2, 570, '400 150px Fraunces', CA.crema);
  g.strokeStyle = CA.salvia; g.lineWidth = 6; g.beginPath(); g.moveTo(250, 680); g.lineTo(650, 680); g.stroke();
  centerText(g, 'TOSTADURÍA · VALPARAÍSO', w / 2, 750, '600 34px "DM Sans"', CA.crema);
  centerText(g, nombre, w / 2, 880, 'italic 400 64px Fraunces', acento);
  centerText(g, '250 g  ·  grano entero', w / 2, 1120, '600 36px "DM Sans"', CA.carbon);
});

const cafeCardFront = () => tex(1020, 660, (g, w, h) => {
  g.fillStyle = CA.carbon; g.fillRect(0, 0, w, h);
  centerText(g, 'Cerro', w / 2, h / 2 - 60, 'italic 400 150px Fraunces', CA.crema);
  centerText(g, 'Alegre', w / 2, h / 2 + 80, '400 150px Fraunces', CA.crema);
});
const cafeCardBack = () => tex(1020, 660, (g, w, h) => {
  g.fillStyle = CA.crema; g.fillRect(0, 0, w, h);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillStyle = CA.carbon; g.font = 'italic 400 64px Fraunces'; g.fillText('Valentina Ríos', 80, 200);
  g.font = '600 30px "DM Sans"'; g.fillStyle = CA.terracota; g.fillText('TOSTADORA', 80, 250);
  g.fillStyle = CA.carbon; g.font = '400 30px "DM Sans"';
  g.fillText('Tostaduría y cafetería', 80, 470);
  g.fillText('Cerro Alegre, Valparaíso', 80, 520);
  g.fillStyle = CA.salvia; g.beginPath(); g.arc(w - 150, 150, 70, 0, Math.PI * 2); g.fill();
});
const cafeSticker = () => tex(600, 600, (g, w, h) => {
  g.fillStyle = CA.terracota; g.beginPath(); g.arc(w / 2, h / 2, 290, 0, Math.PI * 2); g.fill();
  centerText(g, 'CA', w / 2, h / 2 + 10, 'italic 400 240px Fraunces', CA.crema);
});
const cafeLetter = () => tex(1050, 1485, (g, w, h) => {
  g.fillStyle = '#fbf8f2'; g.fillRect(0, 0, w, h);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillStyle = CA.carbon; g.font = 'italic 400 70px Fraunces'; g.fillText('Cerro Alegre', 90, 170);
  g.font = '600 22px "DM Sans"'; g.fillStyle = CA.terracota; g.fillText('TOSTADURÍA · VALPARAÍSO', 92, 215);
  g.fillStyle = '#9b958c';
  for (let i = 0; i < 14; i++) { const y = 400 + i * 52; g.fillRect(92, y, i % 5 === 4 ? 520 : 860, 10); }
  g.fillStyle = CA.salvia; g.fillRect(92, h - 160, w - 184, 6);
});
const swatch = (c, name) => tex(400, 560, (g, w, h) => {
  g.fillStyle = '#faf7f1'; g.fillRect(0, 0, w, h);
  g.fillStyle = c; g.fillRect(0, 0, w, 400);
  g.textAlign = 'left'; g.fillStyle = '#1d1b19'; g.font = '600 34px "DM Sans"'; g.fillText(name, 30, 470);
  g.font = '400 28px "DM Sans"'; g.fillStyle = '#6b665e'; g.fillText(c.toUpperCase(), 30, 515);
});

const salviaBottleLabel = (title) => tex(1400, 560, (g, w, h) => {
  g.fillStyle = SV.hueso; g.fillRect(0, 0, w, h);
  centerText(g, 'salvia', w / 2, 200, 'italic 400 150px "Instrument Serif"', SV.negro);
  centerText(g, title, w / 2, 330, '500 40px "Inter Tight"', SV.oliva);
  g.fillStyle = SV.oliva; g.fillRect(w / 2 - 80, 400, 160, 4);
  centerText(g, '200 ml', w / 2, 470, '500 32px "Inter Tight"', SV.negro);
});
const salviaJarLabel = () => tex(1200, 420, (g, w, h) => {
  g.fillStyle = SV.oliva; g.fillRect(0, 0, w, h);
  centerText(g, 'salvia', w / 2, 170, 'italic 400 130px "Instrument Serif"', SV.hueso);
  centerText(g, 'BÁLSAMO DE CALÉNDULA', w / 2, 300, '500 34px "Inter Tight"', SV.hueso);
});
const salviaStamp = () => tex(600, 400, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.globalAlpha = 0.28;
  centerText(g, 'salvia', w / 2, h / 2, 'italic 400 170px "Instrument Serif"', '#3e3a33');
});

// ---------- escenas ----------
const scenes = {
  'cafe-hero'() {
    scene.background = new THREE.Color(BG || CA.crema);
    scene.add(backdrop(BG || CA.crema));
    const b = bag({ color: CA.crema, label: cafeBagLabel() });
    b.position.set(-0.55, 0, -0.2);
    b.rotation.y = 0.32;
    const c1 = cup({ body: CA.carbon });
    c1.position.set(0.75, 0.08, 0.55);
    const s1 = saucer(CA.carbon);
    s1.position.set(0.75, 0, 0.55);
    const c2 = cup({ body: CA.salvia, handle: true });
    c2.position.set(1.55, 0, -0.35);
    c2.rotation.y = 2.4;
    scene.add(b, c1, s1, c2);
    camera.position.set(0.9, 2.1, 6.6);
    camera.lookAt(0.45, 0.72, 0);
  },
  'cafe-identidad'() {
    const bg = BG || '#780000';
    scene.background = new THREE.Color(bg);
    scene.add(surface());
    const letter = sheet({ map: cafeLetter() });
    letter.rotation.set(-Math.PI / 2, 0, 0.06);
    letter.position.set(-0.75, 0.002, -0.1);
    const b = bag({ color: CA.crema, label: cafeBagLabel() });
    b.rotation.set(-Math.PI / 2, 0, -0.1);
    b.position.set(1.5, 0.21, -0.35);
    const k1 = card({ front: cafeCardFront(), back: cafeCardBack(), w: 1.1, h: 0.71 });
    k1.rotation.set(-Math.PI / 2, 0, -0.14);
    k1.position.set(0.55, 0.008, 1.25);
    const k2 = card({ front: cafeCardBack(), back: cafeCardFront(), w: 1.1, h: 0.71 });
    k2.rotation.set(-Math.PI / 2, 0, 0.08);
    k2.position.set(1.45, 0.024, 1.45);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.004, 64), [mat('#eee'), new THREE.MeshPhysicalMaterial({ map: cafeSticker(), roughness: 0.6 }), mat('#eee')]);
    st.position.set(-0.05, 0.02, 1.45);
    shadowed(st);
    const c = cup({ body: CA.carbon });
    c.position.set(2.55, 0.08, 0.9);
    const s = saucer(CA.carbon);
    s.position.set(2.55, 0, 0.9);
    const sw = [[CA.crema, 'Crema'], [CA.carbon, 'Carbón'], [CA.salvia, 'Salvia'], [CA.terracota, 'Terracota']].map(([col, n], i) => {
      const k = card({ front: swatch(col, n), w: 0.5, h: 0.7 });
      k.rotation.set(-Math.PI / 2, 0, 0.04);
      k.position.set(-2.55, 0.006, -1.25 + i * 0.82);
      return k;
    });
    scene.add(letter, b, k1, k2, st, c, s, ...sw);
    camera.fov = 24;
    if (W / H > 1.6) camera.position.set(0.1, 12.6, 1.6);
    else camera.position.set(0.15, 11.8, 1.7);
    camera.lookAt(0.1, 0, 0.1);
  },
  'cafe-bolsa'() {
    const v = { carbon: [CA.carbon, 'Blend del puerto', CA.salvia], salvia: ['#5f7359', 'Huila lavado', CA.crema], terracota: [CA.terracota, 'Cusco natural', CA.crema] }[q.get('v') || 'carbon'];
    scene.background = new THREE.Color(BG || CA.crema);
    scene.add(backdrop());
    const b = bag({ color: CA.crema, label: cafeBagLabel(...v) });
    b.rotation.y = 0.28;
    scene.add(b);
    camera.fov = 26;
    camera.position.set(0.4, 1.6, 5.2);
    camera.lookAt(0, 0.85, 0);
  },
  'salvia-producto'() {
    const bg = BG || SV.hueso;
    scene.background = new THREE.Color(bg);
    scene.add(backdrop(bg));
    const st = stone({ color: '#d9d2c4' });
    st.position.set(0, 0, 0);
    const b1 = bottle({ glass: SV.oliva, label: salviaBottleLabel('ACEITE CORPORAL · ROMERO') });
    b1.position.set(-0.55, 0.22, -0.15);
    b1.rotation.y = 0.1;
    const b2 = bottle({ glass: '#3f3b33', label: salviaBottleLabel('JABÓN LÍQUIDO · LAVANDA'), h: 1.15, r: 0.3 });
    b2.position.set(0.25, 0.22, -0.3);
    b2.rotation.y = -0.15;
    const j = jar({ label: salviaJarLabel() });
    j.position.set(0.95, 0.22, 0.2);
    j.rotation.y = -0.4;
    const s = soap({ stamp: salviaStamp() });
    s.position.set(-2.05, 0, 0.75);
    s.rotation.y = 0.35;
    const s2 = soap({ color: '#e6dccb', stamp: salviaStamp() });
    s2.position.set(-2.0, 0.28, 0.72);
    s2.rotation.y = 0.15;
    scene.add(st, b1, b2, j, s, s2);
    camera.position.set(0.4, 2.0, 7);
    camera.lookAt(-0.05, 0.75, 0);
  },
  'salvia-jabon'() {
    const bg = BG || '#c9a58a';
    scene.background = new THREE.Color(bg);
    scene.add(surface(bg, 0.95));
    const s = soap({ color: SV.hueso, stamp: salviaStamp(), w: 1.4, d: 0.95, h: 0.4 });
    s.rotation.y = 0.5;
    const s2 = soap({ color: SV.oliva, stamp: salviaStamp(), w: 1.4, d: 0.95, h: 0.4 });
    s2.position.set(1.0, 0, -1.1);
    s2.rotation.y = -0.2;
    scene.add(s, s2);
    camera.fov = 30;
    camera.position.set(0.4, 4.2, 3.4);
    camera.lookAt(0.3, 0.2, -0.3);
  },
  'salvia-frasco'() {
    const bg = BG || SV.oliva;
    scene.background = new THREE.Color(bg);
    scene.add(backdrop(bg));
    const b1 = bottle({ glass: '#2e2b25', label: salviaBottleLabel('ACEITE CORPORAL · ROMERO'), h: 1.7, r: 0.38 });
    b1.rotation.y = 0.05;
    scene.add(b1);
    camera.fov = 26;
    camera.position.set(0, 1.4, 6);
    camera.lookAt(0, 0.95, 0);
  },
  ceramica() {
    const bg = BG || '#ece7df';
    scene.background = new THREE.Color(bg);
    scene.add(backdrop(bg));
    const p1 = plinth({ w: 1.3, h: 0.9, d: 1.3 });
    p1.position.set(-1.1, 0, 0);
    const p2 = plinth({ w: 1.1, h: 0.45, round: true });
    p2.position.set(0.55, 0, 0.35);
    const p3 = plinth({ w: 1.0, h: 1.35, d: 1.0 });
    p3.position.set(1.75, 0, -0.6);
    const v1 = vase({ color: '#a4553a', prof: [[0, 0], [0.3, 0], [0.34, 0.05], [0.46, 0.4], [0.48, 0.6], [0.36, 0.95], [0.2, 1.15], [0.18, 1.3], [0.22, 1.36], [0.2, 1.37], [0.15, 1.3], [0, 1.1]] });
    v1.position.set(-1.1, 0.9, 0);
    const v2 = vase({ color: '#f1ede6', rough: 0.4, prof: [[0, 0], [0.25, 0], [0.3, 0.04], [0.62, 0.25], [0.7, 0.36], [0.68, 0.38], [0.6, 0.32], [0.28, 0.12], [0, 0.1]] });
    v2.position.set(0.55, 0.45, 0.35);
    const v3 = vase({ color: '#2f4aa0', rough: 0.45, prof: [[0, 0], [0.2, 0], [0.24, 0.04], [0.26, 0.5], [0.22, 0.75], [0.12, 0.9], [0.1, 1.05], [0.13, 1.1], [0.11, 1.11], [0.08, 1.05], [0, 0.95]] });
    v3.position.set(1.75, 1.35, -0.6);
    scene.add(p1, p2, p3, v1, v2, v3);
    camera.position.set(0.35, 2.2, 8.2);
    camera.lookAt(0.3, 0.95, 0);
  },
  'ceramica-detalle'() {
    const bg = BG || '#a4553a';
    scene.background = new THREE.Color(bg);
    scene.add(surface(bg, 0.95));
    const v = vase({ color: '#f1ede6', rough: 0.4, prof: [[0, 0], [0.25, 0], [0.3, 0.04], [0.62, 0.25], [0.7, 0.36], [0.68, 0.38], [0.6, 0.32], [0.28, 0.12], [0, 0.1]] });
    const v2 = vase({ color: '#1f1d1b', rough: 0.7, prof: [[0, 0], [0.2, 0], [0.24, 0.03], [0.42, 0.3], [0.44, 0.34], [0.42, 0.35], [0.38, 0.3], [0.2, 0.08], [0, 0.07]] });
    v2.position.set(1.05, 0, -0.55);
    scene.add(v, v2);
    camera.fov = 30;
    camera.position.set(0.2, 3.2, 2.9);
    camera.lookAt(0.4, 0.1, -0.2);
  },
};

if (!scenes[SCENE]) throw new Error('Escena desconocida: ' + SCENE);
scenes[SCENE]();
camera.aspect = W / H;
camera.updateProjectionMatrix();
renderer.render(scene, camera);
window.__listo = true;
