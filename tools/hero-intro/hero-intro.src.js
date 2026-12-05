/*
  Atomy Essence Nepal: cinematic Aqua Cream intro for the home page hero.
  Source file. The website loads the bundled copy, js/hero-intro.js (see package.json to rebuild).

  What is real 3D here: the jar body, lid, blue neck, inner cavity, cream surface, cream stream and box are
  WebGL meshes (Three.js) lit with an environment map. The printed labels come from the original product photo,
  projected onto the curved jar and the box faces, so the branding is exactly the real packaging.
  At the end the 3D product lands exactly on the existing hero picture (images/hero-product.webp) and hands over to it.

  Runs only when the page's boot script added html.intro-on (home page, first visit of the session,
  no reduced-motion). Any failure falls back to the normal hero.
*/
import {
  WebGLRenderer, Scene, OrthographicCamera, Group, Mesh, BufferGeometry, BufferAttribute, LatheGeometry,
  RingGeometry, CircleGeometry, PlaneGeometry, MeshBasicMaterial, MeshStandardMaterial, MeshPhysicalMaterial,
  TextureLoader, Texture, SRGBColorSpace, LinearFilter, Vector2, Vector3, DirectionalLight, AmbientLight, PMREMGenerator,
  AdditiveBlending, DoubleSide, CanvasTexture, NeutralToneMapping, LinearMipmapLinearFilter
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

(function () {
  'use strict';

  const html = document.documentElement;
  if (!html.classList.contains('intro-on')) return;
  html.classList.add('intro-running');
  const DEBUG = /[?&]introDebug=1/.test(location.search);
  if (DEBUG) html.classList.add('intro-debug');

  /* ---------------- Measurements of the original product photo (pixels) ---------------- */
  const DEG = Math.PI / 180;
  const PHOTO = {
    center: [804.9, 801.4],  // centre of images/hero-product.webp, in photo pixels
    scale: 0.6044,           // hero-product.webp pixels per photo pixel
    heroW: 840,              // hero-product.webp width
    tilt: 3 * DEG            // the photo is taken very slightly from above
  };
  const JAR = { cx: 424, r: 314, bottomY: 1159, topY: 537, seamY: 772, crop: [96, 524, 752, 1172] };
  const BOX = { l: 656, r: 1320, top: 446, bot: 1124, sideR: 1496, sideTop: 456, sideBot: 1104, crop: [646, 438, 1506, 1134], white: [1100, 520] };

  const R = JAR.r;
  const SIN = Math.sin(PHOTO.tilt), COS = Math.cos(PHOTO.tilt);
  const H = (JAR.bottomY - JAR.topY - 2 * R * SIN) / COS;   // jar height along its axis, lid included
  const YS = (JAR.bottomY - JAR.seamY) / COS;               // height of the lid seam
  const RN = R * 0.905;                                      // blue neck, outside
  const RNI = R * 0.83;                                      // opening (inside of the neck)
  const YN = YS + 0.58 * (H - YS);                           // top of the neck
  const YF = 80;                                             // inner floor
  const RT = 20, RB = 30;                                    // rounded corners: lid top, jar bottom
  const LT = 14;                                             // lid wall thickness

  // model space = photo pixels, origin at the centre of hero-product.webp, y up
  const mx = (px) => px - PHOTO.center[0];
  const my = (py) => PHOTO.center[1] - py;
  const JAR_POS = new Vector3(mx(JAR.cx), my(JAR.bottomY - R * SIN), 0);
  const JAR_ANCHOR = new Vector2(mx(JAR.cx), my((JAR.topY + JAR.bottomY) / 2));  // visual centre of the jar

  /* ---------------- Timeline (seconds after the loader starts fading) ---------------- */
  const T = {
    enter: [0.05, 1.05], yaw: [0.05, 1.45], veil: [0.25, 1.55], bg: [0.5, 1.85],
    lidOpen: [0.95, 1.9], tiltIn: [0.95, 1.75],
    head: [1.82, 2.12], fill: [2.0, 3.6], thin: [3.0, 3.3], tail: [3.28, 3.7], swirl: [3.18, 3.95], settle: [3.65, 4.2],
    lidClose: [4.05, 4.78], tiltOut: [4.74, 5.3],
    move: [4.85, 5.95], boxFall: [4.97, 5.79], boxSettle: [5.79, 6.14],
    type: 5.1, glossOut: [5.95, 6.25], cross: [6.3, 6.75]
  };
  const CHAR = 0.042;   // typing speed per visible character (seconds)

  /* The cream pour rendered in Blender (tools/hero-intro/blender/cream_pour.py): transparent frames that sit
     exactly on the jar while it holds still (tilted 22 degrees) during the pour. */
  const CREAM = { count: 60, fps: 24, t0: 1.8, w: 600, h: 1110, cy: 355 + 1110 / 2 };
  // phones get a half-size copy of the same frames (much less to download)
  const creamDir = Math.min(window.innerWidth || 1200, (window.screen && window.screen.width) || 1200) < 700 ? 'cream-s' : 'cream';
  const creamUrl = (i) => `images/intro/${creamDir}/f${String(i).padStart(3, '0')}.webp`;
  const creamFrames = new Array(CREAM.count);
  const creamLoad = Promise.all(Array.from({ length: CREAM.count }, (_, i) => new Promise((resolve, reject) => {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => { creamFrames[i] = im; (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(resolve); };
    im.onerror = () => reject(new Error('cream frame ' + i));
    im.src = creamUrl(i);
  })));
  creamLoad.catch(() => {});
  let useBlenderCream = false;

  /* ---------------- Small helpers ---------------- */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const prog = (t, w) => clamp((t - w[0]) / (w[1] - w[0]), 0, 1);
  const smooth = (p) => p * p * (3 - 2 * p);
  const easeOut = (p) => 1 - Math.pow(1 - p, 3);
  const easeIn = (p) => p * p * p;
  const easeInOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const easeOutBack = (p) => { const c = 1.35; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
  const $ = (s) => document.querySelector(s);

  /* ---------------- Boot ---------------- */
  let finished = false;
  let started = false;
  const domReady = new Promise((r) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', r, { once: true }) : r()));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const withTimeout = (p, ms) => Promise.race([p, wait(ms).then(() => { throw new Error('timeout'); })]);

  function loadTexture(url) {
    return new Promise((resolve, reject) => {
      new TextureLoader().load(url, (tex) => {
        tex.colorSpace = SRGBColorSpace;
        tex.minFilter = LinearMipmapLinearFilter;
        tex.anisotropy = 8;
        resolve(tex);
      }, undefined, () => reject(new Error('texture ' + url)));
    });
  }
  function imageReady(img) {
    if (!img) return Promise.resolve();
    if (img.complete && img.naturalWidth) return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
    return new Promise((r) => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); });
  }
  function appReady() {   // app.js has applied the language (Nepali text) once this class exists
    return new Promise((resolve) => {
      const t0 = performance.now();
      (function check() {
        if (html.classList.contains('app-ready') || performance.now() - t0 > 3000) resolve();
        else requestAnimationFrame(check);
      })();
    });
  }

  let els = {};
  let three = null;

  const alive = () => { if (finished) throw new Error('stopped'); };
  async function main() {
    await domReady;
    alive();
    els = {
      panel: $('.hero-panel--split'),
      scene: $('.hero .scene'),
      bg: $('.hero .scene-bg'),
      product: $('.hero .scene-product'),
      h1: $('#hero-title'),
      lede: $('.hero .lede'),
      cta: $('.hero-copy > .btn'),
      loader: $('.intro-loader')
    };
    if (!els.panel || !els.scene || !els.product || !els.h1) throw new Error('hero not found');
    if (window.scrollY > 200) throw new Error('page opened scrolled down');

    const canvas = document.createElement('canvas');
    canvas.className = 'intro-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    let renderer;
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) { throw new Error('no WebGL'); }
    if (!renderer.getContext()) throw new Error('no WebGL');

    const [jarTex, boxTex] = await withTimeout(Promise.all([
      loadTexture('images/intro/jar.webp'),
      loadTexture('images/intro/box.webp'),
      imageReady(els.bg),
      imageReady(els.product)
    ]), 7000);
    alive();
    // the Blender cream frames: use them if they arrive in time, otherwise the WebGL cream takes over
    useBlenderCream = await Promise.race([creamLoad.then(() => true, () => false), wait(Math.max(1200, 5200 - performance.now())).then(() => false)]);
    alive();
    await appReady();
    if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, wait(1200)]);
    alive();

    three = buildScene(renderer, canvas, jarTex, boxTex);
    prepareText();
    prepareStage(canvas);
    three.layout();
    update(0);
    const warm = [three.creamPlane, three.box, three.stream, three.surface].filter(Boolean);
    warm.forEach((o) => { o.visible = true; });
    if (three.creamTex) renderer.initTexture(three.creamTex);
    renderer.compile(three.scene, three.camera);
    three.render();
    warm.forEach((o) => { o.visible = false; });
    update(0);
    three.render();

    if (DEBUG) {
      hideLoader(true);
      window.__aenIntro = {
        seek(t) { update(t); three.render(); return true; },
        finish, duration: END, blenderCream: useBlenderCream
      };
      return;
    }
    // keep the branded loader up for at least 1.5 s after the page started loading
    await wait(Math.max(0, 1500 - performance.now()));
    alive();
    hideLoader(false);
    started = true;
    run();
  }

  function hideLoader(instant) {
    const l = els.loader;
    if (!l) return;
    if (instant) { l.remove(); return; }
    l.classList.add('is-out');
    setTimeout(() => l.remove(), 700);
  }

  /* ---------------- 3D scene ---------------- */
  function buildScene(renderer, canvas, jarTex, boxTex) {
    const scene = new Scene();
    const camera = new OrthographicCamera(-1, 1, 1, -1, -20000, 20000);
    camera.position.set(0, 0, 8000);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = NeutralToneMapping;   // only the lit parts; photo labels are not tone mapped
    renderer.toneMappingExposure = 0.92;

    const pmrem = new PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    const key = new DirectionalLight(0xffffff, 1.55);
    key.position.set(-0.85, 1.1, 0.75);
    const fill = new DirectionalLight(0xdcecff, 0.35);
    fill.position.set(0.9, 0.2, 1);
    scene.add(key, fill, new AmbientLight(0xffffff, 0.12));

    const disposables = [envTex, jarTex, boxTex];
    const track = (o) => { disposables.push(o); return o; };

    // materials
    const jarPhoto = track(new MeshBasicMaterial({ map: jarTex, toneMapped: false }));
    const boxPhoto = track(new MeshBasicMaterial({ map: boxTex, toneMapped: false }));
    const gloss = track(new MeshStandardMaterial({ color: 0x000000, roughness: 0.24, metalness: 0, envMapIntensity: 1, transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false }));
    const capMat = track(new MeshPhysicalMaterial({ color: 0xe6eaed, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: 0.25, envMapIntensity: 0.55 }));
    const whiteMat = track(new MeshStandardMaterial({ color: 0xdfe5e9, roughness: 0.55, envMapIntensity: 0.5, side: DoubleSide }));
    const blueMat = track(new MeshPhysicalMaterial({ color: 0x48a7e6, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.15, envMapIntensity: 0.6, side: DoubleSide }));
    const creamMat = track(new MeshPhysicalMaterial({ color: 0xf4f0e8, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.4, side: DoubleSide }));

    // UVs: project the photo onto the curved jar (final pose), mirrored on the back so it stays seamless
    function jarUV(x, y, z) {
      const ze = Math.abs(z);
      const yp = y * COS - ze * SIN;
      const cutX = JAR.cx + x, cutY = JAR.bottomY - R * SIN - yp;
      const c = JAR.crop;
      return [(cutX - c[0]) / (c[2] - c[0]), 1 - (cutY - c[1]) / (c[3] - c[1])];
    }
    function projectUVs(geo) {
      const p = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const [u, v] = jarUV(p.getX(i), p.getY(i), p.getZ(i));
        uv.setXY(i, u, v);
      }
      uv.needsUpdate = true;
      return geo;
    }
    function arc(cx, cy, r, a0, a1, n) {
      const pts = [];
      for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); pts.push(new Vector2(cx + r * Math.cos(a), cy + r * Math.sin(a))); }
      return pts;
    }

    const SEG = 96;
    // jar body (outside), lid side, lid cap
    const bodyPts = [new Vector2(0.01, 0), new Vector2(R - RB, 0), ...arc(R - RB, RB, RB, -Math.PI / 2, 0, 10).slice(1), new Vector2(R, YS - 3), new Vector2(R - 3, YS)];
    const bodyGeo = track(projectUVs(new LatheGeometry(bodyPts, SEG)));
    const lidPts = [new Vector2(R - 3, YS + 0.5), new Vector2(R, YS + 3.5), new Vector2(R, H - RT * 0.6)];
    const lidGeo = track(projectUVs(new LatheGeometry(lidPts, SEG)));
    const capPts = [new Vector2(R, H - RT * 0.6 - 0.5), new Vector2(R, H - RT), ...arc(R - RT, H - RT, RT, 0, Math.PI / 2, 12).slice(1), new Vector2(0.01, H)];
    const capGeo = track(new LatheGeometry(capPts, SEG));
    const lidInGeo = track(new LatheGeometry([new Vector2(R - LT * 0.6, YS + 1), new Vector2(R - LT * 0.6, H - LT), new Vector2(0.01, H - LT)], SEG));
    // blue neck with two soft threads, its top rim and the inner wall (one lathe, outside up, inside down)
    const neckPts = [
      new Vector2(R - 4, YS), new Vector2(RN, YS + 2),
      new Vector2(RN, YS + 26), new Vector2(RN + 4, YS + 34), new Vector2(RN, YS + 42),
      new Vector2(RN, YS + 64), new Vector2(RN + 4, YS + 72), new Vector2(RN, YS + 80),
      new Vector2(RN, YN - 5), new Vector2(RN - 4, YN), new Vector2(RNI + 4, YN), new Vector2(RNI, YN - 5),
      new Vector2(RNI, YF), new Vector2(0.01, YF)
    ];
    const neckGeo = track(new LatheGeometry(neckPts, SEG));
    const shoulderGeo = track(new RingGeometry(R - 34, R - 3, SEG, 1));
    shoulderGeo.rotateX(-Math.PI / 2); shoulderGeo.translate(0, YS, 0);

    const jar = new Group();
    jar.position.copy(JAR_POS);
    const body = new Mesh(bodyGeo, jarPhoto);
    const bodyGloss = new Mesh(bodyGeo, gloss); bodyGloss.renderOrder = 2;
    const neck = new Mesh(neckGeo, blueMat);
    const shoulder = new Mesh(shoulderGeo, whiteMat);
    jar.add(body, bodyGloss, neck, shoulder);

    // lid group pivots at the seam on the jar axis
    const lid = new Group();
    lid.position.set(0, YS, 0);
    const lidInner = new Group(); lidInner.position.set(0, -YS, 0);
    // the lid draws after the Blender cream layer, so it covers the cream as it closes
    const lidMats = [jarPhoto, capMat, whiteMat].map((m) => { const c = track(m.clone()); c.transparent = true; return c; });
    const lidSide = new Mesh(lidGeo, lidMats[0]); lidSide.renderOrder = 10;
    const lidGloss = new Mesh(lidGeo, gloss); lidGloss.renderOrder = 11;
    const cap = new Mesh(capGeo, lidMats[1]); cap.renderOrder = 10;
    const lidIn = new Mesh(lidInGeo, lidMats[2]); lidIn.renderOrder = 10;
    lidInner.add(lidSide, lidGloss, cap, lidIn);
    lid.add(lidInner);
    jar.add(lid);

    // cream surface inside the jar (rebuilt every frame)
    const SR = 44, SA = 96;
    const surfPos = new Float32Array((SR * SA + 1) * 3);
    const surfIdx = [];
    for (let i = 0; i < SR - 1; i++) for (let j = 0; j < SA; j++) {
      const a = 1 + i * SA + j, b = 1 + i * SA + ((j + 1) % SA), c = 1 + (i + 1) * SA + j, d = 1 + (i + 1) * SA + ((j + 1) % SA);
      surfIdx.push(a, c, b, b, c, d);
    }
    for (let j = 0; j < SA; j++) surfIdx.push(0, 1 + j, 1 + ((j + 1) % SA));
    const surfGeo = track(new BufferGeometry());
    surfGeo.setAttribute('position', new BufferAttribute(surfPos, 3));
    surfGeo.setIndex(surfIdx);
    const surface = new Mesh(surfGeo, creamMat);
    jar.add(surface);

    // contact shadows (soft ellipses behind the products)
    const shc = document.createElement('canvas'); shc.width = shc.height = 128;
    const g = shc.getContext('2d');
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(20,45,70,0.55)'); grd.addColorStop(0.55, 'rgba(20,45,70,0.22)'); grd.addColorStop(1, 'rgba(20,45,70,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    const shadowTex = track(new CanvasTexture(shc));
    const shadowMat = track(new MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false }));
    const boxShadowMat = track(shadowMat.clone());
    const plane = track(new PlaneGeometry(1, 1));
    const jarShadow = new Mesh(plane, shadowMat);
    jarShadow.renderOrder = -1;

    // box: a closed six-sided mesh whose front and side match the photo exactly
    const zf = -240, depth = 640, shear = BOX.sideR - BOX.r;
    const P = {
      ftl: [BOX.l, BOX.top, zf], ftr: [BOX.r, BOX.top, zf], fbr: [BOX.r, BOX.bot, zf], fbl: [BOX.l, BOX.bot, zf],
      btl: [BOX.l + shear, BOX.sideTop, zf - depth], btr: [BOX.sideR, BOX.sideTop, zf - depth], bbr: [BOX.sideR, BOX.sideBot, zf - depth], bbl: [BOX.l + shear, BOX.sideBot, zf - depth]
    };
    const pivot = [mx((BOX.l + BOX.r) / 2), my(BOX.bot)];
    const faces = [
      ['ftl', 'fbl', 'fbr', 'ftr', true],   // front (photo)
      ['ftr', 'fbr', 'bbr', 'btr', true],   // right side (photo)
      ['btr', 'bbr', 'bbl', 'btl', false],  // back
      ['btl', 'bbl', 'fbl', 'ftl', false],  // left
      ['btl', 'ftl', 'ftr', 'btr', false],  // top
      ['fbl', 'bbl', 'bbr', 'fbr', false]   // bottom
    ];
    const bp = [], buv = [], bi = [];
    const bc = BOX.crop;
    const toUV = (cx, cy) => [(cx - bc[0]) / (bc[2] - bc[0]), 1 - (cy - bc[1]) / (bc[3] - bc[1])];
    const whiteUV = toUV(BOX.white[0], BOX.white[1]);
    faces.forEach((f) => {
      const base = bp.length / 3;
      for (let k = 0; k < 4; k++) {
        const [cx, cy, z] = P[f[k]];
        bp.push(mx(cx) - pivot[0], my(cy) - pivot[1], z);
        const uv = f[4] ? toUV(cx, cy) : whiteUV;
        buv.push(uv[0], uv[1]);
      }
      bi.push(base, base + 1, base + 2, base, base + 2, base + 3);
    });
    const boxGeo = track(new BufferGeometry());
    boxGeo.setAttribute('position', new BufferAttribute(new Float32Array(bp), 3));
    boxGeo.setAttribute('uv', new BufferAttribute(new Float32Array(buv), 2));
    boxGeo.setIndex(bi);
    boxGeo.computeVertexNormals();
    const box = new Group();
    box.position.set(pivot[0], pivot[1], 0);
    const boxMesh = new Mesh(boxGeo, boxPhoto);
    box.add(boxMesh);
    const boxShadow = new Mesh(plane, boxShadowMat);
    boxShadow.renderOrder = -1;

    // Blender cream layer
    let creamTex = null, creamPlane = null;
    if (useBlenderCream) {
      creamTex = track(new Texture(creamFrames[0]));
      creamTex.colorSpace = SRGBColorSpace;
      creamTex.generateMipmaps = false;
      creamTex.minFilter = LinearFilter;
      creamTex.needsUpdate = true;
      const creamMatB = track(new MeshBasicMaterial({ map: creamTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
      creamPlane = new Mesh(track(new PlaneGeometry(CREAM.w, CREAM.h)), creamMatB);
      creamPlane.position.set(JAR_POS.x, JAR_POS.y + CREAM.cy, 0);
      creamPlane.renderOrder = 5;
      creamPlane.frustumCulled = false;
    }

    const product = new Group();
    product.add(jar, jarShadow);
    if (creamPlane) product.add(creamPlane);
    scene.add(product);
    scene.add(box, boxShadow);   // the box falls in screen space at its final size, straight onto its spot

    // the poured cream stream (world space, rebuilt every frame)
    const NS = 110, NA = 28;
    const stPos = new Float32Array(NS * (NA + 1) * 3);
    const stNor = new Float32Array(NS * (NA + 1) * 3);
    const stIdx = [];
    for (let i = 0; i < NS - 1; i++) for (let j = 0; j < NA; j++) {
      const a = i * (NA + 1) + j, b = a + 1, c = a + NA + 1, d = c + 1;
      stIdx.push(a, b, c, b, d, c);
    }
    const streamGeo = track(new BufferGeometry());
    streamGeo.setAttribute('position', new BufferAttribute(stPos, 3));
    streamGeo.setAttribute('normal', new BufferAttribute(stNor, 3));
    streamGeo.setIndex(stIdx);
    const stream = new Mesh(streamGeo, creamMat);
    stream.frustumCulled = false;
    scene.add(stream);

    let W = 1, Hh = 1, lay = null;
    function layout() {
      const pr = els.panel.getBoundingClientRect();
      const nW = Math.max(1, pr.width), nH = Math.max(1, pr.height);
      const dpr = Math.min(window.devicePixelRatio || 1, nW < 600 ? 2 : 1.75);
      // only rebuild the drawing buffer when the size really changed (it is costly)
      if (nW !== W || nH !== Hh || dpr !== renderer.getPixelRatio()) {
        W = nW; Hh = nH;
        renderer.setPixelRatio(dpr);
        renderer.setSize(W, Hh, false);
      }
      camera.left = -W / 2; camera.right = W / 2; camera.top = Hh / 2; camera.bottom = -Hh / 2;
      camera.updateProjectionMatrix();
      const ir = els.product.getBoundingClientRect();
      const kT = (ir.width / PHOTO.heroW) * PHOTO.scale;
      const tcx = ir.left - pr.left + ir.width / 2, tcy = ir.top - pr.top + ir.height / 2;
      const jarPx = W >= 900 ? clamp(W * 0.3, 250, 400) : W >= 600 ? W * 0.4 : W * 0.54;
      const kF = jarPx / (2 * R);
      const fx = W / 2, fy = W >= 900 ? Hh * 0.6 : Hh * 0.43;
      const roomRight = (W - 12 - fx) / kF - R * 1.1;
      // where the box starts its fall: above the panel on wide screens; on stacked (phone/tablet) layouts
      // just below the headline block, so it never passes over the text
      const boxBottomPx = ir.top - pr.top + ir.height * (((BOX.bot - 444) * PHOTO.scale + 2) / 436);
      const boxHpx = (BOX.bot - BOX.top) * kT;
      const copy = els.panel.querySelector('.hero-copy');
      const copyBottom = copy ? copy.getBoundingClientRect().bottom - pr.top : 0;
      const stacked = W < 900;
      lay = {
        imgC: new Vector2(tcx - W / 2, Hh / 2 - tcy),
        stacked,
        boxDropPx: stacked ? Math.max(36, boxBottomPx - boxHpx - copyBottom - 6) : boxBottomPx + 40,
        kT, kF,
        target: new Vector2(tcx - W / 2 + kT * JAR_ANCHOR.x, Hh / 2 - tcy + kT * JAR_ANCHOR.y),
        fg: new Vector2(fx - W / 2, Hh / 2 - fy),
        // the open lid always parks clear of the cream stream (on phones it is partly cropped by the panel edge)
        lidDX: clamp(roomRight, R * 1.4, R * 1.5),
        lidDY: (H - YS) * (W >= 600 ? 1.05 : 1.25) + 40,
        top: Hh / 2 + 40
      };
    }

    function dispose() {
      disposables.forEach((d) => d && d.dispose && d.dispose());
      pmrem.dispose();
      renderer.dispose();
      try { renderer.forceContextLoss(); } catch (e) { /* ignore */ }
    }

    return {
      scene, camera, renderer, canvas, product, jar, lid, box, boxMat: boxPhoto, creamTex, creamPlane, creamIndex: -1, surface, surfPos, surfGeo, stream, stPos, stNor, streamGeo,
      NS, NA, SR, SA, gloss, jarShadow, boxShadow, shadowMat, boxShadowMat, layout, dispose,
      get W() { return W; }, get H() { return Hh; }, get lay() { return lay; },
      render() { renderer.render(scene, camera); }
    };
  }

  /* ---------------- Text: grapheme-aware typing (English and Nepali) ---------------- */
  const text = { h1: null, lede: null, chars: [], words: [], h1Text: '', ledeText: '' };
  function graphemes(str) {
    let parts;
    if (typeof Intl !== 'undefined' && Intl.Segmenter) parts = Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(str), (s) => s.segment);
    else parts = Array.from(str);
    // keep Devanagari conjuncts together (a cluster ending in virama joins the next one)
    const out = [];
    parts.forEach((p) => {
      if (out.length && /्$/.test(out[out.length - 1])) out[out.length - 1] += p;
      else if (out.length && /^[ऀ-ःऺ-ॏ॑-ॗॢॣ‌‍]/.test(p)) out[out.length - 1] += p;
      else out.push(p);
    });
    return out;
  }
  function prepareText() {
    const h1 = els.h1;
    text.h1Text = h1.textContent;
    // the heading keeps its full text for screen readers (aria-label); the typed letters are visual only
    h1.setAttribute('aria-label', text.h1Text);
    h1.textContent = '';
    const vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
    graphemes(text.h1Text).forEach((g) => {
      const s = document.createElement('span'); s.className = 'tc'; s.textContent = g;
      vis.appendChild(s); if (g.trim()) text.chars.push(s);
    });
    h1.appendChild(vis);
    if (els.lede) {
      text.ledeText = els.lede.textContent;
      els.lede.textContent = '';
      text.ledeText.split(/(\s+)/).forEach((w) => {
        if (!w) return;
        if (/^\s+$/.test(w)) { els.lede.appendChild(document.createTextNode(w)); return; }
        const s = document.createElement('span'); s.className = 'tw'; s.textContent = w;
        els.lede.appendChild(s); text.words.push(s);
      });
    }
    if (els.cta) els.cta.classList.add('intro-hide');
    html.classList.add('intro-text-ready');
    const n = text.chars.length;
    text.ledeAt = T.type + Math.max(0.45, n * CHAR * 0.62);
    text.ctaAt = text.ledeAt + Math.min(0.6, text.words.length * 0.05) + 0.12;
    END = Math.max(T.cross[1], text.ctaAt + 0.65, T.type + n * CHAR + 0.4) + 0.05;
  }
  function restoreText() {
    if (text.h1Text) { els.h1.textContent = text.h1Text; els.h1.removeAttribute('aria-label'); }
    if (els.lede && text.ledeText) els.lede.textContent = text.ledeText;
    if (els.cta) els.cta.classList.remove('intro-hide');
  }

  /* ---------------- Page stage: veil over the hero panel, background reveal ---------------- */
  let veil = null;
  function prepareStage(canvas) {
    veil = document.createElement('div');
    veil.className = 'intro-veil';
    els.panel.prepend(veil);
    els.panel.appendChild(canvas);
  }

  /* ---------------- One timeline: everything is a function of t ---------------- */
  let END = 7;
  const v3 = new Vector3();
  function update(t) {
    const s = three, L = s.lay;

    // stage: veil, arch background, canvas
    veil.style.opacity = String(1 - smooth(prog(t, T.veil)));
    const bgp = smooth(prog(t, T.bg));
    els.scene.style.opacity = String(bgp);
    // fade and a slight zoom only (an animated blur is costly on phones without a strong graphics chip)
    els.bg.style.transform = bgp < 1 ? `scale(${1.06 - 0.06 * bgp})` : '';
    const cross = smooth(prog(t, T.cross));
    // never fully 0 before the end: the canvas is already composited behind the loader (no first-frame stall)
    s.canvas.style.opacity = String(t < T.cross[1] ? Math.max(0.002, smooth(prog(t, [0.05, 0.6])) * (1 - cross)) : 0);
    els.scene.classList.toggle('intro-show-product', t >= T.cross[0]);
    els.scene.classList.toggle('intro-landed', t >= T.boxFall[1]);

    // product position: foreground → existing hero position
    const mv = easeInOut(prog(t, T.move));
    const k = L.kF * Math.pow(L.kT / L.kF, mv);
    const enter = easeOut(prog(t, T.enter));
    const anchorX = lerp(L.fg.x, L.target.x, mv);
    const anchorY = lerp(L.fg.y, L.target.y, mv) + Math.sin(Math.PI * mv) * Math.min(60, s.H * 0.06) - (1 - enter) * 50;
    const ks = k * lerp(0.86, 1, enter);
    s.product.scale.setScalar(ks);
    s.product.position.set(anchorX - ks * JAR_ANCHOR.x, anchorY - ks * JAR_ANCHOR.y, 0);

    // jar: turn to face us, tilt to show the opening, tilt back
    const yaw = -24 * DEG * (1 - easeOut(prog(t, T.yaw)));
    const tilt = lerp(PHOTO.tilt, 22 * DEG, easeInOut(prog(t, T.tiltIn)) * (1 - easeInOut(prog(t, T.tiltOut))));
    s.jar.rotation.set(tilt, yaw, 0);

    // lid: lifts, tilts and moves aside, floats, then comes back and closes
    const op = prog(t, T.lidOpen), cl = prog(t, T.lidClose);
    const open = t < T.lidClose[0] ? op : 1 - cl;
    const lift = easeOut(clamp(open * 1.6, 0, 1));
    const side = easeInOut(clamp((open - 0.18) / 0.82, 0, 1));
    const bob = Math.sin((t - T.lidOpen[1]) * 2.6) * 7 * (t > T.lidOpen[1] && t < T.lidClose[0] ? smooth(clamp((t - T.lidOpen[1]) / 0.4, 0, 1)) : 0);
    const closing = t >= T.lidClose[0];
    s.lid.position.set(L.lidDX * side, YS + L.lidDY * (closing ? easeInOut(1 - cl) : lift) + bob, 40 * side);
    s.lid.rotation.set(30 * DEG * smooth(side), 0, -17 * DEG * smooth(side));

    // gloss highlights fade out before the hand-over to the photo
    s.gloss.envMapIntensity = 1 - smooth(prog(t, T.glossOut));
    s.gloss.visible = s.gloss.envMapIntensity > 0.01;

    // cream: fill level, mound under the stream, final swirl
    const fillP = easeOut(prog(t, T.fill));
    const fillY = lerp(YN - 240, YN - 7, fillP);
    const pouring = t > T.head[0] && t < T.tail[1];
    const moundAmp = R * 0.07 * smooth(prog(t, [T.head[1], T.head[1] + 0.35])) * (1 - smooth(prog(t, T.swirl)));
    const swP = prog(t, T.swirl);
    const swirlH = R * 0.185 * (swP > 0 ? easeOutBack(swP) : 0);
    const settle = prog(t, T.settle);
    const wob = settle > 0 && settle < 1 ? Math.sin(settle * Math.PI * 3) * (1 - settle) * 0.08 : 0;
    const ripA = R * 0.012 * (pouring ? 1 : Math.max(0, 1 - (t - T.tail[1]) / 0.5));
    const blender = !!s.creamPlane && t >= CREAM.t0 && t < T.lidClose[1];
    if (s.creamPlane) {
      s.creamPlane.visible = blender;
      const fi = clamp(Math.floor((t - CREAM.t0) * CREAM.fps), 0, CREAM.count - 1);
      if (blender && fi !== s.creamIndex) { s.creamTex.image = creamFrames[fi]; s.creamTex.needsUpdate = true; s.creamIndex = fi; }
    }
    s.surface.visible = !blender && t > T.head[0] && t < T.lidClose[1] + 0.05;
    const SR = s.SR, SA = s.SA, rMax = RNI - 1.5;
    const sp = s.surfPos;
    const hAt = (r, a) => {
      const rn = r / RNI;
      let h = fillY + moundAmp * Math.exp(-Math.pow(rn / 0.42, 2)) * (1 + 0.12 * Math.sin(3 * a + 10 * rn - 6 * t));
      if (swirlH > 0) {
        // soft rounded dollop with three gentle spiral grooves and a small curled tip
        const dome = Math.pow(clamp(1 - Math.pow(rn / 0.74, 2), 0, 1), 1.6);
        const gAmp = 0.16 * smooth(clamp(rn / 0.3, 0, 1));
        const groove = 1 + gAmp * Math.cos(3 * a + 8.5 * rn - 6 * (1 - swP));
        h += swirlH * (1 + wob) * dome * groove + swirlH * 0.2 * Math.exp(-Math.pow(rn / 0.09, 2));
      }
      h += ripA * Math.sin(16 * rn - 10 * t) * Math.exp(-rn * 1.6);
      h += R * 0.012 * Math.pow(rn, 6);   // meniscus at the wall
      return h;
    };
    if (s.surface.visible) {   // only rebuilt while it is on screen (not while the Blender frames show)
      sp[0] = 0; sp[1] = hAt(0, 0); sp[2] = 0;
      for (let i = 0; i < SR; i++) {
        const r = rMax * Math.pow((i + 1) / SR, 0.85);
        for (let j = 0; j < SA; j++) {
          const a = (j / SA) * Math.PI * 2, o = (1 + i * SA + j) * 3;
          sp[o] = Math.sin(a) * r; sp[o + 1] = hAt(r, a); sp[o + 2] = Math.cos(a) * r;
        }
      }
      s.surfGeo.attributes.position.needsUpdate = true;
      s.surfGeo.computeVertexNormals();
    }

    // stream: from above the hero into the jar opening
    s.product.updateMatrixWorld(true);
    const headP = easeIn(prog(t, T.head));
    const tailP = easeIn(prog(t, T.tail));
    s.stream.visible = !blender && headP > tailP + 0.002 && t < T.tail[1];
    if (s.stream.visible) {
      s.jar.localToWorld(v3.set(0, hAt(0, 0) - R * 0.05, 0));
      const x0 = v3.x, yBot = v3.y, z0 = v3.z;
      const yTop = L.top;
      const kS = ks;
      const rTop = RNI * 0.36 * kS;
      const thin = 1 - 0.32 * smooth(prog(t, T.thin));
      const NS = s.NS, NA = s.NA, pos = s.stPos, nor = s.stNor;
      const cap = 0.05;
      for (let i = 0; i < NS; i++) {
        const sv = lerp(tailP, headP, i / (NS - 1));
        const y = lerp(yTop, yBot, sv);
        let r = rTop * (1 - 0.3 * sv) * (1 + 0.22 * smooth(clamp((sv - 0.9) / 0.1, 0, 1))) * thin;
        r *= 1 + 0.024 * Math.sin(Math.PI * 2 * (2.2 * sv - 1.6 * t)) + 0.012 * Math.sin(Math.PI * 2 * (5.3 * sv - 3.1 * t) + 1.7);
        if (sv > headP - cap) r *= Math.sqrt(Math.max(0, 1 - Math.pow((sv - (headP - cap)) / cap, 2)));
        if (tailP > 0) r *= Math.pow(smooth(clamp((sv - tailP) / 0.2, 0, 1)), 0.7);
        const sway = rTop * 0.07 * Math.sin(Math.PI * 2 * (0.8 * sv - 0.55 * t)) * Math.pow(1 - sv, 1.2);
        const cx = x0 + sway;
        for (let j = 0; j <= NA; j++) {
          const a = (j / NA) * Math.PI * 2;
          const wob2 = 1 + 0.018 * Math.sin(3 * a + 6 * sv - 3 * t);
          const o = (i * (NA + 1) + j) * 3;
          const ca = Math.cos(a), sa = Math.sin(a);
          pos[o] = cx + ca * r * wob2; pos[o + 1] = y; pos[o + 2] = z0 + sa * r * wob2;
          nor[o] = ca; nor[o + 1] = 0.05; nor[o + 2] = sa;
        }
      }
      s.streamGeo.attributes.position.needsUpdate = true;
      s.streamGeo.attributes.normal.needsUpdate = true;
    }

    // box: falls from above onto the stone, soft landing bounce
    const fallP = prog(t, T.boxFall);
    s.box.visible = t >= T.boxFall[0];
    const kT = L.kT;
    const bs = prog(t, T.boxSettle);
    const hop = t >= T.boxFall[1] ? Math.sin(Math.PI * clamp(bs / 0.55, 0, 1)) * 14 * kT * (1 - bs) : 0;
    const boxY = (1 - fallP * fallP) * L.boxDropPx + hop;     // screen pixels above its final spot (gravity)
    const squash = t >= T.boxFall[1] ? 1 - 0.022 * Math.sin(Math.PI * clamp(bs / 0.35, 0, 1)) : 1;
    s.box.position.set(L.imgC.x + kT * mx((BOX.l + BOX.r) / 2), L.imgC.y + kT * my(BOX.bot) + boxY, 0);
    s.box.scale.set(kT * (1 + (1 - squash) * 0.5), kT * squash, kT);
    s.box.rotation.z = 2.2 * DEG * (1 - smooth(fallP)) * (1 - bs);
    s.boxMat.opacity = L.stacked ? smooth(clamp(fallP / 0.4, 0, 1)) : 1;
    s.boxMat.transparent = s.boxMat.opacity < 1;

    // contact shadows
    const fgFloat = 1 - mv;
    s.jarShadow.position.set(JAR_POS.x, JAR_POS.y - 4 + fgFloat * 8, -900);
    s.jarShadow.scale.set(2 * R * lerp(1.3, 1.15, mv), R * lerp(0.22, 0.17, mv), 1);
    s.shadowMat.opacity = lerp(0.35, 0.5, mv) * (1 - cross);
    const bx = mx((BOX.l + BOX.sideR) / 2);
    const nearGround = 1 - clamp(boxY / Math.max(200, L.boxDropPx), 0, 1);
    s.boxShadow.position.set(L.imgC.x + kT * bx, L.imgC.y + kT * (my(BOX.bot) - 4), -1300 * kT);
    s.boxShadow.scale.set(kT * (BOX.sideR - BOX.l) * lerp(0.6, 1.1, nearGround), kT * R * 0.16 * lerp(0.6, 1, nearGround), 1);
    s.boxShadowMat.opacity = (s.box.visible ? 0.45 * nearGround : 0) * (1 - cross);

    // headline types itself, then the line and the button
    const nOn = t < T.type ? 0 : Math.floor((t - T.type) / CHAR) + 1;
    text.chars.forEach((c, i) => c.classList.toggle('on', i < nOn));
    const wOn = t < text.ledeAt ? 0 : Math.floor((t - text.ledeAt) / 0.05) + 1;
    text.words.forEach((w, i) => w.classList.toggle('on', i < wOn));
    if (els.cta) els.cta.classList.toggle('intro-hide', t < text.ctaAt);
  }

  /* ---------------- Run, finish, fall back ---------------- */
  let skipBtn = null;
  const onKey = (e) => { if (e.key === 'Escape') finish(); };
  function addSkip() {
    skipBtn = document.createElement('button');
    skipBtn.type = 'button';
    skipBtn.className = 'intro-skip';
    const label = window.I18N ? window.I18N.t('intro.skip') : 'Skip intro';
    skipBtn.textContent = label && label !== 'intro.skip' ? label : 'Skip intro';
    skipBtn.addEventListener('click', () => finish());
    document.body.appendChild(skipBtn);
    document.addEventListener('keydown', onKey);
  }

  function run() {
    addSkip();
    const t0 = performance.now();
    let last = t0;
    let ro = null;
    if ('ResizeObserver' in window) { ro = new ResizeObserver(() => three && three.layout()); ro.observe(els.panel); }
    // leaving the tab: go straight to the normal hero rather than jumping mid-way when coming back
    const onHide = () => { if (document.hidden) finish(); };
    document.addEventListener('visibilitychange', onHide);
    const gaps = [];
    const frame = (now) => {
      if (finished) { if (ro) ro.disconnect(); document.removeEventListener('visibilitychange', onHide); return; }
      if (now - last > 4000) { finish(); return; }   // the page was frozen for a long time
      if (now > last) { gaps.push(now - last); if (gaps.length > 24) gaps.shift(); }
      last = now;
      const t = (now - t0) / 1000;
      // a device too slow for a smooth show (typical frame over 1/8 s) gets the normal hero instead
      if (t > 2 && gaps.length >= 16) {
        const med = gaps.slice().sort((x, y) => x - y)[gaps.length >> 1];
        if (med > 125) { finish(); return; }
      }
      try {
        update(t);
        three.render();
      } catch (e) { finish(); return; }
      if (t >= END) { finish(); return; }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  function clearStage() {
    if (veil) veil.remove();
    if (els.scene) {
      els.scene.style.opacity = '';
      els.scene.classList.remove('intro-show-product', 'intro-landed');
    }
    if (els.bg) { els.bg.style.filter = ''; els.bg.style.transform = ''; }
    if (three) { three.canvas.remove(); three.dispose(); three = null; }
  }

  function finish() {
    if (finished) return;
    finished = true;
    restoreText();
    html.classList.add('intro-done');
    html.classList.remove('intro-on', 'intro-running', 'intro-text-ready');
    clearStage();
    hideLoader(false);
    if (skipBtn) { skipBtn.remove(); skipBtn = null; }
    document.removeEventListener('keydown', onKey);
  }

  // anything went wrong before the show started: plain hero, as if there were no intro
  function fallback() {
    if (finished) return;
    finished = true;
    restoreText();
    clearStage();
    if (els.loader) {
      els.loader.classList.add('is-out');
      setTimeout(() => { els.loader && els.loader.remove(); html.classList.remove('intro-on', 'intro-running', 'intro-text-ready'); }, 600);
    } else html.classList.remove('intro-on', 'intro-running', 'intro-text-ready');
  }

  try { sessionStorage.setItem('aen-intro-seen', '1'); localStorage.setItem('aen-intro-at', String(Date.now())); } catch (e) { /* private mode */ }
  withTimeout(main(), 9000).catch(() => { if (started) finish(); else fallback(); });
})();
