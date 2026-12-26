import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {BokehPass} from 'three/examples/jsm/postprocessing/BokehPass.js';
import {ImprovedNoise} from 'three/examples/jsm/math/ImprovedNoise.js';
export {THREE};
export const PI = Math.PI;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const N = new ImprovedNoise();
export const noise = (x, z, y = 3.7) => N.noise(x, y, z);
export const fbm = (x, z, o = 4) => { let a = 1, f = 1, s = 0; for (let i = 0; i < o; i++) { s += a * noise(x * f, z * f, i * 9.1 + .5); a *= .5; f *= 2.03; } return s; };

export const M = (color, o = {}) => { const { r = .7, m = 0, e, ei = 1, flat = false, ...rest } = o; return new THREE.MeshStandardMaterial({ color, roughness: r, metalness: m, flatShading: flat, ...(e !== undefined ? { emissive: e, emissiveIntensity: ei } : {}), ...rest }); };
let ramp;
export const Toon = (color, o = {}) => { if (!ramp) { ramp = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 205, 205, 205, 255, 255, 255, 255, 255]), 3, 1); ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true; } const { e, ei = 1, ...rest } = o; return new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...(e !== undefined ? { emissive: e, emissiveIntensity: ei } : {}), ...rest }); };
export const Glow = (color, k = 1, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), ...o });

export const G = {
  box: (w, h, d, r = 0) => r ? new RoundedBoxGeometry(w, h, d, 4, r) : new THREE.BoxGeometry(w, h, d),
  sph: (r = 1, s = 32) => new THREE.SphereGeometry(r, s, Math.round(s * .7)),
  ico: (r = 1, d = 1) => new THREE.IcosahedronGeometry(r, d),
  cyl: (a, b, h, s = 28, open = false) => new THREE.CylinderGeometry(a, b, h, s, 1, open),
  cone: (r, h, s = 28) => new THREE.ConeGeometry(r, h, s),
  tor: (r, t, a = PI * 2, s = 64) => new THREE.TorusGeometry(r, t, 18, s, a),
  cap: (r, h) => new THREE.CapsuleGeometry(r, h, 10, 24),
  lathe: (pts, s = 40) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), s),
  half: (r) => new THREE.SphereGeometry(r, 36, 18, 0, PI * 2, 0, PI / 2),
};
// fuselage: profile [[radius, position]] with +position pointing forward (-z)
export const hull = (prof, s = 40) => { const c = new THREE.SplineCurve(prof.map(p => new THREE.Vector2(p[0], p[1]))); const g = new THREE.LatheGeometry(c.getPoints(60).map(p => new THREE.Vector2(Math.max(0.0001, p.x), p.y)), s); g.rotateX(-PI / 2); return fixWinding(g); };
function fixWinding(g) { return g; }
export function mesh(geo, mat, p = [0, 0, 0], rot = [0, 0, 0], s = 1, parent) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...rot);
  Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s);
  m.castShadow = m.receiveShadow = true; if (parent) parent.add(m); return m;
}
export function group(parent, p = [0, 0, 0], rot = [0, 0, 0], s = 1) { const g = new THREE.Group(); g.position.set(...p); g.rotation.set(...rot); Array.isArray(s) ? g.scale.set(...s) : g.scale.setScalar(s); parent && parent.add(g); return g; }
// builder bound to a parent: b(geo, mat, pos, rot, scale)
export const into = (g) => (geo, mat, p, r, s) => mesh(geo, mat, p, r, s, g);
// strut between two points
export function rod(parent, a, b, r, mat, r2 = r) { const A = V(...a), B = V(...b), d = B.clone().sub(A); const m = mesh(G.cyl(r2, r, d.length(), 14), mat, A.clone().add(B).multiplyScalar(.5).toArray(), [0, 0, 0], 1, parent); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; }

export function tube(pts, radii, { seg = 60, rad = 20, sx = 1, sy = 1 } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))); const rc = new THREE.SplineCurve(radii.map((r, i) => new THREE.Vector2(i, r)));
  const pos = [], idx = []; let side0 = null;
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, p = c.getPoint(t), tan = c.getTangent(t), r = Math.max(.001, rc.getPoint(t).y);
    let up = Math.abs(tan.y) > .98 ? V(0, 0, 1) : V(0, 1, 0); let side = side0 ? side0.clone().addScaledVector(tan, -side0.dot(tan)).normalize() : up.clone().cross(tan).normalize(); side0 = side; up = tan.clone().cross(side).normalize();
    for (let j = 0; j < rad; j++) { const a = j / rad * PI * 2; const q = p.clone().addScaledVector(side, Math.cos(a) * r * sx).addScaledVector(up, Math.sin(a) * r * sy); pos.push(q.x, q.y, q.z); }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * rad + j, b = i * rad + (j + 1) % rad, d = a + rad, e = b + rad; idx.push(a, b, d, b, e, d); }
  const n = pos.length / 3; const p0 = c.getPoint(0), p1 = c.getPoint(1); pos.push(...p0.toArray(), ...p1.toArray());
  for (let j = 0; j < rad; j++) { idx.push(n, (j + 1) % rad, j); idx.push(n + 1, seg * rad + j, seg * rad + (j + 1) % rad); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function poly(verts, tris) { const p = []; tris.forEach(t => t.forEach(i => p.push(...verts[i]))); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; }
export function extrude(pts, depth, bevel = .05, curved = false) { const s = curved ? new THREE.Shape(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(60)) : new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 24 }); g.translate(0, 0, -depth / 2); return g; }
export function starGeo(R = 1, r = .5, d = .3, n = 5) { const p = []; for (let i = 0; i < n * 2; i++) { const a = PI / 2 + i * PI / n, q = i % 2 ? r : R; p.push([Math.cos(a) * q, Math.sin(a) * q]); } return extrude(p, d, .12 * R); }

export function terrain(H, C, w, d, seg, { mat, cx = 0, cz = 0, flat = true } = {}) {
  let g = new THREE.PlaneGeometry(w, d, seg, Math.round(seg * d / w)); g.rotateX(-PI / 2); g.translate(cx, 0, cz); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i), p.getZ(i)));
  if (flat) g = g.toNonIndexed(); g.computeVertexNormals();
  const q = g.attributes.position, nn = g.attributes.normal, col = new Float32Array(q.count * 3), c = new THREE.Color();
  const step = flat ? 3 : 1;
  for (let i = 0; i < q.count; i += step) { let x = 0, y = 0, z = 0; for (let k = 0; k < step; k++) { x += q.getX(i + k) / step; y += q.getY(i + k) / step; z += q.getZ(i + k) / step; } c.set(C(x, y, z, nn.getY(i))); for (let k = 0; k < step; k++) c.toArray(col, (i + k) * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, mat || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, flatShading: flat })); if (mat) mat.vertexColors = true; m.receiveShadow = true; m.castShadow = true; return m;
}
export const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), clamp(t));
// instanced scatter. parts: [geo, mat, [p], [r], s] ; xf: [{p, ry, s, tint}]
export function scatter(scene, parts, xf, opt = {}) {
  const o = new THREE.Object3D(), l = new THREE.Object3D(); o.add(l);
  return parts.map(([geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = 1, tinted]) => {
    const im = new THREE.InstancedMesh(geo, mat, xf.length); l.position.set(...p); l.rotation.set(...r); Array.isArray(s) ? l.scale.set(...s) : l.scale.setScalar(s);
    xf.forEach((t, i) => { o.position.set(...t.p); o.rotation.set(t.rx || 0, t.ry || 0, t.rz || 0); o.scale.setScalar(t.s || 1); o.updateMatrixWorld(true); im.setMatrixAt(i, l.matrixWorld); if (tinted && t.tint) im.setColorAt(i, new THREE.Color(t.tint)); });
    im.castShadow = opt.cast !== false; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); return im;
  });
}
export function cloud(parent, p, s, seed = 1, color = '#ffffff', o = {}) {
  const R = rng(seed), g = group(parent, p, [0, R() * 6, 0], s), mat = o.mat || M(color, { r: 1, e: o.e || color, ei: o.ei ?? .25, flat: o.flat || false }); const n = o.n || 9;
  for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2; mesh(G.ico(1, o.flat ? 1 : 5), mat, [a * 2.6 + R() * .4, (1 - a * a) * .7 * R() + (1 - a * a) * .3, (R() - .5) * 1.6], [R(), R(), R()], .65 + (1 - a * a) * .75 * (0.6 + R() * .5), g).castShadow = false; }
  g.scale.y *= .75; return g;
}
export function radial(inner, outer, size = 256) { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, size, size); return new THREE.CanvasTexture(c); }
export function halo(parent, p, size, color, op = 1) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,255,255,1)', 'rgba(255,255,255,0)'), color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.position.set(...p); s.scale.setScalar(size); parent.add(s); return s; }
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

export function outline(root, th = .04, color = '#1b1530') {
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { c: { value: new THREE.Color(color) }, t: { value: th } }, vertexShader: `uniform float t; void main(){ vec4 mv; vec3 n=normalMatrix*normal;
  #ifdef USE_INSTANCING
   mv=modelViewMatrix*instanceMatrix*vec4(position,1.); n=normalMatrix*mat3(instanceMatrix)*normal;
  #else
   mv=modelViewMatrix*vec4(position,1.);
  #endif
   mv.xyz+=normalize(n)*t*clamp(-mv.z/14.,.6,3.); gl_Position=projectionMatrix*mv; }`, fragmentShader: `uniform vec3 c; void main(){ gl_FragColor=vec4(c,1.); }` });
  const list = []; root.traverse(o => { if (o.isMesh && !o.userData.noOutline && !o.material.transparent) list.push(o); });
  list.forEach(o => { let m; if (o.isInstancedMesh) { m = new THREE.InstancedMesh(o.geometry, mat, o.count); m.instanceMatrix = o.instanceMatrix; m.frustumCulled = false; o.parent.add(m); m.position.copy(o.position); } else { m = new THREE.Mesh(o.geometry, mat); o.add(m); } m.castShadow = m.receiveShadow = false; });
}

export function stage(o) {
  const W = innerWidth, Hh = innerHeight, scene = new THREE.Scene();
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); renderer.setPixelRatio(devicePixelRatio); renderer.setSize(W, Hh);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = o.tone ?? THREE.NeutralToneMapping; renderer.toneMappingExposure = o.exposure || 1;
  document.getElementById('gl').appendChild(renderer.domElement);
  const camera = new THREE.PerspectiveCamera(o.fov || 50, W / Hh, .1, 3000); camera.position.set(...o.cam); camera.lookAt(...o.look); if (o.roll) camera.rotateZ(o.roll); scene.add(camera);
  if (o.sky) { const g = new THREE.SphereGeometry(1500, 48, 180), p = g.attributes.position, col = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 1500; let a = o.sky[0], b = o.sky[o.sky.length - 1]; for (let k = 0; k < o.sky.length - 1; k++) if (y >= o.sky[k][0] && y <= o.sky[k + 1][0]) { a = o.sky[k]; b = o.sky[k + 1]; } if (y < o.sky[0][0]) b = a; const t = b[0] === a[0] ? 0 : clamp((y - a[0]) / (b[0] - a[0])); mix(a[1], b[1], t).toArray(col, i * 3); } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); const s = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); s.renderOrder = -10; s.position.copy(camera.position); s.position.y = 0; scene.add(s); }
  if (o.fog) scene.fog = new THREE.Fog(...o.fog);
  if (o.env !== 0) { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = o.env ?? .3; }
  if (o.hemi) scene.add(new THREE.HemisphereLight(...o.hemi));
  const sun = new THREE.DirectionalLight(o.sun.color, o.sun.int); const c = o.sun.at || [0, 0, 0]; sun.position.set(c[0] + o.sun.dir[0], c[1] + o.sun.dir[1], c[2] + o.sun.dir[2]); sun.target.position.set(...c); scene.add(sun, sun.target);
  if (o.sun.size) { sun.castShadow = true; const s = o.sun.size, k = sun.shadow.camera; k.left = k.bottom = -s; k.right = k.top = s; k.near = 1; k.far = 900; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = s / 900; sun.shadow.radius = 3; }
  const S = { scene, camera, renderer, sun, add: (...a) => scene.add(...a) };
  S.render = () => { const dpr = devicePixelRatio, rt = new THREE.WebGLRenderTarget(W * dpr, Hh * dpr, { type: THREE.HalfFloatType, samples: 4 }); const comp = new EffectComposer(renderer, rt); comp.setPixelRatio(dpr); comp.setSize(W, Hh); comp.addPass(new RenderPass(scene, camera)); if (o.bokeh) comp.addPass(new BokehPass(scene, camera, o.bokeh)); if (o.bloom) comp.addPass(new UnrealBloomPass(new THREE.Vector2(W, Hh), ...o.bloom)); comp.addPass(new OutputPass()); comp.render(); };
  // project a world point to CSS pixels, so HUD markers sit on real objects
  S.at = (v) => { scene.updateMatrixWorld(true); camera.updateMatrixWorld(); const q = V(...v).project(camera); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * Hh]; };
  return S;
}
// ---------- HUD
export const css = (s) => { const e = document.createElement('style'); e.textContent = s; document.head.appendChild(e); };
export const hud = (h) => { document.getElementById('hud').insertAdjacentHTML('beforeend', h); };
export const I = {
  star: (f, s = 'none', w = 0) => `<svg viewBox="0 0 48 48"><path d="M24 4l6 13 14 1.700-10.300 9.700L36.500 43 24 36 11.500 43l2.800-14.600L4 18.700 18 17z" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"/></svg>`,
  flame: (a, b, s = 'none', w = 0) => `<svg viewBox="0 0 48 48"><path d="M25 3c2 9 14 13 14 26a15 15 0 0 1-30 0c0-7 4-10 6-15 2 3 3 4 4 6 4-4 6-9 6-17z" fill="${a}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"/><path d="M25 22c1 5 6 7 6 13a7 7 0 0 1-14 0c0-4 2-5 3-8l3 3c1-2 2-4 2-8z" fill="${b}"/></svg>`,
  // the T.Flight style stick; trigger can be highlighted
  stick: (c, hot, arrows = '') => `<svg viewBox="0 0 64 64"><path d="M12 54c0-5 9-8 20-8s20 3 20 8v4H12z" fill="${c}"/><path d="M28 47l-1-17c-2-6-3-12-1-17 2-6 11-6 13 0 1 5-1 9-2 13l-1 21z" fill="${c}"/><path d="M26 20c-5 0-7 3-7 8l5 1 2-2z" fill="${hot}"/>${arrows ? `<path d="M10 20l-7 7 7 7M54 20l7 7-7 7" fill="none" stroke="${arrows}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</svg>`,
  throttle: (c, hot) => `<svg viewBox="0 0 64 64"><path d="M8 44h48v12H8z" fill="${c}"/><path d="M30 46l-4-20h12l0 20z" fill="${c}"/><rect x="18" y="14" width="28" height="15" rx="7" fill="${hot}"/><path d="M52 34V12m-6 6l6-7 6 7" fill="none" stroke="${hot}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};
