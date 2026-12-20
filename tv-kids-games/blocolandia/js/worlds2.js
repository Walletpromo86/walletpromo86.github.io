// Mundos grandes: Vila (bairro com casas, escola, hospital, lojas, carros) e Parque de Diversões.
import * as THREE from 'three';
import { World, flat } from './engine.js?v=20261220j';
import { textSprite } from './worlds.js?v=20261220j';

/* ---------------- peças reutilizáveis ---------------- */
export function carModel(color, kind = 'car') {
  const g = new THREE.Group(); const B = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(c)); m.position.set(x, y, z); g.add(m); return m; };
  if (kind === 'truck') { B(2.4, 1.1, 6, color, 0, 0.95, 0); B(2.3, 1.1, 1.8, color, 0, 2, 2.0); B(2.1, 0.6, 0.1, '#b3e5fc', 0, 2.1, 2.92); B(1.6, 0.25, 4, '#cfd8dc', 0, 1.6, -0.9); B(0.5, 0.25, 0.3, '#fff59d', -0.8, 0.9, 3.02); B(0.5, 0.25, 0.3, '#fff59d', 0.8, 0.9, 3.02); }
  else if (kind === 'bus') { B(2.6, 2.4, 8, color, 0, 1.6, 0); for (let i = 0; i < 5; i++) [-1.31, 1.31].forEach((x) => B(0.05, 0.8, 1.2, '#b3e5fc', x, 2.1, -3 + i * 1.5)); B(2.2, 0.9, 0.05, '#b3e5fc', 0, 2.1, 4.01); }
  else { B(2.2, 0.75, 4, color, 0, 0.7, 0); B(1.9, 0.7, 2.1, color, 0, 1.4, -0.25); B(1.95, 0.5, 2.15, '#b3e5fc', 0, 1.42, -0.25).scale.set(0.98, 1, 1.01); B(0.5, 0.22, 0.1, '#fff59d', -0.7, 0.75, 2.02); B(0.5, 0.22, 0.1, '#fff59d', 0.7, 0.75, 2.02); B(0.5, 0.2, 0.1, '#e53935', -0.7, 0.75, -2.02); B(0.5, 0.2, 0.1, '#e53935', 0.7, 0.75, -2.02); }
  const L = kind === 'bus' ? 3 : kind === 'truck' ? 2.2 : 1.3, X = kind === 'bus' ? 1.25 : 1.05;
  [[-X, L], [X, L], [-X, -L], [X, -L]].forEach(([x, z]) => { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.32, 14), flat('#212121')); wh.rotation.z = Math.PI / 2; wh.position.set(x, 0.38, z); g.add(wh); });
  return g;
}
/** Carro em movimento onde se pode saltar para cima e andar. */
export function addCar(w, fn, color, kind = 'car') {
  const size = kind === 'bus' ? [2.6, 2.8, 8] : kind === 'truck' ? [2.4, 2.5, 6] : [2.2, 1.75, 4];
  return w.pathMover(size[0], size[1], size[2], (t) => { const p = fn(t); return { ...p, y: p.y + size[1] / 2 }; }, { visual: carModel(color, kind) });
}
/** Ida e volta numa reta (vira para o lado em que anda). */
export const pingPong = (x0, z0, x1, z1, speed, off = 0) => { const L = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / L, dz = (z1 - z0) / L; return (t) => { const s = ((t * speed + off) % (2 * L) + 2 * L) % (2 * L); const fw = s < L, d = fw ? s : 2 * L - s; return { x: x0 + dx * d, y: 0, z: z0 + dz * d, ry: Math.atan2(fw ? dx : -dx, fw ? dz : -dz) }; }; };
export const loop = (x0, z0, x1, z1, speed, off = 0, rev = false) => { const f = World.loopPath(x0, z0, x1, z1, 0, rev ? -speed : speed, off); return (t) => { const p = f(t); if (rev) p.ry += Math.PI; return p; }; };

function lamp(w, x, z) { w.block(x, 2, z, 0.25, 4, 0.25, '#455a64'); w.deco(x, 4.1, z, 0.7, 0.35, 0.7, '#fff59d'); }
function bench(w, x, z, rot = false) { w.block(x, 0.35, z, rot ? 0.6 : 2, 0.2, rot ? 2 : 0.6, '#8d6e63'); w.deco(x + (rot ? -0.28 : 0), 0.75, z + (rot ? 0 : -0.28), rot ? 0.1 : 2, 0.6, rot ? 2 : 0.1, '#6d4c41'); }
function bush(w, x, z, c = '#43a047') { w.deco(x, 0.5, z, 1.4, 1, 1.4, c); }
function sign(w, txt, x, y, z, bg = 'rgba(0,0,0,.6)') { const s = textSprite(txt, { bg, scale: 0.01 }); s.position.set(x, y, z); w.group.add(s); }
function slideTower(w, x, z, h = 3, dir = 1, color = '#ff7043', len = 7) {
  w.block(x, h / 2, z, 2.4, h, 2.4, '#90caf9'); w.deco(x, h + 1.4, z, 2.6, 0.15, 2.6, color); [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]].forEach(([a, b]) => w.deco(x + a, h + 0.7, z + b, 0.12, 1.4, 0.12, '#eceff1'));
  w.ladder(x, 0, z - dir * 1.35, h + 0.3, 'z'); w.ramp(x, z + dir * 1.2, h, x, z + dir * (1.2 + len), 0.12, 1.8, color, { slide: true, rails: '#fdd835', thick: 0.3 });
}
/** Casa com porta, janelas, móveis e (opcional) primeiro andar com escadas. */
function house(w, x, z, o = {}) {
  const W = o.w || 10, D = o.d || 8, FH = 3.6, floors = o.floors || 1, wall = o.wall || '#ffe0b2', door = o.door || 1; // door: 1 = virada para +z
  const x0 = x - W / 2, x1 = x + W / 2, z0 = z - D / 2, z1 = z + D / 2, zf = door > 0 ? z1 : z0, zb = door > 0 ? z0 : z1, T = 0.4;
  w.deco(x, 0.04, z, W - 0.4, 0.06, D - 0.4, o.floor || '#d7ccc8');
  for (let f = 0; f < floors; f++) {
    const y = f * FH;
    w.block(x, y + FH / 2, zb - door * 0.2 * -1 + 0, W, FH, T, wall); // fundo
    w.block(x0 + 0.2, y + FH / 2, z, T, FH, D, wall); w.block(x1 - 0.2, y + FH / 2, z, T, FH, D, wall); // lados
    if (f === 0) { w.block(x - W / 4 - 0.45, y + FH / 2, zf - door * 0.2, W / 2 - 0.9, FH, T, wall); w.block(x + W / 4 + 0.45, y + FH / 2, zf - door * 0.2, W / 2 - 0.9, FH, T, wall); w.block(x, y + 3.1, zf - door * 0.2, 1.8, 1, T, wall); w.deco(x, y + 1.3, zf - door * 0.05, 1.9, 2.6, 0.08, o.doorColor || '#8d6e63').visible = false; }
    else w.block(x, y + FH / 2, zf - door * 0.2, W, FH, T, wall);
    // janelas
    [-W / 3, W / 3].forEach((dx) => { w.deco(x + dx, y + 1.9, zf - door * 0.2, 1.6, 1.1, 0.5, '#b3e5fc'); w.deco(x + dx, y + 1.9, zb + door * 0.2, 1.6, 1.1, 0.5, '#b3e5fc'); });
    [x0 + 0.2, x1 - 0.2].forEach((wx) => w.deco(wx, y + 1.9, z, 0.5, 1.1, 1.6, '#b3e5fc'));
    // laje por cima (com buraco das escadas no 1.º andar)
    const top = (f + 1) * FH; const hole = f + 1 < floors ? { x: x0 + 4.6, z: zb + door * 1.2, w: 7.4, d: 1.8 } : null;
    w.slab(x, top, z, W, D, 0.3, f + 1 < floors ? '#d7ccc8' : (o.roof || '#8d6e63'), hole);
  }
  if (floors > 1) w.stairs(x0 + 1, 0, zb + door * 1.2, 1, 0, 7, 1.6, FH / 7, 1, '#bcaaa4');
  // telhado com muro e escada por fora
  const RH = floors * FH; [[x, z0 + 0.1, W, 0.2], [x, z1 - 0.1, W, 0.2], [x0 + 0.1, z, 0.2, D], [x1 - 0.1, z, 0.2, D]].forEach(([a, b, sw, sd]) => w.block(a, RH + 0.35, b, sw, 0.7, sd, o.roof || '#8d6e63'));
  if (o.roofLadder) { w.block(x1 + 0.35, RH / 2 + 0.35, z, 0.3, RH + 0.7, 1.4, '#6d4c41'); w.ladder(x1 + 0.75, 0, z, RH + 1, 'x'); }
  // móveis (r = rés-do-chão)
  const fz = (k) => z + door * k; // k>0 mais perto da porta
  if (o.kind === 'school') {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { w.block(x - 2.5 + c * 2.5, 0.4, fz(-0.5 + r * 1.6) - door * 1.5, 1.4, 0.8, 0.8, '#ffcc80'); }
    w.deco(x, 1.9, zb + door * 0.3, 4, 1.6, 0.1, '#2e7d32'); w.deco(x, 1.9, zb + door * 0.36, 3.8, 1.4, 0.06, '#1b5e20');
  } else if (o.kind === 'hospital') {
    [-3, 0, 3].forEach((dx) => { w.block(x + dx, 0.35, fz(-1.5), 1.4, 0.7, 2.4, '#fafafa'); w.deco(x + dx, 0.75, fz(-2.4), 1.2, 0.2, 0.5, '#bbdefb'); }); w.block(x + 3, 0.6, fz(2), 3, 1.2, 0.8, '#e0e0e0');
  } else if (o.kind === 'shop') {
    for (let r = 0; r < 3; r++) { w.block(x - 3 + r * 3, 1, zb + door * 2.5, 0.8, 2, 3, '#bcaaa4'); for (let k = 0; k < 6; k++) w.deco(x - 3 + r * 3 + (k % 2 ? 0.45 : -0.45), 0.5 + Math.floor(k / 2) * 0.6, zb + door * (1.6 + (k % 3) * 0.7), 0.3, 0.35, 0.5, ['#ef5350', '#fdd835', '#66bb6a', '#42a5f5', '#ab47bc', '#ff7043'][(k + r) % 6]); }
    w.block(x + 3, 0.5, fz(1.8), 2, 1, 0.8, '#90a4ae');
  } else if (o.kind === 'cafe') {
    [[-2, 0], [2, 0], [0, -1.8]].forEach(([dx, dz]) => { w.block(x + dx, 0.4, fz(dz), 1.1, 0.8, 1.1, '#f8bbd0'); w.deco(x + dx + 0.9, 0.25, fz(dz), 0.5, 0.5, 0.5, '#ec407a'); w.deco(x + dx - 0.9, 0.25, fz(dz), 0.5, 0.5, 0.5, '#ec407a'); });
    w.block(x, 0.6, zb + door * 1, W - 2, 1.2, 0.8, '#fff3e0'); ['#f48fb1', '#fff59d', '#a5d6a7', '#ce93d8'].forEach((c, i) => w.deco(x - 2.4 + i * 1.6, 1.4, zb + door * 1, 0.4, 0.4, 0.4, c));
  } else if (o.kind === 'fire') { w.deco(x, 0.05, z, W - 1, 0.05, D - 1, '#9e9e9e'); }
  else if (o.kind === 'police') { w.block(x - 2, 0.5, fz(0), 2.4, 1, 1, '#5d4037'); for (let i = 0; i < 6; i++) w.block(x + 1.5 + i * 0.4, 1.5, zb + door * 2, 0.08, 3, 0.08, '#616161'); }
  else { // casa normal
    w.block(x + W / 2 - 2, 0.3, fz(1.6), 2.2, 0.6, 0.9, o.sofa || '#5c6bc0'); w.block(x + W / 2 - 2, 0.75, fz(1.95), 2.2, 0.6, 0.25, o.sofa || '#5c6bc0');
    w.deco(x + W / 2 - 2, 1.2, fz(-0.6), 1.6, 0.9, 0.1, '#212121'); w.block(x + W / 2 - 2, 0.35, fz(-0.6) - door * 0.1, 1.8, 0.7, 0.5, '#8d6e63');
    w.block(x0 + 1.5, 0.95, fz(1.8), 0.9, 1.9, 0.8, '#eceff1'); w.block(x0 + 3, 0.45, fz(1.8), 2, 0.9, 0.7, '#a1887f'); w.block(x - 0.5, 0.4, z, 1.4, 0.8, 1, '#bcaaa4');
    const by = floors > 1 ? FH : 0; const bed = w.block(x0 + 2, by + 0.3, fz(floors > 1 ? 1.3 : -1.2), 1.6, 0.6, 2.4, o.bed || '#f48fb1'); bed.bouncy = 12; w.deco(x0 + 2, by + 0.68, fz(floors > 1 ? 1.3 : -1.2) - door * 0.85, 1.2, 0.18, 0.5, '#fafafa');
    if (floors > 1) { w.block(x1 - 1.2, FH + 1, fz(1.2), 1, 2, 2, '#a1887f'); w.block(x + 1, FH + 0.3, fz(0.5), 1, 0.6, 0.8, '#ffca28'); w.deco(x, FH + 0.06, fz(0.6), 3, 0.04, 2, o.rug || '#ce93d8'); }
  }
  // caminho e caixa do correio
  w.deco(x, 0.03, zf + door * 2, 1.6, 0.05, 4, '#bdbdbd'); w.block(x + 1.6, 0.6, zf + door * 3.4, 0.3, 1.2, 0.3, '#455a64'); w.deco(x + 1.6, 1.3, zf + door * 3.4, 0.6, 0.4, 0.4, o.mail || '#e53935');
  if (o.name) sign(w, o.name, x, RH + 1.8, zf + door * 0.5, o.signBg);
}

/* ---------------- 🏘️ Vila (tipo bairro) ---------------- */
export function buildTown(scene) {
  const w = new World(scene); w.id = 'town'; w.killY = -15; w.explore = true;
  const S = 180; w.block(0, -0.5, 0, S, 1, S, '#8bc34a');
  [[0, S / 2 + 0.5, S, 1], [0, -S / 2 - 0.5, S, 1], [S / 2 + 0.5, 0, 1, S], [-S / 2 - 0.5, 0, 1, S]].forEach(([x, z, sx, sz]) => w.block(x, 1.5, z, sx, 3, sz, '#a1887f'));
  // estradas: anel à volta + cruz no meio
  const road = (x, z, sx, sz) => w.deco(x, 0.02, z, sx, 0.04, sz, '#546e7a');
  road(0, -55, 118, 8); road(0, 55, 118, 8); road(-55, 0, 8, 118); road(55, 0, 8, 118); road(0, 0, 8, 102); road(0, 0, 102, 8);
  for (let k = -56; k <= 56; k += 5) { w.deco(k, 0.05, -55, 2.2, 0.02, 0.25, '#fff59d'); w.deco(k, 0.05, 55, 2.2, 0.02, 0.25, '#fff59d'); w.deco(-55, 0.05, k, 0.25, 0.02, 2.2, '#fff59d'); w.deco(55, 0.05, k, 0.25, 0.02, 2.2, '#fff59d'); if (Math.abs(k) > 6 && Math.abs(k) < 50) { w.deco(0, 0.05, k, 0.25, 0.02, 2.2, '#fafafa'); w.deco(k, 0.05, 0, 2.2, 0.02, 0.25, '#fafafa'); } }
  for (let i = 0; i < 6; i++) { w.deco(-3 + i * 1.2, 0.06, 6, 0.7, 0.02, 2.6, '#fafafa'); w.deco(-3 + i * 1.2, 0.06, -6, 0.7, 0.02, 2.6, '#fafafa'); w.deco(6, 0.06, -3 + i * 1.2, 2.6, 0.02, 0.7, '#fafafa'); w.deco(-6, 0.06, -3 + i * 1.2, 2.6, 0.02, 0.7, '#fafafa'); }
  [[5.5, 5.5], [-5.5, 5.5], [5.5, -5.5], [-5.5, -5.5]].forEach(([x, z], i) => { w.block(x, 1.6, z, 0.25, 3.2, 0.25, '#37474f'); w.deco(x, 3.5, z, 0.5, 1.2, 0.5, '#263238'); w.deco(x, 3.9, z + 0.26, 0.25, 0.25, 0.05, i % 2 ? '#e53935' : '#66bb6a'); });
  for (let k = -45; k <= 45; k += 15) { if (Math.abs(k) < 8) continue; lamp(w, k, 5); lamp(w, 5, k); lamp(w, k, -59.5); lamp(w, k, 59.5); }
  // carros (dá para saltar para cima e ir à boleia!)
  const cols = ['#e53935', '#1e88e5', '#fdd835', '#43a047', '#fafafa', '#ab47bc', '#ff7043'];
  for (let i = 0; i < 4; i++) addCar(w, loop(-57, -57, 57, 57, 6.5, i * 115), cols[i]);
  for (let i = 0; i < 3; i++) addCar(w, loop(-53, -53, 53, 53, 6, i * 140 + 50, true), cols[i + 4]);
  addCar(w, pingPong(2, -50, 2, 50, 6), '#fdd835', 'bus'); addCar(w, pingPong(-50, -2, 50, -2, 7, 30), '#ef5350');
  // Q1 (+x,+z): casas
  house(w, 18, 20, { floors: 2, wall: '#ffe0b2', roof: '#d84315', door: -1, roofLadder: true, bed: '#f48fb1', name: '🏠 Casa da Leonor' });
  house(w, 38, 20, { wall: '#c5e1a5', roof: '#5d4037', door: -1, sofa: '#ef5350', bed: '#64b5f6' });
  house(w, 18, 40, { wall: '#b3e5fc', roof: '#1565c0', door: 1, floors: 2, bed: '#ce93d8' });
  house(w, 38, 40, { wall: '#f8bbd0', roof: '#ad1457', door: 1, roofLadder: true, bed: '#fff176' });
  // Q4 (+x,-z): lojas e serviços
  house(w, 18, -20, { w: 14, d: 10, wall: '#fff3e0', roof: '#ff8f00', door: 1, kind: 'shop', name: '🛒 Supermercado', signBg: 'rgba(255,143,0,.85)' });
  house(w, 38, -20, { w: 10, d: 8, wall: '#fce4ec', roof: '#ec407a', door: 1, kind: 'cafe', name: '🍦 Gelados e Café', signBg: 'rgba(236,64,122,.85)' });
  house(w, 18, -40, { w: 12, d: 10, wall: '#ffcdd2', roof: '#c62828', door: 1, kind: 'fire', name: '🚒 Bombeiros', signBg: 'rgba(198,40,40,.85)' }); { const t = carModel('#e53935', 'truck'); t.position.set(18, 0, -40); w.group.add(t); w.block(18, 1.25, -40, 2.4, 2.5, 6, '#e53935').m.visible = false; }
  house(w, 38, -40, { w: 10, d: 8, wall: '#c5cae9', roof: '#1a237e', door: 1, kind: 'police', name: '🚓 Polícia', signBg: 'rgba(26,35,126,.85)', roofLadder: true });
  // Q3 (-x,-z): escola e hospital
  house(w, -26, -22, { w: 18, d: 12, floors: 2, wall: '#fff9c4', roof: '#f9a825', door: 1, kind: 'school', name: '🏫 Escola', signBg: 'rgba(249,168,37,.9)' });
  house(w, -26, -42, { w: 14, d: 10, wall: '#fafafa', roof: '#e53935', door: 1, kind: 'hospital', name: '🏥 Hospital', signBg: 'rgba(229,57,53,.9)' }); { const a = carModel('#fafafa', 'truck'); a.position.set(-12, 0, -44); w.group.add(a); w.block(-12, 1.25, -44, 2.4, 2.5, 6, '#fafafa').m.visible = false; }
  // recreio da escola
  w.deco(-40, 0.04, -10, 10, 0.04, 6, '#ffab91'); w.block(-44, 1.6, -10, 0.2, 3.2, 0.2, '#455a64'); w.deco(-43.6, 3, -10, 0.8, 0.6, 0.1, '#fafafa');
  // Q2 (-x,+z): parque com montes, escorregas e lago
  w.deco(-28, 0.05, 30, 40, 0.05, 40, '#9ccc65');
  w.hill(-40, 40, 4, 6, 6, '#7cb342'); w.tree(-40, 40, 4);
  slideTower(w, -18, 20, 3, 1, '#ff7043', 7); slideTower(w, -28, 44, 4, -1, '#7e57c2', 9);
  w.deco(-22, 0.06, 38, 10, 0.05, 7, '#4fc3f7'); w.deco(-22, 0.07, 38, 8, 0.05, 5, '#29b6f6');
  [[-12, 30], [-35, 18], [-14, 46]].forEach(([x, z]) => w.bouncer(x, 0.25, z, 2.6, 2.6, 15, '#ec407a'));
  for (let i = 0; i < 3; i++) { w.block(-36 + i * 2.2, 2.7, 26, 0.15, 0.15, 0.15, '#455a64'); w.deco(-36 + i * 2.2, 1.6, 26, 0.05, 2.2, 0.05, '#9e9e9e'); w.block(-36 + i * 2.2, 0.5, 26, 0.9, 0.12, 0.5, '#ff7043'); }
  w.block(-36, 1.4, 25, 0.2, 2.8, 0.2, '#455a64'); w.block(-30.6, 1.4, 25, 0.2, 2.8, 0.2, '#455a64'); w.block(-33.3, 2.8, 25, 5.6, 0.2, 0.2, '#455a64');
  [[-10, 14], [-46, 14], [-46, 48], [-10, 50], [-30, 12], [-20, 50]].forEach(([x, z]) => w.tree(x, z)); bench(w, -24, 30); bench(w, -14, 38, true); bench(w, -34, 34);
  sign(w, '🌳 Parque', -28, 4, 12);
  // fora do anel: monte grande com escorrega gigante, quinta e mais casas
  w.block(-75, 4, 0, 8, 8, 8, '#689f38'); w.ramp(-75, -14, 0, -75, -4, 8, 8, '#7cb342', { thick: 0.8 }); w.ramp(-61, 0, 0, -71, 0, 8, 8, '#7cb342', { thick: 0.8 });
  w.ramp(-75, 4, 8, -75, 20, 0.12, 2.4, '#29b6f6', { slide: true, rails: '#ffeb3b', thick: 0.3 }); sign(w, '🛝 Escorrega gigante', -75, 11, 0); w.tree(-77, -2, 8); w.coin(-73, 9.2, 2, 10);
  house(w, 75, 20, { wall: '#d7ccc8', roof: '#4e342e', door: -1, floors: 2, roofLadder: true });
  house(w, 75, -20, { wall: '#dcedc8', roof: '#33691e', door: 1 });
  house(w, 0, 75, { w: 12, d: 9, wall: '#ffecb3', roof: '#e65100', door: -1, floors: 2, name: '🏠 Casa grande' });
  house(w, -30, 75, { wall: '#e1bee7', roof: '#6a1b9a', door: -1 }); house(w, 30, 75, { wall: '#b2dfdb', roof: '#00695c', door: -1 });
  house(w, 0, -75, { w: 10, d: 8, wall: '#fff', roof: '#795548', door: 1, kind: 'cafe', name: '🍕 Pizzaria', signBg: 'rgba(121,85,72,.85)' });
  // quinta: celeiro e cercas
  house(w, 75, 65, { w: 12, d: 10, wall: '#c62828', roof: '#5d4037', door: -1, name: '🐄 Quinta' });
  for (let k = 0; k < 10; k++) { w.block(64 + k * 2, 0.5, 52, 0.2, 1, 0.2, '#8d6e63'); w.deco(65 + k * 2, 0.7, 52, 2, 0.12, 0.1, '#a1887f'); }
  for (let i = 0; i < 16; i++) { const a = i * 2.4; w.tree(Math.cos(a) * (70 + (i % 3) * 5), Math.sin(a) * (70 + (i % 3) * 5)); }
  // moedas pelo bairro
  for (let k = 0; k < 30; k++) w.coin(-80 + (k * 47) % 160, 1, -80 + (k * 71) % 160);
  w.coin(18, 8.4, 20, 10); w.coin(38, 4.8, 40, 10);
  w.spawn.set(0, 0.1, -10); w.wander = [[-80, -80, 80, 80]]; w.totalCoins = w.coins.length;
  return w;
}

/* ---------------- 🎡 Parque de Diversões ---------------- */
export function buildPark(scene) {
  const w = new World(scene); w.id = 'park'; w.killY = -15; w.explore = true;
  const S = 150; w.block(0, -0.5, 0, S, 1, S, '#aed581');
  [[0, S / 2 + 0.5, S, 1], [0, -S / 2 - 0.5, S, 1], [S / 2 + 0.5, 0, 1, S], [-S / 2 - 0.5, 0, 1, S]].forEach(([x, z, sx, sz]) => w.block(x, 1.5, z, sx, 3, sz, '#f06292'));
  w.deco(0, 0.03, -10, 6, 0.05, 110, '#ffe0b2'); w.deco(0, 0.03, 0, 110, 0.05, 6, '#ffe0b2');
  // entrada
  [-5, 5].forEach((x) => w.block(x, 3, -58, 1.2, 6, 1.2, '#ab47bc')); w.deco(0, 6.4, -58, 11.5, 1.2, 1, '#ffd54f'); sign(w, '🎡 Parque de Diversões', 0, 8.2, -58, 'rgba(171,71,188,.9)');
  // 🎡 Roda gigante
  const C = { x: 0, y: 14, z: 30 }, R = 11, N = 8;
  const wheel = new THREE.Group(); wheel.position.set(C.x, C.y, C.z); w.group.add(wheel);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R, 0.25, 8, 48), flat('#e91e63')); wheel.add(ring); const ring2 = ring.clone(); ring2.position.z = 1.6; wheel.add(ring2);
  for (let i = 0; i < N; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.15, R * 2, 0.15), flat('#eceff1')); sp.rotation.z = (i / N) * Math.PI; wheel.add(sp); }
  [-1, 1].forEach((s) => { const l = w.block(C.x + s * 4, C.y / 2, C.z + 0.8, 0.5, C.y, 0.5, '#90a4ae'); l.m.rotation.z = s * 0.28; l.m.userData.dyn = true; });
  w.anims.push((dt, t) => { wheel.rotation.z = -t * 0.18; });
  for (let i = 0; i < N; i++) {
    const vis = new THREE.Group(); const seat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.35, 2), flat(['#ffca28', '#29b6f6', '#66bb6a', '#ef5350'][i % 4])); vis.add(seat);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.15, 2.2), flat('#fafafa')); roof.position.y = 2.2; vis.add(roof); [-1.1, 1.1].forEach((x) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.2, 0.08), flat('#9e9e9e')); p.position.set(x, 1.1, 0); vis.add(p); });
    w.pathMover(2.4, 0.35, 2, (t) => { const a = -t * 0.18 + (i / N) * Math.PI * 2; return { x: C.x + Math.cos(a) * R, y: C.y + Math.sin(a) * R - 1.2, z: C.z + 0.8 }; }, { visual: vis });
  }
  w.plat(C.x, 1, C.z + 3.6, 6, 2, 2.4, '#ce93d8'); w.stairs(C.x - 3, 0, C.z + 3.6, -1, 0, 4, 2.4, 0.5, 1, '#ce93d8'); sign(w, '🎡 Roda gigante — salta para dentro!', C.x, 4, C.z + 4.5);
  // 🎠 Carrossel
  const K = { x: -28, z: 0 }; w.block(K.x, 0.25, K.z, 11, 0.5, 11, '#ffcc80'); const canopy = new THREE.Mesh(new THREE.ConeGeometry(7, 3, 16), flat('#e91e63')); canopy.position.set(K.x, 6.5, K.z); w.group.add(canopy); w.block(K.x, 2.75, K.z, 0.8, 4.5, 0.8, '#ffd54f');
  for (let i = 0; i < 8; i++) {
    const vis = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 1.6), flat(['#fafafa', '#f8bbd0', '#b3e5fc', '#fff59d'][i % 4])); body.position.y = 0.35; vis.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.6), body.material); head.position.set(0, 0.9, 0.7); vis.add(head); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4, 8), flat('#ffd54f')); pole.position.y = 1.5; vis.add(pole);
    w.pathMover(1, 0.8, 1.6, (t) => { const a = t * 0.5 + (i / 8) * Math.PI * 2; return { x: K.x + Math.cos(a) * 4, y: 1.4 + Math.sin(t * 2 + i) * 0.4, z: K.z + Math.sin(a) * 4, ry: -a }; }, { visual: vis });
  }
  w.anims.push((dt, t) => { canopy.rotation.y = t * 0.5; }); sign(w, '🎠 Carrossel', K.x, 9, K.z);
  // 🛝 Torre dos escorregas
  const T = { x: 28, z: 0 }; w.block(T.x, 4, T.z, 4, 8, 4, '#4fc3f7'); w.stairs(T.x, 0, T.z - 18, 0, 1, 16, 2, 0.5, 1, '#fff176');
  w.ramp(T.x + 1, T.z + 2.2, 8, T.x + 1, T.z + 16, 0.12, 2, '#ff5722', { slide: true, rails: '#ffeb3b', thick: 0.3 });
  w.ramp(T.x + 2.2, T.z - 0.5, 8, T.x + 10, T.z - 0.5, 4.5, 2, '#8e24aa', { slide: true, rails: '#ffeb3b', thick: 0.3 }); w.plat(T.x + 11.2, 4.25, T.z - 0.5, 2.4, 0.5, 2.4, '#8e24aa');
  w.ramp(T.x + 11.2, T.z + 0.7, 4.5, T.x + 11.2, T.z + 9, 0.12, 2, '#8e24aa', { slide: true, rails: '#ffeb3b', thick: 0.3 });
  sign(w, '🛝 Escorregas', T.x, 11, T.z); w.coin(T.x, 9.5, T.z, 10);
  { const ch = w.block(T.x - 1, 8.5, T.z + 1, 1, 1, 1, '#8d6e63'); w.trigger(T.x - 1, 9, T.z + 1, 3, 2, 3, (who) => { if (who.isPlayer) window.__openChest?.('park-slides', 25); }); }
  // 🎢 Montanha-russa (o carrinho leva quem salta lá para dentro)
  const pts = [[-40, 2, -30], [-20, 2, -40], [5, 9, -40], [20, 3, -38], [35, 12, -30], [42, 5, -15], [30, 2, -10], [5, 6, -20], [-20, 10, -22], [-38, 5, -20]].map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5); const len = curve.getLength();
  const track = new THREE.Mesh(new THREE.TubeGeometry(curve, 200, 0.25, 6, true), flat('#e53935')); w.group.add(track);
  for (let i = 0; i < 26; i++) { const p = curve.getPointAt(i / 26); if (p.y > 1) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.25, p.y, 0.25), flat('#90a4ae')); s.position.set(p.x, p.y / 2, p.z); w.group.add(s); } }
  for (let c = 0; c < 3; c++) { const vis = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.8, 2.4), flat(['#fdd835', '#42a5f5', '#66bb6a'][c])); b.position.y = 0.4; vis.add(b);
    w.pathMover(1.8, 0.6, 2.4, (t) => { const u = ((t * 5 / len + c * 0.022) % 1 + 1) % 1; const p = curve.getPointAt(u), tg = curve.getTangentAt(u); return { x: p.x, y: p.y + 0.5, z: p.z, ry: Math.atan2(tg.x, tg.z) }; }, { visual: vis }); }
  w.plat(-40, 1.1, -26.5, 4, 2.2, 2, '#ffd54f'); sign(w, '🎢 Montanha-russa — salta para o carrinho!', -40, 5, -27);
  // ☕ Chávenas a girar
  for (let i = 0; i < 4; i++) { const vis = new THREE.Group(); const cup = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 0.9, 1, 16), flat(['#f48fb1', '#80deea', '#fff59d', '#ce93d8'][i])); cup.position.y = 0.5; vis.add(cup);
    w.pathMover(2, 1, 2, (t) => { const a = t * 0.6 + i * Math.PI / 2; return { x: -28 + Math.cos(a) * 5, y: 0.5, z: 32 + Math.sin(a) * 5, ry: t * 2 }; }, { visual: vis }); }
  w.deco(-28, 0.04, 32, 14, 0.05, 14, '#f8bbd0'); sign(w, '☕ Chávenas', -28, 3.5, 32);
  // trampolins, casa assombrada, bancas
  for (let i = 0; i < 6; i++) w.bouncer(40 + (i % 3) * 3.2, 0.25, 25 + Math.floor(i / 3) * 3.2, 3, 3, 13 + (i % 3) * 2, ['#ec407a', '#29b6f6', '#66bb6a'][i % 3]);
  sign(w, '🦘 Trampolins', 43, 3.5, 30);
  house(w, 30, 45, { w: 10, d: 8, wall: '#4a148c', roof: '#212121', door: -1, kind: 'police', name: '👻 Casa assombrada', signBg: 'rgba(33,33,33,.9)' });
  for (let i = 0; i < 4; i++) { const g = textSprite('👻', { bg: 'rgba(0,0,0,0)', scale: 0.03 }); g.position.set(27 + i * 2, 1.6, 45 + (i % 2)); w.group.add(g); w.anims.push((dt, t) => { g.position.y = 1.6 + Math.sin(t * 2 + i) * 0.5; }); }
  [[-10, -45, '🍦', '#f48fb1'], [10, -45, '🍿', '#ffca28'], [-10, 12, '🍭', '#ce93d8'], [10, 12, '🎈', '#4fc3f7']].forEach(([x, z, e, c]) => { w.block(x, 1, z, 3, 2, 2, c); w.deco(x, 2.4, z, 3.4, 0.3, 2.4, '#fafafa'); sign(w, e, x, 3.4, z, 'rgba(255,255,255,.8)'); });
  for (let i = 0; i < 20; i++) { const a = i * 0.9; w.tree(Math.cos(a) * 62, Math.sin(a) * 62); }
  for (let k = 0; k < 24; k++) w.coin(-60 + (k * 41) % 120, 1, -60 + (k * 67) % 120);
  w.spawn.set(0, 0.1, -64); w.wander = [[-60, -60, 60, 60]]; w.totalCoins = w.coins.length;
  return w;
}
