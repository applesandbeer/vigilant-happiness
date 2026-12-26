// RING ACE: biplane over toy islands, fly through the golden rings
import * as K from './kit.js'; const { G, M, V, PI, mesh, group, into, rng, clamp, smooth, mix, THREE } = K;
export function biplane(parent, c1 = '#e5352b', c2 = '#fff3d6', pilot = '#ffd9b0') {
  const g = group(parent), b = into(g), red = M(c1, { r: .35 }), cream = M(c2, { r: .5 }), dark = M('#3a2b2b', { r: .5 }), steel = M('#c9ced6', { r: .3, m: .6 });
  b(K.hull([[.02, -3.1], [.16, -3], [.42, -1.6], [.68, 0], [.74, 1.1], [.7, 1.75], [.45, 2.0], [.02, 2.02]]), red);
  b(G.cyl(.76, .76, .22, 40), cream, [0, 0, -1.25], [PI / 2, 0, 0]);
  b(G.cyl(.55, .6, .2, 32), steel, [0, 0, -1.98], [PI / 2, 0, 0]);
  for (const [y, w] of [[1.25, 7.6], [-.35, 6.8]]) { b(G.box(w, .16, 1.5, .08), red, [0, y, -.6]); for (const s of [-1, 1]) { b(G.box(.9, .17, 1.52, .08), cream, [s * (w / 2 - 1.05), y, -.6]); } }
  for (const s of [-1, 1]) { for (const z of [-1.05, -.15]) { K.rod(g, [s * 2.7, -.3, z], [s * 2.7, 1.2, z], .05, cream); K.rod(g, [s * .45, .4, z], [s * .8, 1.2, z], .05, cream); }
    const st = b(K.starGeo(.42, .2, .02), cream, [s * 1.75, 1.36, -.6], [-PI / 2, 0, 0]); st.scale.z = .3;
    b(G.tor(.3, .13, PI * 2, 30), dark, [s * .85, -1.25, -1], [0, PI / 2, 0]); b(G.cyl(.18, .18, .2), cream, [s * .85, -1.25, -1], [0, 0, PI / 2]); K.rod(g, [s * .3, -.5, -1], [s * .85, -1.25, -1], .06, dark); }
  b(G.box(2.6, .12, .85, .06), red, [0, .1, 2.65]); b(G.box(.14, 1.25, .9, .06), red, [0, .65, 2.75], [.15, 0, 0]); b(G.box(.15, .35, .8, .06), cream, [0, 1.0, 2.8], [.15, 0, 0]);
  b(G.tor(.42, .09, PI * 2, 30), dark, [0, .62, .35], [PI / 2, 0, 0], [1, 1.2, 1]);
  b(G.sph(.36), M(pilot), [0, .95, .3]); b(new THREE.SphereGeometry(.4, 30, 20, 0, PI * 2, 0, PI * .6), M('#6b4022', { r: .8 }), [0, .98, .34], [.35, 0, 0]);
  b(K.tube([[0, .7, .5], [.2, .85, 1.1], [.05, .8, 1.7], [.35, .95, 2.3]], [.14, .12, .12, .16], { sx: .35, sy: 1.3 }), M('#ffc93c'));
  b(G.cone(.2, .4), cream, [0, 0, -2.2], [-PI / 2, 0, 0]);
  const d = b(G.cyl(1.35, 1.35, .02, 48), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .22, depthWrite: false }), [0, 0, -2.18], [PI / 2, 0, 0]); d.castShadow = false;
  for (const a of [.5, .5 + PI]) b(G.box(.16, 1.3, .05, .02), M('#f6b73c'), [Math.sin(a) * -.66, Math.cos(a) * .66, -2.2], [0, 0, a]);
  return g;
}
export default () => {
  const S = K.stage({ cam: [5.2, 26.2, 15], look: [1.5, 20.5, -16], fov: 52, roll: -.03, sky: [[-.2, '#bdeaf5'], [0, '#c9f0f7'], [.12, '#7fd0f2'], [.5, '#2f94e0']], fog: ['#bfeaf6', 130, 640], hemi: ['#dff4ff', '#7fb58a', .95], env: .2, sun: { color: '#fff0cf', int: 2.35, dir: [60, 110, 50], at: [0, 0, -60], size: 130 }, bloom: [.1, .4, 1] });
  const isl = [[-34, -78, 40, 13], [46, -96, 44, 20], [6, -190, 60, 30], [-120, -190, 60, 34], [120, -210, 60, 26], [70, -20, 22, 6], [-66, -10, 24, 6], [-40, -330, 90, 46], [150, -360, 90, 40]];
  const H = (x, z) => { let h = -7; for (const [a, b, r, t] of isl) { const d = Math.hypot(x - a, z - b) / r + K.noise(x * .06, z * .06) * .22; h = Math.max(h, -7 + (t + 7) * smooth(1, .08, d) + smooth(1, .7, d) * 3.4); } if (Math.hypot((x + 34) / 1.7, z + 78) < 13) h = K.lerp(h, 4, smooth(13, 9, Math.hypot((x + 34) / 1.7, z + 78))); return h + K.fbm(x * .09, z * .09, 3) * .7 * smooth(0, 5, h); };
  S.add(K.terrain(H, (x, y, z, n) => y < -4 ? '#1f9fb8' : y < -.4 ? mix('#3cc3c4', '#f3dfa4', (y + 4) / 3.6) : y < 1.4 ? '#ffe7ad' : n < .5 ? '#b98f6a' : y > 19 ? '#5fae4e' : mix('#93d650', '#58b847', K.noise(x * .08, z * .08) + .5), 560, 480, 380, { cz: -180 }));
  const sea = K.terrain((x, z) => K.noise(x * .16, z * .16) * .35, (x, y) => mix('#22a9cf', '#4fd0e0', y * 1.4 + .5), 1600, 1200, 320, { cz: -420, mat: new THREE.MeshStandardMaterial({ transparent: true, opacity: .72, roughness: .22, flatShading: true }) }); sea.castShadow = false; S.add(sea);
  const R = rng(4), palms = [], rounds = [];
  for (let i = 0; i < 2600; i++) { const x = R() * 420 - 210, z = -R() * 400 + 10, y = H(x, z); if (Math.hypot((x + 34) / 1.7, z + 78) < 13) continue; const t = { p: [x, y - .1, z], ry: R() * 6, s: .8 + R() * .7 }; if (y > 1 && y < 2.6 && palms.length < 130) palms.push(t); else if (y > 3.2 && R() < .55) { t.tint = ['#3f9e45', '#57b84b', '#2f8a4c', '#7cc94e'][R() * 4 | 0]; rounds.push(t); } }
  K.scatter(S.scene, [[G.cyl(.2, .3, 1.4, 7), M('#8a5a35')  , [0, .6, 0]], [G.ico(1.35, 1), M('#fff', { flat: true, r: .9 }), [0, 2.1, 0], [0, 0, 0], [1, 1.15, 1], true]], rounds);
  const leaf = []; for (let i = 0; i < 7; i++) leaf.push([G.cone(.42, 2.6, 4), M('#45b04a', { flat: true }), [Math.sin(i * .9) * 1.15 + .5, 4.15, Math.cos(i * .9) * 1.15], [Math.cos(i * .9) * 1.9, 0, -Math.sin(i * .9) * 1.9], [1, 1, .35]]);
  K.scatter(S.scene, [[K.tube([[0, -.3, 0], [.1, 1.5, 0], [.5, 4.3, 0]], [.28, .2, .15], { seg: 8, rad: 7 }), M('#b98a56')], ...leaf], palms);
  // airfield
  const f = group(S.scene, [-34, 4.25, -78], [0, .15, 0]), b = into(f); b(G.box(38, .3, 6, .1), M('#6d7480')); for (let i = -4; i <= 4; i++) b(G.box(2.2, .32, .5), M('#fff'), [i * 4, .02, 0]);
  const hang = (x, z, c) => { const h = group(f, [x, 0, z]), q = into(h); q(new THREE.CylinderGeometry(3, 3, 6, 30, 1, false, 0, PI), M(c, { r: .5 }), [0, 0, 0], [PI / 2, PI / 2, PI / 2]); q(G.box(4, 2, .1), M('#35506b'), [0, 1, 3.02]); }; hang(-9, -7.5, '#ff8a3d'); hang(-1, -7.5, '#38b6c9');
  b(G.cyl(1, 1.3, 6), M('#fff'), [8, 3, -7]); b(G.cyl(2, 1.4, 1.6, 8), M('#5cc3e8', { r: .1 }), [8, 6.6, -7]); b(G.cone(2.3, 1.2, 8), M('#e5352b'), [8, 8, -7]);
  // lighthouse
  const ly = H(24, -76); const l = group(S.scene, [25, 0, -72]), q = into(l); q(G.ico(5, 1), M('#a98a70', { flat: true }), [0, -.5, 0], [0, 0, 0], [1, .6, 1]); for (let i = 0; i < 6; i++) q(G.cyl(1.65 - i * .13, 1.78 - i * .13, 2), M(i % 2 ? '#fff' : '#e5352b'), [0, 3 + i * 2, 0]); q(G.cyl(1.4, 1.4, .3), M('#444'), [0, 14.1, 0]); q(G.cyl(.7, .7, 1.4), K.Glow('#ffe58a', 1.6), [0, 14.9, 0]); q(G.cone(1.2, 1.2), M('#e5352b'), [0, 16.2, 0]);
  // village
  const cols = ['#ff7a59', '#ffd04f', '#59b7ff', '#ff9ecb', '#fff']; for (let i = 0; i < 16; i++) { const x = 38 + R() * 26, z = -82 - R() * 18, y = H(x, z); const h = group(S.scene, [x, y, z], [0, R() * 6, 0], 1.1); mesh(G.box(2.4, 2, 2), M('#fff6e6'), [0, .9, 0], [0, 0, 0], 1, h); mesh(G.cone(2.1, 1.5, 4), M(cols[i % 5]), [0, 2.6, 0], [0, PI / 4, 0], 1, h); }
  // boats
  [[2, -58, .4], [-8, -120, 2], [84, -60, 1], [16, -30, 2.4]].forEach(([x, z, r], i) => { const h = group(S.scene, [x, 0, z], [0, r, 0], 1.3); mesh(G.sph(1), M('#c9643c'), [0, .1, 0], [0, 0, 0], [.8, .55, 2], h); K.rod(h, [0, 0, 0], [0, 5, 0], .08, M('#7a4a2c')); mesh(K.poly([[0, .9, .1], [0, 4.8, .1], [.5, 1, 2.2]], [[0, 1, 2]]), M(cols[i], { side: 2 }), [0, 0, 0], [0, 0, 0], 1, h); mesh(K.poly([[0, .9, -.1], [0, 4.2, -.1], [.4, 1, -1.7]], [[0, 1, 2]]), M('#fff', { side: 2 }), [0, 0, 0], [0, 0, 0], 1, h); });
  // hot air balloons
  [[-36, 34, -110, 3, '#ff5d5d', '#ffd84f'], [58, 45, -170, 4, '#8a5cf0', '#ff9ecb'], [-80, 52, -230, 4, '#23b5a5', '#fff']].forEach(([x, y, z, s, a, c]) => { const h = group(S.scene, [x, y, z], [0, .3, 0], s); for (let i = 0; i < 12; i++) mesh(new THREE.SphereGeometry(1.5, 6, 24, i * PI / 6, PI / 6), M(i % 2 ? a : c, { r: .5 }), [0, 0, 0], [0, 0, 0], [1, 1.15, 1], h); mesh(G.box(.5, .4, .5, .08), M('#9b6a3b'), [0, -2.5, 0], [0, 0, 0], 1, h); for (const [u, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) K.rod(h, [u * .22, -2.3, v * .22], [u * .7, -1.3, v * .7], .025, M('#5b3a20')); });
  // rings
  const gold = M('#ffb300', { r: .25, m: .2, e: '#ff8a00', ei: .28 });
  const rings = [[3.5, 21.6, -17, 0, .12, 3.7], [14.5, 25, -38, 0, -.35, 3.8], [24, 32, -66, 0, -.2, 4.2], [17, 40, -100, 0, .4, 4.8], [-6, 44, -138, 0, .6, 5.4]];
  rings.forEach(([x, y, z, rx, ry, s], i) => { const r = mesh(G.tor(1, .125), gold, [x, y, z], [rx, ry, 0], s, S.scene); mesh(K.starGeo(.2, .1, .1), M('#fff6cf', { e: '#ffe27a', ei: .5 }), [0, 1.0, .1], [0, 0, 0], 1, r); if (i == 0) K.halo(S.scene, [x, y, z], 15, '#ffd35a', .16); });
  K.cloud(S.scene, [-46, 44, -130], 8, 3); K.cloud(S.scene, [44, 60, -230], 13, 5); K.cloud(S.scene, [-120, 70, -330], 20, 8); K.cloud(S.scene, [130, 40, -260], 12, 11); K.cloud(S.scene, [0, 80, -460], 22, 21);
  const pl = biplane(S.scene); pl.position.set(0, 20.2, -.6); pl.rotation.set(.1, -.14, -.3);
  // wing-tip smoke
  for (const s of [-1, 1]) for (let i = 0; i < 16; i++) { const p = V(s * 3.8, 1.2, 0 + i * .55).applyEuler(pl.rotation).add(pl.position); mesh(G.sph(.06 + i * .009, 14), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .75 - i * .043 }), p.toArray(), [0, 0, 0], 1, S.scene).castShadow = false; }
  S.render();
  K.css(`#hud{font-family:'Lilita One';color:#fff;-webkit-text-stroke:0}.logo{position:absolute;left:44px;top:34px;font-size:58px;line-height:.9;color:#fff;paint-order:stroke fill;-webkit-text-stroke:12px #c4231b}.r{position:absolute;right:44px;top:36px;display:flex;gap:12px}.r i{width:58px;height:58px;border-radius:50%;border:11px solid #ffc21a;box-shadow:0 0 0 4px #7a4a00,inset 0 0 0 4px #7a4a00}.r i.o{border-color:#ffffff70;box-shadow:0 0 0 4px #2b6fa055,inset 0 0 0 4px #2b6fa055}
  .h{position:absolute;left:50%;bottom:38px;transform:translateX(-50%);display:flex;align-items:center;gap:18px;background:#fff;color:#1d4f7c;border-radius:26px;padding:12px 30px 12px 20px;font-size:34px;border:6px solid #1d4f7c}.h b{width:62px;height:62px}`);
  K.hud(`<div class="logo">Ring Ace</div><div class="r"><i></i><i></i><i></i><i class="o"></i><i class="o"></i><i class="o"></i><i class="o"></i><i class="o"></i></div><div class="h"><b>${K.I.stick('#1d4f7c', '#1d4f7c', '#e5352b')}</b>Tilt to fly through the rings</div>`);
};
