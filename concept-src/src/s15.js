// The Smoke Jumpers plane on its own, seen from behind, transparent background: sprite for the joystick test page
import * as K from './kit.js'; import { scooper } from './s11.js'; const { THREE, V } = K;
export default () => {
  document.documentElement.style.background = document.body.style.background = 'transparent';
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true }); r.setPixelRatio(devicePixelRatio); r.setSize(innerWidth, innerHeight); r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; document.getElementById('gl').appendChild(r.domElement);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(11, innerWidth / innerHeight, .1, 200); cam.position.set(0, 13, 75); cam.lookAt(0, 2.2, 0);
  sc.add(new THREE.HemisphereLight('#d9d4d2', '#6b5a3a', 1.7)); const s = new THREE.DirectionalLight('#ffd09a', 4.4); s.position.set(-39, 34, 26); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18 }); s.shadow.normalBias = .05; sc.add(s);
  const p = scooper(sc); p.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; if (o.isSprite) o.visible = false; }); r.render(sc, cam);
};
