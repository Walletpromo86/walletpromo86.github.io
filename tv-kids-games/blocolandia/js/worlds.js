// Mundos da Blocolândia. Cada mundo devolve metadados usados pelo jogo e pelos jogadores simulados.
import * as THREE from 'three';
import { World, flat } from './engine.js';

export function textSprite(text, { bg = 'rgba(0,0,0,.55)', fg = '#fff', font = 48, scale = 0.012 } = {}) {
  const c = document.createElement('canvas'); const g = c.getContext('2d'); g.font = `bold ${font}px sans-serif`;
  c.width = Math.ceil(g.measureText(text).width + 40); c.height = font + 30;
  g.font = `bold ${font}px sans-serif`; g.fillStyle = bg; g.beginPath(); g.roundRect ? g.roundRect(0, 0, c.width, c.height, 18) : g.rect(0, 0, c.width, c.height); g.fill();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, c.height / 2 + 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true })); s.scale.set(c.width * scale, c.height * scale, 1); return s;
}

const P = { grass: '#7cb342', stone: '#b0bec5', wood: '#a1887f', blue: '#42a5f5', pink: '#f06292', yellow: '#ffd54f', purple: '#9575cd', orange: '#ffb74d', ice: '#b3e5fc', red: '#ef5350', green: '#66bb6a', teal: '#4db6ac' };

export const WORLDS = {
  lobby: { name: 'Praça da Blocolândia', icon: '🏙️', sky: '#9fd8ff' },
  obby: { name: 'Obby da Lava', icon: '🔥', sky: '#ffd8c2', reward: 60 },
  tower: { name: 'Torre Arco-Íris', icon: '🌈', sky: '#cfe8ff', reward: 60 },
  race: { name: 'Grande Corrida', icon: '🏁', sky: '#e8f5e9', reward: 0 },
  hide: { name: 'Esconde-Esconde', icon: '🙈', sky: '#fff3e0', reward: 0 },
  build: { name: 'Construção', icon: '🧱', sky: '#b3e5fc', reward: 0 },
};

/* ---------------- Praça (lobby) ---------------- */
export function buildLobby(scene, onPortal, onShop) {
  const w = new World(scene); w.id = 'lobby'; w.killY = -20;
  w.block(0, -0.5, 0, 64, 1, 64, P.grass);
  // caminhos e praça central
  w.deco(0, 0.01, 0, 6, 0.02, 60, '#e0d6c8'); w.deco(0, 0.01, 0, 60, 0.02, 6, '#e0d6c8'); w.deco(0, 0.015, 0, 14, 0.02, 14, '#d7ccc8');
  // fonte
  w.block(0, 0.4, 0, 6, 0.8, 6, '#90a4ae'); w.deco(0, 0.82, 0, 5, 0.05, 5, '#4fc3f7'); w.block(0, 1.5, 0, 0.8, 2.2, 0.8, '#b0bec5'); w.deco(0, 2.8, 0, 2, 0.3, 2, '#81d4fa');
  // vedação à volta
  [[0, 31.5, 64, 1], [0, -31.5, 64, 1], [31.5, 0, 1, 64], [-31.5, 0, 1, 64]].forEach(([x, z, sx, sz]) => w.block(x, 0.6, z, sx, 1.2, sz, '#8d6e63'));
  // árvores e bancos
  [[-24, -24], [24, -24], [-24, 8], [24, 8], [-12, -26], [12, -26], [-27, -10], [27, -10], [-6, 28], [6, 28], [-18, 28], [18, 28]].forEach(([x, z]) => w.tree(x, z));
  [[-9, -9], [9, -9], [-9, 9], [9, 9]].forEach(([x, z]) => { w.block(x, 0.35, z, 2.4, 0.2, 0.8, '#8d6e63'); w.deco(x, 0.15, z, 0.2, 0.3, 0.6, '#5d4037'); });
  // portais para os mundos
  const portals = [
    { id: 'obby', x: -24, color: '#ff7043' }, { id: 'tower', x: -12, color: '#ab47bc' }, { id: 'race', x: 0, color: '#26a69a' },
    { id: 'hide', x: 12, color: '#ffa000' }, { id: 'build', x: 24, color: '#1e88e5' },
  ];
  portals.forEach((pt) => {
    const z = 22;
    w.block(pt.x - 2.2, 2, z, 0.8, 4, 0.8, pt.color); w.block(pt.x + 2.2, 2, z, 0.8, 4, 0.8, pt.color); w.block(pt.x, 4.4, z, 5.2, 0.8, 0.8, pt.color);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.9), new THREE.MeshBasicMaterial({ color: pt.color, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
    glow.position.set(pt.x, 2, z); w.group.add(glow); pt.glow = glow;
    const lab = textSprite(`${WORLDS[pt.id].icon} ${WORLDS[pt.id].name}`); lab.position.set(pt.x, 5.6, z); w.group.add(lab);
    w.deco(pt.x, 0.03, z - 2.5, 4, 0.04, 3, '#fff59d');
    w.trigger(pt.x, 1.5, z, 3.4, 3, 1.4, (who) => onPortal(pt.id, who));
  });
  w.portals = portals;
  // loja / espelho de avatar
  w.block(-22, 1.2, -4, 4, 2.4, 3, '#ffca28'); w.block(-22, 2.8, -4, 4.6, 0.4, 3.6, '#e53935');
  const sl = textSprite('🛒 Loja de roupas'); sl.position.set(-22, 3.8, -4); w.group.add(sl);
  w.deco(-22, 0.03, -1.4, 3, 0.04, 1.6, '#fff59d'); w.trigger(-22, 1, -1.6, 3, 2, 1.6, (who) => onShop(who));
  // zonas onde os outros jogadores passeiam
  w.wander = [[-26, -26, 26, 18]];
  w.spawn.set(0, 0, -12);
  w.points = portals.map((p) => new THREE.Vector3(p.x, 0, 22));
  return w;
}

/* ---------------- Obby da Lava ---------------- */
export function buildObby(scene) {
  const w = new World(scene); w.id = 'obby'; w.killY = -12;
  w.lava(0, -3, 70, 60, 0.6, 180);
  w.block(0, -0.5, 0, 10, 1, 10, P.grass); w.spawn.set(0, 0, -2);
  let z = 5;
  const seg = (fn) => { z = fn(z) ?? z; };
  // Fase 1 — saltos simples
  seg((z) => { w.plat(0, -0.5, z + 3, 3, 1, 3, P.stone); w.coin(0, 1, z + 3); w.plat(0, -0.5, z + 8, 3, 1, 3, P.stone); w.plat(2, 0.5, z + 13, 3, 1, 3, P.wood); w.coin(2, 2, z + 13); w.plat(0, 1.5, z + 18, 4, 1, 4, P.green); w.checkpoint(0, 2, z + 18); return z + 20; });
  // Fase 2 — ponte estreita com lava
  seg((z) => { w.plat(0, 1.5, z + 4, 1.4, 1, 6, P.stone); w.lava(0, 2.25, z + 4, 1.4, 0.5, 0.5); w.plat(0, 1.5, z + 10, 1.2, 1, 6, P.stone); w.coin(0, 3, z + 10); w.plat(0, 1.5, z + 16, 4, 1, 4, P.green); w.checkpoint(0, 2, z + 16); return z + 18; });
  // Fase 3 — escada em ziguezague
  seg((z) => { w.plat(-3, 2.3, z + 3, 2.4, 1, 2.4, P.orange); w.plat(0, 3.1, z + 6.5, 2.4, 1, 2.4, P.orange); w.coin(0, 4.6, z + 6.5); w.plat(3, 3.9, z + 10, 2.4, 1, 2.4, P.orange); w.plat(0, 3.9, z + 15, 4, 1, 4, P.green); w.checkpoint(0, 4.4, z + 15); return z + 17; });
  // Fase 4 — plataformas que se mexem
  seg((z) => { w.mover(0, 3.9, z + 4, 3, 1, 3, P.purple, 'x', 3, 1.2); w.coin(0, 5.4, z + 4); w.plat(0, 3.9, z + 9, 3, 1, 3, P.stone); w.mover(0, 3.9, z + 14, 3, 1, 3, P.pink, 'z', 1.8, 1.3); w.plat(0, 3.9, z + 20, 4, 1, 4, P.green); w.checkpoint(0, 4.4, z + 20); return z + 22; });
  // Fase 5 — lava a varrer
  seg((z) => { w.plat(0, 3.9, z + 5, 6, 1, 8, P.stone); w.lava(0, 4.7, z + 3, 1, 0.6, 1, { axis: 'x', amp: 2.4, speed: 2.2 }); w.lava(0, 4.7, z + 7, 1, 0.6, 1, { axis: 'x', amp: 2.4, speed: 2.2, phase: Math.PI }); w.coin(2, 5.4, z + 5); w.plat(0, 3.9, z + 12, 4, 1, 4, P.green); w.checkpoint(0, 4.4, z + 12); return z + 14; });
  // Fase 6 — subida final
  seg((z) => { w.mover(0, 4.4, z + 4, 2.6, 1, 2.6, P.purple, 'y', 1.4, 1.1); w.plat(0, 6, z + 8.5, 2.4, 1, 2.4, P.yellow); w.coin(0, 7.5, z + 8.5); w.plat(-3, 7, z + 12, 2.4, 1, 2.4, P.yellow); w.plat(0, 8, z + 15.5, 2.4, 1, 2.4, P.yellow); w.plat(0, 8, z + 21, 7, 1, 7, P.green); w.finish(0, 8.5, z + 22); return z + 25; });
  w.stages = w.checkpoints.length + 1;
  return w;
}

/* ---------------- Torre Arco-Íris ---------------- */
export function buildTower(scene) {
  const w = new World(scene); w.id = 'tower'; w.killY = -10;
  w.block(0, -0.5, 0, 22, 1, 22, P.grass); w.block(0, 14, 0, 3, 30, 3, '#eceff1');
  w.spawn.set(0, 0, -8);
  const rainbow = ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5', '#5c6bc0', '#ab47bc'];
  const R = 6, steps = 30; let y = 0.5;
  for (let i = 0; i < steps; i++) {
    const a = -Math.PI / 2 + i * 0.55, x = Math.cos(a) * R, z = Math.sin(a) * R;
    if (i % 9 === 4) w.mover(x, y, z, 2.2, 1, 2.2, rainbow[i % 7], 'y', 0.6, 1.2, i);
    else w.plat(x, y, z, 2.2, 1, 2.2, rainbow[i % 7]);
    if (i % 3 === 1) w.coin(x, y + 1.6, z);
    if (i % 10 === 9) w.checkpoint(x, y + 0.5, z);
    y += 0.95;
  }
  const a = -Math.PI / 2 + steps * 0.55;
  w.plat(Math.cos(a) * 3.5, y, Math.sin(a) * 3.5, 7, 1, 7, '#fafafa'); w.finish(Math.cos(a) * 3.5, y + 0.5, Math.sin(a) * 3.5);
  w.stages = w.checkpoints.length + 1;
  return w;
}

/* ---------------- Grande Corrida ---------------- */
export function buildRace(scene) {
  const w = new World(scene); w.id = 'race'; w.killY = -10; w.race = true;
  w.lava(0, -3, 60, 40, 0.6, 140);
  w.block(0, -0.5, -2, 14, 1, 8, P.grass); w.spawn.set(0, 0, -2);
  w.deco(0, 0.02, 1.2, 14, 0.04, 0.3, '#fafafa');
  // barreira de partida (desaparece no início)
  w.gate = w.block(0, 1, 2, 14, 2, 0.3, '#e53935');
  let z = 2;
  const track = (len, color) => { const s = w.plat(0, -0.5, z + len / 2, 12, 1, len, color); z += len; return s; };
  track(14, P.stone); w.coin(-3, 1, 8); w.coin(3, 1, 12);
  z += 3; track(8, P.orange); // salto
  z += 3.2; track(10, P.wood); w.lava(-3, 0.4, z - 5, 6, 0.8, 1); w.lava(3, 0.4, z - 2, 6, 0.8, 1);
  w.checkpoint(0, 0, z - 0.5);
  track(14, P.blue); w.lava(0, 0.4, z - 7, 2, 0.8, 2, { axis: 'x', amp: 4.5, speed: 1.6 }); w.coin(0, 1, z - 3);
  z += 2.6; track(6, P.yellow);
  z += 2.6; track(6, P.yellow);
  z += 2.6; track(16, P.pink); w.checkpoint(0, 0, z - 13);
  w.lava(-3, 0.4, z - 8, 6, 0.8, 1, { axis: 'x', amp: 3, speed: 2 }); w.lava(3, 0.4, z - 4, 6, 0.8, 1, { axis: 'x', amp: 3, speed: 2, phase: Math.PI });
  track(8, P.green); w.finish(0, 0, z - 4);
  w.stages = 1;
  return w;
}

/* ---------------- Esconde-Esconde ---------------- */
export function buildHide(scene) {
  const w = new World(scene); w.id = 'hide'; w.hide = true; w.killY = -10;
  w.block(0, -0.5, 0, 56, 1, 56, '#8bc34a');
  [[0, 27.5, 56, 1], [0, -27.5, 56, 1], [27.5, 0, 1, 56], [-27.5, 0, 1, 56]].forEach(([x, z, sx, sz]) => w.block(x, 1, z, sx, 2, sz, '#8d6e63'));
  w.spawn.set(0, 0, -22);
  const spots = [];
  // casinhas com porta (escondem-se lá dentro)
  const house = (x, z, col, roof) => {
    w.block(x, 1.5, z + 2.4, 5, 3, 0.4, col); w.block(x - 2.3, 1.5, z, 0.4, 3, 5.2, col); w.block(x + 2.3, 1.5, z, 0.4, 3, 5.2, col);
    w.block(x - 1.6, 1.5, z - 2.4, 1.8, 3, 0.4, col); w.block(x + 1.6, 1.5, z - 2.4, 1.8, 3, 0.4, col); w.block(x, 2.6, z - 2.4, 1.4, 0.8, 0.4, col);
    w.block(x, 3.2, z, 5.6, 0.4, 5.6, roof); spots.push(new THREE.Vector3(x + 1.2, 0, z + 1.2), new THREE.Vector3(x - 1.2, 0, z + 1.4));
  };
  house(-16, 12, '#ffcc80', '#d84315'); house(16, 12, '#b3e5fc', '#1565c0'); house(-14, -6, '#f8bbd0', '#ad1457'); house(15, -8, '#dcedc8', '#2e7d32');
  // arbustos (dá para entrar neles) e caixas
  const bush = (x, z) => { w.deco(x, 0.8, z, 2.2, 1.6, 2.2, '#2e7d32'); w.deco(x, 1.7, z, 1.6, 0.5, 1.6, '#388e3c'); spots.push(new THREE.Vector3(x, 0, z)); };
  [[-6, 6], [6, 18], [-22, 0], [22, 2], [0, 22], [-4, -12], [8, -18], [-20, 22], [21, -20]].forEach(([x, z]) => bush(x, z));
  const crates = (x, z) => { w.block(x, 0.6, z, 1.2, 1.2, 1.2, '#a1887f'); w.block(x + 1.25, 0.6, z, 1.2, 1.2, 1.2, '#8d6e63'); w.block(x + 0.6, 1.8, z, 1.2, 1.2, 1.2, '#a1887f'); spots.push(new THREE.Vector3(x + 0.6, 0, z + 1.3)); };
  [[3, 4], [-10, 20], [10, -2], [-22, -18]].forEach(([x, z]) => crates(x, z));
  // muros e árvores
  [[0, 10, 8, 0.6], [-8, -18, 0.6, 7], [18, 22, 7, 0.6]].forEach(([x, z, sx, sz]) => { w.block(x, 1, z, sx, 2, sz, '#bdbdbd'); spots.push(new THREE.Vector3(x + (sx < 1 ? 0.9 : 0), 0, z + (sz < 1 ? 0.9 : 0))); });
  [[-24, 12], [24, -4], [4, -24], [-2, 15], [12, 25]].forEach(([x, z]) => { w.tree(x, z); spots.push(new THREE.Vector3(x + 0.9, 0, z + 0.9)); });
  // escorrega no meio
  w.block(0, 1, 0, 2, 2, 2, '#ff7043'); w.block(0, 0.5, 2.2, 2, 1, 2.4, '#ffca28');
  w.spots = spots;
  return w;
}

/* ---------------- Construção ---------------- */
export const BUILD_COLORS = ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5', '#ab47bc', '#f48fb1', '#fafafa', '#8d6e63', '#212121'];
export function buildBuild(scene) {
  const w = new World(scene); w.id = 'build'; w.build = true; w.killY = -10;
  w.block(0.5, -0.5, 0.5, 41, 1, 41, '#9ccc65');
  w.deco(0.5, -1.5, 0.5, 47, 1, 47, '#4fc3f7');
  w.spawn.set(0.5, 0, -14.5);
  const sign = textSprite('🧱 Constrói o que quiseres!'); sign.position.set(0.5, 6, 21); w.group.add(sign);
  w.placed = new Map(); // "x,y,z" -> solid
  w.place = (x, y, z, color, mine = true) => {
    const k = `${x},${y},${z}`; if (w.placed.has(k)) return null;
    const s = w.block(x, y + 0.5, z, 1, 1, 1, color); s.cell = { x, y, z, c: color }; s.mine = mine; w.placed.set(k, s); return s;
  };
  w.remove = (s) => { w.placed.delete(`${s.cell.x},${s.cell.y},${s.cell.z}`); w.solids.splice(w.solids.indexOf(s), 1); w.group.remove(s.m); s.m.geometry.dispose(); };
  w.topAt = (x, z) => { let y = 0; for (const s of w.placed.values()) if (s.cell.x === x && s.cell.z === z) y = Math.max(y, s.cell.y + 1); return y; };
  w.wander = [[-17, -17, 18, 18]];
  return w;
}
