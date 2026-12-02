// Interactive 3D globe for the home hero (Three.js).
//
// A dotted Earth in NWIS Blue with Saudi Arabia in Crest Yellow (from the
// emblem), a beacon on the Al Khobar campus, and arcs to the countries where
// our graduates study. Dots spread out from Al Khobar on load. The globe sways
// gently around the campus, follows the pointer, can be dragged, and drifts
// back home when released.
//
// Loaded on demand (see ./index.ts). Respects reduced motion (static frame) and
// the site-wide "Pause motion" switch (html.motion-paused).
import {
  AdditiveBlending,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Points,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';
import { GLOBE_POINTS, HOME_POINTS, LAND_MASK } from './mask';
import { campus, destinations } from '@/data/globe';

const DEG = Math.PI / 180;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

const COLORS = {
  deep: '#060c4a',
  mid: '#1626c4',
  rim: '#7cc8f3',
  land: '#dff1ff',
  home: '#ffcc00',
  arc: '#bce3fa',
  grid: '#ffffff',
};

/** Point i of an n-point Fibonacci sphere. Must match scripts/generate-globe-mask.mjs. */
function fibonacciPoint(i: number, n: number, target: Vector3) {
  const y = 1 - (2 * (i + 0.5)) / n;
  const r = Math.sqrt(1 - y * y);
  const theta = GOLDEN_ANGLE * i;
  return target.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
}

function latLngToVector(lat: number, lng: number, radius = 1, target = new Vector3()) {
  const la = lat * DEG;
  const ln = lng * DEG;
  return target.set(Math.cos(la) * Math.sin(ln) * radius, Math.sin(la) * radius, Math.cos(la) * Math.cos(ln) * radius);
}

function decodeBase64(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/* ---------- Shaders ---------- */

const sphereVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const sphereFragment = /* glsl */ `
  uniform vec3 uDeep;
  uniform vec3 uMid;
  uniform vec3 uRim;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float facing = clamp(dot(vNormal, vView), 0.0, 1.0);
    float light = clamp(dot(vNormal, normalize(vec3(-0.55, 0.6, 0.6))), 0.0, 1.0);
    vec3 color = mix(uDeep, uMid, pow(light, 1.4) * 0.9);
    color = mix(color, uRim, pow(1.0 - facing, 3.0) * 0.55);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const rimFragment = /* glsl */ `
  uniform vec3 uRim;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float facing = clamp(dot(vNormal, vView), 0.0, 1.0);
    float glow = pow(1.0 - facing, 4.0);
    gl_FragColor = vec4(uRim * glow, glow);
    #include <colorspace_fragment>
  }
`;

const dotsVertex = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform float uSize;
  uniform float uPixelRatio;
  attribute float aHome;
  attribute float aDist;
  attribute float aSeed;
  varying float vHome;
  varying float vAlpha;
  varying float vFacing;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * position);
    vFacing = dot(n, normalize(-mv.xyz));
    // Dots appear in a wave that starts at Al Khobar and spreads around the world.
    float reveal = clamp((uReveal * 3.6 - aDist) / 0.45, 0.0, 1.0);
    float twinkle = 0.78 + 0.22 * sin(uTime * 1.7 + aSeed * 6.2831);
    vAlpha = reveal * mix(twinkle, 1.0, aHome);
    vHome = aHome;
    float size = uSize * mix(1.0, 1.45, aHome) * (0.55 + 0.45 * reveal);
    gl_PointSize = size * uPixelRatio * (4.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const dotsFragment = /* glsl */ `
  uniform vec3 uLand;
  uniform vec3 uHome;
  varying float vHome;
  varying float vAlpha;
  varying float vFacing;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float disc = smoothstep(0.5, 0.3, d);
    float limb = smoothstep(0.0, 0.4, vFacing);
    float alpha = disc * vAlpha * mix(0.2, 1.0, limb);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(mix(uLand, uHome, vHome), alpha);
    #include <colorspace_fragment>
  }
`;

const arcVertex = /* glsl */ `
  varying float vAlong;
  void main() {
    vAlong = uv.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const arcFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uHead;
  uniform float uTail;
  varying float vAlong;
  void main() {
    float visible = step(vAlong, uHead) * smoothstep(uTail, uTail + 0.3, vAlong);
    float head = smoothstep(uHead - 0.12, uHead, vAlong) * step(vAlong, uHead);
    float alpha = visible * (0.7 + 0.3 * head);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(mix(uColor, vec3(1.0), head), alpha);
    #include <colorspace_fragment>
  }
`;

/* ---------- Globe ---------- */

export type GlobeOptions = {
  /** Show a still frame: no intro wave, sway, arcs or pulses. */
  reducedMotion: boolean;
  /** Element whose pointer movement tilts the globe (usually the hero section). */
  pointerArea?: HTMLElement | null;
  /** Called once the first frame is on screen. */
  onReady?: () => void;
};

export function mountGlobe(stage: HTMLElement, options: GlobeOptions): (() => void) | null {
  const host = stage.querySelector<HTMLElement>('[data-globe-canvas]');
  const label = stage.querySelector<HTMLElement>('[data-globe-label]');
  if (!host) return null;

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'default' });
  } catch {
    return null; // no WebGL: the SVG fallback stays
  }

  const small = () => stage.clientWidth < 480;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small() ? 1.75 : 2));
  const canvas = renderer.domElement;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  host.append(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0, 5.1);

  const globe = new Group();
  scene.add(globe);

  /* Sphere and rim glow */
  const sphere = new Mesh(
    new SphereGeometry(1, 96, 64),
    new ShaderMaterial({
      vertexShader: sphereVertex,
      fragmentShader: sphereFragment,
      uniforms: { uDeep: { value: new Color(COLORS.deep) }, uMid: { value: new Color(COLORS.mid) }, uRim: { value: new Color(COLORS.rim) } },
    }),
  );
  globe.add(sphere);

  const rim = new Mesh(
    new SphereGeometry(1.035, 96, 64),
    new ShaderMaterial({
      vertexShader: sphereVertex,
      fragmentShader: rimFragment,
      uniforms: { uRim: { value: new Color(COLORS.rim) } },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  globe.add(rim); // a sphere, so rotation doesn't matter; it scales with the intro

  /* Latitude and longitude lines, as on the emblem */
  const gridPositions: number[] = [];
  const v1 = new Vector3();
  const v2 = new Vector3();
  for (let lat = -60; lat <= 60; lat += 30) {
    for (let lng = 0; lng < 360; lng += 4) {
      latLngToVector(lat, lng, 1.002, v1);
      latLngToVector(lat, lng + 4, 1.002, v2);
      gridPositions.push(v1.x, v1.y, v1.z, v2.x, v2.y, v2.z);
    }
  }
  for (let lng = 0; lng < 180; lng += 30) {
    for (let a = 0; a < 360; a += 4) {
      // A full meridian circle through both poles.
      const p = (deg: number, out: Vector3) => {
        const t = deg * DEG;
        const ln = lng * DEG;
        return out.set(Math.cos(t) * Math.sin(ln) * 1.002, Math.sin(t) * 1.002, Math.cos(t) * Math.cos(ln) * 1.002);
      };
      p(a, v1);
      p(a + 4, v2);
      gridPositions.push(v1.x, v1.y, v1.z, v2.x, v2.y, v2.z);
    }
  }
  const gridGeometry = new BufferGeometry();
  gridGeometry.setAttribute('position', new Float32BufferAttribute(gridPositions, 3));
  const grid = new LineSegments(gridGeometry, new LineBasicMaterial({ color: COLORS.grid, transparent: true, opacity: 0.09, depthWrite: false }));
  globe.add(grid);

  /* Land dots */
  const mask = decodeBase64(LAND_MASK);
  const homeIndices = new Uint16Array(decodeBase64(HOME_POINTS).buffer);
  const homeSet = new Set(homeIndices);
  const campusVector = latLngToVector(campus.lat, campus.lng, 1);
  const stride = small() ? 2 : 1;
  const positions: number[] = [];
  const isHome: number[] = [];
  const distance: number[] = [];
  const seed: number[] = [];
  const point = new Vector3();
  for (let i = 0; i < GLOBE_POINTS; i++) {
    if (!(mask[i >> 3] & (1 << (i & 7)))) continue;
    const home = homeSet.has(i);
    if (!home && i % stride) continue;
    fibonacciPoint(i, GLOBE_POINTS, point);
    positions.push(point.x * 1.006, point.y * 1.006, point.z * 1.006);
    isHome.push(home ? 1 : 0);
    distance.push(point.angleTo(campusVector));
    seed.push(((i * 9301 + 49297) % 233280) / 233280);
  }
  const dotGeometry = new BufferGeometry();
  dotGeometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  dotGeometry.setAttribute('aHome', new Float32BufferAttribute(isHome, 1));
  dotGeometry.setAttribute('aDist', new Float32BufferAttribute(distance, 1));
  dotGeometry.setAttribute('aSeed', new Float32BufferAttribute(seed, 1));
  const dotUniforms = {
    uTime: { value: 0 },
    uReveal: { value: options.reducedMotion ? 1 : 0 },
    uSize: { value: 2.4 },
    uPixelRatio: { value: renderer.getPixelRatio() },
    uLand: { value: new Color(COLORS.land) },
    uHome: { value: new Color(COLORS.home) },
  };
  const dots = new Points(
    dotGeometry,
    new ShaderMaterial({ vertexShader: dotsVertex, fragmentShader: dotsFragment, uniforms: dotUniforms, transparent: true, depthWrite: false }),
  );
  globe.add(dots);

  /* Campus beacon: a bright core and two pulse rings lying on the surface */
  const beacon = new Group();
  beacon.position.copy(campusVector).multiplyScalar(1.012);
  beacon.lookAt(campusVector.clone().multiplyScalar(2));
  const core = new Mesh(new SphereGeometry(0.02, 16, 12), new MeshBasicMaterial({ color: '#ffffff' }));
  beacon.add(core);
  const rings = [0, 1].map(() => {
    const ring = new Mesh(
      new RingGeometry(0.03, 0.038, 48),
      new MeshBasicMaterial({ color: COLORS.home, transparent: true, opacity: 0.9, side: DoubleSide, depthWrite: false }),
    );
    beacon.add(ring);
    return ring;
  });
  globe.add(beacon);

  /* Arcs from Al Khobar to where graduates study */
  const arcs = destinations.map((place) => {
    const end = latLngToVector(place.lat, place.lng, 1);
    const angle = campusVector.angleTo(end);
    const lift = 0.08 + 0.24 * (angle / Math.PI);
    const samples: Vector3[] = [];
    for (let s = 0; s <= 48; s++) {
      const t = s / 48;
      // Spherical interpolation from campus to destination, lifted off the surface.
      const sinAngle = Math.sin(angle);
      const a = Math.sin((1 - t) * angle) / sinAngle;
      const b = Math.sin(t * angle) / sinAngle;
      const p = new Vector3().addScaledVector(campusVector, a).addScaledVector(end, b);
      samples.push(p.normalize().multiplyScalar(1.006 + lift * Math.sin(Math.PI * t)));
    }
    const uniforms = { uColor: { value: new Color(COLORS.arc) }, uHead: { value: options.reducedMotion ? 1 : 0 }, uTail: { value: options.reducedMotion ? -0.3 : 0 } };
    const tube = new Mesh(
      new TubeGeometry(new CatmullRomCurve3(samples), 96, small() ? 0.008 : 0.0065, 8, false),
      new ShaderMaterial({ vertexShader: arcVertex, fragmentShader: arcFragment, uniforms, transparent: true, depthWrite: false, blending: AdditiveBlending }),
    );
    globe.add(tube);

    const marker = new Mesh(
      new RingGeometry(0.012, 0.022, 32),
      new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: options.reducedMotion ? 0.9 : 0, side: DoubleSide, depthWrite: false }),
    );
    marker.position.copy(end).multiplyScalar(1.008);
    marker.lookAt(end.clone().multiplyScalar(2));
    globe.add(marker);
    return { uniforms, marker };
  });

  /* ---------- Sizing ---------- */
  const resize = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight || w;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dotUniforms.uSize.value = Math.max(1.6, h * (small() ? 0.0062 : 0.0042));
    dotUniforms.uPixelRatio.value = renderer.getPixelRatio();
    start(); // draw at the new size even when the loop is idle
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stage);

  /* ---------- Interaction ---------- */
  const homeYaw = -campus.lng * DEG - 0.18;
  const homePitch = 0.36;
  let dragYaw = 0;
  let dragPitch = 0;
  let velocity = 0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let lastInteraction = -Infinity;
  let pointerX = 0;
  let pointerY = 0;
  let tiltX = 0;
  let tiltY = 0;

  const onPointerDown = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    velocity = 0;
    canvas.setPointerCapture(e.pointerId);
    stage.classList.add('is-dragging');
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    const speed = 4.2 / Math.max(240, stage.clientWidth);
    dragYaw += dx * speed;
    dragPitch = Math.max(-0.5, Math.min(0.5, dragPitch + dy * speed * 0.6));
    velocity = dx * speed;
    lastInteraction = performance.now();
  };
  const onPointerUp = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    lastInteraction = performance.now();
    stage.classList.remove('is-dragging');
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
  };
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);

  const area = options.pointerArea ?? stage;
  const onAreaMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const rect = area.getBoundingClientRect();
    pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
  };
  const onAreaLeave = () => {
    pointerX = 0;
    pointerY = 0;
  };
  area.addEventListener('pointermove', onAreaMove, { passive: true });
  area.addEventListener('pointerleave', onAreaLeave);

  /* ---------- Loop ---------- */
  let visible = true;
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
  });
  visibility.observe(stage);

  const paused = () => document.documentElement.classList.contains('motion-paused');
  const ARC_CYCLE = 7.2;
  const ARC_GAP = 0.85;
  let frame = 0;
  let last = performance.now();
  let clock = 0; // looping animation time in seconds; stops while motion is paused
  let introTime = options.reducedMotion ? 10 : 0; // the one-off intro always completes
  let ready = false;
  const worldPos = new Vector3();
  const toCamera = new Vector3();
  const projected = new Vector3();

  const render = (now: number) => {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const animate = !options.reducedMotion && !paused();
    if (animate) clock += dt;
    if (introTime < 10) introTime += dt;

    // Intro (under 3 s): dots spread out from Al Khobar, the globe settles to full size.
    dotUniforms.uReveal.value = easeOut(clamp01((introTime - 0.25) / 2.6));
    globe.scale.setScalar(0.88 + 0.12 * easeOut(clamp01(introTime / 1.8)));
    dotUniforms.uTime.value = clock;

    // Gentle sway around the campus, pointer tilt, drag with inertia, drift home.
    if (!dragging) {
      dragYaw += velocity;
      velocity *= 0.93;
      // Drift back to Al Khobar a couple of seconds after a drag (only when motion is on).
      if (animate && now - lastInteraction > 2200) {
        dragYaw *= 0.985;
        dragPitch *= 0.97;
      }
    }
    tiltX += ((animate ? pointerX : 0) - tiltX) * 0.05;
    tiltY += ((animate ? pointerY : 0) - tiltY) * 0.05;
    const sway = Math.sin(clock * 0.13) * 0.5;
    const scroll = Math.min(1, window.scrollY / Math.max(1, (options.pointerArea ?? stage).offsetHeight));
    globe.rotation.order = 'XYZ';
    globe.rotation.x = homePitch + dragPitch + tiltY * 0.12 - scroll * 0.15;
    globe.rotation.y = homeYaw + sway + dragYaw + tiltX * 0.2 + scroll * 0.7;

    // Beacon pulse.
    rings.forEach((ring, i) => {
      const phase = options.reducedMotion ? 0.35 : (clock * 0.55 + i * 0.5) % 1;
      ring.scale.setScalar(1 + phase * 3.2);
      (ring.material as MeshBasicMaterial).opacity = 0.9 * (1 - phase);
    });

    // Arcs: each grows from Al Khobar, lights its destination, then its tail follows.
    if (!options.reducedMotion) {
      const arcClock = clock - 1.4;
      arcs.forEach((arc, i) => {
        let local = (arcClock - i * ARC_GAP) % ARC_CYCLE;
        if (arcClock - i * ARC_GAP < 0) local = -1;
        if (local < 0 || local > 3.2) {
          arc.uniforms.uHead.value = 0;
          arc.uniforms.uTail.value = 0;
          (arc.marker.material as MeshBasicMaterial).opacity = 0;
          return;
        }
        arc.uniforms.uHead.value = easeInOut(clamp01(local / 1.5));
        arc.uniforms.uTail.value = easeInOut(clamp01((local - 1.25) / 1.6)) * 1.3 - 0.3;
        const flash = clamp01((local - 1.35) / 0.25) * (1 - clamp01((local - 2.4) / 0.8));
        (arc.marker.material as MeshBasicMaterial).opacity = flash;
        arc.marker.scale.setScalar(1 + flash * 0.6);
      });
    }

    renderer.render(scene, camera);

    // Pin the campus label to the beacon; hide it when Al Khobar turns away.
    if (label) {
      beacon.getWorldPosition(worldPos);
      toCamera.copy(camera.position).sub(worldPos).normalize();
      const facing = projected.copy(worldPos).normalize().dot(toCamera);
      projected.copy(worldPos).project(camera);
      const x = ((projected.x + 1) / 2) * stage.clientWidth;
      const y = ((1 - projected.y) / 2) * stage.clientHeight;
      label.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      label.style.opacity = facing > 0.25 && dotUniforms.uReveal.value > 0.15 ? '1' : '0';
    }

    if (!ready) {
      ready = true;
      options.onReady?.();
    }

    const settling = dragging || Math.abs(velocity) > 0.0001 || Math.abs(tiltX) > 0.001 || Math.abs(tiltY) > 0.001;
    const keepGoing = visible && !document.hidden && (animate || introTime < 3 || settling);
    if (keepGoing) frame = requestAnimationFrame(render);
  };

  function start() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(render);
  }

  const wake = () => start();
  canvas.addEventListener('pointerdown', wake);
  area.addEventListener('pointermove', wake, { passive: true });
  document.addEventListener('visibilitychange', wake);
  document.addEventListener('nwis:motion', wake);

  const onContextLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(frame);
    stage.classList.remove('is-ready');
  };
  canvas.addEventListener('webglcontextlost', onContextLost);

  resize();
  start();

  return () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    visibility.disconnect();
    area.removeEventListener('pointermove', onAreaMove);
    area.removeEventListener('pointerleave', onAreaLeave);
    area.removeEventListener('pointermove', wake);
    document.removeEventListener('visibilitychange', wake);
    document.removeEventListener('nwis:motion', wake);
    scene.traverse((object) => {
      const mesh = object as Mesh;
      mesh.geometry?.dispose();
      const material = mesh.material as ShaderMaterial | ShaderMaterial[] | undefined;
      if (Array.isArray(material)) material.forEach((m) => m.dispose());
      else material?.dispose();
    });
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
}
