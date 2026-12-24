/**
 * Escena 3D de la portada (dirección visual final).
 *
 * Un escritorio real en tres dimensiones: computador de aluminio cepillado con la tapa que se abre,
 * celular sobre un volumen burdeos, paneles de acrílico celadón translúcido y la silueta del
 * personaje (el PNG oficial, plano, proyectando su sombra). Las pantallas muestran las imágenes de
 * ejemplo de cada vista (marcas ficticias).
 *
 * Interacción:
 * - la cámara sigue al cursor y cambia de encuadre con cada pestaña;
 * - se puede arrastrar para girar el escritorio (vuelve solo a su lugar);
 * - clic en una pantalla para acercarse; clic de nuevo o Escape para volver;
 * - al bajar por la página, el escritorio gira y la tapa se cierra un poco.
 *
 * El HTML de `HeroEscena.astro` queda como respaldo: si WebGL no está o no conviene cargarlo, se ve
 * la escena en capas CSS.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface VistaTex {
  id: string;
  laptop: string;
  phone: string | null;
  /** Pieza que flota sobre la escena (otra web, envase, publicación o anuncio). */
  card: string | null;
  pose: string;
  alt: string;
}
export interface Hero3DOpts {
  root: HTMLElement;
  stage: HTMLElement;
  vistas: VistaTex[];
  print: string;
  initial: string;
  reduce: boolean;
  onFocusChange?: (f: 'none' | 'laptop' | 'phone') => void;
}

const C = {
  celadon: new THREE.Color('#7DC4CE'),
  burdeos: new THREE.Color('#780000'),
  aluminio: new THREE.Color('#c9ccd1'),
  negro: new THREE.Color('#0b0b0c'),
};

type Vec3 = [number, number, number];
const ENCUADRE: Record<string, { pos: Vec3; target: Vec3 }> = {
  web: { pos: [0.9, 4.0, 12.4], target: [0.4, 0.95, 0] },
  branding: { pos: [2.6, 7.0, 10.8], target: [0.9, 0.85, 0.2] },
  redes: { pos: [3.0, 3.3, 10.8], target: [0.75, 1.0, 0.3] },
  ads: { pos: [-1.5, 4.6, 13.2], target: [0.4, 1.0, 0] },
};
const FOCO: Record<'laptop' | 'phone', { pos: Vec3; target: Vec3 }> = {
  laptop: { pos: [-0.95, 1.75, 5.0], target: [-1.0, 1.2, -1.0] },
  phone: { pos: [2.35, 1.45, 3.9], target: [2.0, 1.35, 0.5] },
};

const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));

/** Ajusta una textura para que cubra un plano de proporción `aspect` sin deformarse. */
function cover(tex: THREE.Texture, aspect: number, top = false) {
  const img = tex.image as { width: number; height: number };
  const ia = img.width / img.height;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  if (ia > aspect) {
    tex.repeat.set(aspect / ia, 1);
    tex.offset.set((1 - aspect / ia) / 2, 0);
  } else {
    tex.repeat.set(1, ia / aspect);
    tex.offset.set(0, top ? 1 - ia / aspect : (1 - ia / aspect) / 2);
  }
}

export function iniciarHero3D(o: Hero3DOpts) {
  const { stage, reduce } = o;
  const canvas = document.createElement('canvas');
  canvas.className = 'hs__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  stage.append(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const dprMax = matchMedia('(pointer: coarse)').matches ? 1.5 : 2;
  renderer.setPixelRatio(Math.min(devicePixelRatio, dprMax));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  const loader = new THREE.TextureLoader();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const texCache = new Map<string, Promise<THREE.Texture>>();
  const tex = (url: string) => {
    let p = texCache.get(url);
    if (!p) {
      p = loader.loadAsync(url).then((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = maxAniso;
        return t;
      });
      texCache.set(url, p);
    }
    return p;
  };

  // Luces
  scene.add(new THREE.HemisphereLight(0xffffff, 0xdfe3e6, 0.55));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-4, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -7;
  sun.shadow.camera.right = 7;
  sun.shadow.camera.top = 6;
  sun.shadow.camera.bottom = -5;
  sun.shadow.radius = 6;
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xd9f1f4, 0.7);
  rim.position.set(6, 4, -5);
  scene.add(rim);

  // Piso que solo recibe sombra
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const desk = new THREE.Group();
  scene.add(desk);

  // Acrílico celadón
  const acrilico = new THREE.MeshPhysicalMaterial({
    color: C.celadon,
    transmission: 1,
    thickness: 0.6,
    roughness: 0.06,
    ior: 1.49,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    attenuationColor: C.celadon,
    attenuationDistance: 1.6,
    specularIntensity: 1,
    transparent: true,
    opacity: 0.42,
  });
  const panel = new THREE.Mesh(new RoundedBoxGeometry(3.4, 2.3, 0.16, 5, 0.07), acrilico);
  panel.position.set(-1.9, 2.0, -1.75);
  panel.rotation.set(-0.05, 0.42, -0.06);
  panel.castShadow = true;
  desk.add(panel);
  // cantos brillantes y una banda de reflejo: así el acrílico se lee como material, no como un bloque plano
  const canto = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 });
  const brillo = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false });
  for (const pn of [panel]) {
    pn.add(new THREE.LineSegments(new THREE.EdgesGeometry(pn.geometry, 30), canto));
    const p = pn.geometry.parameters;
    const band = new THREE.Mesh(new THREE.PlaneGeometry(p.width * 0.16, p.height * 0.92), brillo);
    band.position.set(-p.width * 0.18, 0, p.depth / 2 + 0.002);
    pn.add(band);
    const band2 = band.clone();
    band2.scale.x = 0.35;
    band2.position.x += p.width * 0.13;
    pn.add(band2);
  }

  // Computador
  const alu = new THREE.MeshPhysicalMaterial({ color: C.aluminio, metalness: 1, roughness: 0.34, anisotropy: 0.7, anisotropyRotation: Math.PI / 2, clearcoat: 0.25 });
  const negroBrillo = new THREE.MeshPhysicalMaterial({ color: C.negro, metalness: 0.2, roughness: 0.22, clearcoat: 1 });
  // Teclado: teclas dibujadas en una textura, en gris grafito sobre el aluminio (no un rectángulo plano).
  const kc = document.createElement('canvas');
  kc.width = 1024;
  kc.height = 360;
  const kx = kc.getContext('2d')!;
  kx.fillStyle = '#9a9ea3';
  kx.fillRect(0, 0, kc.width, kc.height);
  const filas = [14, 14, 13, 12, 10];
  filas.forEach((n, r) => {
    const h = kc.height / filas.length;
    const w = kc.width / 14.6;
    const off = (kc.width - n * w) / 2;
    for (let i = 0; i < n; i++) {
      const ancho = r === 4 && i === 4 ? w * 4 : w;
      if (r === 4 && i > 4) continue;
      const x = r === 4 && i > 4 ? 0 : off + i * w;
      kx.fillStyle = '#3a3d41';
      kx.beginPath();
      kx.roundRect(x + 5, r * h + 6, (r === 4 && i === 4 ? ancho : w) - 10, h - 12, 7);
      kx.fill();
    }
  });
  const kTex = new THREE.CanvasTexture(kc);
  kTex.colorSpace = THREE.SRGBColorSpace;
  kTex.anisotropy = 8;
  const teclado = new THREE.MeshStandardMaterial({ map: kTex, roughness: 0.7 });

  const laptop = new THREE.Group();
  laptop.position.set(-1.05, 0, 0.05);
  laptop.rotation.y = 0.08;
  desk.add(laptop);
  const W = 3.25;
  const D = 2.25;
  const base = new THREE.Mesh(new RoundedBoxGeometry(W, 0.11, D, 4, 0.05), alu);
  base.position.y = 0.055;
  base.castShadow = true;
  base.receiveShadow = true;
  laptop.add(base);
  const keys = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.84, D * 0.42), teclado);
  keys.rotation.x = -Math.PI / 2;
  keys.position.set(0, 0.112, -0.32);
  laptop.add(keys);
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.32, D * 0.26), new THREE.MeshPhysicalMaterial({ color: '#bfc3c8', metalness: 1, roughness: 0.25 }));
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(0, 0.112, 0.62);
  laptop.add(pad);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.11, -D / 2 + 0.03);
  laptop.add(lidPivot);
  const LH = 2.1;
  const lid = new THREE.Mesh(new RoundedBoxGeometry(W, LH, 0.07, 4, 0.035), alu);
  lid.position.set(0, LH / 2, -0.035);
  lid.castShadow = true;
  lidPivot.add(lid);
  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.06, LH - 0.06), negroBrillo);
  bezel.position.set(0, LH / 2, 0.001);
  lidPivot.add(bezel);
  const SW = W - 0.22;
  const SH = SW / 1.6;
  const screenGeo = new THREE.PlaneGeometry(SW, SH);
  const mkScreen = () => {
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
    const mesh = new THREE.Mesh(screenGeo, m);
    mesh.position.set(0, LH / 2 + 0.03, 0.004);
    lidPivot.add(mesh);
    return mesh;
  };
  const scrA = mkScreen();
  const scrB = mkScreen();
  scrB.position.z = 0.005;
  // reflejo suave sobre la pantalla
  const glare = new THREE.Mesh(
    screenGeo,
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.06, roughness: 0.05, metalness: 0, clearcoat: 1 }),
  );
  glare.position.set(0, LH / 2 + 0.03, 0.007);
  glare.renderOrder = 3;
  (glare.material as THREE.Material).depthWrite = false;
  lidPivot.add(glare);

  // Volumen burdeos
  // El color se compensa por la iluminación: en pantalla se lee como #780000.
  const burdeos = new THREE.MeshPhysicalMaterial({ color: C.burdeos.clone().multiplyScalar(0.5), roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  const slab = new THREE.Mesh(new RoundedBoxGeometry(2.55, 0.48, 1.45, 5, 0.06), burdeos);
  slab.position.set(2.05, 0.24, 0.55);
  slab.rotation.y = -0.12;
  slab.castShadow = true;
  slab.receiveShadow = true;
  desk.add(slab);
  const slabTop = 0.48;

  // Celular
  const phone = new THREE.Group();
  phone.position.set(2.0, slabTop, 0.55);
  phone.rotation.set(0, -0.28, 0);
  desk.add(phone);
  const PW = 0.82;
  const PH = 1.72;
  const pbody = new THREE.Mesh(new RoundedBoxGeometry(PW, PH, 0.08, 6, 0.039), new THREE.MeshPhysicalMaterial({ color: '#1a1b1d', metalness: 0.9, roughness: 0.28 }));
  pbody.position.y = PH / 2;
  pbody.castShadow = true;
  const ptilt = new THREE.Group();
  ptilt.rotation.x = -0.12;
  ptilt.add(pbody);
  phone.add(ptilt);
  const pgeo = new THREE.PlaneGeometry(PW - 0.07, PH - 0.07);
  const mkPhoneScr = () => {
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
    const mesh = new THREE.Mesh(pgeo, m);
    mesh.position.set(0, PH / 2, 0.042);
    ptilt.add(mesh);
    return mesh;
  };
  const pA = mkPhoneScr();
  const pB = mkPhoneScr();
  pB.position.z = 0.043;
  const island = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.06, 0.01, 3, 0.03), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  island.position.set(0, PH - 0.1, 0.046);
  island.renderOrder = 3;
  ptilt.add(island);

  // Pieza impresa (branding)
  const printMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, transparent: true, opacity: 0 });
  const printMesh = new THREE.Mesh<THREE.BoxGeometry, THREE.Material | THREE.Material[]>(new THREE.BoxGeometry(1.75, 0.02, 1.22), printMat);
  printMesh.position.set(1.95, slabTop + 0.012, 0.58);
  printMesh.rotation.y = -0.22;
  printMesh.castShadow = true;
  printMesh.visible = false;
  desk.add(printMesh);
  tex(o.print).then((t) => {
    cover(t, 1.75 / 1.22);
    // la imagen va en la cara superior (índice 2 en BoxGeometry)
    const top = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, transparent: true, opacity: 0 });
    printMesh.material = [printMat, printMat, top, printMat, printMat, printMat];
  });

  // Pieza flotante: una lámina fina con borde blanco que flota en profundidad
  const cardGroup = new THREE.Group();
  cardGroup.position.set(1.15, 2.55, 1.35);
  desk.add(cardGroup);
  const cardFrame = new THREE.Mesh(
    new RoundedBoxGeometry(1, 1, 0.03, 3, 0.03),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.35, clearcoat: 0.6, transparent: true, opacity: 0 }),
  );
  cardFrame.castShadow = true;
  cardGroup.add(cardFrame);
  const cardImgMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, toneMapped: false });
  const cardImg = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), cardImgMat);
  cardImg.position.z = 0.017;
  cardGroup.add(cardImg);
  let cardShown = 0;
  let cardGoal = 0;
  let cardUrl = '';
  async function setCard(url: string | null) {
    cardGoal = 0;
    cardUrl = url ?? '';
    if (!url) return;
    const t = await tex(url);
    if (cardUrl !== url) return;
    const img = t.image as { width: number; height: number };
    const a = img.width / img.height;
    const w = a >= 1 ? 1.55 : 1.15;
    const h = w / a;
    cardFrame.scale.set(w + 0.1, h + 0.1, 1);
    cardImg.scale.set(w, h, 1);
    cardImgMat.map = t;
    cardImgMat.needsUpdate = true;
    // espera a que la anterior se vaya antes de mostrar la nueva
    setTimeout(() => {
      if (cardUrl === url) cardGoal = 1;
    }, reduce ? 0 : 350);
  }

  // Personaje: el PNG oficial en un plano, de pie sobre el volumen, con sombra real.
  const charGroup = new THREE.Group();
  charGroup.position.set(3.05, slabTop, 0.75);
  desk.add(charGroup);
  const charMat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.5, opacity: 0, color: 0xffffff });
  const charMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), charMat);
  charMesh.castShadow = true;
  charGroup.add(charMesh);
  const charDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5 });
  charMesh.customDepthMaterial = charDepth;
  const setPose = (url: string) =>
    tex(url).then((t) => {
      const img = t.image as { width: number; height: number };
      const h = 0.78;
      charMesh.scale.set((h * img.width) / img.height, h, 1);
      charMesh.position.y = h / 2;
      charMat.map = t;
      charDepth.map = t;
      charMat.needsUpdate = true;
      charDepth.needsUpdate = true;
    });

  // Estado
  const byId = new Map(o.vistas.map((v) => [v.id, v]));
  let vista = o.initial;
  let focus: 'none' | 'laptop' | 'phone' = 'none';
  const cam = { pos: new THREE.Vector3(...ENCUADRE[vista]!.pos), target: new THREE.Vector3(...ENCUADRE[vista]!.target) };
  const camGoal = { pos: cam.pos.clone(), target: cam.target.clone() };
  let laptopFront = scrA;
  let phoneFront = pA;
  let phoneShown = 1;
  let phoneGoal = 1;
  let printShown = 0;
  let printGoal = 0;
  let screensOn = 0;

  const fade = { laptop: 1, phone: 1 };
  async function setScreen(which: 'laptop' | 'phone', url: string | null) {
    if (!url) return;
    const t = await tex(url);
    if (which === 'laptop') {
      cover(t, SW / SH, true);
      const back = laptopFront === scrA ? scrB : scrA;
      (back.material as THREE.MeshBasicMaterial).map = t;
      (back.material as THREE.MeshBasicMaterial).needsUpdate = true;
      back.renderOrder = 2;
      laptopFront.renderOrder = 1;
      (back.material as THREE.MeshBasicMaterial).opacity = 0;
      laptopFront = back;
      fade.laptop = 0;
    } else {
      cover(t, (PW - 0.07) / (PH - 0.07), true);
      const back = phoneFront === pA ? pB : pA;
      (back.material as THREE.MeshBasicMaterial).map = t;
      (back.material as THREE.MeshBasicMaterial).needsUpdate = true;
      back.renderOrder = 2;
      phoneFront.renderOrder = 1;
      (back.material as THREE.MeshBasicMaterial).opacity = 0;
      phoneFront = back;
      fade.phone = 0;
    }
  }

  function aplicarVista(id: string) {
    const v = byId.get(id);
    if (!v) return;
    vista = id;
    setScreen('laptop', v.laptop);
    if (v.phone) setScreen('phone', v.phone);
    phoneGoal = v.phone ? 1 : 0;
    printGoal = id === 'branding' ? 1 : 0;
    if (id === 'branding') printMesh.visible = true;
    setPose(v.pose);
    setCard(v.card);
    canvas.dataset.vista = id;
    if (focus === 'none') {
      camGoal.pos.set(...ENCUADRE[id]!.pos);
      camGoal.target.set(...ENCUADRE[id]!.target);
    }
  }

  function setFocus(f: 'none' | 'laptop' | 'phone') {
    if (f === 'phone' && phoneGoal === 0) f = 'none';
    focus = f;
    const e = f === 'none' ? ENCUADRE[vista]! : FOCO[f];
    camGoal.pos.set(...e.pos);
    camGoal.target.set(...e.target);
    o.root.dataset.foco = f;
    o.onFocusChange?.(f);
  }

  // Interacción
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const pointer = new THREE.Vector2(0, 0);
  const ndc = new THREE.Vector2(9, 9);
  let drag = 0;
  let dragGoal = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragStartVal = 0;
  let moved = false;
  let hover: 'none' | 'laptop' | 'phone' = 'none';
  let inside = false;
  const ray = new THREE.Raycaster();
  const hitLaptop: THREE.Object3D[] = [lid, bezel, scrA, scrB, base];
  const hitPhone: THREE.Object3D[] = [pbody, pA, pB];

  const pick = (): 'none' | 'laptop' | 'phone' => {
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects([...hitLaptop, ...(phoneGoal ? hitPhone : [])], false)[0];
    if (!h) return 'none';
    return hitPhone.includes(h.object) ? 'phone' : 'laptop';
  };

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    pointer.set(x - 0.5, y - 0.5);
    ndc.set(x * 2 - 1, -(y * 2 - 1));
    if (dragging) {
      const dx = (e.clientX - dragStartX) / r.width;
      if (Math.abs(dx) > 0.01) moved = true;
      dragGoal = THREE.MathUtils.clamp(dragStartVal + dx * 1.2, -0.3, 0.3);
    }
    wake();
  };
  if (fine) {
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerenter', () => {
      inside = true;
      wake();
    });
    canvas.addEventListener('pointerleave', () => {
      inside = false;
      pointer.set(0, 0);
      ndc.set(9, 9);
      wake();
    });
    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      moved = false;
      dragStartX = e.clientX;
      dragStartVal = dragGoal;
      canvas.setPointerCapture(e.pointerId);
      o.root.classList.add('is-dragging');
    });
    const end = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      o.root.classList.remove('is-dragging');
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      if (!moved) {
        const p = pick();
        setFocus(p === 'none' || p === focus ? 'none' : p);
      }
      dragGoal = 0;
      wake();
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && focus !== 'none') setFocus('none');
  });

  // Scroll: el escritorio gira un poco y la tapa se cierra al salir de la portada
  let scrollP = 0;
  const onScroll = () => {
    const r = stage.getBoundingClientRect();
    scrollP = THREE.MathUtils.clamp(-r.top / (r.height * 0.9), 0, 1);
    wake();
  };
  if (!reduce) addEventListener('scroll', onScroll, { passive: true });

  // Tamaño
  const resize = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // en pantallas angostas se aleja la cámara para que entre todo
    camera.fov = w / h < 1 ? 34 : 28;
    camera.updateProjectionMatrix();
    wake();
  };
  new ResizeObserver(resize).observe(stage);

  // Bucle (solo corre mientras hay algo que mover y la escena está a la vista)
  let visible = true;
  let raf = 0;
  let last = performance.now();
  let idleFrames = 0;
  const t0 = performance.now();
  let lidOpen = reduce ? 1 : 0;
  const wake = () => {
    idleFrames = 0;
    if (!raf && visible) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  new IntersectionObserver(([e]) => {
    visible = !!e?.isIntersecting;
    if (visible) wake();
  }).observe(stage);

  function frame(now: number) {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const k = reduce ? 1000 : 1;

    // apertura de la tapa
    if (lidOpen < 1) lidOpen = Math.min(1, (now - t0 - 250) / 1500);
    const open = ease(Math.max(0, lidOpen));
    const closed = Math.PI / 2 - 0.04;
    const openAngle = -0.2;
    lidPivot.rotation.x = closed + (openAngle - closed) * open + scrollP * 0.9;
    screensOn = damp(screensOn, open > 0.6 ? 1 : 0, 6 * k, dt);

    // pantallas
    fade.laptop = damp(fade.laptop, 1, 5 * k, dt);
    fade.phone = damp(fade.phone, 1, 5 * k, dt);
    (laptopFront.material as THREE.MeshBasicMaterial).opacity = fade.laptop * screensOn;
    const lb = laptopFront === scrA ? scrB : scrA;
    (lb.material as THREE.MeshBasicMaterial).opacity = (1 - fade.laptop) * screensOn;
    (phoneFront.material as THREE.MeshBasicMaterial).opacity = fade.phone;
    const pb = phoneFront === pA ? pB : pA;
    (pb.material as THREE.MeshBasicMaterial).opacity = 1 - fade.phone;

    // celular entra o sale; la pieza impresa aparece en branding
    phoneShown = damp(phoneShown, phoneGoal, 5 * k, dt);
    phone.scale.setScalar(Math.max(0.001, phoneShown));
    phone.position.z = 0.55 - (1 - phoneShown) * 0.6;
    phone.visible = phoneShown > 0.02;
    printShown = damp(printShown, printGoal, 4 * k, dt);
    const pm = printMesh.material;
    (Array.isArray(pm) ? pm : [pm]).forEach((m) => ((m as THREE.MeshStandardMaterial).opacity = printShown));
    printMesh.position.y = slabTop + 0.012 + (1 - printShown) * 0.6;
    printMesh.rotation.x = (1 - printShown) * -0.5;
    if (printShown < 0.01 && printGoal === 0) printMesh.visible = false;
    // En el acercamiento a una pantalla solo queda esa pantalla: sin personaje ni pieza flotante.
    charMat.opacity = damp(charMat.opacity, focus === 'none' ? 1 : 0, 6 * k, dt);
    charGroup.visible = charMat.opacity > 0.02;
    cardShown = damp(cardShown, focus === 'none' ? cardGoal : 0, 6 * k, dt);
    cardImgMat.opacity = cardShown;
    (cardFrame.material as THREE.MeshPhysicalMaterial).opacity = cardShown;
    cardGroup.visible = cardShown > 0.01;
    const bob = reduce ? 0 : Math.sin(now / 900) * 0.05;
    cardGroup.position.y = 2.55 + bob + (1 - cardShown) * 0.35;
    cardGroup.rotation.set(-0.06 + (reduce ? 0 : Math.sin(now / 1300) * 0.03), -0.32 + pointer.x * 0.25, 0.04);

    // hover
    if (fine && !dragging) {
      const h = pick();
      if (h !== hover) {
        hover = h;
        canvas.style.cursor = h === 'none' ? 'grab' : 'pointer';
        o.root.dataset.hover = h;
      }
    }
    laptop.position.y = damp(laptop.position.y, hover === 'laptop' && focus === 'none' ? 0.06 : 0, 8 * k, dt);
    ptilt.position.y = damp(ptilt.position.y, hover === 'phone' && focus === 'none' ? 0.08 : 0, 8 * k, dt);

    // giro por arrastre y scroll
    drag = damp(drag, dragGoal, (dragging ? 14 : 4) * k, dt);
    desk.rotation.y = drag + scrollP * 0.45;

    // personaje mira a la cámara
    charGroup.rotation.y = Math.atan2(camera.position.x - charGroup.position.x, camera.position.z - charGroup.position.z) - desk.rotation.y;

    // cámara
    const px = reduce ? 0 : pointer.x;
    const py = reduce ? 0 : pointer.y;
    const goalPos = camGoal.pos.clone().add(new THREE.Vector3(px * 1.4, -py * 0.8, 0));
    cam.pos.x = damp(cam.pos.x, goalPos.x, 3 * k, dt);
    cam.pos.y = damp(cam.pos.y, goalPos.y, 3 * k, dt);
    cam.pos.z = damp(cam.pos.z, goalPos.z, 3 * k, dt);
    cam.target.x = damp(cam.target.x, camGoal.target.x, 3 * k, dt);
    cam.target.y = damp(cam.target.y, camGoal.target.y, 3 * k, dt);
    cam.target.z = damp(cam.target.z, camGoal.target.z, 3 * k, dt);
    camera.position.copy(cam.pos);
    camera.lookAt(cam.target);

    renderer.render(scene, camera);

    const settled =
      lidOpen >= 1 &&
      cam.pos.distanceTo(goalPos) < 0.002 &&
      cam.target.distanceTo(camGoal.target) < 0.002 &&
      Math.abs(drag - dragGoal) < 0.0005 &&
      fade.laptop > 0.999 &&
      fade.phone > 0.999 &&
      Math.abs(phoneShown - phoneGoal) < 0.001 &&
      Math.abs(printShown - printGoal) < 0.001 &&
      charMat.opacity > 0.999 &&
      Math.abs(cardShown - cardGoal) < 0.001;
    idleFrames = settled ? idleFrames + 1 : 0;
    if (visible && (idleFrames < 20 || inside || dragging || (inside && !reduce && cardGoal > 0))) raf = requestAnimationFrame(frame);
  }

  // Primer estado
  const first = byId.get(o.initial)!;
  return Promise.all([tex(first.laptop), first.phone ? tex(first.phone) : null, tex(first.pose)]).then(() => {
    aplicarVista(o.initial);
    resize();
    wake();
    return {
      vista: aplicarVista,
      foco: setFocus,
      canvas,
    };
  });
}
