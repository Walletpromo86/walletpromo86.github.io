// Personagem de blocos articulada, com itens e animações.
import * as THREE from 'three';

const BOX = new THREE.BoxGeometry(1, 1, 1);
const matCache = new Map();
export function mat(color) {
  if (!matCache.has(color)) matCache.set(color, new THREE.MeshLambertMaterial({ color }));
  return matCache.get(color);
}
/** Caixa com cantos arredondados (aspeto mais suave e menos "quadrado"). */
const geoCache = new Map();
export function roundedGeo(w, h, d, r) {
  r = Math.min(r ?? Math.min(w, h, d) * 0.28, w / 2, h / 2, d / 2);
  const k = `${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}|${r.toFixed(3)}`;
  if (geoCache.has(k)) return geoCache.get(k);
  const g = new THREE.BoxGeometry(w, h, d, 5, 5, 5); const p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); c.set(Math.max(-hx, Math.min(hx, v.x)), Math.max(-hy, Math.min(hy, v.y)), Math.max(-hz, Math.min(hz, v.z)));
    v.sub(c); if (v.lengthSq() > 0) v.setLength(r); v.add(c); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); geoCache.set(k, g); return g;
}
function box(parent, w, h, d, color, x = 0, y = 0, z = 0, material, r) {
  const m = new THREE.Mesh(roundedGeo(w, h, d, r), material || mat(color));
  m.position.set(x, y, z); parent.add(m); return m;
}
const SPH = new THREE.SphereGeometry(1, 18, 14);
function ball(parent, rx, ry, rz, color, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(SPH, mat(color)); m.scale.set(rx, ry, rz); m.position.set(x, y, z); parent.add(m); return m; }
function capsule(parent, r, len, color, x = 0, y = 0, z = 0, rx = 0, rz = 0) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 12), mat(color)); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); parent.add(m); return m; }
function darker(hex, f = 0.8) { const c = new THREE.Color(hex); c.multiplyScalar(f); return '#' + c.getHexString(); }

/* ---------- texturas desenhadas (cara e camisola) ---------- */
const texCache = new Map();
function canvasTex(key, draw, size = 128) {
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); draw(g, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter;
  const m = new THREE.MeshLambertMaterial({ map: t });
  texCache.set(key, m); return m;
}
function faceMaterial(face, skin) {
  return canvasTex(`face:${face}:${skin}`, (g, s) => {
    g.fillStyle = skin; g.fillRect(0, 0, s, s);
    g.fillStyle = '#1b1b1b'; g.strokeStyle = '#1b1b1b'; g.lineCap = 'round';
    const eye = (x, y, r = 9) => { g.beginPath(); g.ellipse(x, y, r * 0.8, r * 1.15, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 2, y - 4, 3, 0, 7); g.fill(); g.fillStyle = '#1b1b1b'; };
    const closed = (x, y) => { g.lineWidth = 6; g.beginPath(); g.arc(x, y + 6, 10, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); };
    const smile = (w = 26, y = 82, open = false) => { g.lineWidth = 7; g.beginPath(); g.arc(64, y - w * 0.55, w, Math.PI * 0.2, Math.PI * 0.8); if (open) { g.fillStyle = '#7a2e2e'; g.fill(); g.fillStyle = '#1b1b1b'; } g.stroke(); };
    const cheeks = () => { g.fillStyle = 'rgba(255,105,140,.45)'; g.beginPath(); g.arc(30, 74, 11, 0, 7); g.arc(98, 74, 11, 0, 7); g.fill(); g.fillStyle = '#1b1b1b'; };
    switch (face) {
      case 'face-happy': closed(42, 50); closed(86, 50); smile(28, 84, true); break;
      case 'face-wink': eye(42, 52); g.lineWidth = 6; g.beginPath(); g.moveTo(76, 54); g.lineTo(96, 54); g.stroke(); smile(); break;
      case 'face-wow': eye(42, 50, 11); eye(86, 50, 11); g.beginPath(); g.ellipse(64, 90, 10, 13, 0, 0, 7); g.fill(); break;
      case 'face-tongue': closed(42, 50); eye(86, 52); smile(24, 82); g.fillStyle = '#ef5350'; g.beginPath(); g.ellipse(70, 92, 9, 11, 0, 0, 7); g.fill(); break;
      case 'face-cute': eye(42, 52, 11); eye(86, 52, 11); cheeks(); g.lineWidth = 5; g.beginPath(); g.arc(58, 80, 6, 0, Math.PI); g.arc(70, 80, 6, 0, Math.PI); g.stroke(); break;
      case 'face-cool': g.lineWidth = 6; g.beginPath(); g.moveTo(30, 42); g.lineTo(54, 46); g.moveTo(74, 46); g.lineTo(98, 42); g.stroke(); eye(42, 56, 8); eye(86, 56, 8); g.beginPath(); g.moveTo(48, 84); g.quadraticCurveTo(70, 96, 88, 78); g.stroke(); break;
      case 'face-cat': eye(42, 52); eye(86, 52); g.lineWidth = 4; [[-1, 76], [-1, 84]].forEach(([, y]) => { g.beginPath(); g.moveTo(10, y); g.lineTo(34, y - 2); g.moveTo(118, y); g.lineTo(94, y - 2); g.stroke(); }); g.beginPath(); g.moveTo(64, 74); g.lineTo(58, 68); g.lineTo(70, 68); g.closePath(); g.fillStyle = '#f48fb1'; g.fill(); g.fillStyle = '#1b1b1b'; g.lineWidth = 5; g.beginPath(); g.arc(57, 80, 7, 0, Math.PI); g.arc(71, 80, 7, 0, Math.PI); g.stroke(); break;
      case 'face-stars': [[42, 52], [86, 52]].forEach(([x, y]) => { g.fillStyle = '#ffc107'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 15; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); }); g.fillStyle = '#1b1b1b'; smile(28, 86, true); break;
      case 'face-sleepy': g.lineWidth = 6; [[42, 54], [86, 54]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x + 12, y); g.stroke(); }); g.beginPath(); g.ellipse(64, 88, 7, 8, 0, 0, 7); g.fill(); g.font = 'bold 22px sans-serif'; g.fillText('z', 100, 30); g.font = 'bold 16px sans-serif'; g.fillText('z', 112, 16); break;
      case 'face-laugh': g.lineWidth = 6; [[42, 50], [86, 50]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x - 10, y - 6); g.lineTo(x + 8, y); g.lineTo(x - 10, y + 6); g.stroke(); }); g.beginPath(); g.moveTo(40, 74); g.lineTo(88, 74); g.arc(64, 74, 24, 0, Math.PI); g.closePath(); g.fillStyle = '#7a2e2e'; g.fill(); g.fillStyle = '#ef5350'; g.beginPath(); g.ellipse(64, 90, 12, 6, 0, 0, 7); g.fill(); break;
      default: eye(42, 52); eye(86, 52); smile();
    }
  });
}
function shirtMaterial(color, pattern) {
  return canvasTex(`shirt:${color}:${pattern}`, (g, s) => {
    g.fillStyle = color; g.fillRect(0, 0, s, s);
    const light = new THREE.Color(color).getHSL({}).l;
    const ink = light > 0.6 ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.9)';
    g.fillStyle = ink; g.strokeStyle = ink;
    const star = (cx, cy, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); };
    switch (pattern) {
      case 'pat-stripes': for (let y = 8; y < s; y += 26) g.fillRect(0, y, s, 11); break;
      case 'pat-star': star(64, 64, 36); break;
      case 'pat-heart': g.fillStyle = '#ff4f7b'; g.beginPath(); g.moveTo(64, 98); g.bezierCurveTo(14, 64, 30, 22, 64, 46); g.bezierCurveTo(98, 22, 114, 64, 64, 98); g.fill(); break;
      case 'pat-bolt': g.fillStyle = '#ffd600'; g.beginPath(); [[70, 14], [36, 70], [60, 70], [50, 114], [94, 52], [68, 52], [82, 14]].forEach(([x, y]) => g.lineTo(x, y)); g.fill(); break;
      case 'pat-smile': g.fillStyle = '#ffd600'; g.beginPath(); g.arc(64, 64, 36, 0, 7); g.fill(); g.fillStyle = '#333'; g.beginPath(); g.arc(52, 56, 5, 0, 7); g.arc(76, 56, 5, 0, 7); g.fill(); g.strokeStyle = '#333'; g.lineWidth = 5; g.beginPath(); g.arc(64, 62, 20, 0.3, Math.PI - 0.3); g.stroke(); break;
      case 'pat-hoodie': g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(40, 70, 48, 30); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 4; g.beginPath(); g.moveTo(54, 0); g.lineTo(54, 40); g.moveTo(74, 0); g.lineTo(74, 40); g.stroke(); break;
      case 'pat-number': g.font = 'bold 70px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('10', 64, 68); break;
      case 'pat-rainbow': ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5', '#ab47bc'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, 10 + i * 18, s, 18); }); break;
      case 'pat-check': for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if ((x + y) % 2) g.fillRect(x * 32, y * 32, 32, 32); break;
      case 'pat-flowers': [[30, 30], [92, 40], [50, 92], [100, 100], [64, 60]].forEach(([x, y]) => { g.fillStyle = '#fff59d'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + Math.cos(i * 1.26) * 10, y + Math.sin(i * 1.26) * 10, 8, 0, 7); g.fill(); } g.fillStyle = '#ff7043'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }); break;
      case 'pat-camo': ['#33691e', '#827717', '#3e2723', '#558b2f'].forEach((c, i) => { g.fillStyle = c; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse((k * 47 + i * 29) % s, (k * 31 + i * 53) % s, 18, 11, k, 0, 7); g.fill(); } }); break;
      case 'pat-galaxy': { const gr = g.createLinearGradient(0, 0, s, s); gr.addColorStop(0, '#1a237e'); gr.addColorStop(0.5, '#6a1b9a'); gr.addColorStop(1, '#0d47a1'); g.fillStyle = gr; g.fillRect(0, 0, s, s); g.fillStyle = '#fff'; for (let k = 0; k < 40; k++) { g.beginPath(); g.arc((k * 73) % s, (k * 41) % s, k % 5 ? 1.5 : 3, 0, 7); g.fill(); } } break;
    }
  });
}

/* ---------- etiquetas (nome e balão de conversa) ---------- */
function labelSprite(text, { bg = 'rgba(0,0,0,.45)', fg = '#fff', font = 34, maxW = 420 } = {}) {
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  g.font = `bold ${font}px sans-serif`;
  const words = text.split(' '); const lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  lines.push(cur);
  const w = Math.min(maxW, Math.max(...lines.map((l) => g.measureText(l).width))) + 28, lh = font * 1.2, h = lines.length * lh + 16;
  c.width = Math.ceil(w); c.height = Math.ceil(h);
  g.font = `bold ${font}px sans-serif`; g.fillStyle = bg;
  const r = 16; g.beginPath(); g.roundRect ? g.roundRect(0, 0, c.width, c.height, r) : g.rect(0, 0, c.width, c.height); g.fill();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, c.width / 2, 8 + lh * (i + 0.5)));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.renderOrder = 10; const k = 0.0062; s.scale.set(c.width * k, c.height * k, 1); return s;
}

/* ---------- avatar ---------- */
export class Avatar {
  constructor(cfg, name) {
    this.root = new THREE.Group();
    this.body = new THREE.Group(); this.root.add(this.body); // roda com a direção
    this.cfg = { ...cfg };
    this.build();
    if (name) this.setName(name);
    this.pet = null; this.petPos = new THREE.Vector3();
    this.anim = { t: Math.random() * 10, emote: null, emoteT: 0 };
  }

  build() {
    const b = this.body; while (b.children.length) b.remove(b.children[0]);
    const c = this.cfg;
    // pernas (pivô na anca)
    const leg = (x) => { const p = new THREE.Group(); p.position.set(x, 0.82, 0); b.add(p);
      box(p, 0.4, 0.72, 0.42, c.pants, 0, -0.36, 0, null, 0.1); box(p, 0.42, 0.16, 0.52, c.shoes, 0, -0.74, 0.04, null, 0.07); return p; };
    this.legL = leg(-0.21); this.legR = leg(0.21);
    // tronco com padrão na frente
    const shirtMat = mat(c.shirt), front = shirtMaterial(c.shirt, c.pattern);
    this.torso = new THREE.Mesh(roundedGeo(0.84, 0.8, 0.44, 0.12), [shirtMat, shirtMat, shirtMat, shirtMat, front, shirtMat]);
    this.torso.position.set(0, 1.22, 0); b.add(this.torso);
    // braços (pivô no ombro); mangas da cor da camisola, mãos da cor da pele
    const arm = (x) => { const p = new THREE.Group(); p.position.set(x, 1.58, 0); b.add(p);
      box(p, 0.32, 0.48, 0.36, c.shirt, 0, -0.2, 0, null, 0.12); box(p, 0.28, 0.24, 0.3, c.skin, 0, -0.56, 0, null, 0.11); return p; };
    this.armL = arm(-0.59); this.armR = arm(0.59);
    // cabeça (grupo para o cabelo, chapéu e óculos)
    this.head = new THREE.Group(); this.head.position.set(0, 1.64, 0); b.add(this.head);
    const sk = mat(c.skin), fm = faceMaterial(c.face, c.skin);
    const h = new THREE.Mesh(roundedGeo(0.62, 0.6, 0.6, 0.16), [sk, sk, sk, sk, fm, sk]); h.position.y = 0.3; this.head.add(h);
    this.buildHair(); this.buildHat(); this.buildGlasses(); this.buildBack();
  }

  buildHair() {
    const H = this.head, col = this.cfg.hairColor, d = darker(col, 0.85);
    switch (this.cfg.hair) {
      case 'hair-short': box(H, 0.66, 0.16, 0.64, col, 0, 0.64, 0); box(H, 0.66, 0.3, 0.12, col, 0, 0.48, -0.27); box(H, 0.08, 0.22, 0.5, col, -0.32, 0.5, -0.04); box(H, 0.08, 0.22, 0.5, col, 0.32, 0.5, -0.04); break;
      case 'hair-long': box(H, 0.68, 0.18, 0.66, col, 0, 0.64, 0); box(H, 0.7, 0.85, 0.14, col, 0, 0.26, -0.3); box(H, 0.1, 0.7, 0.5, col, -0.34, 0.28, -0.05); box(H, 0.1, 0.7, 0.5, col, 0.34, 0.28, -0.05); box(H, 0.66, 0.12, 0.08, d, 0, 0.55, 0.3); break;
      case 'hair-spiky': box(H, 0.64, 0.12, 0.62, col, 0, 0.64, 0); for (let i = 0; i < 6; i++) { const s = box(H, 0.16, 0.26, 0.16, col, -0.24 + (i % 3) * 0.24, 0.78, i < 3 ? 0.12 : -0.14); s.rotation.z = (i % 3 - 1) * 0.35; } break;
      case 'hair-fringe': box(H, 0.66, 0.18, 0.66, col, 0, 0.64, 0); box(H, 0.66, 0.18, 0.1, col, 0.05, 0.5, 0.3).rotation.z = -0.15; box(H, 0.66, 0.4, 0.12, col, 0, 0.4, -0.29); break;
      case 'hair-pony': box(H, 0.66, 0.16, 0.64, col, 0, 0.64, 0); box(H, 0.66, 0.36, 0.12, col, 0, 0.46, -0.28); { const p = box(H, 0.2, 0.6, 0.2, col, 0, 0.36, -0.46); p.rotation.x = 0.35; box(H, 0.24, 0.08, 0.24, '#ec407a', 0, 0.62, -0.38); } break;
      case 'hair-pigtails': box(H, 0.66, 0.16, 0.64, col, 0, 0.64, 0); box(H, 0.66, 0.36, 0.12, col, 0, 0.46, -0.28); [-0.42, 0.42].forEach((x) => { box(H, 0.18, 0.62, 0.18, col, x, 0.2, -0.1); box(H, 0.22, 0.08, 0.22, '#ffeb3b', x, 0.5, -0.1); }); break;
      case 'hair-buns': box(H, 0.66, 0.16, 0.64, col, 0, 0.64, 0); box(H, 0.66, 0.36, 0.12, col, 0, 0.46, -0.28); [-0.26, 0.26].forEach((x) => box(H, 0.26, 0.26, 0.26, col, x, 0.82, -0.05)); break;
      case 'hair-mohawk': box(H, 0.66, 0.06, 0.64, darker(col), 0, 0.61, 0); for (let i = 0; i < 5; i++) box(H, 0.14, 0.34 - Math.abs(i - 2) * 0.05, 0.14, col, 0, 0.78, 0.24 - i * 0.12); break;
      case 'hair-topknot': box(H, 0.66, 0.16, 0.64, col, 0, 0.64, 0); box(H, 0.66, 0.36, 0.12, col, 0, 0.46, -0.28); box(H, 0.3, 0.3, 0.3, col, 0, 0.86, -0.04); box(H, 0.32, 0.06, 0.32, '#ff80ab', 0, 0.74, -0.04); break;
      case 'hair-bob': box(H, 0.68, 0.18, 0.66, col, 0, 0.64, 0); box(H, 0.7, 0.56, 0.14, col, 0, 0.36, -0.3); box(H, 0.1, 0.5, 0.52, col, -0.34, 0.36, -0.05); box(H, 0.1, 0.5, 0.52, col, 0.34, 0.36, -0.05); box(H, 0.66, 0.1, 0.08, col, 0, 0.56, 0.3); break;
      case 'hair-curtain': // franja em cortina, risca ao meio
        box(H, 0.7, 0.22, 0.68, col, 0, 0.64, -0.01, null, 0.1); box(H, 0.72, 0.62, 0.16, col, 0, 0.36, -0.29, null, 0.08);
        [-1, 1].forEach((s) => { const f = box(H, 0.3, 0.3, 0.1, col, s * 0.17, 0.5, 0.3, null, 0.05); f.rotation.z = s * 0.45; box(H, 0.1, 0.5, 0.5, col, s * 0.35, 0.38, -0.02, null, 0.05); }); break;
      case 'hair-twoblock': // volume em cima, lados curtos
        box(H, 0.72, 0.26, 0.7, col, 0, 0.68, 0.01, null, 0.12); box(H, 0.64, 0.14, 0.1, col, 0.05, 0.56, 0.31, null, 0.05).rotation.z = -0.12;
        [-1, 1].forEach((s) => box(H, 0.04, 0.26, 0.5, darker(col, 0.7), s * 0.32, 0.44, -0.05, null, 0.02)); box(H, 0.62, 0.3, 0.08, darker(col, 0.7), 0, 0.42, -0.31, null, 0.03); break;
      case 'hair-longstraight': // liso comprido com franja reta
        box(H, 0.7, 0.2, 0.68, col, 0, 0.65, 0, null, 0.1); box(H, 0.66, 0.16, 0.1, col, 0, 0.52, 0.3, null, 0.05);
        box(H, 0.74, 1.05, 0.16, col, 0, 0.12, -0.3, null, 0.07); [-1, 1].forEach((s) => box(H, 0.1, 0.95, 0.46, col, s * 0.35, 0.16, -0.06, null, 0.05)); break;
      case 'hair-wavy': // ondulado comprido
        box(H, 0.72, 0.22, 0.7, col, 0, 0.65, 0, null, 0.11); [-1, 1].forEach((s) => box(H, 0.24, 0.18, 0.1, col, s * 0.18, 0.54, 0.3, null, 0.06).rotation.z = s * 0.3);
        for (let i = 0; i < 5; i++) { const y = 0.42 - i * 0.2, off = Math.sin(i * 1.4) * 0.05; [-1, 1].forEach((s) => ball(H, 0.1, 0.13, 0.22, col, s * (0.36 + off), y, -0.06)); ball(H, 0.36, 0.13, 0.11, col, off, y, -0.31); } break;
      case 'hair-highpony': // rabo de cavalo alto com franja
        box(H, 0.7, 0.2, 0.68, col, 0, 0.64, 0, null, 0.1); box(H, 0.66, 0.14, 0.1, col, 0, 0.52, 0.3, null, 0.05); box(H, 0.66, 0.36, 0.12, col, 0, 0.44, -0.29, null, 0.05);
        ball(H, 0.12, 0.1, 0.12, '#ec407a', 0, 0.8, -0.14); capsule(H, 0.11, 0.55, col, 0, 0.5, -0.42, 0.55); break;
      case 'hair-wolf': // camadas desfiadas
        box(H, 0.72, 0.24, 0.7, col, 0, 0.66, 0, null, 0.11);
        for (let i = 0; i < 5; i++) { const x = -0.28 + i * 0.14; const t = box(H, 0.14, 0.2, 0.08, col, x, 0.5, 0.3, null, 0.04); t.rotation.z = (i - 2) * 0.12; }
        [-1, 1].forEach((s) => { box(H, 0.1, 0.52, 0.48, col, s * 0.35, 0.34, -0.04, null, 0.05); box(H, 0.12, 0.22, 0.3, col, s * 0.34, 0.02, -0.14, null, 0.05); }); box(H, 0.7, 0.7, 0.14, col, 0, 0.26, -0.3, null, 0.06); break;
      case 'hair-afro': ball(H, 0.5, 0.42, 0.46, col, 0, 0.62, -0.04); break;
      case 'hair-braids': // tranças compridas
        box(H, 0.7, 0.2, 0.68, col, 0, 0.64, 0, null, 0.1); box(H, 0.66, 0.36, 0.12, col, 0, 0.46, -0.29, null, 0.05);
        [-1, 1].forEach((s) => { for (let i = 0; i < 6; i++) ball(H, 0.09, 0.08, 0.09, i % 2 ? darker(col, 0.85) : col, s * 0.36, 0.38 - i * 0.14, -0.08); ball(H, 0.07, 0.05, 0.07, '#ffeb3b', s * 0.36, -0.46, -0.08); }); break;
      case 'hair-pixie': box(H, 0.68, 0.18, 0.66, col, 0, 0.64, 0, null, 0.1); box(H, 0.5, 0.14, 0.12, col, 0.1, 0.54, 0.3, null, 0.05).rotation.z = -0.3; box(H, 0.64, 0.28, 0.1, col, 0, 0.48, -0.29, null, 0.04); break;
      case 'hair-curly': for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) box(H, 0.28, 0.28, 0.28, (x + z) % 2 ? col : d, x * 0.24, 0.7 + (z === 1 ? -0.04 : 0), z * 0.22); [-0.36, 0.36].forEach((x) => box(H, 0.16, 0.4, 0.4, col, x, 0.46, -0.08)); box(H, 0.66, 0.4, 0.14, col, 0, 0.44, -0.3); break;
    }
  }

  buildHat() {
    const H = this.head, col = this.cfg.hatColor, top = this.cfg.hair === 'hair-none' ? 0.6 : 0.72;
    switch (this.cfg.hat) {
      case 'hat-cap': box(H, 0.7, 0.2, 0.68, col, 0, top + 0.05, 0); box(H, 0.66, 0.06, 0.34, darker(col), 0, top - 0.02, 0.46); break;
      case 'hat-capback': box(H, 0.7, 0.2, 0.68, col, 0, top + 0.05, 0); box(H, 0.66, 0.06, 0.34, darker(col), 0, top - 0.02, -0.46); break;
      case 'hat-beanie': box(H, 0.72, 0.3, 0.7, col, 0, top + 0.08, 0); box(H, 0.74, 0.1, 0.72, darker(col), 0, top - 0.05, 0); box(H, 0.16, 0.16, 0.16, '#fafafa', 0, top + 0.3, 0); break;
      case 'hat-bow': box(H, 0.16, 0.16, 0.16, col, 0.18, top, 0.12); box(H, 0.22, 0.24, 0.1, col, 0.04, top, 0.12).rotation.z = 0.5; box(H, 0.22, 0.24, 0.1, col, 0.32, top, 0.12).rotation.z = -0.5; break;
      case 'hat-cat': [-0.2, 0.2].forEach((x) => { const e = box(H, 0.2, 0.24, 0.08, col, x, top + 0.1, 0); e.rotation.z = x < 0 ? 0.3 : -0.3; box(H, 0.1, 0.12, 0.09, '#f8bbd0', x, top + 0.08, 0.01).rotation.z = e.rotation.z; }); break;
      case 'hat-bunny': [-0.14, 0.14].forEach((x) => { box(H, 0.14, 0.55, 0.08, '#fafafa', x, top + 0.26, 0); box(H, 0.07, 0.42, 0.09, '#f8bbd0', x, top + 0.26, 0.01); }); break;
      case 'hat-tophat': box(H, 0.86, 0.06, 0.82, '#212121', 0, top, 0); box(H, 0.54, 0.5, 0.52, '#212121', 0, top + 0.27, 0); box(H, 0.56, 0.08, 0.54, col, 0, top + 0.08, 0); break;
      case 'hat-viking': box(H, 0.72, 0.28, 0.7, '#9e9e9e', 0, top + 0.02, 0); [-1, 1].forEach((s) => { const h1 = box(H, 0.14, 0.34, 0.14, '#fff8e1', s * 0.44, top + 0.2, 0); h1.rotation.z = -s * 0.6; box(H, 0.1, 0.18, 0.1, '#fff8e1', s * 0.5, top + 0.4, 0); }); break;
      case 'hat-crown': box(H, 0.66, 0.16, 0.64, '#ffd600', 0, top + 0.04, 0); [[-0.26, 0.26], [0, 0.26], [0.26, 0.26], [-0.26, -0.26], [0.26, -0.26], [0, -0.26]].forEach(([x, z]) => box(H, 0.12, 0.16, 0.12, '#ffd600', x, top + 0.18, z)); box(H, 0.1, 0.1, 0.04, '#e53935', 0, top + 0.06, 0.33); break;
      case 'hat-pirate': box(H, 0.9, 0.08, 0.5, '#212121', 0, top + 0.02, 0); box(H, 0.66, 0.3, 0.5, '#212121', 0, top + 0.18, 0); box(H, 0.14, 0.14, 0.02, '#fafafa', 0, top + 0.2, 0.26); break;
      case 'hat-witch': box(H, 0.92, 0.06, 0.9, '#4a148c', 0, top, 0); box(H, 0.5, 0.3, 0.5, '#4a148c', 0, top + 0.18, 0); box(H, 0.32, 0.26, 0.32, '#4a148c', 0.04, top + 0.44, -0.02).rotation.z = -0.2; box(H, 0.16, 0.2, 0.16, '#4a148c', 0.1, top + 0.62, -0.04).rotation.z = -0.5; box(H, 0.52, 0.08, 0.52, col, 0, top + 0.06, 0); break;
      case 'hat-tiara': box(H, 0.62, 0.06, 0.06, '#e0e0e0', 0, top - 0.02, 0.2); [-0.18, 0, 0.18].forEach((x, i) => { const g2 = box(H, 0.09, 0.09, 0.03, i === 1 ? '#e91e63' : '#80deea', x, top + (i === 1 ? 0.1 : 0.05), 0.21); g2.rotation.z = Math.PI / 4; }); break;
      case 'hat-phones': box(H, 0.08, 0.1, 0.5, col, -0.36, top - 0.02, 0); box(H, 0.08, 0.1, 0.5, col, 0.36, top - 0.02, 0); box(H, 0.72, 0.08, 0.12, col, 0, top + 0.02, 0); [-0.38, 0.38].forEach((x) => box(H, 0.12, 0.26, 0.24, darker(col), x, 0.34, 0)); break;
      case 'hat-astro': { const helm = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: '#e3f2fd', transparent: true, opacity: 0.35 })); helm.scale.set(0.86, 0.84, 0.84); helm.position.y = 0.32; H.add(helm); box(H, 0.9, 0.12, 0.88, '#eceff1', 0, -0.06, 0); box(H, 0.06, 0.2, 0.06, '#eceff1', 0.3, 0.84, 0); } break;
      case 'hat-party': { const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 4), mat(col)); c1.position.set(0.1, top + 0.24, 0); c1.rotation.z = -0.25; H.add(c1); box(H, 0.1, 0.1, 0.1, '#ffd600', 0.16, top + 0.5, 0); } break;
      case 'hat-halo': { const r = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 8, 24), new THREE.MeshBasicMaterial({ color: '#ffe57f' })); r.rotation.x = Math.PI / 2; r.position.y = top + 0.32; H.add(r); } break;
    }
  }

  buildGlasses() {
    const H = this.head, y = 0.36, z = 0.31;
    switch (this.cfg.glasses) {
      case 'glasses-round': [-0.14, 0.14].forEach((x) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 16), mat('#212121')); r.position.set(x, y, z); H.add(r); }); box(H, 0.1, 0.02, 0.02, '#212121', 0, y, z); break;
      case 'glasses-sun': box(H, 0.54, 0.12, 0.03, '#111', 0, y, z); box(H, 0.06, 0.03, 0.03, '#111', 0, y + 0.03, z); break;
      case 'glasses-star': [-0.14, 0.14].forEach((x) => { const s = box(H, 0.18, 0.18, 0.03, '#ff4081', x, y, z); s.rotation.z = Math.PI / 4; box(H, 0.14, 0.14, 0.035, '#ffd600', x, y, z); }); break;
      case 'glasses-vr': box(H, 0.6, 0.22, 0.14, '#eceff1', 0, y, z + 0.04); box(H, 0.5, 0.14, 0.02, '#263238', 0, y, z + 0.11); box(H, 0.66, 0.06, 0.6, '#455a64', 0, y + 0.02, -0.02); break;
      case 'glasses-mask': box(H, 0.64, 0.14, 0.03, '#d32f2f', 0, y, z); [-0.14, 0.14].forEach((x) => box(H, 0.1, 0.06, 0.035, '#fff', x, y, z)); break;
      case 'glasses-heart': [-0.14, 0.14].forEach((x) => { box(H, 0.1, 0.1, 0.03, '#e91e63', x - 0.04, y + 0.03, z); box(H, 0.1, 0.1, 0.03, '#e91e63', x + 0.04, y + 0.03, z); const p = box(H, 0.12, 0.12, 0.03, '#e91e63', x, y - 0.02, z); p.rotation.z = Math.PI / 4; }); break;
    }
  }

  buildBack() {
    const b = this.body, c = this.cfg; this.wings = null; this.flame = null; this.balloon = null; this.cape = null;
    switch (c.back) {
      case 'back-bag': box(b, 0.6, 0.6, 0.22, '#ef6c00', 0, 1.18, -0.33); box(b, 0.46, 0.22, 0.06, '#ffb74d', 0, 1.06, -0.45); break;
      case 'back-cape': { const cape = box(b, 0.8, 1.1, 0.05, '#c62828', 0, 1.0, -0.27); cape.rotation.x = 0.12; this.cape = cape; } break;
      case 'back-angel': case 'back-fairy': {
        const col = c.back === 'back-angel' ? '#fafafa' : '#b388ff';
        this.wings = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.12, 1.35, -0.25); b.add(p);
          const w = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: col, transparent: c.back === 'back-fairy', opacity: 0.8 }));
          w.scale.set(0.8, 0.6, 0.04); w.position.set(s * 0.4, 0.1, 0); p.add(w);
          if (c.back === 'back-angel') box(p, 0.5, 0.3, 0.045, '#eeeeee', s * 0.5, -0.25, 0); return p; });
      } break;
      case 'back-jet': box(b, 0.62, 0.66, 0.26, '#90a4ae', 0, 1.2, -0.34); [-0.18, 0.18].forEach((x) => box(b, 0.18, 0.3, 0.18, '#546e7a', x, 0.82, -0.36)); this.flame = [-0.18, 0.18].map((x) => box(b, 0.12, 0.25, 0.12, '#ff9800', x, 0.6, -0.36, new THREE.MeshBasicMaterial({ color: '#ff9800' }))); break;
      case 'back-dragon': this.wings = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.12, 1.4, -0.25); b.add(p);
          [0, 1, 2].forEach((k) => box(p, 0.34, 0.7 - k * 0.15, 0.04, k % 2 ? '#2e7d32' : '#43a047', s * (0.25 + k * 0.28), 0.05 - k * 0.08, 0)); box(p, 0.9, 0.08, 0.06, '#1b5e20', s * 0.5, 0.38, 0); return p; }); break;
      case 'back-butterfly': this.wings = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.1, 1.35, -0.25); b.add(p);
          box(p, 0.6, 0.55, 0.04, '#ff80ab', s * 0.34, 0.18, 0); box(p, 0.42, 0.4, 0.045, '#ffd54f', s * 0.3, -0.28, 0); box(p, 0.2, 0.2, 0.05, '#7e57c2', s * 0.38, 0.2, 0); return p; }); break;
      case 'back-balloon': { box(b, 0.02, 1.6, 0.02, '#eeeeee', 0.5, 1.9, -0.2); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), mat('#e91e63')); bl.position.set(0.5, 2.95, -0.2); bl.scale.y = 1.15; b.add(bl); this.balloon = bl; } break;
      case 'back-skate': { const g = new THREE.Group(); g.position.set(0, 1.15, -0.3); b.add(g); box(g, 0.34, 0.9, 0.05, '#ff7043', 0, 0, 0); [[-0.11, 0.3], [0.11, 0.3], [-0.11, -0.3], [0.11, -0.3]].forEach(([x, yy]) => box(g, 0.08, 0.08, 0.08, '#263238', x, yy, -0.06)); } break;
      case 'back-guitar': { const g = new THREE.Group(); g.position.set(0, 1.15, -0.32); g.rotation.z = 0.7; b.add(g); box(g, 0.42, 0.5, 0.12, '#d84315', 0, -0.2, 0); box(g, 0.1, 0.7, 0.08, '#4e342e', 0, 0.38, 0); box(g, 0.16, 0.16, 0.1, '#3e2723', 0, -0.15, 0.03); } break;
    }
  }

  buildPet(scene) {
    if (this.pet) { this.pet.parent?.remove(this.pet); this.pet = null; }
    const id = this.cfg.pet; if (!id || id === 'pet-none') return;
    const g = new THREE.Group(); const C = { 'pet-dog': ['#a1887f', '#6d4c41'], 'pet-cat': ['#ffb74d', '#ef6c00'], 'pet-chick': ['#ffee58', '#fb8c00'], 'pet-panda': ['#fafafa', '#212121'], 'pet-unicorn': ['#fafafa', '#f48fb1'], 'pet-dragon': ['#66bb6a', '#2e7d32'], 'pet-fox': ['#ff7043', '#fafafa'], 'pet-penguin': ['#263238', '#fafafa'] }[id];
    box(g, 0.5, 0.36, 0.7, C[0], 0, 0.36, 0); const head = new THREE.Group(); head.position.set(0, 0.62, 0.38); g.add(head);
    box(head, 0.42, 0.38, 0.38, C[0], 0, 0, 0); box(head, 0.07, 0.07, 0.02, '#111', -0.1, 0.05, 0.2); box(head, 0.07, 0.07, 0.02, '#111', 0.1, 0.05, 0.2);
    if (id === 'pet-dog') { box(head, 0.12, 0.22, 0.1, C[1], -0.24, 0, 0); box(head, 0.12, 0.22, 0.1, C[1], 0.24, 0, 0); box(head, 0.16, 0.12, 0.14, C[1], 0, -0.08, 0.22); }
    if (id === 'pet-cat') { box(head, 0.12, 0.14, 0.08, C[1], -0.13, 0.24, 0); box(head, 0.12, 0.14, 0.08, C[1], 0.13, 0.24, 0); }
    if (id === 'pet-chick') { box(head, 0.12, 0.08, 0.14, C[1], 0, -0.04, 0.24); }
    if (id === 'pet-panda') { box(head, 0.14, 0.14, 0.08, C[1], -0.16, 0.22, 0); box(head, 0.14, 0.14, 0.08, C[1], 0.16, 0.22, 0); box(head, 0.12, 0.1, 0.03, C[1], -0.1, 0.05, 0.19); box(head, 0.12, 0.1, 0.03, C[1], 0.1, 0.05, 0.19); }
    if (id === 'pet-dragon') { [-1, 1].forEach((s) => { const w = box(g, 0.4, 0.06, 0.3, C[1], s * 0.4, 0.62, -0.05); w.rotation.z = s * 0.4; }); box(head, 0.08, 0.14, 0.08, '#fff59d', -0.12, 0.24, -0.05); box(head, 0.08, 0.14, 0.08, '#fff59d', 0.12, 0.24, -0.05); }
    if (id === 'pet-fox') { box(head, 0.12, 0.16, 0.08, C[0], -0.14, 0.25, 0); box(head, 0.12, 0.16, 0.08, C[0], 0.14, 0.25, 0); box(head, 0.18, 0.12, 0.12, C[1], 0, -0.1, 0.2); }
    if (id === 'pet-penguin') { box(g, 0.36, 0.3, 0.04, C[1], 0, 0.36, 0.35); box(head, 0.3, 0.2, 0.02, C[1], 0, -0.05, 0.19); box(head, 0.12, 0.06, 0.12, '#ffa000', 0, -0.06, 0.26); }
    this.petHead = head; this.buildPetHat(head);
    if (id === 'pet-unicorn') { const h = box(head, 0.07, 0.3, 0.07, '#ffd54f', 0, 0.3, 0.1); h.rotation.x = 0.4; box(g, 0.1, 0.4, 0.5, C[1], 0, 0.62, 0.05); }
    [[-0.17, -0.22], [0.17, -0.22], [-0.17, 0.22], [0.17, 0.22]].forEach(([x, z]) => box(g, 0.13, 0.22, 0.13, id === 'pet-panda' ? C[1] : C[0], x, 0.1, z));
    box(g, 0.1, 0.1, 0.25, C[id === 'pet-panda' ? 0 : 1], 0, 0.45, -0.42);
    this.pet = g; scene.add(g); this.petPos.copy(this.root.position).add(new THREE.Vector3(1, 0, -1)); g.position.copy(this.petPos);
  }

  buildPetHat(head) {
    switch (this.cfg.petHat) {
      case 'pethat-bow': box(head, 0.12, 0.12, 0.1, '#e91e63', 0, 0.24, 0.05); box(head, 0.14, 0.12, 0.06, '#f06292', -0.1, 0.24, 0.05).rotation.z = 0.5; box(head, 0.14, 0.12, 0.06, '#f06292', 0.1, 0.24, 0.05).rotation.z = -0.5; break;
      case 'pethat-party': { const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 4), mat('#29b6f6')); c1.position.set(0, 0.36, 0); head.add(c1); box(head, 0.06, 0.06, 0.06, '#ffd600', 0, 0.52, 0); } break;
      case 'pethat-crown': box(head, 0.32, 0.08, 0.3, '#ffd600', 0, 0.24, 0); [[-0.11, 0.11], [0.11, 0.11], [-0.11, -0.11], [0.11, -0.11]].forEach(([x, z]) => box(head, 0.06, 0.1, 0.06, '#ffd600', x, 0.32, z)); break;
      case 'pethat-scarf': box(head, 0.46, 0.1, 0.42, '#e53935', 0, -0.2, -0.02); box(head, 0.1, 0.22, 0.04, '#e53935', 0.12, -0.32, 0.2); break;
      case 'pethat-shades': box(head, 0.36, 0.08, 0.03, '#111', 0, 0.05, 0.21); break;
    }
  }

  setConfig(cfg, scene) { this.cfg = { ...cfg }; this.build(); if (scene) this.buildPet(scene); }

  setName(name, color = 'rgba(0,0,0,.45)') {
    if (this.tag) this.root.remove(this.tag);
    this.name = name; this.tag = labelSprite(name, { bg: color, font: 30 }); this.tag.position.y = 2.75; this.root.add(this.tag);
  }

  say(text, secs = 4) {
    if (this.bubble) this.root.remove(this.bubble);
    this.bubble = labelSprite(text, { bg: 'rgba(255,255,255,.95)', fg: '#222', font: 32, maxW: 360 });
    this.bubble.position.y = 3.35; this.root.add(this.bubble); this.bubbleT = secs;
  }

  emote(kind) { this.anim.emote = kind; this.anim.emoteT = kind === 'sit' ? 1e9 : 3.2; }

  /** Atualiza a pose. state: { speed, grounded, vy } */
  update(dt, st) {
    const a = this.anim; a.t += dt;
    if (this.bubble) { this.bubbleT -= dt; if (this.bubbleT <= 0) { this.root.remove(this.bubble); this.bubble = null; } }
    if (st.speed > 0.5 || !st.grounded) { a.emote = null; }
    if (a.emote) { a.emoteT -= dt; if (a.emoteT <= 0) a.emote = null; }
    const L = this.legL, R = this.legR, AL = this.armL, AR = this.armR, b = this.body, t = a.t;
    [L, R, AL, AR].forEach((p) => { p.rotation.set(0, 0, 0); }); b.position.y = 0; this.head.rotation.set(0, 0, 0); b.rotation.x = 0;
    if (a.emote === 'wave') { AR.rotation.z = 2.6 + Math.sin(t * 10) * 0.35; AR.rotation.x = 0; }
    else if (a.emote === 'dance') { const s = Math.sin(t * 8); AL.rotation.z = -1.2 - s * 0.6; AR.rotation.z = 1.2 - s * 0.6; L.rotation.x = s * 0.4; R.rotation.x = -s * 0.4; b.position.y = Math.abs(s) * 0.12; this.head.rotation.z = s * 0.15; }
    else if (a.emote === 'cheer') { AL.rotation.z = -2.7; AR.rotation.z = 2.7; b.position.y = Math.abs(Math.sin(t * 7)) * 0.3; }
    else if (a.emote === 'sit') { L.rotation.x = -1.5; R.rotation.x = -1.5; b.position.y = -0.62; AL.rotation.x = -0.3; AR.rotation.x = -0.3; }
    else if (!st.grounded) { AL.rotation.z = -2.5; AR.rotation.z = 2.5; L.rotation.x = st.vy > 0 ? 0.5 : -0.3; R.rotation.x = st.vy > 0 ? -0.3 : 0.4; }
    else if (st.speed > 0.3) { const s = Math.sin(t * 11) * Math.min(1, st.speed / 6) * 0.85; L.rotation.x = s; R.rotation.x = -s; AL.rotation.x = -s; AR.rotation.x = s; b.position.y = Math.abs(Math.cos(t * 11)) * 0.06; }
    else { AL.rotation.z = -0.05 - Math.sin(t * 2) * 0.03; AR.rotation.z = 0.05 + Math.sin(t * 2) * 0.03; }
    if (this.wings) this.wings.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * (0.35 + Math.sin(t * (st.grounded ? 3 : 14)) * 0.25); });
    if (this.flame) this.flame.forEach((f) => { f.visible = !st.grounded; f.scale.y = 0.2 + Math.random() * 0.2; });
    if (this.balloon) this.balloon.position.x = 0.5 + Math.sin(t * 1.5) * 0.08;
    if (this.cape) this.cape.rotation.x = 0.12 + Math.min(0.9, st.speed * 0.1) + (st.grounded ? 0 : 0.4);
    // animal de estimação segue a personagem
    if (this.pet) {
      const target = this.root.position.clone().add(new THREE.Vector3(Math.sin(this.body.rotation.y + 2.3) * 1.4, 0, Math.cos(this.body.rotation.y + 2.3) * 1.4));
      const d = target.clone().sub(this.petPos); d.y = 0;
      if (d.length() > 0.3) { this.petPos.addScaledVector(d, Math.min(1, dt * 4)); this.pet.rotation.y = Math.atan2(d.x, d.z); }
      this.petPos.y += (this.root.position.y - this.petPos.y) * Math.min(1, dt * 8);
      this.pet.position.set(this.petPos.x, this.petPos.y + Math.abs(Math.sin(t * 9)) * (d.length() > 0.3 ? 0.12 : 0.02), this.petPos.z);
    }
  }

  dispose() { this.root.parent?.remove(this.root); this.pet?.parent?.remove(this.pet); }
}
