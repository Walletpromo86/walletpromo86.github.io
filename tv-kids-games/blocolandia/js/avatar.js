// Personagem em estilo de desenho animado: formas redondas, sombreado em tons e contorno escuro.
import * as THREE from 'three';
import { toon, glow, texMat, paint, sph, cap, cone, cyl, tor, box, mesh, lock, tube, shape, inkAll, starShape, heartShape, darker, lighter, isLight, latheGeo, SPH, disposeOwn, bake } from './toon.js?v=20261220g';
import { faceMaterial, FACE_ACCS } from './face.js?v=20261220g';
import { buildGearModel, gearItem } from './gear.js?v=20261220g';
import { wingsFor, buildPetModel, buildPetHat } from './extras.js?v=20261220g';

export const R = 0.42, HC = 0.36; // raio da cabeça e centro (no grupo da cabeça)
const HEAD_Y = 1.62, HIP_Y = 0.78;
const G = new Map(); const geo = (k, f) => { if (!G.has(k)) G.set(k, f()); return G.get(k); };
const partSphere = (ps, pl, ts, tl) => geo(`ps${ps}|${pl}|${ts}|${tl}`, () => new THREE.SphereGeometry(1, 36, 22, ps, pl, ts, tl));
const sheet = (rt, rb, h, ts, tl) => geo(`sh${rt}|${rb}|${h}|${ts}|${tl}`, () => new THREE.CylinderGeometry(rt, rb, h, 30, 4, true, ts, tl));
/** Cone com bainha ondulada (saias, tutus). */
function waveCone(rt, rb, h, waves, amp, seg = 64) {
  return geo(`wc${rt}|${rb}|${h}|${waves}|${amp}`, () => {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg, 6, true); const p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const t = (h / 2 - v.y) / h; const a = Math.atan2(v.x, v.z); const k = 1 + Math.sin(a * waves) * amp * t; p.setXYZ(i, v.x * k, v.y, v.z * k); }
    g.computeVertexNormals(); return g;
  });
}

/* ---------- tecido do tronco (camisola + estampa) ---------- */
const PRINT_TOPS = new Set(['top-tee', 'top-long', 'top-tank', 'top-hoodie', 'top-sweater', 'top-crop', 'top-polo', 'top-jersey', 'top-princess', 'top-sailor']);
const FULL_PRINTS = { 'pat-stripes': 'stripes', 'pat-check': 'check', 'pat-flowers': 'flowers', 'pat-camo': 'camo', 'pat-galaxy': 'galaxy' };
function drawPrint(g, pat, x, y, s, base) {
  const ink = isLight(base) ? '#3b2f5c' : '#ffffff'; g.save(); g.translate(x, y); g.lineJoin = 'round'; g.lineCap = 'round';
  const O = (w = 4) => { g.lineWidth = w; g.strokeStyle = '#2b2440'; g.stroke(); };
  const star = (cx, cy, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); O(3); };
  switch (pat) {
    case 'pat-star': star(0, 0, s, '#ffd54f'); break;
    case 'pat-heart': g.fillStyle = '#ff4f7b'; g.beginPath(); g.moveTo(0, s * 0.8); g.bezierCurveTo(-s * 1.4, -s * 0.1, -s * 0.6, -s * 1.1, 0, -s * 0.35); g.bezierCurveTo(s * 0.6, -s * 1.1, s * 1.4, -s * 0.1, 0, s * 0.8); g.fill(); O(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-s * 0.45, -s * 0.35, s * 0.15, s * 0.1, -0.6, 0, 7); g.fill(); break;
    case 'pat-bolt': g.fillStyle = '#ffd600'; g.beginPath(); [[0.15, -1], [-0.55, 0.1], [-0.05, 0.1], [-0.25, 1], [0.55, -0.2], [0.05, -0.2], [0.35, -1]].forEach(([a, b]) => g.lineTo(a * s, b * s)); g.closePath(); g.fill(); O(); break;
    case 'pat-smile': g.fillStyle = '#ffd600'; g.beginPath(); g.arc(0, 0, s * 0.85, 0, 7); g.fill(); O(); g.fillStyle = '#2b2440'; g.beginPath(); g.ellipse(-s * 0.3, -s * 0.2, s * 0.1, s * 0.15, 0, 0, 7); g.ellipse(s * 0.3, -s * 0.2, s * 0.1, s * 0.15, 0, 0, 7); g.fill(); g.beginPath(); g.arc(0, s * 0.05, s * 0.45, 0.35, Math.PI - 0.35); O(5); break;
    case 'pat-number': g.font = `900 ${s * 1.6}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ink; g.strokeStyle = '#2b2440'; g.lineWidth = 5; g.strokeText('10', 0, 4); g.fillText('10', 0, 4); break;
    case 'pat-rainbow': ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5', '#ab47bc'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = s * 0.16; g.beginPath(); g.arc(0, s * 0.5, s * (1 - i * 0.16), Math.PI, 0); g.stroke(); }); g.fillStyle = '#fff'; [-0.85, 0.85].forEach((xx) => { g.beginPath(); g.arc(xx * s, s * 0.5, s * 0.22, 0, 7); g.arc(xx * s + s * 0.2, s * 0.45, s * 0.18, 0, 7); g.fill(); }); break;
    case 'pat-dino': g.fillStyle = '#66bb6a'; g.beginPath(); g.ellipse(0, s * 0.2, s * 0.7, s * 0.45, 0, 0, 7); g.fill(); O(); g.beginPath(); g.ellipse(s * 0.55, -s * 0.35, s * 0.32, s * 0.25, 0, 0, 7); g.fill(); O(); g.fillStyle = '#2b2440'; g.beginPath(); g.arc(s * 0.62, -s * 0.42, s * 0.06, 0, 7); g.fill(); g.fillStyle = '#ffca28'; [-0.4, -0.1, 0.2].forEach((xx) => { g.beginPath(); g.moveTo(xx * s - s * 0.1, -s * 0.2); g.lineTo(xx * s, -s * 0.45); g.lineTo(xx * s + s * 0.1, -s * 0.2); g.fill(); }); break;
    case 'pat-catface': g.fillStyle = '#ffb74d'; g.beginPath(); g.moveTo(-s * 0.75, -s * 0.2); g.lineTo(-s * 0.6, -s * 0.9); g.lineTo(-s * 0.2, -s * 0.55); g.lineTo(s * 0.2, -s * 0.55); g.lineTo(s * 0.6, -s * 0.9); g.lineTo(s * 0.75, -s * 0.2); g.ellipse(0, 0, s * 0.8, s * 0.65, 0, 0, Math.PI); g.closePath(); g.fill(); O(); g.fillStyle = '#2b2440'; g.beginPath(); g.arc(-s * 0.3, -s * 0.05, s * 0.09, 0, 7); g.arc(s * 0.3, -s * 0.05, s * 0.09, 0, 7); g.fill(); g.fillStyle = '#ff80ab'; g.beginPath(); g.arc(0, s * 0.15, s * 0.08, 0, 7); g.fill(); break;
    case 'pat-rocket': g.save(); g.rotate(0.6); g.fillStyle = '#eceff1'; g.beginPath(); g.ellipse(0, 0, s * 0.3, s * 0.75, 0, 0, 7); g.fill(); O(); g.fillStyle = '#42a5f5'; g.beginPath(); g.arc(0, -s * 0.15, s * 0.14, 0, 7); g.fill(); O(3); g.fillStyle = '#ef5350'; g.beginPath(); g.moveTo(-s * 0.3, s * 0.35); g.lineTo(-s * 0.5, s * 0.8); g.lineTo(-s * 0.15, s * 0.65); g.fill(); g.beginPath(); g.moveTo(s * 0.3, s * 0.35); g.lineTo(s * 0.5, s * 0.8); g.lineTo(s * 0.15, s * 0.65); g.fill(); g.fillStyle = '#ffa726'; g.beginPath(); g.moveTo(-s * 0.15, s * 0.72); g.lineTo(0, s * 1.1); g.lineTo(s * 0.15, s * 0.72); g.fill(); g.restore(); break;
    case 'pat-unicorn': g.fillStyle = '#fafafa'; g.beginPath(); g.ellipse(0, s * 0.1, s * 0.55, s * 0.62, 0, 0, 7); g.fill(); O(); g.fillStyle = '#ffd54f'; g.beginPath(); g.moveTo(-s * 0.12, -s * 0.45); g.lineTo(0, -s * 1.05); g.lineTo(s * 0.12, -s * 0.45); g.fill(); O(3); ['#f48fb1', '#ce93d8', '#80deea'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.ellipse(-s * 0.45 - i * 0.08 * s, -s * 0.2 + i * s * 0.3, s * 0.2, s * 0.17, 0, 0, 7); g.fill(); }); g.fillStyle = '#2b2440'; g.beginPath(); g.arc(s * 0.15, 0, s * 0.07, 0, 7); g.fill(); break;
    case 'pat-music': g.fillStyle = ink; g.strokeStyle = ink; g.lineWidth = s * 0.12; g.beginPath(); g.moveTo(-s * 0.3, s * 0.4); g.lineTo(-s * 0.3, -s * 0.6); g.lineTo(s * 0.45, -s * 0.8); g.lineTo(s * 0.45, s * 0.2); g.stroke(); g.beginPath(); g.ellipse(-s * 0.48, s * 0.45, s * 0.22, s * 0.16, -0.4, 0, 7); g.ellipse(s * 0.27, s * 0.25, s * 0.22, s * 0.16, -0.4, 0, 7); g.fill(); break;
    case 'pat-planet': g.fillStyle = '#ab47bc'; g.beginPath(); g.arc(0, 0, s * 0.55, 0, 7); g.fill(); O(); g.strokeStyle = '#ffd54f'; g.lineWidth = s * 0.12; g.beginPath(); g.ellipse(0, 0, s * 0.95, s * 0.25, -0.3, 0.2, Math.PI - 0.2, true); g.stroke(); star(s * 0.8, -s * 0.7, s * 0.18, '#fff59d'); break;
    case 'pat-paw': g.fillStyle = ink; g.beginPath(); g.ellipse(0, s * 0.25, s * 0.42, s * 0.36, 0, 0, 7); g.fill(); [[-0.5, -0.25], [-0.18, -0.55], [0.18, -0.55], [0.5, -0.25]].forEach(([a, b]) => { g.beginPath(); g.ellipse(a * s, b * s, s * 0.15, s * 0.19, 0, 0, 7); g.fill(); }); break;
    case 'pat-strawberry': g.fillStyle = '#e53935'; g.beginPath(); g.moveTo(0, s * 0.85); g.bezierCurveTo(-s * 0.9, s * 0.1, -s * 0.6, -s * 0.55, 0, -s * 0.45); g.bezierCurveTo(s * 0.6, -s * 0.55, s * 0.9, s * 0.1, 0, s * 0.85); g.fill(); O(); g.fillStyle = '#fff59d'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(((i % 3) - 1) * s * 0.3, -s * 0.15 + Math.floor(i / 3) * s * 0.28, s * 0.04, s * 0.06, 0, 0, 7); g.fill(); } g.fillStyle = '#43a047'; g.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI + i * Math.PI / 4; g.ellipse(Math.cos(a) * s * 0.22, -s * 0.5 + Math.sin(a) * s * 0.12, s * 0.16, s * 0.07, a, 0, 7); } g.fill(); break;
  }
  g.restore();
}
function torsoMaterial(top, color, pattern, skin) {
  return texMat(`torso3:${top}:${color}:${pattern}:${skin}`, 512, 256, (g, w, h) => {
    const full = PRINT_TOPS.has(top) && FULL_PRINTS[pattern]; if (full) paint(g, w, h, full, color); else { g.fillStyle = color; g.fillRect(0, 0, w, h); }
    const d = darker(color, 0.78), cx = w / 2;
    const band = (y0, y1, c) => { g.fillStyle = c; g.fillRect(0, h * (1 - y1), w, h * (y1 - y0)); };
    const line = (x0, y0, x1, y1, c = '#2b2440', lw = 3) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
    const btn = (x, y, c = '#fafafa') => { g.fillStyle = c; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.strokeStyle = '#2b2440'; g.lineWidth = 2; g.stroke(); };
    const splat = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, rr = r * (0.7 + ((i * 37) % 5) / 10); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); };
    const gem = (x, y, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 7, y); g.lineTo(x, y + 9); g.lineTo(x - 7, y); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); };
    switch (top) {
      case 'top-gown': paint(g, w, h, 'glitter', color); g.fillStyle = lighter(color, 0.35); g.beginPath(); g.moveTo(cx - 70, h * 0.85); g.quadraticCurveTo(cx, h * 0.55, cx + 70, h * 0.85); g.lineTo(cx + 70, h); g.lineTo(cx - 70, h); g.fill(); [cx - 30, cx, cx + 30].forEach((x, i) => gem(x, h * 0.3 + (i === 1 ? -6 : 0), i === 1 ? '#e91e63' : '#80deea')); g.fillStyle = skin; g.beginPath(); g.moveTo(cx - 80, 0); g.quadraticCurveTo(cx, 50, cx + 80, 0); g.fill(); break;
      case 'top-royal': band(0.0, 0.14, '#ffd54f'); [0.3, 0.45, 0.6, 0.75].forEach((y) => { btn(cx - 14, h * y, '#ffd54f'); btn(cx + 14, h * y, '#ffd54f'); }); g.strokeStyle = '#ffd54f'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 90, 10); g.lineTo(cx + 40, h * 0.7); g.stroke(); break;
      case 'top-leotard': g.fillStyle = skin; g.beginPath(); g.moveTo(cx - 90, 0); g.quadraticCurveTo(cx, 46, cx + 90, 0); g.fill(); for (let i = 0; i < 26; i++) { g.fillStyle = '#fff'; g.globalAlpha = 0.7; g.fillRect((i * 53) % w, 40 + (i * 29) % 160, 3, 3); } g.globalAlpha = 1; break;
      case 'top-sparkle': paint(g, w, h, 'glitter', color); for (let i = 0; i < 14; i++) { g.fillStyle = ['#fff59d', '#f8bbd0', '#b3e5fc'][i % 3]; g.beginPath(); g.arc((i * 71) % w, (i * 43) % h, 6, 0, 7); g.fill(); } line(cx, 0, cx, h, '#fff59d', 4); break;
      case 'top-smock': g.fillStyle = '#fafafa'; g.fillRect(0, 0, w, h); [[cx - 40, 80, 18, '#e53935'], [cx + 30, 130, 22, '#1e88e5'], [cx - 10, 180, 14, '#fdd835'], [cx + 60, 60, 12, '#43a047'], [cx - 70, 150, 16, '#ab47bc'], [40, 100, 18, '#ff7043'], [w - 40, 140, 16, '#26c6da']].forEach(([x, y, r, c]) => splat(x, y, r, c)); g.fillStyle = '#eceff1'; g.fillRect(cx + 40, h * 0.6, 50, 40); break;
      case 'top-rock': g.fillStyle = '#212121'; g.fillRect(0, 0, w, h); g.fillStyle = color; g.fillRect(cx - 30, 0, 60, h); line(cx - 30, 0, cx - 30, h, '#9e9e9e', 3); line(cx + 30, 0, cx + 30, h, '#9e9e9e', 3); for (let i = 0; i < 10; i++) { g.fillStyle = '#e0e0e0'; g.beginPath(); g.arc(cx - 48, 20 + i * 22, 3.5, 0, 7); g.arc(cx + 48, 20 + i * 22, 3.5, 0, 7); g.fill(); } break;
      case 'top-fire': g.fillStyle = '#c69c3f'; g.fillRect(0, 0, w, h); [0.35, 0.7].forEach((y) => { band(y, y + 0.08, '#fff59d'); band(y + 0.02, y + 0.06, '#bdbdbd'); }); line(cx, 0, cx, h, '#5d4037', 5); break;
      case 'top-police': g.fillStyle = '#1a237e'; g.fillRect(0, 0, w, h); line(cx, 0, cx, h, '#0d1440', 4); [0.3, 0.5, 0.7].forEach((y) => btn(cx + 10, h * y, '#cfd8dc')); g.save(); g.translate(cx - 55, h * 0.36); g.fillStyle = '#ffd54f'; g.beginPath(); for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + i * Math.PI / 6, r = i % 2 ? 11 : 19; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore(); break;
      case 'top-chef': g.fillStyle = '#fafafa'; g.fillRect(0, 0, w, h); [0.3, 0.45, 0.6].forEach((y) => { btn(cx - 22, h * y, '#e0e0e0'); btn(cx + 22, h * y, '#e0e0e0'); }); band(0.92, 1, '#eceff1'); g.fillStyle = '#e53935'; g.fillRect(cx - 18, 2, 36, 16); break;
      case 'top-armor': { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#90a4ae'); gr.addColorStop(0.5, '#eceff1'); gr.addColorStop(1, '#90a4ae'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let y = 40; y < h; y += 46) line(0, y, w, y, '#607d8b', 3); g.fillStyle = color; g.fillRect(cx - 34, h * 0.2, 68, h * 0.55); g.fillStyle = '#ffd54f'; g.fillRect(cx - 6, h * 0.25, 12, h * 0.45); g.fillRect(cx - 24, h * 0.38, 48, 12); } break;
      case 'top-wizard': paint(g, w, h, 'stars', color, '#fff59d'); g.fillStyle = '#ffd54f'; g.fillRect(0, h * 0.62, w, 10); break;
      case 'top-fairy': g.fillStyle = skin; g.beginPath(); g.moveTo(cx - 90, 0); g.quadraticCurveTo(cx, 50, cx + 90, 0); g.fill(); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? darker(color, 0.8) : lighter(color, 0.3); g.beginPath(); g.ellipse(cx - 100 + (i % 8) * 28, 70 + Math.floor(i / 8) * 40, 14, 22, (i % 3) - 1, 0, 7); g.fill(); } break;
      case 'top-shell': g.fillStyle = skin; g.fillRect(0, 0, w, h); [-26, 26].forEach((dx) => { g.fillStyle = '#f8bbd0'; g.beginPath(); g.arc(cx + dx, h * 0.38, 24, Math.PI, 0); g.lineTo(cx + dx, h * 0.48); g.closePath(); g.fill(); g.strokeStyle = '#f06292'; g.lineWidth = 2; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(cx + dx, h * 0.47); g.lineTo(cx + dx + k * 10, h * 0.3); g.stroke(); } }); break;
      case 'top-onesie': g.fillStyle = lighter(color, 0.55); g.beginPath(); g.ellipse(cx, h * 0.6, 60, 85, 0, 0, 7); g.fill(); line(cx, 10, cx, h * 0.5, darker(color, 0.7), 4); break;
      case 'top-cowgirl': paint(g, w, h, 'plaid', color); g.fillStyle = '#8d6e63'; g.fillRect(cx - 120, 0, 70, h * 0.8); g.fillRect(cx + 50, 0, 70, h * 0.8); for (let i = 0; i < 14; i++) { g.fillRect(cx - 120 + i * 5, h * 0.8, 3, 18); g.fillRect(cx + 50 + i * 5, h * 0.8, 3, 18); } gem(cx + 85, h * 0.3, '#ffd54f'); break;
      case 'top-ninja': g.fillStyle = '#263238'; g.fillRect(0, 0, w, h); g.strokeStyle = '#37474f'; g.lineWidth = 14; g.beginPath(); g.moveTo(cx - 70, 0); g.lineTo(cx + 40, h * 0.62); g.stroke(); band(0.25, 0.33, color); break;
      case 'top-tank': g.fillStyle = skin; g.fillRect(0, 0, w, h * 0.16); g.fillStyle = color; [cx - 62, cx + 38, 40, w - 64].forEach((x) => g.fillRect(x, 0, 24, h * 0.17)); break;
      case 'top-hoodie': g.fillStyle = d; g.beginPath(); g.roundRect ? g.roundRect(cx - 70, h * 0.58, 140, 56, 14) : g.rect(cx - 70, h * 0.58, 140, 56); g.fill(); line(cx - 16, 8, cx - 18, 70, '#fafafa', 4); line(cx + 16, 8, cx + 18, 70, '#fafafa', 4); break;
      case 'top-sweater': band(0, 0.12, d); for (let x = 0; x < w; x += 10) line(x, h * 0.88, x, h, darker(color, 0.65), 2); g.fillStyle = lighter(color, 0.5); for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, h * 0.32); g.lineTo(x + 12, h * 0.26); g.lineTo(x + 24, h * 0.32); g.lineTo(x + 12, h * 0.38); g.fill(); } break;
      case 'top-jacket': paint(g, w, h, 'denim', color); g.fillStyle = '#eceff1'; g.fillRect(cx - 34, 0, 68, h); line(cx - 34, 0, cx - 34, h); line(cx + 34, 0, cx + 34, h); [0.35, 0.55, 0.75].forEach((y) => btn(cx + 46, h * y, '#ffb74d')); g.strokeStyle = '#ffb74d'; g.setLineDash([5, 4]); g.lineWidth = 2; g.strokeRect(cx - 110, h * 0.3, 52, 40); g.strokeRect(cx + 58, h * 0.3, 52, 40); g.setLineDash([]); break;
      case 'top-polo': line(cx, 0, cx, 60); btn(cx, 24); btn(cx, 48); break;
      case 'top-crop': g.fillStyle = skin; g.fillRect(0, h * 0.58, w, h * 0.16); band(0.42, 0.46, d); break;
      case 'top-puffer': for (let y = 0.18; y < 0.95; y += 0.17) line(0, h * y, w, h * y, darker(color, 0.65), 4); line(cx, 0, cx, h, '#cfd8dc', 5); break;
      case 'top-jersey': g.fillStyle = '#fafafa'; g.fillRect(0, h * 0.06, w, 10); g.font = '900 120px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fafafa'; g.strokeStyle = '#2b2440'; g.lineWidth = 5; g.strokeText('7', 0 + 2, h * 0.52); g.fillText('7', 2, h * 0.52); g.strokeText('7', w - 2, h * 0.52); g.fillText('7', w - 2, h * 0.52); break;
      case 'top-raincoat': line(cx, 0, cx, h, d, 5); [0.3, 0.5, 0.7].forEach((y) => btn(cx + 16, h * y, '#ffffff')); g.fillStyle = d; g.fillRect(cx - 120, h * 0.66, 56, 10); g.fillRect(cx + 64, h * 0.66, 56, 10); break;
      case 'top-cardigan': g.fillStyle = '#fafafa'; g.fillRect(cx - 22, 0, 44, h); line(cx - 22, 0, cx - 22, h); line(cx + 22, 0, cx + 22, h); [0.25, 0.42, 0.6, 0.78].forEach((y) => btn(cx + 32, h * y, '#ffd54f')); band(0, 0.09, d); break;
      case 'top-kimono': g.fillStyle = '#fafafa'; g.beginPath(); g.moveTo(cx - 70, 0); g.lineTo(cx, h * 0.62); g.lineTo(cx + 70, 0); g.fill(); g.strokeStyle = '#2b2440'; g.lineWidth = 3; g.stroke(); g.fillStyle = color; g.beginPath(); g.moveTo(cx - 40, 0); g.lineTo(cx + 8, h * 0.55); g.lineTo(cx + 70, 0); g.fill(); band(0.25, 0.4, '#d32f2f'); line(0, h * 0.6, w, h * 0.6); line(0, h * 0.75, w, h * 0.75); break;
      case 'top-tux': g.fillStyle = '#fafafa'; g.beginPath(); g.moveTo(cx - 50, 0); g.lineTo(cx, h * 0.62); g.lineTo(cx + 50, 0); g.fill(); line(cx - 50, 0, cx, h * 0.62); line(cx + 50, 0, cx, h * 0.62); [0.3, 0.45].forEach((y) => btn(cx, h * y, '#2b2440')); break;
      case 'top-astro': g.fillStyle = '#eceff1'; g.fillRect(0, 0, w, h); g.fillStyle = '#90a4ae'; g.beginPath(); g.roundRect ? g.roundRect(cx - 52, h * 0.32, 104, 64, 10) : g.rect(cx - 52, h * 0.32, 104, 64); g.fill(); ['#ef5350', '#66bb6a', '#42a5f5', '#ffee58'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(cx - 32 + i * 21, h * 0.32 + 22, 7, 0, 7); g.fill(); }); g.fillStyle = '#263238'; g.fillRect(cx - 40, h * 0.32 + 40, 80, 12); band(0.22, 0.3, color); break;
      case 'top-hero': g.fillStyle = '#ffd600'; g.beginPath(); g.moveTo(cx, h * 0.18); g.lineTo(cx + 60, h * 0.28); g.lineTo(cx + 44, h * 0.55); g.lineTo(cx, h * 0.72); g.lineTo(cx - 44, h * 0.55); g.lineTo(cx - 60, h * 0.28); g.closePath(); g.fill(); g.strokeStyle = '#2b2440'; g.lineWidth = 4; g.stroke(); g.save(); g.translate(cx, h * 0.45); g.fillStyle = '#e53935'; g.beginPath(); [[0.15, -1], [-0.55, 0.1], [-0.05, 0.1], [-0.25, 1], [0.55, -0.2], [0.05, -0.2], [0.35, -1]].forEach(([a, b]) => g.lineTo(a * 30, b * 30)); g.fill(); g.restore(); band(0.18, 0.28, '#ffd600'); break;
      case 'top-princess': g.strokeStyle = lighter(color, 0.6); g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(cx - 20, h * (0.3 + i * 0.09)); g.lineTo(cx + 20, h * (0.35 + i * 0.09)); g.moveTo(cx + 20, h * (0.3 + i * 0.09)); g.lineTo(cx - 20, h * (0.35 + i * 0.09)); g.stroke(); } g.fillStyle = skin; g.beginPath(); g.moveTo(cx - 80, 0); g.quadraticCurveTo(cx - 40, 44, cx, 26); g.quadraticCurveTo(cx + 40, 44, cx + 80, 0); g.fill(); break;
      case 'top-sailor': g.fillStyle = '#e53935'; g.beginPath(); g.moveTo(cx - 22, h * 0.32); g.lineTo(cx + 22, h * 0.32); g.lineTo(cx, h * 0.5); g.fill(); g.fillStyle = '#1a237e'; g.beginPath(); g.moveTo(cx - 70, 0); g.lineTo(cx, h * 0.34); g.lineTo(cx + 70, 0); g.lineTo(cx + 50, 0); g.lineTo(cx, h * 0.25); g.lineTo(cx - 50, 0); g.fill(); band(0, 0.08, '#1a237e'); break;
      case 'top-labcoat': g.fillStyle = '#fafafa'; g.fillRect(0, 0, w, h); g.fillStyle = color; g.beginPath(); g.moveTo(cx - 40, 0); g.lineTo(cx, h * 0.5); g.lineTo(cx + 40, 0); g.fill(); line(cx, h * 0.5, cx, h, '#b0bec5'); [0.6, 0.78].forEach((y) => btn(cx + 10, h * y, '#cfd8dc')); g.fillStyle = '#eceff1'; g.fillRect(cx + 50, h * 0.32, 44, 34); g.fillStyle = '#42a5f5'; g.fillRect(cx + 60, h * 0.24, 6, 22); break;
      case 'top-bomber': band(0, 0.1, d); band(0.9, 1, d); for (let x = 0; x < w; x += 8) { line(x, h * 0.9, x, h * 0.99, darker(color, 0.6), 2); line(x, h * 0.91, x, h, darker(color, 0.6), 1); } line(cx, 0, cx, h, '#cfd8dc', 5); g.fillStyle = '#ffb74d'; g.fillRect(cx + 60, h * 0.3, 24, 24); break;
    }
    if (PRINT_TOPS.has(top) && !FULL_PRINTS[pattern] && pattern !== 'pat-plain') drawPrint(g, pattern, cx, h * (top === 'top-crop' ? 0.35 : 0.46), 46, color);
  });
}
/* ---------- tecidos de calças/saias ---------- */
const PANTS = {
  'pants-jeans': { L: 0.74, t: 'denim' }, 'pants-joggers': { L: 0.74, cuff: 1 }, 'pants-shorts': { L: 0.32 }, 'pants-cargo': { L: 0.74, pockets: 1 },
  'pants-leggings': { L: 0.74, thin: 1 }, 'pants-flare': { L: 0.7, flare: 1 }, 'pants-overalls': { L: 0.74, t: 'denim', bib: 1 }, 'pants-capri': { L: 0.55 },
  'pants-ripped': { L: 0.74, t: 'ripped' }, 'pants-sport': { L: 0.3, t: 'side', ink: '#fafafa' }, 'pants-pajama': { L: 0.74, t: 'pajama', cuff: 1 }, 'pants-camo': { L: 0.74, t: 'camo', pockets: 1 },
  'pants-rainbow': { L: 0.74, t: 'rainbow', thin: 1 }, 'pants-check': { L: 0.74, t: 'check' }, 'pants-track': { L: 0.74, t: 'side', ink: '#fafafa', cuff: 1 }, 'pants-hawaii': { L: 0.42, t: 'hawaii' },
  'pants-glitter': { L: 0.74, t: 'glitter', thin: 1 }, 'pants-dungshort': { L: 0.3, t: 'denim', bib: 1 }, 'pants-ski': { L: 0.74, puffy: 1, t: 'side', ink: '#fafafa' }, 'pants-tiger': { L: 0.74, t: 'tiger', thin: 1 },
};
const SKIRTS = {
  'skirt-mini': { len: 0.3, hem: 0.5 }, 'skirt-midi': { len: 0.5, hem: 0.52 }, 'skirt-long': { len: 0.86, hem: 0.56 }, 'skirt-tutu': { len: 0.28, hem: 0.62, tutu: 3, waves: 14 },
  'skirt-pleated': { len: 0.36, hem: 0.52, waves: 22, amp: 0.06 }, 'skirt-denim': { len: 0.32, hem: 0.44, t: 'denim' }, 'skirt-plaid': { len: 0.36, hem: 0.5, t: 'plaid', waves: 18, amp: 0.05 }, 'skirt-polka': { len: 0.44, hem: 0.56, t: 'dots' },
  'skirt-flowers': { len: 0.46, hem: 0.56, t: 'flowers' }, 'skirt-ruffle': { len: 0.4, hem: 0.56, ruffle: 1 }, 'skirt-balloon': { len: 0.36, balloon: 1 }, 'skirt-mermaid': { len: 0.86, mermaid: 1, t: 'glitter' },
  'skirt-rainbowtutu': { len: 0.3, hem: 0.64, tutu: 5, rainbow: 1, waves: 14 }, 'skirt-princess': { len: 0.86, hem: 0.78, t: 'glitter', over: 1 }, 'skirt-tennis': { len: 0.28, hem: 0.5, waves: 20, amp: 0.05 }, 'skirt-wrap': { len: 0.44, hem: 0.52, wrap: 1 },
  'skirt-stars': { len: 0.42, hem: 0.55, t: 'stars' }, 'skirt-tiered': { len: 0.5, tiers: 3 }, 'skirt-hearts': { len: 0.4, hem: 0.54, t: 'hearts' }, 'skirt-cheer': { len: 0.28, hem: 0.5, waves: 20, amp: 0.05, stripe: 1 },
};
const fabric = (kind, color, ink) => kind ? texMat(`fab:${kind}:${color}:${ink || ''}`, 256, 128, (g, w, h) => paint(g, w, h, kind, color, ink)) : toon(color);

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

/* ---------- fatos completos (substituem camisola/calças/sapatos) ---------- */
export const OUTFITS = {
  'outfit-princess': { top: 'top-princess', shirt: '#f48fb1', bottom: 'skirt-princess', pants: '#f48fb1', shoes: 'shoes-flats', shoeColor: '#f8bbd0', x: ['sash'] },
  'outfit-icequeen': { top: 'top-gown', shirt: '#81d4fa', bottom: 'skirt-princess', pants: '#b3e5fc', shoes: 'shoes-flats', shoeColor: '#e1f5fe', x: ['icecape'] },
  'outfit-queen': { top: 'top-gown', shirt: '#8e24aa', bottom: 'skirt-long', pants: '#6a1b9a', shoes: 'shoes-flats', shoeColor: '#ffd54f', x: ['royalcape', 'necklace'], hat: 'hat-crown' },
  'outfit-king': { top: 'top-royal', shirt: '#c62828', bottom: 'pants-jeans', pants: '#263238', shoes: 'shoes-boots', shoeColor: '#4e342e', x: ['royalcape'], hat: 'hat-crown' },
  'outfit-ballerina': { top: 'top-leotard', shirt: '#f8bbd0', bottom: 'skirt-tutu', pants: '#f8bbd0', shoes: 'shoes-ballet', shoeColor: '#f8bbd0', x: [] },
  'outfit-popstar': { top: 'top-sparkle', shirt: '#7e57c2', bottom: 'pants-glitter', pants: '#ab47bc', shoes: 'shoes-platform', shoeColor: '#ffffff', x: ['mic'] },
  'outfit-artist': { top: 'top-smock', shirt: '#fafafa', bottom: 'pants-jeans', pants: '#1e88e5', shoes: 'shoes-sneakers', shoeColor: '#ef5350', x: ['palette'], hat: 'hat-beret', hatColor: '#e53935' },
  'outfit-rockstar': { top: 'top-rock', shirt: '#e53935', bottom: 'pants-ripped', pants: '#424242', shoes: 'shoes-boots', shoeColor: '#212121', x: [] },
  'outfit-doctor': { top: 'top-labcoat', shirt: '#4db6ac', bottom: 'pants-joggers', pants: '#4db6ac', shoes: 'shoes-clogs', shoeColor: '#fafafa', x: ['stetho'] },
  'outfit-firefighter': { top: 'top-fire', shirt: '#c69c3f', bottom: 'pants-jeans', pants: '#c69c3f', shoes: 'shoes-boots', shoeColor: '#212121', x: ['helmet-fire'] },
  'outfit-police': { top: 'top-police', shirt: '#1a237e', bottom: 'pants-jeans', pants: '#1a237e', shoes: 'shoes-boots', shoeColor: '#212121', x: [], hat: 'hat-cap', hatColor: '#1a237e' },
  'outfit-chef': { top: 'top-chef', shirt: '#fafafa', bottom: 'pants-check', pants: '#424242', shoes: 'shoes-clogs', shoeColor: '#212121', x: [], hat: 'hat-chef' },
  'outfit-astronaut': { top: 'top-astro', shirt: '#1e88e5', bottom: 'pants-ski', pants: '#eceff1', shoes: 'shoes-astro', shoeColor: '#eceff1', x: ['oxygen'], hat: 'hat-astro' },
  'outfit-knight': { top: 'top-armor', shirt: '#1e88e5', bottom: 'pants-leggings', pants: '#90a4ae', shoes: 'shoes-boots', shoeColor: '#78909c', x: ['shield'] },
  'outfit-wizard': { top: 'top-wizard', shirt: '#4527a0', bottom: 'skirt-long', pants: '#4527a0', shoes: 'shoes-flats', shoeColor: '#311b92', x: [], hat: 'hat-witch', hatColor: '#ffd54f' },
  'outfit-fairy': { top: 'top-fairy', shirt: '#66bb6a', bottom: 'skirt-tutu', pants: '#a5d6a7', shoes: 'shoes-ballet', shoeColor: '#c5e1a5', x: [], back: 'back-fairy' },
  'outfit-mermaid': { top: 'top-shell', shirt: '#26c6da', bottom: 'skirt-mermaid', pants: '#26c6da', shoes: 'shoes-flats', shoeColor: '#26c6da', x: ['seastar'] },
  'outfit-dino': { top: 'top-onesie', shirt: '#66bb6a', bottom: 'pants-joggers', pants: '#66bb6a', shoes: 'shoes-frog', shoeColor: '#66bb6a', x: ['hood-dino', 'tail-dino'] },
  'outfit-unicorn': { top: 'top-onesie', shirt: '#f8bbd0', bottom: 'pants-joggers', pants: '#f8bbd0', shoes: 'shoes-bunny', shoeColor: '#fafafa', x: ['hood-unicorn', 'tail-unicorn'] },
  'outfit-hero': { top: 'top-hero', shirt: '#1e88e5', bottom: 'pants-leggings', pants: '#1e88e5', shoes: 'shoes-boots', shoeColor: '#e53935', x: ['herocape'], glasses: 'glasses-mask' },
  'outfit-cowgirl': { top: 'top-cowgirl', shirt: '#e53935', bottom: 'pants-jeans', pants: '#1e88e5', shoes: 'shoes-cowboy', shoeColor: '#8d6e63', x: [], hat: 'hat-cowboy', hatColor: '#a1887f' },
  'outfit-ninja': { top: 'top-ninja', shirt: '#e53935', bottom: 'pants-leggings', pants: '#263238', shoes: 'shoes-flats', shoeColor: '#263238', x: ['ninjamask'] },
};
/** Junta o fato às peças escolhidas: chapéu/costas/óculos do fato só se a personagem não tiver os seus. */
export function applyOutfit(cfg) {
  const O = OUTFITS[cfg.outfit]; if (!O) return { ...cfg };
  const c = { ...cfg, top: O.top, shirt: O.shirt, pattern: 'pat-plain', bottom: O.bottom, pants: O.pants, shoes: O.shoes, shoeColor: O.shoeColor };
  if (O.hat && (!cfg.hat || cfg.hat === 'hat-none')) { c.hat = O.hat; if (O.hatColor) c.hatColor = O.hatColor; }
  if (O.back && (!cfg.back || cfg.back === 'back-none')) c.back = O.back;
  if (O.glasses && (!cfg.glasses || cfg.glasses === 'glasses-none')) c.glasses = O.glasses;
  c._x = O.x; return c;
}

const HAIR_TOP = { 'hair-none': 0.74, 'hair-afro': 1.0, 'hair-curly': 0.9, 'hair-spiky': 0.86, 'hair-twoblock': 0.88, 'hair-mohawk': 0.8, 'hair-ringlets': 0.84, 'hair-wavy': 0.84 };

/* ---------- avatar ---------- */
export class Avatar {
  constructor(cfg, name) {
    this.root = new THREE.Group();
    this.body = new THREE.Group(); this.body.rotation.order = 'YXZ'; this.root.add(this.body);
    this.cfg = applyOutfit(cfg);
    this.build();
    if (name) this.setName(name);
    this.pet = null; this.petPos = new THREE.Vector3();
    this.anim = { t: Math.random() * 10, emote: null, emoteT: 0 };
  }

  build() {
    const b = this.body; disposeOwn(b); while (b.children.length) b.remove(b.children[0]);
    const c = this.cfg; const skin = c.skin;
    const isSkirt = (c.bottom || '').startsWith('skirt'); const P = PANTS[c.bottom] || (isSkirt ? null : PANTS['pants-jeans']);
    const pantsMat = P ? fabric(P.t, c.pants, P.ink) : null;
    // pernas (pivô na anca)
    const leg = (x) => {
      const p = new THREE.Group(); p.position.set(x, HIP_Y + 0.02, 0); b.add(p);
      const L = P ? P.L : 0; const r = P?.puffy ? 0.165 : P?.thin ? 0.128 : 0.142;
      if (L < 0.72) cap(p, 0.118, 0.5, skin, 0, -0.37, 0);
      if (L > 0) { const m = cap(p, r, Math.max(0.001, L - r * 2), pantsMat, 0, 0.04 - L / 2, 0); if (P.cuff) cyl(p, r * 0.92, r * 0.92, 0.07, darker(c.pants, 0.75), 0, 0.04 - L + 0.08, 0); if (P.flare) cone(p, 0.2, 0.26, pantsMat, 0, -0.6, 0, 22).rotation.x = Math.PI; if (P.pockets) box(p, 0.1, 0.13, 0.2, darker(c.pants, 0.85), x > 0 ? 0.13 : -0.13, -0.3, 0, 0.03); if (P.puffy) { cyl(p, r * 1.02, r * 1.02, 0.05, darker(c.pants, 0.7), 0, -0.36, 0); } }
      p.add(buildShoe(c.shoes, c.shoeColor, skin, x > 0)); return p;
    };
    this.legL = leg(-0.165); this.legR = leg(0.165);
    // tronco
    const tm = torsoMaterial(c.top, c.shirt, c.pattern, skin);
    const torsoPts = [[0, 0], [0.24, 0.005], [0.325, 0.07], [0.345, 0.3], [0.335, 0.56], [0.29, 0.73], [0.16, 0.83], [0, 0.86]];
    this.torso = mesh(b, latheGeo('torso', torsoPts, 32), tm, 0, HIP_Y, 0, 0.02); this.torso.scale.z = 0.74;
    if (P) { const hip = mesh(b, latheGeo('hip2', [[0, -0.03], [0.25, -0.025], [0.333, 0.05], [0.349, 0.17], [0.347, 0.235]], 32), pantsMat, 0, HIP_Y, 0, 0.016); hip.scale.z = 0.745;
      { const belt = tor(b, 0.349, 0.016, darker(c.pants, 0.7), 0, HIP_Y + 0.225, 0, 0.008); belt.rotation.x = Math.PI / 2; belt.scale.set(1, 0.76, 1); }
      if (P.bib) { box(b, 0.36, 0.3, 0.05, pantsMat, 0, HIP_Y + 0.38, 0.25, 0.04); [-0.13, 0.13].forEach((x) => { box(b, 0.07, 0.6, 0.05, pantsMat, x, HIP_Y + 0.6, 0.06, 0.03).rotation.x = -0.25; sph(b, 0.03, 0.03, 0.02, '#ffd54f', x, HIP_Y + 0.5, 0.27); }); }
    } else this.buildSkirt(b, c);
    this.buildTopExtras(b, c);
    // braços (pivô no ombro)
    const sleeves = { 'top-tank': 0, 'top-tee': 1, 'top-polo': 1, 'top-crop': 1, 'top-jersey': 1, 'top-sailor': 1, 'top-princess': 3, 'top-leotard': 0, 'top-fairy': 0, 'top-shell': 0, 'top-police': 1 }[c.top] ?? 2;
    const arm = (x) => {
      const p = new THREE.Group(); p.position.set(x, 1.47, 0); b.add(p); const s = x > 0 ? 1 : -1;
      cap(p, 0.1, 0.36, skin, s * 0.02, -0.28, 0, 0, s * 0.08);
      sph(p, 0.12, 0.125, 0.12, skin, s * 0.045, -0.56, 0.01);
      const sc = { 'top-astro': '#eceff1', 'top-labcoat': '#fafafa', 'top-smock': '#fafafa', 'top-chef': '#fafafa', 'top-rock': '#212121', 'top-armor': '#b0bec5', 'top-ninja': '#263238', 'top-fire': '#c69c3f', 'top-police': '#1a237e', 'top-cowgirl': '#e53935' }[c.top] || c.shirt;
      if (sleeves === 1) cap(p, 0.128, 0.1, sc, s * 0.005, -0.1, 0, 0, s * 0.08);
      if (sleeves === 2) { cap(p, 0.122, 0.34, sc, s * 0.015, -0.26, 0, 0, s * 0.08); cyl(p, 0.12, 0.12, 0.06, darker(sc, 0.8), s * 0.04, -0.47, 0); }
      if (sleeves === 3) sph(p, 0.18, 0.16, 0.17, sc, s * 0.02, -0.06, 0);
      if (c.top === 'top-jersey') cyl(p, 0.13, 0.13, 0.035, '#fafafa', s * 0.012, -0.16, 0);
      return p;
    };
    this.armL = arm(-0.39); this.armR = arm(0.39);
    // cabeça
    this.head = new THREE.Group(); this.head.position.set(0, HEAD_Y, 0); b.add(this.head);
    const hm = sph(this.head, R, R * 0.94, R * 0.96, skin, 0, HC, 0, 0.022);
    const face = new THREE.Mesh(geo('facegeo', () => new THREE.SphereGeometry(1.008, 40, 30, Math.PI / 2 - 0.95, 1.9, Math.PI / 2 - 0.6, 1.3)), faceMaterial(c.eyes, c.mouth, c.eyeColor, skin, FACE_ACCS.includes(c.glasses) ? c.glasses : '')); face.renderOrder = 2; hm.add(face);
    [-1, 1].forEach((s) => sph(this.head, 0.075, 0.1, 0.06, skin, s * R * 0.98, HC - 0.02, -0.01));
    this.hairTop = HAIR_TOP[c.hair] ?? 0.8;
    this.buildHair(); this.buildHat(); this.buildGlasses(); this.buildBack(); if (c._x) this.buildOutfitExtras(b, c);
    inkAll(b);
    [this.legL, this.legR, this.armL, this.armR, this.head, this.cape, ...(this.wings || [])].forEach((r) => { if (r) r.userData.rig = true; });
    if (this.tail) { if (this.tail.isMesh) this.tail.userData.noMerge = true; else this.tail.userData.rig = true; }
    if (this.balloon) this.balloon.userData.noMerge = true; (this.flame || []).forEach((f) => (f.userData.noMerge = true));
    bake(b);
  }

  buildOutfitExtras(b, c) {
    const NY = HIP_Y + 0.82, BZ = -0.25;
    for (const x of c._x) switch (x) {
      case 'sash': { const t = tor(b, 0.38, 0.03, '#ffd54f', 0, HIP_Y + 0.5, 0, 0.008); t.rotation.set(Math.PI / 2, 0.6, 0); t.scale.set(1, 0.76, 1); } break;
      case 'necklace': { const t = tor(b, 0.17, 0.02, '#ffd54f', 0, NY - 0.06, 0.05, 0.006); t.rotation.x = Math.PI / 2 - 0.3; sph(b, 0.04, 0.05, 0.03, '#e91e63', 0, NY - 0.16, 0.22, 0.006); } break;
      case 'royalcape': case 'icecape': case 'herocape': {
        const col = x === 'royalcape' ? '#c62828' : x === 'herocape' ? '#e53935' : '#b3e5fc'; const g = new THREE.Group(); g.position.set(0, 1.58, BZ + 0.04); b.add(g);
        const m = x === 'icecape' ? toon(col, { transparent: true, opacity: 0.7 }) : toon(col);
        const cp = mesh(g, latheGeo('cape2', [[0.2, 0], [0.34, -0.3], [0.48, -0.9], [0.56, -1.4]], 24, Math.PI / 2, Math.PI), m, 0, 0, 0); cp.scale.z = 0.55;
        if (x === 'royalcape') { const t = tor(g, 0.22, 0.06, '#fafafa', 0, 0.02, 0.1, 0.012); t.rotation.x = Math.PI / 2; }
        if (x === 'icecape') for (let i = 0; i < 6; i++) { const s = shape(g, starShape(0.06, 0.5, 6), '#ffffff', 0.01, 0.006); s.position.set(Math.sin(i) * 0.3, -0.3 - i * 0.17, -0.22 - i * 0.03); }
        this.cape = g; } break;
      case 'mic': { const t = tor(this.head, R * 1.04, 0.015, '#212121', 0, HC, 0, 0.004, Math.PI * 0.6); t.rotation.set(0, Math.PI / 2, 0.2); cap(this.head, 0.012, 0.22, '#212121', 0.3, HC - 0.16, 0.24, 1.3, 0.5); sph(this.head, 0.035, 0.035, 0.035, '#424242', 0.15, HC - 0.2, 0.38, 0.006); } break;
      case 'palette': { const p = new THREE.Group(); p.position.set(-0.05, -0.6, 0.12); p.rotation.x = 1.2; this.armL.add(p); const s = sph(p, 0.22, 0.03, 0.17, '#bcaaa4', 0, 0, 0); ['#e53935', '#1e88e5', '#fdd835', '#43a047'].forEach((cc, i) => sph(p, 0.035, 0.02, 0.035, cc, -0.1 + i * 0.07, 0.025, -0.06 + (i % 2) * 0.06, 0)); } break;
      case 'stetho': { const t = tor(b, 0.16, 0.016, '#37474f', 0, NY - 0.04, 0.06, 0.004, Math.PI * 1.3); t.rotation.set(Math.PI / 2 - 0.2, 0, Math.PI * 0.85); sph(b, 0.04, 0.04, 0.02, '#b0bec5', 0.1, NY - 0.32, 0.25, 0.006); } break;
      case 'helmet-fire': if (!this.cfg.hat || this.cfg.hat === 'hat-none') { const m = mesh(this.head, partSphere(0, Math.PI * 2, 0, 1.3), '#e53935', 0, HC, 0); m.scale.set(R * 1.14, R * 1.08, R * 1.12); const br = sph(this.head, 0.52, 0.04, 0.55, '#e53935', 0, 0.56, -0.04); box(this.head, 0.16, 0.14, 0.04, '#ffd54f', 0, 0.74, 0.44, 0.03); } break;
      case 'oxygen': box(b, 0.46, 0.56, 0.22, '#eceff1', 0, 1.2, BZ - 0.1, 0.08); [-0.12, 0.12].forEach((xx) => cyl(b, 0.07, 0.07, 0.4, '#90a4ae', xx, 1.25, BZ - 0.24)); break;
      case 'shield': { const p = new THREE.Group(); p.position.set(-0.12, -0.42, 0.05); p.rotation.y = -Math.PI / 2; this.armL.add(p); const s = shape(p, heartShape(0.24), '#1e88e5', 0.04, 0.02); s.rotation.z = Math.PI; sph(p, 0.06, 0.06, 0.03, '#ffd54f', 0, 0.02, 0.05, 0.006); } break;
      case 'seastar': { const s = shape(this.head, starShape(0.08, 0.45, 5), '#ff7043', 0.02, 0.012); s.position.set(0.28, 0.72, 0.18); } break;
      case 'hood-dino': case 'hood-unicorn': {
        const col = c.shirt; const m = mesh(this.head, partSphere(Math.PI - 0.9, Math.PI + 1.8, 0, 2.0), col, 0, HC, 0); m.scale.set(R * 1.16, R * 1.1, R * 1.14);
        const rim = tor(this.head, R * 0.95, 0.05, lighter(col, 0.3), 0, HC + 0.02, 0.18, 0.008); rim.scale.set(1, 1.1, 1);
        if (x === 'hood-dino') for (let i = 0; i < 5; i++) { const a = -0.3 - i * 0.42; const k = cone(this.head, 0.07, 0.16, '#fdd835', 0, HC + Math.cos(a) * 0.5, Math.sin(a) * 0.5, 4); k.rotation.x = a; }
        else { const h = cone(this.head, 0.06, 0.28, '#ffd54f', 0, HC + 0.5, 0.2, 14); h.rotation.x = 0.4; [-1, 1].forEach((sx) => { const e = cone(this.head, 0.08, 0.16, col, sx * 0.3, HC + 0.42, -0.02, 3); e.rotation.z = -sx * 0.5; }); ['#f48fb1', '#ce93d8', '#80deea'].forEach((cc, i) => lock(this.head, [0, HC + 0.48 - i * 0.12, -0.3 - i * 0.06], [0, HC + 0.1 - i * 0.12, -0.5 - i * 0.04], 0.06, 0.05, cc, [0, HC, 0])); }
      } break;
      case 'tail-dino': { const t = tube(b, [[0, 0.95, BZ], [0, 0.7, -0.6], [0, 0.45, -0.95]], 0.14, c.shirt, 0.016); for (let i = 0; i < 3; i++) cone(b, 0.05, 0.12, '#fdd835', 0, 0.98 - i * 0.18, -0.36 - i * 0.22, 4); } break;
      case 'tail-unicorn': ['#f48fb1', '#ce93d8', '#80deea'].forEach((cc, i) => tube(b, [[0, 0.95, BZ], [i * 0.06 - 0.06, 0.8, -0.5], [i * 0.1 - 0.1, 0.5, -0.65]], 0.05, cc, 0.01)); break;
      case 'ninjamask': { const t = tor(this.head, R * 1.0, 0.05, c.shirt, 0, HC + 0.18, 0, 0.008); t.rotation.x = Math.PI / 2; lock(this.head, [0, HC + 0.18, -0.42], [0.1, HC - 0.1, -0.6], 0.05, 0.02, c.shirt, [0, HC, 0]); const mm = mesh(this.head, partSphere(Math.PI / 2 - 0.8, 1.6, Math.PI / 2 + 0.05, 0.75), '#263238', 0, HC, 0); mm.scale.set(R * 1.03, R * 0.97, R * 0.99); } break;
    }
  }

  buildSkirt(b, c) {
    const S = SKIRTS[c.bottom] || SKIRTS['skirt-mini']; const col = c.pants; const top = HIP_Y + 0.27, rt = 0.37;
    const mat = S.t ? fabric(S.t, col) : toon(col);
    const add = (geom, m, y, o = 0.018) => { const s = mesh(b, geom, m, 0, y, 0, o); s.scale.z = 0.82; return s; };
    if (S.tutu) { for (let i = 0; i < S.tutu; i++) { const cc = S.rainbow ? ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5', '#ab47bc'][i] : i % 2 ? lighter(col, 0.35) : col; add(waveCone(rt, S.hem - i * 0.04, S.len - i * 0.03, S.waves, 0.12), toon(cc, { transparent: true, opacity: 0.92 }), top - (S.len - i * 0.03) / 2 - i * 0.02, 0.012); } return; }
    if (S.balloon) { add(latheGeo('balloon', [[rt, 0], [0.47, -0.12], [0.5, -0.24], [0.4, -0.36], [0.33, -0.38]], 32), mat, top); return; }
    if (S.mermaid) { add(latheGeo('mermaid', [[rt, 0], [0.38, -0.3], [0.3, -0.62], [0.32, -0.72], [0.52, -0.88]], 32), mat, top); add(waveCone(0.33, 0.56, 0.18, 10, 0.1), toon(lighter(col, 0.3)), top - 0.8); return; }
    if (S.tiers) { for (let i = 0; i < 3; i++) { const h = 0.2, y = top - i * 0.15; add(waveCone(rt + i * 0.05, rt + 0.1 + i * 0.07, h, 10, 0.06), toon(i % 2 ? lighter(col, 0.4) : col), y - h / 2); } return; }
    if (S.ruffle) { add(cylGeoOpen(rt, S.hem - 0.06, S.len * 0.7), mat, top - S.len * 0.35); add(waveCone(S.hem - 0.08, S.hem + 0.04, S.len * 0.38, 16, 0.12), toon(lighter(col, 0.45)), top - S.len * 0.78); return; }
    const sk = add(S.waves ? waveCone(rt, S.hem, S.len, S.waves, S.amp || 0.08) : cylGeoOpen(rt, S.hem, S.len), mat, top - S.len / 2);
    if (S.over) add(waveCone(rt + 0.01, S.hem * 0.85, S.len * 0.55, 8, 0.18), toon(lighter(col, 0.5), { transparent: true, opacity: 0.85 }), top - S.len * 0.28, 0.012);
    if (S.stripe) add(cylGeoOpen(S.hem * 0.93, S.hem * 0.98, 0.05), toon('#fafafa'), top - S.len + 0.06, 0.008);
    if (S.wrap) { const f = box(b, 0.04, S.len * 0.9, 0.04, darker(col, 0.7), 0.16, top - S.len / 2, 0.36, 0.02); f.rotation.z = 0.15; sph(b, 0.04, 0.04, 0.03, '#ffd54f', 0.12, top - 0.06, 0.32); }
    if (c.bottom === 'skirt-denim') [0.08, 0.18].forEach((y) => sph(b, 0.03, 0.03, 0.02, '#ffb74d', 0, top - y, 0.32));
  }

  buildTopExtras(b, c) {
    const col = c.shirt, d = darker(col, 0.75), NY = HIP_Y + 0.82; // altura do pescoço
    switch (c.top) {
      case 'top-hoodie': { const h = sph(b, 0.3, 0.2, 0.17, d, 0, NY - 0.02, -0.24); h.rotation.x = -0.3; [-0.06, 0.06].forEach((x) => cap(b, 0.012, 0.16, '#fafafa', x, NY - 0.2, 0.26)); } break;
      case 'top-raincoat': { const h = sph(b, 0.3, 0.2, 0.17, col, 0, NY - 0.02, -0.24); h.rotation.x = -0.3; } break;
      case 'top-polo': [-1, 1].forEach((s) => { const f = box(b, 0.15, 0.05, 0.13, lighter(col, 0.2), s * 0.08, NY - 0.04, 0.17, 0.02); f.rotation.set(0.5, 0, s * 0.35); }); break;
      case 'top-jacket': case 'top-bomber': [-1, 1].forEach((s) => { const f = box(b, 0.17, 0.06, 0.15, c.top === 'top-bomber' ? d : darker(col, 0.9), s * 0.1, NY - 0.05, 0.15, 0.02); f.rotation.set(0.6, 0, s * 0.4); }); break;
      case 'top-puffer': [0.25, 0.45, 0.65].forEach((y) => { const t = tor(b, 0.345, 0.035, col, 0, HIP_Y + y, 0, 0.012); t.rotation.x = Math.PI / 2; t.scale.set(1, 0.74, 1); }); { const t = tor(b, 0.2, 0.06, d, 0, NY - 0.02, 0); t.rotation.x = Math.PI / 2; t.scale.set(1, 0.8, 1); } break;
      case 'top-sweater': { const t = tor(b, 0.18, 0.04, d, 0, NY - 0.01, 0); t.rotation.x = Math.PI / 2; } break;
      case 'top-tux': { const bw = new THREE.Group(); bw.position.set(0, NY - 0.06, 0.24); b.add(bw); sph(bw, 0.035, 0.035, 0.03, '#2b2440', 0, 0, 0.01); [-1, 1].forEach((s) => { const w = cone(bw, 0.06, 0.12, '#2b2440', s * 0.07, 0, 0, 3); w.rotation.z = s * Math.PI / 2; }); } break;
      case 'top-astro': { const t = tor(b, 0.22, 0.05, '#b0bec5', 0, NY, 0); t.rotation.x = Math.PI / 2; } break;
      case 'top-sailor': { const f = box(b, 0.6, 0.36, 0.03, '#1a237e', 0, NY - 0.14, -0.22, 0.04); f.rotation.x = 0.25; } break;
      case 'top-labcoat': { const s = mesh(b, cylGeoOpen(0.36, 0.42, 0.34), toon('#fafafa'), 0, HIP_Y - 0.08, 0); s.scale.z = 0.78; } break;
      case 'top-kimono': { const k = box(b, 0.16, 0.12, 0.08, '#d32f2f', 0.12, HIP_Y + 0.25, 0.24, 0.03); k.rotation.z = 0.3; } break;
      case 'top-hero': { const t = tor(b, 0.34, 0.03, '#ffd600', 0, HIP_Y + 0.22, 0, 0.01); t.rotation.x = Math.PI / 2; t.scale.set(1, 0.76, 1); } break;
      case 'top-cardigan': break;
    }
  }

  buildHair() {
    const H = this.head, col = this.cfg.hairColor, d = darker(col, 0.82), c = [0, HC, 0];
    const capS = (tl = 1.15, s = 1.07, cc = col, ps = 0, pl = Math.PI * 2) => { const m = mesh(H, partSphere(ps, pl, 0, tl), cc, 0, HC, 0, 0.02); m.scale.set(R * s, R * 0.94 * s, R * 0.96 * s); return m; };
    const back = (tl = 2.15, s = 1.06, cc = col) => capS(tl, s, cc, Math.PI - 0.35, Math.PI + 0.7);
    const curtain = (len, flare = 0.06, wrap = Math.PI + 0.7, cc = col, r0 = R * 1.05) => { const m = mesh(H, sheet(r0, r0 + flare, len, Math.PI - wrap / 2, wrap), cc, 0, HC - len / 2 + 0.03, -0.01, 0.02); m.scale.z = 0.98; return m; };
    const L = (a, b2, w, dd = 0.06, cc = col) => lock(H, a, b2, w, dd, cc, c);
    const fringe = (n = 6, len = 0.2, y0 = 0.74, cc = col, tilt = 0) => { for (let i = 0; i < n; i++) { const t = (i / (n - 1)) * 2 - 1, x = t * 0.3; L([x * 0.7, y0, 0.24], [x * 1.05 + tilt, Math.min(0.62, y0 - len) - 0.1 - (1 - Math.abs(t)) * 0.02, 0.405 - Math.abs(t) * 0.07], 0.085, 0.05, i % 2 ? d : cc); } };
    const sideLocks = (len, z = 0.06, w = 0.1) => [-1, 1].forEach((s) => L([s * 0.4, 0.55, z], [s * 0.43, 0.55 - len, z + 0.04], w, 0.06));
    const tie = (x, y, z, cc = '#ff4081', rx = 0) => { const t = tor(H, 0.07, 0.03, cc, x, y, z, 0.01); t.rotation.x = rx; };
    switch (this.cfg.hair) {
      case 'hair-short': capS(); back(1.9); fringe(5, 0.12); break;
      case 'hair-long': capS(); back(); curtain(0.95, 0.1); fringe(5, 0.16); sideLocks(0.7, 0.1, 0.11); break;
      case 'hair-spiky': capS(1.25); back(1.9); for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2, el = 0.45 + (i % 2) * 0.25; const n = new THREE.Vector3(Math.cos(a) * Math.sin(el), Math.cos(el), Math.sin(a) * Math.sin(el)); const p = n.clone().multiplyScalar(R * 1.02).add(new THREE.Vector3(0, HC, 0)); const k = cone(H, 0.11, 0.34, col, p.x, p.y, p.z, 14); k.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); } { const k = cone(H, 0.12, 0.36, col, 0, 0.86, 0, 14); } fringe(4, 0.12); break;
      case 'hair-fringe': capS(); back(2.0); fringe(9, 0.24); break;
      case 'hair-pony': capS(); back(2.0); fringe(5, 0.14); tie(0, 0.52, -0.42, '#ff4081', 0.4); tube(H, [[0, 0.52, -0.44], [0, 0.4, -0.6], [0, 0.12, -0.62], [0, -0.12, -0.52]], 0.11, col); break;
      case 'hair-pigtails': capS(); back(2.0); fringe(5, 0.14); [-1, 1].forEach((s) => { tie(s * 0.42, 0.55, -0.08, '#ffeb3b', 0); const t = tor(H, 0.07, 0.03, '#ffeb3b', s * 0.44, 0.55, -0.08); t.rotation.y = Math.PI / 2; tube(H, [[s * 0.44, 0.56, -0.08], [s * 0.62, 0.46, -0.1], [s * 0.66, 0.2, -0.08], [s * 0.6, -0.02, -0.06]], 0.1, col); }); break;
      case 'hair-buns': capS(); back(2.0); fringe(5, 0.14); [-1, 1].forEach((s) => { sph(H, 0.17, 0.17, 0.17, col, s * 0.26, 0.82, -0.04); const t = tor(H, 0.12, 0.03, '#ff80ab', s * 0.23, 0.72, -0.04); t.rotation.x = Math.PI / 2; }); break;
      case 'hair-curly': capS(1.25, 1.05); for (let i = 0; i < 26; i++) { const a = i * 2.39996, y = 1 - (i / 25) * 1.25; const rr = Math.sqrt(Math.max(0, 1 - y * y)); const n = new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr); if (n.z > 0.35 && n.y < 0.45) continue; const p = n.multiplyScalar(R * 1.06).add(new THREE.Vector3(0, HC, 0)); sph(H, 0.12, 0.12, 0.12, i % 3 ? col : d, p.x, p.y, p.z, 0.012); } break;
      case 'hair-mohawk': capS(1.35, 1.02, d); for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.42; L([0, HC + Math.cos(a) * R, Math.sin(a) * R], [0, HC + Math.cos(a) * (R + 0.26), Math.sin(a) * (R + 0.26)], 0.08, 0.1); } break;
      case 'hair-topknot': capS(); back(2.0); fringe(4, 0.1); sph(H, 0.17, 0.15, 0.17, col, 0, 0.9, -0.05); { const t = tor(H, 0.12, 0.03, '#ff80ab', 0, 0.79, -0.05); t.rotation.x = Math.PI / 2; } break;
      case 'hair-bob': capS(); back(); curtain(0.36, 0.08, Math.PI + 1.5); fringe(6, 0.15); break;
      case 'hair-curtain': capS(); back(2.1); [-1, 1].forEach((s) => { L([s * 0.03, 0.8, 0.18], [s * 0.3, 0.5, 0.36], 0.12, 0.05); L([s * 0.28, 0.6, 0.3], [s * 0.42, 0.22, 0.2], 0.09, 0.05); }); break;
      case 'hair-twoblock': capS(1.45, 1.035, d); { const t = capS(1.05, 1.17); } [-0.2, -0.05, 0.1, 0.25].forEach((x, i) => L([x - 0.05, 0.86, 0.1], [x + 0.08, 0.6, 0.37], 0.1, 0.06)); break;
      case 'hair-longstraight': capS(); back(); curtain(1.08, 0.02); fringe(9, 0.24); [-1, 1].forEach((s) => L([s * 0.4, 0.5, 0.12], [s * 0.42, -0.5, 0.18], 0.1, 0.06)); break;
      case 'hair-wavy': capS(1.15, 1.08); back(2.2, 1.07); curtain(0.8, 0.12); fringe(5, 0.15, 0.78, col, 0.04); [-1, 1].forEach((s) => { for (let i = 0; i < 4; i++) sph(H, 0.11, 0.12, 0.13, i % 2 ? d : col, s * (0.42 + (i % 2) * 0.04), 0.32 - i * 0.18, 0.02, 0.012); }); for (let i = 0; i < 5; i++) sph(H, 0.13, 0.12, 0.1, i % 2 ? d : col, (i - 2) * 0.17, -0.42, -0.4, 0.012); break;
      case 'hair-highpony': capS(); back(2.0); fringe(5, 0.15); tie(0, 0.84, -0.22, '#ab47bc', 1.1); tube(H, [[0, 0.86, -0.24], [0, 0.96, -0.42], [0, 0.7, -0.62], [0, 0.3, -0.66], [0, 0.02, -0.58]], 0.12, col); break;
      case 'hair-wolf': capS(1.15, 1.08); back(2.1); for (let i = 0; i < 7; i++) { const a = Math.PI * (0.7 + i * 0.1); const x = Math.cos(a) * 0.4, z = Math.sin(a) * 0.4 * 0.96; L([x * 0.95, 0.5, z * 0.95], [x * 1.25, 0.05 - (i % 2) * 0.08, z * 1.2], 0.11, 0.06, i % 2 ? d : col); } [-1, 1].forEach((s) => L([s * 0.38, 0.5, 0.15], [s * 0.5, 0.12, 0.2], 0.1, 0.06)); fringe(5, 0.18, 0.8, col, 0.03); break;
      case 'hair-afro': sph(H, 0.52, 0.46, 0.5, col, 0, 0.62, -0.1, 0.02); for (let i = 0; i < 18; i++) { const a = i * 2.4, y = 1 - (i / 17) * 1.4; const rr = Math.sqrt(Math.max(0, 1 - y * y)); const n = new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr); if (n.z > 0.5 && n.y < 0.3) continue; sph(H, 0.15, 0.15, 0.15, i % 2 ? col : d, n.x * 0.47, 0.62 + n.y * 0.42, -0.1 + n.z * 0.45, 0.012); } break;
      case 'hair-braids': capS(); back(2.0); fringe(5, 0.12); [-1, 1].forEach((s) => { for (let i = 0; i < 7; i++) sph(H, 0.085, 0.075, 0.085, i % 2 ? d : col, s * (0.4 + Math.min(i, 2) * 0.02), 0.36 - i * 0.12, 0.06 + i * 0.012, 0.01); sph(H, 0.05, 0.04, 0.05, '#ffeb3b', s * 0.44, -0.52, 0.15); }); break;
      case 'hair-pixie': capS(1.15, 1.05); back(1.9, 1.04); [0, 1, 2, 3].forEach((i) => L([-0.2 + i * 0.1, 0.78, 0.15], [0.05 + i * 0.12, 0.56, 0.36], 0.09, 0.05)); break;
      case 'hair-swoop': capS(); back(1.95); { const f = L([-0.3, 0.8, 0.1], [0.35, 0.5, 0.35], 0.16, 0.07); L([0.3, 0.6, 0.3], [0.42, 0.42, 0.22], 0.08, 0.05); } break;
      case 'hair-sidebraid': capS(); back(); curtain(0.4, 0.05); fringe(5, 0.14, 0.78, col, -0.04); for (let i = 0; i < 7; i++) sph(H, 0.085, 0.075, 0.09, i % 2 ? d : col, 0.4 + i * 0.01, 0.3 - i * 0.12, 0.08 + i * 0.03, 0.01); sph(H, 0.05, 0.04, 0.05, '#ff4081', 0.47, -0.55, 0.3); break;
      case 'hair-messybun': capS(); back(2.0); sph(H, 0.2, 0.17, 0.19, col, 0, 0.86, -0.12); [[0.12, 1.0, -0.1, 0.25, 1.08, -0.05], [-0.1, 1.0, -0.15, -0.24, 1.06, -0.2]].forEach(([a, b2, c2, d2, e, f]) => L([a, b2, c2], [d2, e, f], 0.05, 0.04)); [-1, 1].forEach((s) => L([s * 0.3, 0.6, 0.28], [s * 0.4, 0.2, 0.25], 0.05, 0.035)); fringe(4, 0.12); break;
      case 'hair-ringlets': capS(1.15, 1.07); back(2.2); curtain(0.6, 0.08); fringe(5, 0.14); [-1, 1].forEach((s) => { for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) sph(H, 0.09, 0.1, 0.09, i % 2 ? d : col, s * (0.4 + k * 0.03), 0.2 - i * 0.16 - k * 0.05, 0.02 - k * 0.14, 0.01); }); for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) sph(H, 0.1, 0.1, 0.09, (i + k) % 2 ? d : col, (i - 2) * 0.16, -0.24 - k * 0.15, -0.44, 0.01); break;
    }
  }

  buildHat() {
    const H = this.head, col = this.cfg.hatColor, top = this.hairTop, d = darker(col, 0.75);
    const dome = (s = 1.12, tl = 1.25, cc = col) => { const m = mesh(H, partSphere(0, Math.PI * 2, 0, tl), cc, 0, HC, 0, 0.02); m.scale.set(R * s, R * 0.94 * s, R * 0.96 * s); return m; };
    const ring = (r, t, cc, y, z = 0) => { const m = tor(H, r, t, cc, 0, y, z, 0.012); m.rotation.x = Math.PI / 2; return m; };
    const lift = top - 0.8; // sobe com cabelos volumosos
    const G2 = new THREE.Group(); G2.position.y = Math.max(0, lift); H.add(G2);
    const ear = (x, w, h, cc, inner) => { const e = sph(G2, w, h, 0.07, cc, x, 0.82, 0); e.rotation.z = -x * 0.8; if (inner) { const i = sph(G2, w * 0.55, h * 0.6, 0.05, inner, x * 1.02, 0.82, 0.035); i.rotation.z = -x * 0.8; } };
    switch (this.cfg.hat) {
      case 'hat-cap': case 'hat-capback': { const g = new THREE.Group(); g.position.y = Math.max(0, lift); H.add(g); const m = mesh(g, partSphere(0, Math.PI * 2, 0, 1.25), col, 0, HC, 0); m.scale.set(R * 1.12, R * 1.05, R * 1.08); const v = sph(g, 0.3, 0.035, 0.2, d, 0, 0.6, 0.42); v.rotation.x = -0.1; sph(g, 0.05, 0.03, 0.05, d, 0, 0.83, 0); if (this.cfg.hat === 'hat-capback') g.rotation.y = Math.PI; } break;
      case 'hat-beanie': dome(1.15, 1.35).position.y = HC + Math.max(0, lift); ring(R * 1.08, 0.06, d, 0.58 + Math.max(0, lift)); sph(G2, 0.11, 0.11, 0.11, '#fafafa', 0, 0.84, 0); break;
      case 'hat-bow': { const g = new THREE.Group(); g.position.set(0.2, 0.78, 0.12); g.rotation.z = -0.3; G2.add(g); sph(g, 0.06, 0.06, 0.05, d, 0, 0, 0); [-1, 1].forEach((s) => { const w = sph(g, 0.13, 0.09, 0.05, col, s * 0.13, 0.01, 0); w.rotation.z = s * 0.35; }); } break;
      case 'hat-cat': [-0.22, 0.22].forEach((x) => { const e = cone(G2, 0.12, 0.22, col, x, 0.82, 0, 3); e.rotation.z = -x * 1.3; const i = cone(G2, 0.07, 0.13, '#f8bbd0', x * 1.02, 0.8, 0.04, 3); i.rotation.z = -x * 1.3; }); break;
      case 'hat-bunny': [-0.13, 0.13].forEach((x) => { const e = cap(G2, 0.07, 0.36, '#fafafa', x, 1.0, 0, 0, -x * 0.8); e.scale.z = 0.6; const i = cap(G2, 0.04, 0.28, '#f8bbd0', x, 1.0, 0.03, 0, -x * 0.8); i.scale.z = 0.5; }); break;
      case 'hat-tophat': cyl(G2, R * 1.6, R * 1.6, 0.04, '#2b2440', 0, 0.76, 0, 28); cyl(G2, 0.27, 0.27, 0.42, '#2b2440', 0, 0.98, 0, 28); cyl(G2, 0.275, 0.275, 0.08, col, 0, 0.82, 0, 28); break;
      case 'hat-viking': dome(1.12, 1.4, '#b0bec5'); ring(R * 1.06, 0.04, '#8d6e63', 0.56); [-1, 1].forEach((s) => tube(G2, [[s * 0.38, 0.62, 0], [s * 0.6, 0.78, 0], [s * 0.64, 1.0, 0]], 0.07, '#fff8e1')); break;
      case 'hat-crown': { const cr = mesh(G2, waveCrown(), toon('#ffd600'), 0, 0.84, 0, 0.012); [0, 1.26, 2.51, 3.77, 5.03].forEach((a) => sph(G2, 0.035, 0.035, 0.035, '#ffd600', Math.sin(a) * 0.27, 0.99, Math.cos(a) * 0.27)); sph(G2, 0.045, 0.045, 0.03, '#e53935', 0, 0.85, 0.29); } break;
      case 'hat-halo': { const r = tor(G2, 0.28, 0.04, '#ffe57f', 0, 1.0, 0, 0); r.material = glow('#ffe57f'); r.rotation.x = Math.PI / 2; } break;
      case 'hat-pirate': { const h = sph(G2, 0.56, 0.2, 0.32, '#2b2440', 0, 0.78, 0, 0.02); dome(1.12, 1.2, '#2b2440'); const sk = sph(G2, 0.06, 0.06, 0.02, '#fafafa', 0, 0.86, 0.3); } break;
      case 'hat-witch': cyl(G2, R * 1.7, R * 1.7, 0.035, '#4a148c', 0, 0.76, 0, 30); tube(G2, [[0, 0.76, 0], [0, 1.0, -0.02], [0.05, 1.2, -0.06], [0.2, 1.32, -0.1]], 0.27, '#4a148c', 0.02); cyl(G2, 0.27, 0.27, 0.07, col, 0, 0.8, 0, 26); break;
      case 'hat-tiara': { const t = tor(G2, 0.36, 0.02, '#e0e0e0', 0, 0.68, 0.02, 0.008, Math.PI); t.rotation.x = -Math.PI / 2 + 0.3; [-0.16, 0, 0.16].forEach((x, i) => { const g = shape(G2, starShape(i === 1 ? 0.07 : 0.05), i === 1 ? '#e91e63' : '#80deea', 0.015, 0.01); g.position.set(x, 0.78 + (i === 1 ? 0.04 : 0), 0.3 - Math.abs(x) * 0.3); }); } break;
      case 'hat-phones': { const t = tor(H, R * 1.12, 0.035, col, 0, HC + 0.02, 0, 0.012, Math.PI); t.rotation.y = Math.PI / 2; t.rotation.z = 0; [-1, 1].forEach((s) => { const e = cyl(H, 0.12, 0.12, 0.1, d, s * R * 1.05, HC - 0.02, 0, 22); e.rotation.z = Math.PI / 2; }); } break;
      case 'hat-astro': { const helm = new THREE.Mesh(SPH, new THREE.MeshToonMaterial({ color: '#b3e5fc', transparent: true, opacity: 0.28, depthWrite: false })); helm.scale.set(0.6, 0.58, 0.6); helm.position.y = HC + 0.02; H.add(helm); const r = tor(H, 0.42, 0.06, '#eceff1', 0, -0.04, 0); r.rotation.x = Math.PI / 2; sph(H, 0.03, 0.12, 0.03, '#eceff1', 0.4, 0.86, 0); } break;
      case 'hat-party': { const k = cone(G2, 0.17, 0.42, col, 0.08, 0.96, 0, 22); k.rotation.z = -0.2; sph(G2, 0.06, 0.06, 0.06, '#ffd600', 0.13, 1.18, 0); } break;
      case 'hat-flowers': for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const x = Math.sin(a) * 0.36, z = Math.cos(a) * 0.35; const cc = ['#ff80ab', '#ffeb3b', '#ce93d8'][i % 3]; for (let k = 0; k < 5; k++) { const b2 = k / 5 * Math.PI * 2; sph(G2, 0.045, 0.045, 0.03, cc, x + Math.cos(b2) * 0.04, 0.7 + Math.sin(b2) * 0.04, z, 0.006); } sph(G2, 0.03, 0.03, 0.03, '#ff9800', x, 0.7, z + 0.01, 0.006); } break;
      case 'hat-beret': { const m = sph(G2, 0.4, 0.12, 0.38, col, -0.06, 0.78, -0.02); m.rotation.z = 0.25; sph(G2, 0.03, 0.05, 0.03, d, -0.08, 0.9, -0.02); } break;
      case 'hat-cowboy': { const br = mesh(G2, latheGeo('cowbrim', [[0, 0], [0.5, -0.02], [0.62, 0.06], [0.64, 0.1], [0.6, 0.06], [0.48, 0.02], [0, 0.02]], 32, 0), col, 0, 0.72, 0); br.scale.z = 0.85; const cr = sph(G2, 0.3, 0.22, 0.28, col, 0, 0.86, 0); ring(0.3, 0.025, d, 0.78); } break;
      case 'hat-chef': cyl(G2, 0.3, 0.32, 0.18, '#fafafa', 0, 0.82, 0, 26); [[-0.14, 0], [0.14, 0], [0, 0.12], [0, -0.12], [0, 0]].forEach(([x, z]) => sph(G2, 0.18, 0.15, 0.18, '#fafafa', x, 1.0, z, 0.014)); break;
      case 'hat-santa': { dome(1.13, 1.3, '#e53935'); tube(G2, [[0, 0.82, 0], [0.05, 0.98, -0.05], [0.25, 1.0, -0.2], [0.4, 0.86, -0.3]], 0.2, '#e53935'); ring(R * 1.08, 0.075, '#fafafa', 0.58); sph(G2, 0.09, 0.09, 0.09, '#fafafa', 0.42, 0.82, -0.32); } break;
      case 'hat-bear': ear(-0.3, 0.12, 0.12, col, lighter(col, 0.5)); ear(0.3, 0.12, 0.12, col, lighter(col, 0.5)); { const t = tor(H, R * 1.08, 0.025, col, 0, HC, 0, 0.01, Math.PI); t.rotation.y = Math.PI / 2; } break;
      case 'hat-headband': { const t = tor(G2, R * 1.12, 0.045, col, 0, 0.6, 0, 0.012); t.rotation.x = Math.PI / 2 + 0.35; t.scale.set(1, 0.95, 1); } break;
      case 'hat-unicorn': { const h = cone(G2, 0.07, 0.34, '#ffd54f', 0, 0.9, 0.18, 18); h.rotation.x = 0.35; for (let i = 0; i < 3; i++) { const t = tor(G2, 0.055 - i * 0.012, 0.012, '#ffb300', 0, 0.82 + i * 0.08, 0.15 + i * 0.03, 0.004); t.rotation.x = Math.PI / 2 + 0.35; } [-0.25, 0.25].forEach((x) => { const e = cone(G2, 0.08, 0.16, '#fafafa', x, 0.8, 0, 3); e.rotation.z = -x * 1.4; }); } break;
    }
  }

  buildGlasses() {
    const H = this.head, y = 0.33, z = 0.42; const id = this.cfg.glasses;
    const lens = (x, r, cc, op = 0.35) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial({ color: cc, transparent: true, opacity: op, depthWrite: false })); m.position.set(x, y, z - 0.005); m.rotation.y = x * 0.6; H.add(m); };
    const frame = (x, r, cc, t = 0.016) => { const f = tor(H, r, t, cc, x, y, z, 0.006); f.rotation.y = x * 0.6; return f; };
    const bridge = (cc) => { const b2 = tor(H, 0.05, 0.012, cc, 0, y + 0.02, z + 0.01, 0.004, Math.PI); };
    switch (id) {
      case 'glasses-round': [-0.135, 0.135].forEach((x) => { lens(x, 0.1, '#e1f5fe'); frame(x, 0.1, '#3e2723'); }); bridge('#3e2723'); break;
      case 'glasses-sun': [-0.135, 0.135].forEach((x) => { lens(x, 0.11, '#212121', 0.92); frame(x, 0.11, '#212121'); }); bridge('#212121'); break;
      case 'glasses-star': [-0.14, 0.14].forEach((x) => { const s = shape(H, starShape(0.13), '#ff4081', 0.015, 0.012); s.position.set(x, y, z); s.rotation.y = x * 0.6; const i = new THREE.Mesh(new THREE.CircleGeometry(0.06, 20), glow('#ffd600')); i.position.set(x, y, z + 0.03); i.rotation.y = x * 0.6; H.add(i); }); break;
      case 'glasses-heart': [-0.14, 0.14].forEach((x) => { const s = shape(H, heartShape(0.09), '#e91e63', 0.015, 0.012); s.position.set(x, y + 0.01, z); s.rotation.set(0, x * 0.6, Math.PI); }); break;
      case 'glasses-vr': box(H, 0.54, 0.2, 0.16, '#eceff1', 0, y, z + 0.03, 0.06); box(H, 0.44, 0.12, 0.02, '#263238', 0, y, z + 0.11, 0.02, 0); { const t = tor(H, R * 1.03, 0.03, '#455a64', 0, y + 0.02, 0, 0.008); t.rotation.x = Math.PI / 2; } break;
      case 'glasses-mask': { const m = box(H, 0.56, 0.14, 0.05, '#d32f2f', 0, y, z - 0.01, 0.05); [-0.13, 0.13].forEach((x) => { const e = new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), glow('#ffffff')); e.scale.set(1.4, 0.8, 1); e.position.set(x, y, z + 0.02); H.add(e); }); } break;
      case 'glasses-square': [-0.14, 0.14].forEach((x) => { lens(x, 0.09, '#e1f5fe'); const f = box(H, 0.2, 0.16, 0.025, '#2b2440', x, y, z, 0.04, 0); const i = box(H, 0.15, 0.11, 0.03, '#e1f5fe', x, y, z + 0.002, 0.03, 0); i.material = new THREE.MeshBasicMaterial({ color: '#e1f5fe', transparent: true, opacity: 0.6 }); f.rotation.y = i.rotation.y = x * 0.6; }); bridge('#2b2440'); break;
      case 'glasses-cateye': [-0.14, 0.14].forEach((x) => { lens(x, 0.09, '#fce4ec'); const f = frame(x, 0.095, '#e91e63', 0.022); f.scale.set(1.15, 0.85, 1); const w = cone(H, 0.04, 0.1, '#e91e63', x * 1.65, y + 0.06, z - 0.02, 3); w.rotation.z = x > 0 ? -0.9 : 0.9; }); bridge('#e91e63'); break;
      case 'glasses-ski': { const g = box(H, 0.58, 0.18, 0.1, '#ff7043', 0, y + 0.02, z + 0.02, 0.07); const l = box(H, 0.5, 0.12, 0.02, '#ffb300', 0, y + 0.02, z + 0.07, 0.04, 0); l.material = glow('#ffca28'); const t = tor(H, R * 1.04, 0.03, '#263238', 0, y + 0.02, 0, 0.008); t.rotation.x = Math.PI / 2; } break;
      case 'glasses-monocle': lens(0.135, 0.11, '#e1f5fe'); frame(0.135, 0.11, '#ffc107', 0.02); tube(H, [[0.24, y - 0.04, z - 0.02], [0.3, y - 0.3, z - 0.06], [0.28, y - 0.55, z - 0.12]], 0.008, '#ffc107', 0, false); break;
      case 'glasses-3d': { [[-0.135, '#e53935'], [0.135, '#1e88e5']].forEach(([x, cc]) => { lens(x, 0.1, cc, 0.75); }); const f = box(H, 0.52, 0.18, 0.025, '#fafafa', 0, y, z - 0.012, 0.04); } break;
      case 'glasses-earrings': [-1, 1].forEach((s) => { sph(H, 0.03, 0.03, 0.03, '#ffd54f', s * R * 1.0, HC - 0.13, 0.02, 0.006); const g = shape(H, starShape(0.05), '#4fc3f7', 0.012, 0.01); g.position.set(s * R * 1.02, HC - 0.22, 0.02); g.rotation.y = s * Math.PI / 2; }); break;
    }
  }

  buildBack() {
    const b = this.body, c = this.cfg; this.wings = null; this.flame = null; this.balloon = null; this.cape = null; this.tail = null;
    const BZ = -0.25;
    switch (c.back) {
      case 'back-bag': box(b, 0.5, 0.56, 0.2, '#ef6c00', 0, 1.18, BZ - 0.08, 0.1); box(b, 0.36, 0.2, 0.08, '#ffb74d', 0, 1.04, BZ - 0.2, 0.05); [-0.16, 0.16].forEach((x) => cap(b, 0.035, 0.42, '#bf360c', x, 1.3, 0.02, 0.4, 0)); break;
      case 'back-teddy': { const g = new THREE.Group(); g.position.set(0, 1.2, BZ - 0.16); g.rotation.y = Math.PI; b.add(g); sph(g, 0.22, 0.24, 0.16, '#a1887f', 0, -0.06, 0); sph(g, 0.18, 0.17, 0.15, '#a1887f', 0, 0.26, 0.02); [-1, 1].forEach((s) => { sph(g, 0.07, 0.07, 0.05, '#a1887f', s * 0.14, 0.4, 0); sph(g, 0.03, 0.03, 0.02, '#2b2440', s * 0.06, 0.3, 0.15, 0); }); sph(g, 0.06, 0.045, 0.04, '#d7ccc8', 0, 0.22, 0.15); sph(g, 0.02, 0.016, 0.02, '#2b2440', 0, 0.24, 0.19, 0); [-0.16, 0.16].forEach((x) => cap(b, 0.035, 0.42, '#6d4c41', x, 1.3, 0.02, 0.4, 0)); } break;
      case 'back-cape': { const g = new THREE.Group(); g.position.set(0, 1.58, BZ + 0.04); b.add(g); const cp = mesh(g, latheGeo('cape', [[0.2, 0], [0.32, -0.3], [0.42, -0.8], [0.46, -1.15]], 24, Math.PI / 2, Math.PI), toon('#c62828'), 0, 0, 0); cp.scale.z = 0.55; this.cape = g; const t = tor(b, 0.2, 0.03, '#ffd600', 0, 1.6, 0, 0.008); t.rotation.x = Math.PI / 2; } break;
      case 'back-jet': { box(b, 0.5, 0.56, 0.22, '#90a4ae', 0, 1.2, BZ - 0.1, 0.1); [-0.15, 0.15].forEach((x) => { cyl(b, 0.09, 0.11, 0.42, '#eceff1', x, 1.1, BZ - 0.22); cone(b, 0.11, 0.12, '#e53935', x, 1.37, BZ - 0.22); }); this.flame = [-0.15, 0.15].map((x) => { const f = cone(b, 0.08, 0.3, glow('#ff9800'), x, 0.72, BZ - 0.22, 12, 0); f.rotation.x = Math.PI; return f; }); } break;
      case 'back-guitar': { const g = new THREE.Group(); g.position.set(0, 1.15, BZ - 0.08); g.rotation.z = 0.7; b.add(g); sph(g, 0.22, 0.24, 0.07, '#d84315', 0, -0.16, 0); sph(g, 0.17, 0.18, 0.07, '#d84315', 0, 0.1, 0); sph(g, 0.06, 0.06, 0.02, '#3e2723', 0, -0.04, -0.06, 0); box(g, 0.07, 0.6, 0.05, '#4e342e', 0, 0.45, 0, 0.02); box(g, 0.12, 0.14, 0.05, '#3e2723', 0, 0.78, 0, 0.03); } break;
      case 'back-balloon': { tube(b, [[0.42, 1.0, 0.0], [0.5, 1.6, -0.1], [0.5, 2.5, -0.2]], 0.006, '#eeeeee', 0, false); const bl = sph(b, 0.34, 0.4, 0.34, '#e91e63', 0.5, 2.9, -0.2); cone(b, 0.05, 0.07, '#e91e63', 0.5, 2.48, -0.2); this.balloon = bl; } break;
      case 'back-skate': { const g = new THREE.Group(); g.position.set(0, 1.15, BZ - 0.08); b.add(g); box(g, 0.32, 0.9, 0.05, '#ff7043', 0, 0, 0, 0.14); [[-0.1, 0.28], [0.1, 0.28], [-0.1, -0.28], [0.1, -0.28]].forEach(([x, yy]) => { const w = cyl(g, 0.05, 0.05, 0.05, '#ffeb3b', x, yy, -0.07, 16); w.rotation.z = Math.PI / 2; }); } break;
      case 'back-shell': { const s = sph(b, 0.4, 0.46, 0.22, '#689f38', 0, 1.2, BZ - 0.08); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const h = sph(b, 0.1, 0.1, 0.03, '#33691e', Math.cos(a) * 0.22, 1.2 + Math.sin(a) * 0.26, BZ - 0.28, 0.006); } sph(b, 0.12, 0.12, 0.03, '#33691e', 0, 1.2, BZ - 0.29, 0.006); } break;
      case 'back-rainbow': ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5', '#ab47bc'].forEach((cc, i) => tor(b, 0.75 - i * 0.07, 0.04, cc, 0, 1.4, BZ - 0.12, 0.006, Math.PI)); [-1, 1].forEach((s) => { sph(b, 0.16, 0.12, 0.12, '#fafafa', s * 0.68, 1.4, BZ - 0.12); sph(b, 0.12, 0.1, 0.1, '#fafafa', s * 0.55, 1.36, BZ - 0.1); }); break;
      case 'back-surf': { const g = new THREE.Group(); g.position.set(0, 1.2, BZ - 0.1); g.rotation.z = -0.4; b.add(g); const s = sph(g, 0.2, 0.75, 0.035, '#29b6f6', 0, 0, 0); box(g, 0.05, 1.2, 0.08, '#fafafa', 0, 0, -0.005, 0.02, 0); sph(g, 0.08, 0.06, 0.04, '#ffeb3b', 0, -0.3, -0.03, 0.006); } break;
      case 'back-cattail': this.tail = tube(b, [[0, 0.92, BZ], [0, 0.8, -0.5], [0.1, 0.9, -0.75], [0.2, 1.25, -0.8]], 0.06, c.hairColor, 0.014, false); break;
      case 'back-foxtail': { const g = new THREE.Group(); g.position.set(0, 0.95, BZ - 0.05); b.add(g); const t = sph(g, 0.16, 0.42, 0.16, '#ff7043', 0, 0.05, -0.32); t.rotation.x = -0.9; const tip = sph(g, 0.1, 0.16, 0.1, '#fafafa', 0, 0.32, -0.58); tip.rotation.x = -0.9; this.tail = g; } break;
      case 'back-mermaid': { const g = new THREE.Group(); g.position.set(0, 0.9, BZ - 0.05); b.add(g); const t = cap(g, 0.13, 0.3, texMat('scale', 128, 128, (gg, w, h) => paint(gg, w, h, 'glitter', '#26c6da')), 0, -0.05, -0.25, -0.9); [-1, 1].forEach((s) => { const f = sph(g, 0.16, 0.06, 0.12, '#80deea', s * 0.13, -0.08, -0.52); f.rotation.z = s * 0.5; }); this.tail = g; } break;
      default: { const w = wingsFor(c.back); if (w) { this.wings = w.map((wg) => { b.add(wg); return wg; }); } }
    }
  }

  buildPet(scene) {
    if (this.pet) { this.pet.parent?.remove(this.pet); disposeOwn(this.pet); this.pet = null; }
    const id = this.cfg.pet; if (!id || id === 'pet-none') return;
    const { group, head } = buildPetModel(id); this.petHead = head; buildPetHat(head, this.cfg.petHat); inkAll(group); bake(group);
    this.pet = group; scene.add(group); this.petPos.copy(this.root.position).add(new THREE.Vector3(1, 0, -1)); group.position.copy(this.petPos);
  }

  setConfig(cfg, scene) { this.cfg = applyOutfit(cfg); const h = this.held; this.held = null; this.build(); if (scene) this.buildPet(scene); if (h) this.setHeld(h); }
  /** Objeto da mochila na mão (ou debaixo dos pés). */
  setHeld(id) {
    if (this.held === id && this.heldObj) return; if (this.heldObj) { this.heldObj.parent?.remove(this.heldObj); disposeOwn(this.heldObj); this.heldObj = null; }
    this.held = id || null; if (!id) return; const gi = gearItem(id); if (!gi) return;
    const m = buildGearModel(id); this.heldObj = m;
    if (gi.mount === 'feet') { m.position.set(0, 0.02, 0); this.body.add(m); this.feetItem = true; }
    else { m.position.set(0.05, -0.6, 0.06); m.rotation.x = Math.PI / 2; this.armR.add(m); this.feetItem = false; }
  }
  useAnim() { this.anim.useT = 0.35; }
  /** Transformação dourada: cabelo espetado brilhante + aura. */
  setGolden(on) {
    if (this.golden) { this.golden.parent?.remove(this.golden); disposeOwn(this.golden); this.golden = null; this.goldAura?.parent?.remove(this.goldAura); this.goldAura = null; }
    if (!on) return;
    const g = new THREE.Group(); const gold = glow('#ffe14d');
    for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2, el = 0.35 + (i % 3) * 0.28; const n = new THREE.Vector3(Math.cos(a) * Math.sin(el), Math.cos(el), Math.sin(a) * Math.sin(el)); if (n.z > 0.55 && n.y < 0.5) continue;
      const k = cone(g, 0.12, 0.5 + (i % 2) * 0.15, gold, n.x * R, HC + n.y * R, n.z * R, 6, 0.012); k.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n.clone().add(new THREE.Vector3(0, 0.6, -0.25)).normalize()); }
    cone(g, 0.15, 0.6, gold, 0, HC + R + 0.15, -0.05, 6, 0.012); inkAll(g); this.head.add(g); this.golden = g;
    const au = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: '#ffeb3b', transparent: true, opacity: 0.22, depthWrite: false })); au.scale.set(0.9, 1.6, 0.9); au.position.y = 1.3; this.root.add(au); this.goldAura = au;
  }
  /** Cara cheia de natas (tarte). */
  creamFace(secs) {
    if (!this.cream) { this.cream = new THREE.Group(); for (let i = 0; i < 7; i++) sph(this.cream, 0.13 + (i % 3) * 0.03, 0.11, 0.08, '#fffde7', Math.cos(i * 0.9) * 0.18, HC + Math.sin(i * 1.7) * 0.14, R * 0.92, 0.006); sph(this.cream, 0.04, 0.04, 0.04, '#e53935', 0.05, HC + 0.16, R + 0.04, 0.004); inkAll(this.cream); }
    if (this.cream.parent !== this.head) this.head.add(this.cream); this.cream.visible = true; this.creamT = secs;
  }
  /** Estrelinhas à volta da cabeça (ficou tonto). */
  setDizzy(secs) {
    this.dizzyT = Math.max(this.dizzyT || 0, secs);
    if (!this.stars) { this.stars = new THREE.Group(); for (let i = 0; i < 3; i++) { const s = shape(this.stars, starShape(0.11), '#ffd600', 0.02, 0.012); s.position.set(Math.cos(i * 2.09) * 0.45, 0, Math.sin(i * 2.09) * 0.45); } inkAll(this.stars); }
    if (this.stars.parent !== this.head) { this.head.add(this.stars); this.stars.position.y = 1.0; }
  }
  setInk(on) { if (this._ink === on) return; this._ink = on; this.root.traverse((o) => { if (o.userData.hull) o.visible = on; }); }

  setName(name, color = 'rgba(0,0,0,.45)') {
    if (this.tag) this.root.remove(this.tag);
    this.name = name; this.tag = labelSprite(name, { bg: color, font: 30 }); this.tag.position.y = 2.95; this.root.add(this.tag);
  }
  say(text, secs = 4) {
    if (this.bubble) this.root.remove(this.bubble);
    this.bubble = labelSprite(text, { bg: 'rgba(255,255,255,.95)', fg: '#222', font: 32, maxW: 360 });
    this.bubble.position.y = 3.5; this.root.add(this.bubble); this.bubbleT = secs;
  }
  emote(kind) { this.anim.emote = kind; this.anim.emoteT = kind === 'sit' ? 1e9 : kind === 'fall' ? 1.4 : kind === 'ko' ? 2.8 : 3.2; this.anim.fallT = 0; }

  /** Atualiza a pose. state: { speed, grounded, vy } */
  update(dt, st) {
    const a = this.anim; a.t += dt;
    if (this.bubble) { this.bubbleT -= dt; if (this.bubbleT <= 0) { this.root.remove(this.bubble); this.bubble = null; } }
    if ((st.speed > 0.5 || !st.grounded) && a.emote !== 'fall' && a.emote !== 'ko') a.emote = null;
    if (a.emote) { a.emoteT -= dt; if (a.emoteT <= 0) a.emote = null; }
    if (a.emote !== 'fall' && a.emote !== 'ko') a.fallT = 0;
    const L = this.legL, R2 = this.legR, AL = this.armL, AR = this.armR, b = this.body, t = a.t;
    [L, R2, AL, AR].forEach((p) => p.rotation.set(0, 0, 0)); b.position.y = 0; b.rotation.x = 0; this.head.rotation.set(0, 0, 0);
    if (a.emote === 'wave') { AR.rotation.z = 2.6 + Math.sin(t * 10) * 0.35; this.head.rotation.z = -0.1; }
    else if (a.emote === 'dance') { const s = Math.sin(t * 8); AL.rotation.z = -1.2 - s * 0.6; AR.rotation.z = 1.2 - s * 0.6; L.rotation.x = s * 0.4; R2.rotation.x = -s * 0.4; b.position.y = Math.abs(s) * 0.12; this.head.rotation.z = s * 0.15; }
    else if (a.emote === 'cheer') { AL.rotation.z = -2.7; AR.rotation.z = 2.7; b.position.y = Math.abs(Math.sin(t * 7)) * 0.3; }
    else if (a.emote === 'fall' || a.emote === 'ko') { const k = Math.min(1, (a.fallT = (a.fallT || 0) + dt) * 6); b.rotation.x = -1.35 * k; b.position.y = 0.32 * k; AL.rotation.z = -1.6; AR.rotation.z = 1.6; L.rotation.x = 0.5; R2.rotation.x = 0.2 + Math.sin(t * 9) * 0.2; }
    else if (a.emote === 'sit') { L.rotation.x = -1.5; R2.rotation.x = -1.5; b.position.y = -0.6; AL.rotation.x = -0.3; AR.rotation.x = -0.3; }
    else if (!st.grounded) { AL.rotation.z = -2.5; AR.rotation.z = 2.5; L.rotation.x = st.vy > 0 ? 0.5 : -0.3; R2.rotation.x = st.vy > 0 ? -0.3 : 0.4; }
    else if (st.speed > 0.3) { const s = Math.sin(t * 11) * Math.min(1, st.speed / 6) * 0.8; L.rotation.x = s; R2.rotation.x = -s; AL.rotation.x = -s; AR.rotation.x = s; b.position.y = Math.abs(Math.cos(t * 11)) * 0.06; this.head.rotation.z = Math.sin(t * 5.5) * 0.04; }
    else { AL.rotation.z = -0.05 - Math.sin(t * 2) * 0.03; AR.rotation.z = 0.05 + Math.sin(t * 2) * 0.03; this.head.rotation.x = Math.sin(t * 1.3) * 0.03; }
    if (this.heldObj && !this.feetItem && !a.emote) { const u = a.useT > 0 ? Math.sin((1 - a.useT / 0.35) * Math.PI) : 0; AR.rotation.x = -0.95 - u * 0.9; AR.rotation.z = 0.12; }
    if (a.useT > 0) a.useT -= dt;
    if (this.feetItem) b.position.y += 0.12 + Math.sin(t * 3) * 0.04;
    if (this.wings) this.wings.forEach((w) => { w.rotation.y = w.userData.side * (0.4 + Math.sin(t * (st.grounded ? 3 : 14)) * 0.25); });
    if (this.cream && this.creamT > 0) { this.creamT -= dt; if (this.creamT <= 0) this.cream.visible = false; }
    if (this.goldAura) { this.goldAura.material.opacity = 0.16 + Math.sin(t * 20) * 0.06; this.goldAura.scale.set(0.9 + Math.sin(t * 13) * 0.05, 1.6, 0.9); }
    if (this.stars) { if (this.dizzyT > 0) { this.dizzyT -= dt; this.stars.visible = true; this.stars.rotation.y += dt * 5; this.head.rotation.z = Math.sin(t * 6) * 0.15; } else this.stars.visible = false; }
    if (this.flame) this.flame.forEach((f) => { f.visible = st.jet ?? !st.grounded; f.scale.y = 0.8 + Math.random() * 0.6; });
    if (this.balloon) this.balloon.position.x = 0.5 + Math.sin(t * 1.5) * 0.08;
    if (this.cape) this.cape.rotation.x = -(0.1 + Math.min(0.9, st.speed * 0.1) + (st.grounded ? 0 : 0.4));
    if (this.tail) this.tail.rotation.y = Math.sin(t * 3) * 0.25;
    if (this.pet) {
      const target = this.root.position.clone().add(new THREE.Vector3(Math.sin(this.body.rotation.y + 2.3) * 1.4, 0, Math.cos(this.body.rotation.y + 2.3) * 1.4));
      const d = target.clone().sub(this.petPos); d.y = 0;
      if (d.length() > 0.3) { this.petPos.addScaledVector(d, Math.min(1, dt * 4)); this.pet.rotation.y = Math.atan2(d.x, d.z); }
      this.petPos.y += (this.root.position.y - this.petPos.y) * Math.min(1, dt * 8);
      this.pet.position.set(this.petPos.x, this.petPos.y + Math.abs(Math.sin(t * 9)) * (d.length() > 0.3 ? 0.12 : 0.02), this.petPos.z);
    }
  }
  dispose() { this.root.parent?.remove(this.root); this.pet?.parent?.remove(this.pet); disposeOwn(this.root); if (this.pet) disposeOwn(this.pet); }
}

function cylGeoOpen(rt, rb, h) { return geo(`co${rt}|${rb}|${h}`, () => new THREE.CylinderGeometry(rt, rb, h, 40, 2, true)); }
function waveCrown() { return geo('crown', () => { const g = new THREE.CylinderGeometry(0.3, 0.27, 0.2, 40, 4, true); const p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (v.y > 0) { const a = Math.atan2(v.x, v.z); p.setY(i, v.y + Math.max(0, Math.cos(a * 5)) * 0.12); } } g.computeVertexNormals(); return g; }); }

/* ---------- sapatos ---------- */
function buildShoe(id, col, skin, right) {
  const g = new THREE.Group(); g.position.set(0, -0.74, 0.03); g.scale.setScalar(0.86); const d = darker(col, 0.72), W = '#fafafa';
  const base = (cc = col, h = 0.15, sole = W, len = 0.38) => { sph(g, 0.15, h / 2 + 0.03, len / 2, cc, 0, 0.0, 0.04); const s = sph(g, 0.16, 0.035, len / 2 + 0.01, sole, 0, -0.07, 0.04, 0.014); return s; };
  const boot = (cc, h = 0.3) => { cap(g, 0.14, h - 0.1, cc, 0, h / 2 - 0.05, -0.01); };
  switch (id) {
    case 'shoes-boots': base(col, 0.16, '#5d4037'); boot(col, 0.32); break;
    case 'shoes-rain': base(col, 0.16, d); boot(col, 0.4); { const t = tor(g, 0.14, 0.02, d, 0, 0.38, -0.01, 0.006); t.rotation.x = Math.PI / 2; } break;
    case 'shoes-sandals': sph(g, 0.13, 0.06, 0.18, skin, 0, 0.0, 0.04); sph(g, 0.15, 0.03, 0.2, '#8d6e63', 0, -0.06, 0.04); [0.0, 0.1].forEach((z) => { const t = tor(g, 0.12, 0.02, col, 0, -0.01, z, 0.006, Math.PI); }); break;
    case 'shoes-flats': sph(g, 0.14, 0.07, 0.19, col, 0, -0.01, 0.04); sph(g, 0.1, 0.03, 0.1, skin, 0, 0.04, -0.03, 0.006); sph(g, 0.04, 0.03, 0.03, d, 0, 0.04, 0.17, 0.006); break;
    case 'shoes-hightops': base(col, 0.15); boot(col, 0.26); { const t = sph(g, 0.06, 0.06, 0.02, W, right ? 0.14 : -0.14, 0.12, 0, 0.006); } break;
    case 'shoes-bunny': sph(g, 0.17, 0.11, 0.22, '#fafafa', 0, 0.02, 0.05); [-1, 1].forEach((s) => { const e = cap(g, 0.035, 0.12, '#fafafa', s * 0.05, 0.14, 0.1, -0.5, s * 0.3); }); sph(g, 0.02, 0.02, 0.02, '#2b2440', -0.05, 0.06, 0.25, 0); sph(g, 0.02, 0.02, 0.02, '#2b2440', 0.05, 0.06, 0.25, 0); sph(g, 0.02, 0.015, 0.02, '#ff80ab', 0, 0.04, 0.26, 0); break;
    case 'shoes-light': { base(col); const s = sph(g, 0.165, 0.03, 0.2, glow('#00e5ff'), 0, -0.07, 0.04, 0); } break;
    case 'shoes-clogs': { const s = sph(g, 0.16, 0.1, 0.21, col, 0, 0.02, 0.04); for (let i = 0; i < 5; i++) sph(g, 0.02, 0.02, 0.01, d, -0.08 + (i % 3) * 0.08, 0.09, 0.08 + Math.floor(i / 3) * 0.07, 0); const st = tor(g, 0.13, 0.02, col, 0, 0.0, -0.1, 0.006, Math.PI); } break;
    case 'shoes-cowboy': base('#8d6e63', 0.16, '#4e342e'); boot('#8d6e63', 0.36); sph(g, 0.03, 0.03, 0.02, '#ffd54f', 0, 0.2, 0.13, 0.004); break;
    case 'shoes-snow': base(col, 0.18, '#424242'); boot(col, 0.3); { const t = tor(g, 0.15, 0.05, '#fafafa', 0, 0.28, -0.01, 0.008); t.rotation.x = Math.PI / 2; } break;
    case 'shoes-skates': base(col, 0.16); boot(col, 0.26); [-0.1, 0.03, 0.16].forEach((z) => { const w = cyl(g, 0.045, 0.045, 0.06, '#ffeb3b', 0, -0.13, z, 14); w.rotation.z = Math.PI / 2; }); break;
    case 'shoes-flipflops': sph(g, 0.13, 0.06, 0.18, skin, 0, 0.0, 0.04); sph(g, 0.15, 0.025, 0.21, col, 0, -0.06, 0.04); tube(g, [[-0.11, -0.04, -0.02], [0, 0.04, 0.1], [0.11, -0.04, -0.02]], 0.015, d, 0, false); break;
    case 'shoes-maryjane': sph(g, 0.15, 0.08, 0.19, col, 0, -0.005, 0.04); sph(g, 0.11, 0.03, 0.1, skin, 0, 0.05, -0.02, 0.006); { const t = tor(g, 0.13, 0.018, d, 0, 0.02, 0.02, 0.006, Math.PI); } sph(g, 0.025, 0.025, 0.015, '#ffd54f', right ? 0.13 : -0.13, 0.04, 0.02, 0.004); break;
    case 'shoes-cleats': base(col, 0.14, '#212121'); for (let i = 0; i < 4; i++) cone(g, 0.02, 0.04, '#212121', ((i % 2) - 0.5) * 0.12, -0.11, -0.06 + Math.floor(i / 2) * 0.2, 6, 0).rotation.x = Math.PI; break;
    case 'shoes-platform': sph(g, 0.15, 0.08, 0.19, col, 0, 0.02, 0.04); box(g, 0.28, 0.1, 0.38, d, 0, -0.08, 0.04, 0.04); break;
    case 'shoes-ballet': sph(g, 0.13, 0.07, 0.18, '#f8bbd0', 0, -0.01, 0.05); [0, 0.15].forEach((y) => { const t = tor(g, 0.12, 0.012, '#f48fb1', 0, 0.06 + y, -0.02, 0.004); t.rotation.x = Math.PI / 2; }); cap(g, 0.12, 0.08, skin, 0, 0.14, -0.02); break;
    case 'shoes-astro': base('#eceff1', 0.18, '#78909c'); boot('#eceff1', 0.32); { const t = tor(g, 0.15, 0.03, '#90a4ae', 0, 0.3, -0.01, 0.008); t.rotation.x = Math.PI / 2; } break;
    case 'shoes-frog': sph(g, 0.17, 0.11, 0.22, '#7cb342', 0, 0.02, 0.05); [-1, 1].forEach((s) => { sph(g, 0.05, 0.05, 0.05, '#fafafa', s * 0.07, 0.12, 0.16, 0.008); sph(g, 0.025, 0.025, 0.02, '#2b2440', s * 0.07, 0.13, 0.205, 0); }); break;
    case 'shoes-socks': base(col, 0.14); cap(g, 0.125, 0.2, texMat('sock:' + col, 64, 64, (gg, w, h) => paint(gg, w, h, 'stripes', '#fafafa', col)), 0, 0.2, -0.01); break;
    default: base(col, 0.15); sph(g, 0.1, 0.03, 0.08, W, 0, 0.065, 0.1, 0.006); sph(g, 0.1, 0.04, 0.08, W, 0, -0.02, 0.2, 0.006);
  }
  return g;
}
