// Asas, animais de estimação e acessórios dos animais — estilo desenho animado.
import * as THREE from 'three';
import { toon, glow, sph, cap, cone, cyl, tor, box, lock, tube, shape, starShape, heartShape, darker, lighter } from './toon.js?v=20261218c';

/* ================= asas ================= */
function featherWing(scale) {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.15, 0.45, 0.6, 0.75, 1.15, 0.62);
  const tips = [[1.2, 0.3], [1.08, 0.02], [0.88, -0.22], [0.62, -0.38], [0.34, -0.4]];
  tips.forEach(([x, y], i) => { const nx = i < tips.length - 1 ? tips[i + 1] : [0.05, -0.12]; s.quadraticCurveTo(x + 0.12, y + 0.02, x, y); s.quadraticCurveTo((x + nx[0]) / 2 + 0.02, (y + nx[1]) / 2 + 0.12, x * 0.55 + nx[0] * 0.45, y * 0.55 + nx[1] * 0.45 + 0.06); });
  s.quadraticCurveTo(0.05, -0.15, 0, 0); return scaleShape(s, scale);
}
function scaleShape(s, k) { const pts = s.extractPoints(18).shape; const n = new THREE.Shape(); pts.forEach((p, i) => (i ? n.lineTo(p.x * k, p.y * k) : n.moveTo(p.x * k, p.y * k))); return n; }
function lobe(pts) { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (let i = 1; i < pts.length; i += 3) s.bezierCurveTo(...pts[i], ...pts[i + 1], ...pts[i + 2]); return s; }
const dot = (p, x, y, r, c, z = 0.045) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), toon(c)); m.position.set(x, y, z); p.add(m); const o = new THREE.Mesh(new THREE.CircleGeometry(r + 0.018, 24), glow('#2b2440')); o.position.set(x, y, z - 0.004); p.add(o); };

function wing(kind, p) {
  switch (kind) {
    case 'back-angel': shape(p, featherWing(0.95), '#ffffff'); { const b = shape(p, featherWing(0.62), '#e3f2fd', 0.03, 0.02, 0.014); b.position.set(0.04, 0.06, 0.04); } break;
    case 'back-fairy': { const m = toon('#ce93d8', { transparent: true, opacity: 0.75 }); shape(p, lobe([[0, 0.02], [0.1, 0.6], [0.7, 1.0], [0.85, 0.7], [0.95, 0.45], [0.6, 0.15], [0, 0.02]]), m); shape(p, lobe([[0, -0.02], [0.35, 0], [0.6, -0.3], [0.48, -0.5], [0.35, -0.65], [0.08, -0.4], [0, -0.02]]), toon('#80deea', { transparent: true, opacity: 0.75 })); [[0.6, 0.62, 0.05], [0.4, 0.35, 0.035], [0.35, -0.3, 0.04]].forEach(([x, y, r]) => { const g = new THREE.Mesh(new THREE.CircleGeometry(r, 16), glow('#ffffff')); g.position.set(x, y, 0.04); p.add(g); }); } break;
    case 'back-butterfly': shape(p, lobe([[0, 0.02], [0.2, 0.55], [0.75, 0.85], [0.92, 0.55], [1.02, 0.32], [0.7, 0.12], [0, 0.02]]), '#ff6fa8'); shape(p, lobe([[0, -0.02], [0.45, 0.02], [0.75, -0.22], [0.62, -0.48], [0.5, -0.68], [0.12, -0.45], [0, -0.02]]), '#ffca28'); dot(p, 0.62, 0.48, 0.12, '#7e57c2'); dot(p, 0.4, 0.32, 0.06, '#ffffff'); dot(p, 0.4, -0.3, 0.08, '#ff7043'); break;
    case 'back-bee': [[0.75, 0.3, 0.5, 0.25, 0.4], [0.5, -0.12, 0.33, 0.16, -0.3]].forEach(([x, y, rx, ry, rot]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), toon('#e1f5fe', { transparent: true, opacity: 0.7 })); m.scale.set(rx, ry, 1); m.position.set(x * 0.8, y, 0.01); m.rotation.z = rot; p.add(m); const o = new THREE.Mesh(new THREE.RingGeometry(0.97, 1.05, 32), glow('#2b2440')); o.scale.copy(m.scale); o.position.copy(m.position); o.rotation.z = rot; p.add(o); }); break;
    case 'back-dragon': case 'back-bat': {
      const bat = kind === 'back-bat', mem = bat ? '#5e35b1' : '#66bb6a', bone = bat ? '#311b92' : '#2e7d32';
      const s = new THREE.Shape(); s.moveTo(0, 0.1); s.quadraticCurveTo(0.5, 0.62, 1.15, 0.6); const pts = [[1.15, 0.6], [0.95, -0.05], [0.62, -0.3], [0.3, -0.32], [0.02, -0.1]];
      for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; s.quadraticCurveTo((x0 + x1) / 2 - 0.02, (y0 + y1) / 2 + 0.15, x1, y1); } s.lineTo(0, 0.1);
      shape(p, s, mem, 0.02, 0.015);
      const b = (q) => tube(p, q.map(([x, y]) => [x, y, 0.04]), 0.04, bone, 0.014, false);
      b([[0, 0.1], [0.5, 0.6], [1.15, 0.6]]); [[0.95, -0.05], [0.62, -0.3], [0.3, -0.32]].forEach(([x, y]) => b([[0.55, 0.55], [(x + 0.55) / 2 + 0.05, (y + 0.55) / 2], [x, y]]));
      cone(p, 0.05, 0.16, '#fff8e1', 1.2, 0.66, 0.04, 12).rotation.z = -1.1;
    } break;
    case 'back-phoenix': { const cols = ['#ffeb3b', '#ffa726', '#ff5722', '#e53935']; for (let i = 0; i < 6; i++) { const a = 0.9 - i * 0.32; const len = 0.75 + (i < 3 ? i * 0.12 : (5 - i) * 0.1); const f = new THREE.Shape(); f.moveTo(0, -0.07); f.quadraticCurveTo(len * 0.6, -0.12, len, 0); f.quadraticCurveTo(len * 0.6, 0.12, 0, 0.07); const m = shape(p, f, i % 2 ? glow(cols[i % 4]) : toon(cols[i % 4]), 0.02, 0.012); m.rotation.z = a; m.position.z = i * 0.004; } } break;
  }
}
export function wingsFor(kind) {
  if (!['back-angel', 'back-fairy', 'back-butterfly', 'back-bee', 'back-dragon', 'back-bat', 'back-phoenix'].includes(kind)) return null;
  return [-1, 1].map((s) => {
    const outer = new THREE.Group(); outer.position.set(s * 0.1, 1.38, -0.27); outer.userData.side = s;
    const p = new THREE.Group(); p.rotation.y = Math.PI; const k = kind === 'back-bee' ? 0.6 : 0.72; p.scale.set(-s * k, k, k); outer.add(p);
    wing(kind, p); return outer;
  });
}

/* ================= animais ================= */
const PETS = {
  'pet-dog': ['#c8a27a', '#8d6e63'], 'pet-cat': ['#ffb74d', '#ef6c00'], 'pet-chick': ['#ffe066', '#fb8c00'], 'pet-panda': ['#fafafa', '#2b2b2b'],
  'pet-unicorn': ['#fafafa', '#f48fb1'], 'pet-dragon': ['#66bb6a', '#2e7d32'], 'pet-fox': ['#ff8a50', '#fafafa'], 'pet-penguin': ['#37474f', '#fafafa'],
  'pet-bunny': ['#f5f5f5', '#f8bbd0'], 'pet-bear': ['#8d6e63', '#d7ccc8'], 'pet-pig': ['#f8bbd0', '#f48fb1'], 'pet-frog': ['#8bc34a', '#c5e1a5'],
  'pet-owl': ['#a1887f', '#ffe0b2'], 'pet-koala': ['#9e9e9e', '#fafafa'], 'pet-hamster': ['#ffcc80', '#fff3e0'], 'pet-turtle': ['#9ccc65', '#558b2f'],
  'pet-axolotl': ['#f8bbd0', '#ec407a'], 'pet-sheep': ['#fafafa', '#5d4037'], 'pet-lion': ['#ffca28', '#e65100'], 'pet-ladybug': ['#e53935', '#212121'],
};
function petEyes(h, r, spread = 0.38, y = 0.08, size = 0.075) {
  [-1, 1].forEach((s) => { const x = s * r * spread, z = Math.sqrt(Math.max(0, r * r - x * x - y * y)) * 0.96;
    sph(h, size * 0.85, size, size * 0.6, '#2b2440', x, y, z, 0); const hl = sph(h, size * 0.32, size * 0.32, size * 0.2, '#ffffff', x - size * 0.25, y + size * 0.35, z + size * 0.3, 0); hl.material = glow('#ffffff'); });
}
const cheeks = (h, r, c = '#ff8fab') => [-1, 1].forEach((s) => { const m = sph(h, 0.045, 0.03, 0.02, c, s * r * 0.55, -r * 0.18, r * 0.8, 0); m.material = toon(c, { transparent: true, opacity: 0.7 }); });
export function buildPetModel(id) {
  const [A, B] = PETS[id] || PETS['pet-dog']; const g = new THREE.Group(); const head = new THREE.Group(); let hr = 0.27;
  const body = (rx = 0.27, ry = 0.24, rz = 0.33, c = A, y = 0.34) => sph(g, rx, ry, rz, c, 0, y, -0.02);
  const legs = (c = A, h = 0.18) => [[-0.14, -0.16], [0.14, -0.16], [-0.14, 0.14], [0.14, 0.14]].forEach(([x, z]) => cap(g, 0.07, h - 0.1, c, x, h / 2, z));
  const setHead = (y = 0.66, z = 0.26, r = 0.27, c = A) => { hr = r; head.position.set(0, y, z); g.add(head); sph(head, r, r * 0.92, r * 0.92, c, 0, 0, 0); head.userData.r = r * 0.92; };
  const snout = (c = B, w = 0.12) => { sph(head, w, w * 0.75, w * 0.7, c, 0, -hr * 0.28, hr * 0.78); sph(head, 0.04, 0.03, 0.03, '#2b2440', 0, -hr * 0.18, hr * 0.78 + w * 0.65, 0); };
  const triEars = (c = A, inner = '#f8bbd0', h = 0.16) => [-1, 1].forEach((s) => { const e = cone(head, 0.09, h, c, s * hr * 0.6, hr * 0.8, 0, 3); e.rotation.z = -s * 0.35; if (inner) { const i = cone(head, 0.05, h * 0.6, inner, s * hr * 0.6, hr * 0.78, 0.035, 3); i.rotation.z = -s * 0.35; } });
  const roundEars = (c = A, inner, r = 0.09) => [-1, 1].forEach((s) => { sph(head, r, r, r * 0.6, c, s * hr * 0.72, hr * 0.72, -0.02); if (inner) sph(head, r * 0.55, r * 0.55, r * 0.3, inner, s * hr * 0.72, hr * 0.72, r * 0.3, 0); });
  const tail = (pts, r, c) => tube(g, pts, r, c, 0.012);
  switch (id) {
    case 'pet-chick': sph(g, 0.3, 0.3, 0.3, A, 0, 0.36, 0); head.position.set(0, 0.36, 0.0); g.add(head); hr = 0.3; head.userData.r = 0.3; { const k = cone(head, 0.06, 0.12, B, 0, -0.02, 0.32, 12); k.rotation.x = Math.PI / 2; } [-1, 1].forEach((s) => { const w = sph(g, 0.08, 0.14, 0.12, darker(A, 0.92), s * 0.29, 0.34, -0.02); w.rotation.z = s * 0.4; cap(g, 0.025, 0.08, B, s * 0.1, 0.05, 0.02); }); lock(head, [0, 0.28, 0], [0.04, 0.4, 0.04], 0.03, 0.02, A, [0, 0, 0]); petEyes(head, 0.3, 0.35, 0.08, 0.06); cheeks(head, 0.3); break;
    case 'pet-penguin': sph(g, 0.27, 0.36, 0.27, A, 0, 0.4, 0); sph(g, 0.2, 0.3, 0.12, B, 0, 0.38, 0.18); setHead(0.82, 0.02, 0.24, A); sph(head, 0.17, 0.15, 0.1, B, 0, -0.03, 0.16); { const k = cone(head, 0.05, 0.12, '#ffa000', 0, -0.06, 0.28, 12); k.rotation.x = Math.PI / 2; } [-1, 1].forEach((s) => { const f = sph(g, 0.06, 0.2, 0.1, A, s * 0.27, 0.4, 0); f.rotation.z = s * 0.3; sph(g, 0.07, 0.03, 0.1, '#ffa000', s * 0.1, 0.03, 0.06); }); petEyes(head, 0.24, 0.32, 0.04, 0.05); cheeks(head, 0.24); break;
    case 'pet-owl': sph(g, 0.28, 0.34, 0.26, A, 0, 0.4, 0); sph(g, 0.2, 0.24, 0.1, B, 0, 0.36, 0.18); setHead(0.8, 0.02, 0.27, A); [-1, 1].forEach((s) => { sph(head, 0.1, 0.1, 0.04, '#fff8e1', s * 0.1, 0.02, 0.23); const t = cone(head, 0.06, 0.14, darker(A, 0.8), s * 0.17, 0.25, 0, 3); t.rotation.z = -s * 0.4; const w = sph(g, 0.07, 0.22, 0.14, darker(A, 0.85), s * 0.27, 0.42, 0); w.rotation.z = s * 0.15; }); { const k = cone(head, 0.035, 0.08, '#ffa000', 0, -0.06, 0.27, 8); k.rotation.x = Math.PI / 2 + 0.4; } [-1, 1].forEach((s) => { sph(head, 0.045, 0.05, 0.03, '#2b2440', s * 0.1, 0.02, 0.27, 0); sph(head, 0.015, 0.015, 0.01, '#ffffff', s * 0.1 - 0.015, 0.04, 0.3, 0).material = glow('#ffffff'); }); break;
    case 'pet-ladybug': { const sh = sph(g, 0.3, 0.2, 0.34, A, 0, 0.26, -0.02); for (let i = 0; i < 6; i++) { const x = (i % 2 ? 1 : -1) * (0.12 + (i % 3) * 0.04), z = -0.18 + Math.floor(i / 2) * 0.16; sph(g, 0.06, 0.03, 0.06, B, x, 0.42 - Math.abs(z) * 0.2, z, 0); } box(g, 0.02, 0.04, 0.6, B, 0, 0.45, -0.02, 0.01, 0); setHead(0.26, 0.32, 0.16, B); [-1, 1].forEach((s) => { tube(head, [[s * 0.05, 0.12, 0], [s * 0.1, 0.25, 0.02], [s * 0.16, 0.3, 0.06]], 0.012, B, 0.006, false); sph(head, 0.03, 0.03, 0.03, B, s * 0.16, 0.3, 0.06); }); petEyes(head, 0.16, 0.4, 0.03, 0.04); [[-0.14, -0.1], [0.14, -0.1], [-0.15, 0.1], [0.15, 0.1]].forEach(([x, z]) => cap(g, 0.02, 0.06, B, x, 0.08, z)); } break;
    case 'pet-turtle': { sph(g, 0.3, 0.2, 0.34, B, 0, 0.3, -0.03); for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI * 2; sph(g, 0.08, 0.03, 0.08, darker(B, 0.75), i ? Math.cos(a) * 0.16 : 0, 0.48 - (i ? 0.04 : 0), (i ? Math.sin(a) * 0.18 : 0) - 0.03, 0.006); } sph(g, 0.32, 0.06, 0.36, '#dce775', 0, 0.18, -0.03); legs(A, 0.18); setHead(0.4, 0.38, 0.17, A); petEyes(head, 0.17, 0.4, 0.04, 0.045); cheeks(head, 0.17); } break;
    case 'pet-sheep': for (let i = 0; i < 14; i++) { const a = i * 2.4, y = 1 - (i / 13) * 1.6; const rr = Math.sqrt(Math.max(0, 1 - y * y)); sph(g, 0.14, 0.14, 0.14, A, Math.cos(a) * rr * 0.22, 0.36 + y * 0.16, Math.sin(a) * rr * 0.28, 0.012); } legs(B, 0.2); setHead(0.6, 0.3, 0.2, B); [-1, 1].forEach((s) => { const e = sph(head, 0.1, 0.05, 0.05, B, s * 0.22, 0.04, -0.02); e.rotation.z = s * 0.4; }); for (let i = 0; i < 4; i++) sph(head, 0.08, 0.08, 0.08, A, (i - 1.5) * 0.08, 0.18, 0.02, 0.008); petEyes(head, 0.2, 0.38, 0.02, 0.05); cheeks(head, 0.2); break;
    case 'pet-frog': sph(g, 0.3, 0.2, 0.32, A, 0, 0.26, 0); sph(g, 0.22, 0.14, 0.2, B, 0, 0.22, 0.12); setHead(0.42, 0.22, 0.24, A); head.children[0].scale.set(0.3, 0.18, 0.22); [-1, 1].forEach((s) => { sph(head, 0.1, 0.1, 0.1, A, s * 0.15, 0.14, 0.02); sph(head, 0.065, 0.065, 0.05, '#ffffff', s * 0.15, 0.16, 0.08, 0.008); sph(head, 0.035, 0.04, 0.02, '#2b2440', s * 0.15, 0.16, 0.13, 0); const lg = sph(g, 0.1, 0.06, 0.16, A, s * 0.26, 0.08, -0.08); }); tube(head, [[-0.14, -0.04, 0.2], [0, -0.09, 0.23], [0.14, -0.04, 0.2]], 0.012, '#2b2440', 0, false); cheeks(head, 0.24); break;
    case 'pet-ladybug-x': break;
    default: {
      body(); legs(id === 'pet-panda' ? B : A); setHead(0.66, 0.26, id === 'pet-hamster' ? 0.25 : 0.27, A);
      if (id === 'pet-hamster') { g.children[0].scale.set(0.3, 0.27, 0.3); head.position.set(0, 0.6, 0.2); sph(g, 0.2, 0.2, 0.15, B, 0, 0.32, 0.18); }
      switch (id) {
        case 'pet-dog': [-1, 1].forEach((s) => { const e = sph(head, 0.08, 0.16, 0.05, B, s * 0.26, -0.02, -0.02); e.rotation.z = s * 0.25; }); snout(lighter(A, 0.4)); tail([[0, 0.42, -0.33], [0, 0.58, -0.45], [0, 0.66, -0.42]], 0.05, A); { const t = tube(head, [[0.02, -0.17, 0.3], [0.03, -0.24, 0.29]], 0.03, '#ff6f8e', 0, false); } break;
        case 'pet-cat': triEars(A); snout(lighter(A, 0.45), 0.09); tail([[0, 0.4, -0.33], [0, 0.55, -0.5], [0.06, 0.8, -0.5], [0.12, 0.9, -0.42]], 0.045, A); [-1, 1].forEach((s) => [0, 0.03].forEach((dy) => tube(head, [[s * 0.1, -0.06 + dy, 0.25], [s * 0.26, -0.04 + dy * 2, 0.22]], 0.005, '#2b2440', 0, false))); break;
        case 'pet-panda': roundEars(B); [-1, 1].forEach((s) => { const p = sph(head, 0.075, 0.09, 0.04, B, s * 0.1, 0.02, 0.24, 0); p.rotation.z = s * 0.5; }); snout('#fafafa', 0.1); break;
        case 'pet-unicorn': { const h = cone(head, 0.04, 0.2, '#ffd54f', 0, 0.3, 0.1, 14); h.rotation.x = 0.35; triEars(A, '#f8bbd0', 0.12); ['#f48fb1', '#ce93d8', '#80deea', '#fff59d'].forEach((cc, i) => lock(g, [0, 0.9 - i * 0.08, 0.15 - i * 0.12], [0, 0.6 - i * 0.08, -0.05 - i * 0.12], 0.06, 0.05, cc, [0, 0.4, 0])); tail([[0, 0.38, -0.33], [0, 0.3, -0.5], [0, 0.12, -0.5]], 0.07, '#ce93d8'); snout(lighter('#f8bbd0', 0.3), 0.11); } break;
        case 'pet-dragon': { [-1, 1].forEach((s) => { const k = cone(head, 0.035, 0.12, '#fff59d', s * 0.12, 0.25, -0.05, 10); k.rotation.z = -s * 0.3; const w = new THREE.Group(); w.position.set(s * 0.2, 0.52, -0.05); w.rotation.z = s * 0.5; g.add(w); const m = sph(w, 0.2, 0.03, 0.14, B, s * 0.15, 0, 0); }); sph(g, 0.18, 0.16, 0.12, '#dcedc8', 0, 0.3, 0.2); for (let i = 0; i < 4; i++) cone(g, 0.04, 0.08, B, 0, 0.58 - i * 0.02, 0.1 - i * 0.12, 8); tail([[0, 0.34, -0.32], [0, 0.22, -0.5], [0.1, 0.16, -0.66]], 0.07, A); snout(lighter(A, 0.35), 0.11); } break;
        case 'pet-fox': triEars(A, '#2b2440'); sph(head, 0.16, 0.12, 0.12, B, 0, -0.1, 0.16); snout(B, 0.08); sph(g, 0.16, 0.18, 0.1, B, 0, 0.36, 0.22); { const t = sph(g, 0.13, 0.28, 0.13, A, 0, 0.5, -0.45); t.rotation.x = -1; const tip = sph(g, 0.09, 0.1, 0.09, B, 0, 0.6, -0.65); } break;
        case 'pet-bunny': [-1, 1].forEach((s) => { const e = cap(head, 0.06, 0.26, A, s * 0.1, 0.38, -0.02, 0, -s * 0.2); e.scale.z = 0.6; const i = cap(head, 0.03, 0.2, B, s * 0.1, 0.38, 0.015, 0, -s * 0.2); i.scale.z = 0.4; }); snout(lighter(A, 0.2), 0.09); sph(g, 0.09, 0.09, 0.09, '#ffffff', 0, 0.38, -0.35); break;
        case 'pet-bear': roundEars(A, B); snout(B, 0.12); break;
        case 'pet-pig': triEars(A, B, 0.1); { const s = cyl(head, 0.09, 0.09, 0.06, B, 0, -0.04, 0.26, 20); s.rotation.x = Math.PI / 2; [-1, 1].forEach((k) => sph(head, 0.018, 0.025, 0.01, darker(B, 0.6), k * 0.035, -0.04, 0.295, 0)); } { const t = tor(g, 0.05, 0.015, B, 0, 0.42, -0.36, 0.006); t.rotation.y = Math.PI / 2; } break;
        case 'pet-koala': roundEars(A, B, 0.13); { const n = sph(head, 0.07, 0.09, 0.05, '#2b2440', 0, -0.06, 0.25, 0.008); } break;
        case 'pet-hamster': roundEars(A, '#ffab91', 0.07); [-1, 1].forEach((s) => sph(head, 0.1, 0.09, 0.08, B, s * 0.16, -0.1, 0.12, 0.012)); sph(head, 0.025, 0.02, 0.02, '#ff8a80', 0, -0.06, 0.25, 0); break;
        case 'pet-axolotl': [-1, 1].forEach((s) => [0, 1, 2].forEach((k) => lock(head, [s * 0.2, 0.06 - k * 0.1, -0.02], [s * 0.38, 0.14 - k * 0.12, -0.04], 0.04, 0.025, B, [0, 0, 0]))); tail([[0, 0.34, -0.33], [0, 0.32, -0.55], [0, 0.3, -0.7]], 0.08, A); tube(head, [[-0.1, -0.08, 0.23], [0, -0.11, 0.25], [0.1, -0.08, 0.23]], 0.01, '#2b2440', 0, false); break;
        case 'pet-lion': for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; sph(head, 0.11, 0.11, 0.08, B, Math.cos(a) * 0.25, Math.sin(a) * 0.24, -0.06, 0.01); } roundEars(A, null, 0.07); snout(lighter(A, 0.4), 0.1); tail([[0, 0.38, -0.33], [0, 0.5, -0.5], [0, 0.42, -0.62]], 0.03, A); sph(g, 0.06, 0.08, 0.06, B, 0, 0.4, -0.64); break;
      }
      if (id !== 'pet-koala' && id !== 'pet-hamster') petEyes(head, hr); else petEyes(head, hr, 0.42, 0.06, 0.06);
      cheeks(head, hr);
    }
  }
  return { group: g, head };
}

/* ================= acessórios do animal ================= */
export function buildPetHat(head, id) {
  const r = head.userData.r || 0.25, top = r * 0.95;
  const ring = (rad, t, c, y, rx = Math.PI / 2) => { const m = tor(head, rad, t, c, 0, y, 0, 0.008); m.rotation.x = rx; return m; };
  switch (id) {
    case 'pethat-bow': { const g = new THREE.Group(); g.position.set(0.1, top, 0.05); g.rotation.z = -0.3; head.add(g); sph(g, 0.04, 0.04, 0.035, '#c2185b', 0, 0, 0); [-1, 1].forEach((s) => sph(g, 0.08, 0.055, 0.035, '#f06292', s * 0.08, 0, 0).rotation.z = s * 0.35); } break;
    case 'pethat-party': { cone(head, 0.09, 0.22, '#29b6f6', 0, top + 0.1, 0, 18); sph(head, 0.035, 0.035, 0.035, '#ffd600', 0, top + 0.22, 0); } break;
    case 'pethat-crown': { const c = cyl(head, 0.12, 0.11, 0.08, '#ffd600', 0, top + 0.02, 0, 5); [0, 1, 2, 3, 4].forEach((i) => { const a = i / 5 * Math.PI * 2; cone(head, 0.025, 0.06, '#ffd600', Math.sin(a) * 0.11, top + 0.09, Math.cos(a) * 0.11, 6); }); } break;
    case 'pethat-scarf': { ring(r * 0.95, 0.045, '#e53935', -r * 0.85); const t = cap(head, 0.035, 0.12, '#e53935', 0.1, -r * 1.05, r * 0.6, 0.3, 0.2); } break;
    case 'pethat-shades': [-1, 1].forEach((s) => { sph(head, 0.075, 0.06, 0.02, '#212121', s * r * 0.4, r * 0.25, r * 0.95, 0.006); }); box(head, r * 0.9, 0.02, 0.02, '#212121', 0, r * 0.28, r * 0.98, 0.01, 0); break;
    case 'pethat-flower': { for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; sph(head, 0.045, 0.045, 0.025, '#fff176', r * 0.45 + Math.cos(a) * 0.05, top - 0.02 + Math.sin(a) * 0.05, r * 0.4, 0.006); } sph(head, 0.03, 0.03, 0.03, '#ff7043', r * 0.45, top - 0.02, r * 0.42, 0.006); } break;
    case 'pethat-tophat': cyl(head, 0.17, 0.17, 0.02, '#2b2440', 0, top, 0, 22); cyl(head, 0.1, 0.1, 0.2, '#2b2440', 0, top + 0.1, 0, 22); cyl(head, 0.103, 0.103, 0.04, '#e53935', 0, top + 0.03, 0, 22); break;
    case 'pethat-cap': { const d = sph(head, r * 0.85, r * 0.45, r * 0.85, '#1e88e5', 0, top - 0.06, 0); sph(head, 0.14, 0.02, 0.1, '#1565c0', 0, top - 0.08, r * 0.8); } break;
    case 'pethat-halo': { const t = tor(head, 0.13, 0.022, '#ffe57f', 0, top + 0.12, 0, 0); t.material = glow('#ffe57f'); t.rotation.x = Math.PI / 2; } break;
    case 'pethat-beanie': { sph(head, r * 0.98, r * 0.6, r * 0.98, '#7e57c2', 0, top - 0.08, 0); ring(r * 0.9, 0.035, '#5e35b1', top - 0.12); sph(head, 0.05, 0.05, 0.05, '#fafafa', 0, top + 0.07, 0); } break;
    case 'pethat-bandana': { ring(r * 0.95, 0.03, '#d32f2f', -r * 0.8); const t = cone(head, 0.1, 0.12, '#d32f2f', 0, -r * 0.95, r * 0.7, 3); t.rotation.x = Math.PI; } break;
    case 'pethat-bell': { ring(r * 0.92, 0.025, '#e53935', -r * 0.85); sph(head, 0.045, 0.045, 0.045, '#ffd600', 0, -r * 1.05, r * 0.75, 0.008); } break;
    case 'pethat-wings': [-1, 1].forEach((s) => { const w = sph(head, 0.1, 0.06, 0.02, '#ffffff', s * 0.2, top - 0.05, -0.1); w.rotation.z = s * 0.5; }); break;
    case 'pethat-tiara': { const t = tor(head, r * 0.8, 0.012, '#e0e0e0', 0, top - 0.04, 0.02, 0.004, Math.PI); t.rotation.x = -Math.PI / 2 + 0.3; const s = shape(head, starShape(0.045), '#e91e63', 0.012, 0.008); s.position.set(0, top + 0.03, r * 0.55); } break;
    case 'pethat-santa': { sph(head, r * 0.96, r * 0.55, r * 0.96, '#e53935', 0, top - 0.08, 0); tube(head, [[0, top, 0], [0.05, top + 0.1, -0.03], [0.14, top + 0.08, -0.1]], 0.1, '#e53935', 0.012); ring(r * 0.92, 0.04, '#fafafa', top - 0.12); sph(head, 0.045, 0.045, 0.045, '#fafafa', 0.16, top + 0.06, -0.12); } break;
    case 'pethat-phones': { const t = tor(head, r * 1.05, 0.02, '#ab47bc', 0, 0, 0, 0.006, Math.PI); t.rotation.y = Math.PI / 2; [-1, 1].forEach((s) => { const e = cyl(head, 0.07, 0.07, 0.05, '#7b1fa2', s * r, 0, 0, 18); e.rotation.z = Math.PI / 2; }); } break;
    case 'pethat-chef': cyl(head, 0.13, 0.14, 0.08, '#fafafa', 0, top, 0, 20); [[-0.06, 0], [0.06, 0], [0, 0.06], [0, -0.06]].forEach(([x, z]) => sph(head, 0.09, 0.08, 0.09, '#fafafa', x, top + 0.09, z, 0.01)); break;
    case 'pethat-witch': cyl(head, 0.2, 0.2, 0.015, '#4a148c', 0, top, 0, 24); tube(head, [[0, top, 0], [0, top + 0.12, -0.01], [0.06, top + 0.24, -0.04]], 0.11, '#4a148c', 0.012); break;
    case 'pethat-propeller': { sph(head, r * 0.85, r * 0.45, r * 0.85, '#fdd835', 0, top - 0.06, 0); cyl(head, 0.01, 0.01, 0.08, '#616161', 0, top + 0.04, 0, 8); const p = new THREE.Group(); p.position.y = top + 0.08; head.add(p); [-1, 1].forEach((s) => sph(p, 0.1, 0.012, 0.03, s > 0 ? '#e53935' : '#1e88e5', s * 0.09, 0, 0, 0.006)); head.userData.prop = p; } break;
  }
}
