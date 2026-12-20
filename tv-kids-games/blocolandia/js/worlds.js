// Mundos da Blocolândia. Cada mundo devolve metadados usados pelo jogo e pelos jogadores simulados.
import * as THREE from 'three';
import { World, flat } from './engine.js?v=20261220b';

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
  lobby: { name: 'Praça da Blocolândia', icon: '⛲', sky: '#9fd8ff', desc: 'O ponto de encontro de todos os jogadores.' },
  obby: { name: 'Obby da Lava', icon: '🔥', sky: '#ffd8c2', reward: 100, desc: '12 fases em 3 andares: trampolins, barras, tapetes, vento e plataformas que caem.' },
  tower: { name: 'Torre Arco-Íris', icon: '🌈', sky: '#cfe8ff', reward: 90, desc: '4 patamares com barras giratórias e degraus que desaparecem, até à nuvem.' },
  race: { name: 'Grande Corrida', icon: '🏁', sky: '#e8f5e9', reward: 0, desc: 'Corre contra os outros jogadores, com pista de cima e trampolim.' },
  hide: { name: 'Esconde-Esconde', icon: '🙈', sky: '#fff3e0', reward: 0, desc: 'Encontra toda a gente em 2 minutos.' },
  build: { name: 'Construção', icon: '🧱', sky: '#b3e5fc', reward: 0, desc: 'Constrói o que quiseres com blocos.' },
  city: { name: 'Cidade Blocolândia', icon: '🏙️', sky: '#90caf9', reward: 0, desc: 'Uma cidade enorme para explorar, com 40 moedas escondidas.' },
  giant: { name: 'Obby Gigante', icon: '🌋', sky: '#ffccbc', reward: 200, desc: '20 fases difíceis. Prémio de 200 moedas!' },
};

/* ---------------- Praça (lobby) ---------------- */
export function buildLobby(scene, onPortal, onShop) {
  const w = new World(scene); w.id = 'lobby'; w.killY = -20;
  w.block(0, -0.5, 0, 104, 1, 104, P.grass);
  // caminhos e praça central
  w.deco(0, 0.01, 0, 6, 0.02, 100, '#e0d6c8'); w.deco(0, 0.01, 0, 100, 0.02, 6, '#e0d6c8'); w.deco(0, 0.012, 30, 84, 0.02, 4, '#e0d6c8'); w.deco(0, 0.015, 0, 14, 0.02, 14, '#d7ccc8');
  // fonte
  w.block(0, 0.4, 0, 6, 0.8, 6, '#90a4ae'); w.deco(0, 0.82, 0, 5, 0.05, 5, '#4fc3f7'); w.block(0, 1.5, 0, 0.8, 2.2, 0.8, '#b0bec5'); w.deco(0, 2.8, 0, 2, 0.3, 2, '#81d4fa');
  // vedação à volta
  [[0, 51.5, 104, 1], [0, -51.5, 104, 1], [51.5, 0, 1, 104], [-51.5, 0, 1, 104]].forEach(([x, z, sx, sz]) => w.block(x, 0.6, z, sx, 1.2, sz, '#8d6e63'));
  // árvores e bancos
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, r = 44 + (i % 3) * 2; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > 26 && Math.abs(x) < 46) continue; w.tree(x, z); }
  [[-20, -20], [20, -20], [-30, 0], [-14, 12], [14, 12]].forEach(([x, z]) => w.tree(x, z));
  // parque infantil: escorrega, baloiços e trampolins
  w.block(-30, 1.5, -30, 3, 3, 3, '#ff7043'); w.block(-30, 0.6, -26.5, 3, 1.2, 4, '#ffca28'); w.block(-26, 1.8, -32, 0.4, 3.6, 0.4, '#5d4037'); w.block(-22, 1.8, -32, 0.4, 3.6, 0.4, '#5d4037'); w.deco(-24, 3.6, -32, 4.4, 0.3, 0.4, '#5d4037');
  [[30, -30], [34, -26], [26, -26]].forEach(([x, z], i) => { w.bouncer(x, 0.25, z, 3, 3, 14, ['#e91e63', '#29b6f6', '#66bb6a'][i]); });
  // palco para dançar
  w.block(0, 0.4, -34, 14, 0.8, 8, '#7e57c2'); const st = textSprite('🎤 Palco'); st.position.set(0, 3, -38); w.group.add(st);
  [[-9, -9], [9, -9], [-9, 9], [9, 9]].forEach(([x, z]) => { w.block(x, 0.35, z, 2.4, 0.2, 0.8, '#8d6e63'); w.deco(x, 0.15, z, 0.2, 0.3, 0.6, '#5d4037'); });
  // portais para os mundos
  const portals = [
    { id: 'obby', x: -36, color: '#ff7043' }, { id: 'tower', x: -24, color: '#ab47bc' }, { id: 'race', x: -12, color: '#26a69a' },
    { id: 'city', x: 0, color: '#3949ab' }, { id: 'hide', x: 12, color: '#ffa000' }, { id: 'build', x: 24, color: '#1e88e5' }, { id: 'giant', x: 36, color: '#d84315' },
  ];
  portals.forEach((pt) => {
    const z = 34;
    w.block(pt.x - 2.2, 2, z, 0.8, 4, 0.8, pt.color); w.block(pt.x + 2.2, 2, z, 0.8, 4, 0.8, pt.color); w.block(pt.x, 4.4, z, 5.2, 0.8, 0.8, pt.color);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.9), new THREE.MeshBasicMaterial({ color: pt.color, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
    glow.position.set(pt.x, 2, z); w.group.add(glow); pt.glow = glow;
    const lab = textSprite(`${WORLDS[pt.id].icon} ${WORLDS[pt.id].name}`); lab.position.set(pt.x, 5.6, z); w.group.add(lab);
    w.deco(pt.x, 0.03, z - 2.5, 4, 0.04, 3, '#fff59d');
    w.trigger(pt.x, 1.5, z, 3.4, 3, 1.4, (who) => onPortal(pt.id, who));
  });
  w.portals = portals;
  // loja / espelho de avatar
  w.block(-16, 1.2, -4, 4, 2.4, 3, '#ffca28'); w.block(-16, 2.8, -4, 4.6, 0.4, 3.6, '#e53935');
  const sl = textSprite('🛒 Loja de roupas'); sl.position.set(-16, 3.8, -4); w.group.add(sl);
  w.deco(-16, 0.03, -1.4, 3, 0.04, 1.6, '#fff59d'); w.trigger(-16, 1, -1.6, 3, 2, 1.6, (who) => onShop(who));
  // ☁️ Parque do Céu: 4 patamares por cima da praça
  { const S = textSprite('☁️ Parque do Céu — sobe até às nuvens!', { bg: 'rgba(3,169,244,.8)' }); S.position.set(36, 4.2, 21); w.group.add(S); }
  // Patamar 1 (altura 6): escada ou trampolim
  w.plat(38, 5.5, 10, 10, 1, 10, '#ffcc80'); w.block(38, 3, 16.5, 4, 6, 3, '#a1887f'); w.ladder(38, 0, 18.15, 6.3, 'z');
  w.bouncer(30.5, 0.25, 10, 3, 3, 19, '#ff4081'); w.spinner(38, 6.55, 10, 3.8, 1.2, '#ff7043'); w.coin(35, 7, 7); w.coin(41, 7, 13);
  // Patamar 2 (altura 13): tapete rolante + elevador
  w.conveyor(38, 5.5, 2, 3, 1, 6, 0, -1, 2.6); w.mover(38, 9.5, -4, 3, 1, 3, P.purple, 'y', 3.6, 0.8);
  w.plat(38, 12.5, -11, 8, 1, 8, '#b39ddb'); w.coin(38, 14, -11, 10);
  for (let k = 0; k < 3; k++) w.vanish(44.5, 12.5, -15 + k * 3.2, 2.2, 1, 2.2, '#4dd0e1', 3, k * 0.7); w.coin(44.5, 14, -8.6, 10);
  // Patamar 3 (altura 21): coluna de vento
  w.fan(30, 13, -11, 3, 3, 9.5); w.plat(24, 20.5, -11, 6, 1, 6, '#90caf9'); w.powerup(24, 22.4, -12.5); w.coin(22, 22, -9, 10);
  // Patamar 4 (altura 30): Ilha das Nuvens, pelas plataformas que caem
  [[24, 22.1, -6], [26.5, 23.7, -2.5], [29.5, 25.3, 0.5]].forEach(([x, y, z]) => w.crumble(x, y, z, 2.4, 1, 2.4)); w.bouncer(32.5, 26.05, 3.5, 2.6, 2.6, 17, '#ffca28');
  w.island(38.5, 30, 6, 4.2, '#fafafa'); [[33, 30, 11], [44, 30, 1], [43, 30, 11]].forEach(([x, y, z]) => w.plat(x, y - 0.4, z, 3, 0.8, 3, '#ffffff'));
  { const ch = w.block(38.5, 30.5, 6, 1.4, 1, 1, '#8d6e63'); w.deco(38.5, 31.05, 6, 1.5, 0.15, 1.1, '#ffca28'); w.trigger(38.5, 31, 6, 3, 2, 3, (who) => { if (who.isPlayer) window.__openChest?.('lobby-sky', 30); }); }
  w.powerup(43, 31.5, 11); w.coin(33, 31.2, 11, 10); w.coin(44, 31.2, 1, 10);
  { const S = textSprite('🎁 Ilha das Nuvens', { bg: 'rgba(255,193,7,.85)', fg: '#3e2723' }); S.position.set(38.5, 34, 6); w.group.add(S); }
  // atalho de vento do chão até lá acima
  w.fan(47, 0.05, 6, 2.6, 2.6, 31.5); { const S = textSprite('🌬️ Elevador de vento'); S.position.set(47, 3.5, 9); w.group.add(S); }
  // zonas onde os outros jogadores passeiam
  w.wander = [[-44, -44, 44, 28]];
  w.spawn.set(0, 0, -12);
  w.points = portals.map((p) => new THREE.Vector3(p.x, 0, 34));
  return w;
}

/* ---------------- Obby da Lava (3 andares) ---------------- */
export function buildObby(scene) {
  const w = new World(scene); w.id = 'obby'; w.killY = -12;
  w.block(0, -0.5, 0, 10, 1, 10, P.grass); w.spawn.set(0, 0, -2);
  let z = 5;
  const seg = (fn) => { z = fn(z) ?? z; };
  const sign = (t, y, zz) => { const s = textSprite(t, { bg: 'rgba(216,67,21,.8)' }); s.position.set(0, y, zz); w.group.add(s); };
  sign('🔥 Andar 1', 3, 4);
  // Fase 1 — saltos simples
  seg((z) => { w.plat(0, -0.5, z + 3, 3, 1, 3, P.stone); w.coin(0, 1, z + 3); w.plat(0, -0.5, z + 8, 3, 1, 3, P.stone); w.plat(2, 0.5, z + 13, 3, 1, 3, P.wood); w.coin(2, 2, z + 13); w.plat(0, 1.5, z + 18, 4, 1, 4, P.green); w.checkpoint(0, 2, z + 18); return z + 20; });
  // Fase 2 — ponte estreita com lava
  seg((z) => { w.plat(0, 1.5, z + 4, 1.4, 1, 6, P.stone); w.lava(0, 2.25, z + 4, 1.4, 0.5, 0.5); w.plat(0, 1.5, z + 10, 1.2, 1, 6, P.stone); w.coin(0, 3, z + 10); w.plat(0, 1.5, z + 16, 4, 1, 4, P.green); w.checkpoint(0, 2, z + 16); return z + 18; });
  // Fase 3 — trampolins por cima da lava
  seg((z) => { w.bouncer(0, 1.75, z + 3, 2.6, 2.6, 15); w.plat(0, 3.5, z + 8, 3, 1, 3, P.orange); w.coin(0, 5, z + 8); w.bouncer(0, 3.75, z + 12.5, 2.6, 2.6, 15, '#29b6f6'); w.plat(0, 3.9, z + 18, 4, 1, 4, P.green); w.checkpoint(0, 4.4, z + 18); return z + 20; });
  // Fase 4 — plataformas que se mexem
  seg((z) => { w.mover(0, 3.9, z + 4, 3, 1, 3, P.purple, 'x', 3, 1.2); w.coin(0, 5.4, z + 4); w.plat(0, 3.9, z + 9, 3, 1, 3, P.stone); w.mover(0, 3.9, z + 14, 3, 1, 3, P.pink, 'z', 1.8, 1.3); w.plat(0, 3.9, z + 20, 4, 1, 4, P.green); w.checkpoint(0, 4.4, z + 20); return z + 22; });
  // Fase 5 — lava a varrer + barra giratória
  seg((z) => { w.plat(0, 3.9, z + 5, 6, 1, 8, P.stone); w.lava(0, 4.7, z + 3, 1, 0.6, 1, { axis: 'x', amp: 2.4, speed: 2.2 }); w.spinner(0, 4.95, z + 7, 2.7, 1.3); w.coin(2, 5.4, z + 5); w.plat(0, 3.9, z + 12, 4, 1, 4, P.green); w.checkpoint(0, 4.4, z + 12); return z + 14; });
  // Fase 6 — elevador para o Andar 2
  seg((z) => { w.mover(0, 8.2, z + 3.5, 3, 1, 3, P.purple, 'y', 3.8, 0.9); sign('🔥 Andar 2', 15, z + 8); w.plat(0, 11.5, z + 8.5, 5, 1, 5, P.green); w.coin(0, 13.5, z + 8.5, 10); w.checkpoint(0, 12, z + 8.5); return z + 11; });
  // Fase 7 — duas barras giratórias
  seg((z) => { w.plat(0, 11.5, z + 6, 8, 1, 11, P.stone); w.spinner(0, 12.55, z + 3.5, 3.6, 1.5, '#ff7043'); w.spinner(0, 12.55, z + 8.5, 3.6, -1.7, '#ab47bc'); w.coin(-3, 13, z + 6); w.coin(3, 13, z + 6); w.plat(0, 11.5, z + 14.5, 4, 1, 4, P.green); w.checkpoint(0, 12, z + 14.5); return z + 16.5; });
  // Fase 8 — tapete rolante ao contrário
  seg((z) => { w.conveyor(0, 11.5, z + 6, 2.6, 1, 10, 0, -1, 3.2); w.lava(0, 12.25, z + 7, 2.6, 0.5, 0.5); w.coin(0, 13, z + 4); w.conveyor(0, 11.5, z + 14, 2.6, 1, 4, 1, 0, 2.5); w.plat(0, 11.5, z + 19, 4, 1, 4, P.green); w.checkpoint(0, 12, z + 19); return z + 21; });
  // Fase 9 — plataformas que desaparecem
  seg((z) => { for (let k = 0; k < 5; k++) w.vanish((k % 2 ? 1.4 : -1.4), 11.5, z + 3 + k * 3.4, 2.4, 1, 2.4, '#4dd0e1', 3.2, k * 0.6); w.coin(0, 13.5, z + 9.8); w.plat(0, 11.5, z + 21, 4, 1, 4, P.green); w.checkpoint(0, 12, z + 21); return z + 23; });
  // Fase 10 — vento até ao Andar 3
  seg((z) => { w.fan(0, 12, z + 3, 2.8, 2.8, 12.5); sign('🔥 Andar 3', 28, z + 9); w.plat(0, 24.5, z + 7.6, 4, 1, 4, P.green); w.coin(0, 26.5, z + 7.6, 10); w.checkpoint(0, 25, z + 7.6); return z + 9.6; });
  // Fase 11 — plataformas que caem
  seg((z) => { for (let k = 0; k < 5; k++) w.crumble((k % 2 ? 1 : -1) * 1.2, 24.5, z + 3 + k * 3.2, 2.4, 1, 2.4); w.coin(0, 26.5, z + 9.4); w.plat(0, 24.5, z + 20, 4, 1, 4, P.green); w.checkpoint(0, 25, z + 20); return z + 22; });
  // Fase 12 — trampolim, escada e meta nas nuvens
  seg((z) => { w.bouncer(0, 24.75, z + 3, 2.6, 2.6, 16, '#ffca28'); w.plat(0, 28.5, z + 8, 3, 1, 3, P.yellow); w.spinner(0, 29.55, z + 8, 1.6, 2.2, '#e53935'); w.block(0, 31.5, z + 12.5, 4, 5, 3, P.wood); w.ladder(0, 29, z + 10.85, 5.3, 'z'); w.plat(0, 33.5, z + 17, 8, 1, 8, '#fafafa'); w.finish(0, 34, z + 18); w.powerup(2.5, 35.5, z + 15); return z + 22; });
  w.lava(0, -3, z / 2, 70, 0.6, z + 50);
  w.stages = w.checkpoints.length + 1;
  return w;
}

/* ---------------- Torre Arco-Íris (3 patamares) ---------------- */
export function buildTower(scene) {
  const w = new World(scene); w.id = 'tower'; w.killY = -10;
  w.block(0, -0.5, 0, 26, 1, 26, P.grass);
  w.spawn.set(0, 0, -9);
  const rainbow = ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5', '#5c6bc0', '#ab47bc'];
  const R = 6, steps = 44; let y = 0.5, last;
  for (let i = 0; i < steps; i++) {
    const a = -Math.PI / 2 + i * 0.55, x = Math.cos(a) * R, z = Math.sin(a) * R;
    if (i % 9 === 4) w.mover(x, y, z, 2.2, 1, 2.2, rainbow[i % 7], 'y', 0.6, 1.2, i);
    else if (i > 12 && i % 7 === 3) w.vanish(x, y, z, 2.2, 1, 2.2, '#4dd0e1', 3.4, i * 0.4);
    else if (i > 20 && i % 8 === 6) w.crumble(x, y, z, 2.2, 1, 2.2);
    else w.plat(x, y, z, 2.2, 1, 2.2, rainbow[i % 7]);
    if (i % 3 === 1) w.coin(x, y + 1.6, z);
    if (i % 11 === 10) { w.checkpoint(x, y + 0.5, z); const s = textSprite(`🌈 Patamar ${Math.round(i / 11) + 1}`); s.position.set(x, y + 3.2, z); w.group.add(s); }
    last = { x, y, z, a };
    y += 0.95;
  }
  // barras giratórias presas à coluna, por cima dos degraus (é preciso saltar)
  [9, 23, 35].forEach((k, n) => w.spinner(0, 0.5 + k * 0.95 + 1.05, 0, 7.4, n % 2 ? -0.8 : 0.75, ['#ff7043', '#ab47bc', '#26a69a'][n]));
  w.block(0, (y + 2) / 2 - 0.5, 0, 3, y + 2, 3, '#eceff1');
  // topo: vento até à nuvem da meta
  const a = last.a + 0.55, fx = Math.cos(a) * 7.6, fz = Math.sin(a) * 7.6;
  w.plat(Math.cos(a) * 6, y - 0.5, Math.sin(a) * 6, 3.4, 1, 3.4, '#fafafa'); w.fan(fx, y + 0.05, fz, 2.4, 2.4, 9.5);
  w.island(0, y + 9, 0, 3.4, '#fafafa'); w.finish(0, y + 9, 0); w.coin(0, y + 10.5, 2, 15); w.powerup(-2, y + 10.5, -1.5);
  w.stages = w.checkpoints.length + 1;
  return w;
}

/* ---------------- Grande Corrida (com pista de cima) ---------------- */
export function buildRace(scene) {
  const w = new World(scene); w.id = 'race'; w.killY = -10; w.race = true;
  w.block(0, -0.5, -2, 14, 1, 8, P.grass); w.spawn.set(0, 0, -2);
  w.deco(0, 0.02, 1.2, 14, 0.04, 0.3, '#fafafa');
  w.gate = w.block(0, 1, 2, 14, 2, 0.3, '#e53935');
  let z = 2, top = 0;
  const track = (len, color, t = top) => { const s = w.plat(0, t - 0.5, z + len / 2, 12, 1, len, color); z += len; top = t; return s; };
  track(14, P.stone); w.coin(-3, 1, 8); w.coin(3, 1, 12);
  // escadaria até à pista de cima
  for (let k = 1; k <= 4; k++) track(2.2, k % 2 ? P.orange : P.yellow, k * 1.1);
  w.conveyor(0, top - 0.5, z + 7, 12, 1, 14, 0, 1, 4); z += 14; w.coin(0, top + 1, z - 7, 10); // tapete que dá velocidade
  z += 3; track(6, P.wood);
  w.bouncer(0, top - 0.25, z + 1.5, 12, 3, 15); z += 3; w.lava(0, top - 2, z + 2.5, 12, 0.6, 5); z += 5; track(8, P.wood);
  w.checkpoint(0, top, z - 1);
  // descida e barra giratória
  for (let k = 3; k >= 0; k--) track(2.2, P.stone, k * 1.1);
  track(14, P.blue); w.spinner(0, top + 1.05, z - 7, 5.6, 1.1, '#ff7043'); w.coin(0, 1, z - 3);
  z += 2.6; track(6, P.yellow);
  z += 2.6; track(6, P.yellow);
  z += 2.6; track(16, P.pink); w.checkpoint(0, 0, z - 13);
  w.lava(-3, 0.4, z - 8, 6, 0.8, 1, { axis: 'x', amp: 3, speed: 2 }); w.lava(3, 0.4, z - 4, 6, 0.8, 1, { axis: 'x', amp: 3, speed: 2, phase: Math.PI });
  track(8, P.green); w.finish(0, 0, z - 4);
  w.lava(0, -3, z / 2, 40, 0.6, z + 40);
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
  // telhados com escada (esconderijos lá em cima)
  [[-16, 12], [16, 12], [-14, -6], [15, -8]].forEach(([x, z]) => { w.block(x + 3.0, 1.7, z, 0.4, 3.4, 1.6, '#8d6e63'); w.ladder(x + 3.35, 0, z, 3.7, 'x'); spots.push(new THREE.Vector3(x - 1.2, 3.4, z - 1.2)); });
  // casa da árvore
  w.block(-20, 2.5, -12, 1, 5, 1, '#6d4c41'); w.plat(-20, 4.75, -12, 5, 0.5, 5, '#a1887f');
  [[-20, -14.4, 5, 0.2], [-22.4, -12, 0.2, 5], [-17.6, -12, 0.2, 5]].forEach(([x, z, sx, sz]) => w.block(x, 5.5, z, sx, 1, sz, '#8d6e63'));
  w.deco(-20, 7.2, -12, 6, 0.4, 6, '#2e7d32'); w.deco(-20, 7.7, -12, 4, 0.6, 4, '#43a047');
  w.block(-20, 2.5, -9.15, 1.2, 5, 0.6, '#6d4c41'); w.ladder(-20, 0, -8.7, 5.3, 'z');
  spots.push(new THREE.Vector3(-21, 5, -13), new THREE.Vector3(-19, 5, -13.2));
  // torre de vigia com trampolim
  w.block(10, 3, 20, 3, 6, 3, '#90a4ae'); w.bouncer(10, 0.25, 16.6, 2.6, 2.6, 19, '#ffca28'); spots.push(new THREE.Vector3(10.6, 6, 20.6));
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

/* ---------------- Cidade (grande, para explorar) ---------------- */
function winTex(color) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d');
  g.fillStyle = color; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(180,220,255,.9)';
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) g.fillRect(8 + x * 30, 8 + y * 30, 18, 20);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function buildCity(scene) {
  const w = new World(scene); w.id = 'city'; w.killY = -15; w.explore = true;
  const S = 170; w.block(0, -0.5, 0, S, 1, S, '#9e9e9e');
  [[0, S / 2 + 0.5, S, 1], [0, -S / 2 - 0.5, S, 1], [S / 2 + 0.5, 0, 1, S], [-S / 2 - 0.5, 0, 1, S]].forEach(([x, z, sx, sz]) => w.block(x, 1, z, sx, 2, sz, '#616161'));
  const roads = [-40, 0, 40];
  roads.forEach((r) => { w.deco(r, 0.01, 0, 8, 0.02, S, '#424242'); w.deco(0, 0.011, r, S, 0.02, 8, '#424242'); for (let k = -80; k < 80; k += 6) { w.deco(r, 0.02, k, 0.3, 0.02, 2.5, '#fff59d'); w.deco(k, 0.021, r, 2.5, 0.02, 0.3, '#fff59d'); } });
  const cols = ['#ef9a9a', '#90caf9', '#a5d6a7', '#ffe082', '#ce93d8', '#ffab91', '#b0bec5', '#80cbc4'];
  const blocks = [-80, -40, 0, 40, 80]; let n = 0; const rnd = (() => { let x = 7; return () => (x = (x * 16807) % 2147483647) / 2147483647; })();
  for (let i = 0; i < blocks.length - 1; i++) for (let j = 0; j < blocks.length - 1; j++) {
    const cx = (blocks[i] + blocks[i + 1]) / 2, cz = (blocks[j] + blocks[j + 1]) / 2;
    if (cx === -20 + 0 && false) continue;
    if (Math.abs(cx) === 20 && Math.abs(cz) === 20) { // parque no centro
      w.block(cx, 0.05, cz, 30, 0.1, 30, '#7cb342'); w.tree(cx - 8, cz - 8); w.tree(cx + 8, cz + 6); w.tree(cx - 6, cz + 9);
      w.deco(cx + 3, 0.12, cz - 4, 9, 0.1, 6, '#4fc3f7'); w.coin(cx, 1, cz); n++; continue;
    }
    for (let b = 0; b < 4; b++) {
      const bx = cx + (b % 2 ? 7 : -7), bz = cz + (b < 2 ? 7 : -7), h = 4 + Math.floor(rnd() * 5) * 4, col = cols[(i * 4 + j + b) % cols.length];
      const m = new THREE.MeshLambertMaterial({ map: winTex(col) }); m.map.repeat.set(3, h / 3);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(11, h, 11), m); mesh.position.set(bx, h / 2, bz); w.group.add(mesh);
      w.solids.push({ m: mesh, x: bx, y: h / 2, z: bz, w: 11, h, d: 11, dx: 0, dy: 0, dz: 0, top: h });
      w.deco(bx, h + 0.15, bz, 11.2, 0.3, 11.2, '#757575');
      // escadas exteriores para subir ao telhado em alguns prédios
      if ((i + j + b) % 3 === 0) { for (let k = 0; k < h; k++) { const second = k >= 10; w.block(bx + (second ? 7.6 : 6.2), k + 0.5, second ? bz + 4 - (k - 10) : bz - 5 + k, 1.4, 1, 1.2, '#ffca28'); } w.coin(bx, h + 1, bz); n++; }
      else if (rnd() < 0.5) { w.coin(bx + 6.6, 1, bz + 6.6); n++; }
    }
  }
  // carros a circular
  const cars = [];
  for (let k = 0; k < 10; k++) {
    const g = new THREE.Group(); const c = ['#e53935', '#1e88e5', '#fdd835', '#43a047', '#fafafa'][k % 5];
    const body = new THREE.Mesh(new THREE.BoxGeometry(2, 0.8, 3.6), flat(c)); body.position.y = 0.7; const top = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 1.8), flat('#b3e5fc')); top.position.set(0, 1.4, -0.2);
    g.add(body, top); [[-0.9, 1.1], [0.9, 1.1], [-0.9, -1.1], [0.9, -1.1]].forEach(([x, z]) => { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.3, 12), flat('#212121')); wh.rotation.z = Math.PI / 2; wh.position.set(x, 0.35, z); g.add(wh); });
    w.group.add(g); cars.push({ g, road: roads[k % 3], axis: k % 2 ? 'x' : 'z', off: k * 37, speed: 9 + (k % 3) * 2, lane: k % 4 < 2 ? 2 : -2 });
  }
  w.onUpdate = (dt, t) => cars.forEach((c) => { const pos = ((t * c.speed + c.off) % S) - S / 2; if (c.axis === 'z') { c.g.position.set(c.road + c.lane, 0, pos); c.g.rotation.y = 0; } else { c.g.position.set(pos, 0, c.road + c.lane); c.g.rotation.y = Math.PI / 2; } });
  for (let k = n; k < 40; k++) w.coin(-75 + (k * 37) % 150, 1, -75 + (k * 53) % 150);
  // ☁️ céu da cidade: ventoinhas nos parques levam a caminhos de nuvens até à ilha central
  w.island(0, 36, 0, 6, '#c5e1a5'); w.tree(-3, -3, 36); w.tree(4, 2, 36);
  { const ch = w.block(0, 36.5, 0, 1.4, 1, 1, '#8d6e63'); w.deco(0, 37.05, 0, 1.5, 0.15, 1.1, '#ffca28'); w.trigger(0, 37, 0, 3, 2, 3, (who) => { if (who.isPlayer) window.__openChest?.('city-sky', 40); }); }
  { const S = textSprite('🎁 Ilha do Céu', { bg: 'rgba(255,193,7,.85)', fg: '#3e2723' }); S.position.set(0, 40, 0); w.group.add(S); }
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], i) => {
    w.fan(sx * 14, 0.15, sz * 14, 2.8, 2.8, 35.5);
    [10.8, 7.4].forEach((r, k) => { const x = sx * r, z = sz * r;
      if (i === 1 && k === 1) w.crumble(x, 35.6, z, 3, 0.8, 3); else if (i === 2 && k === 1) w.vanish(x, 35.6, z, 3, 0.8, 3, '#e1f5fe', 3.4, 0); else w.plat(x, 35.6, z, 3, 0.8, 3, '#ffffff'); w.coin(x, 37, z, 5); });
    w.powerup(sx * 4, 37.6, sz * 4);
  });
  { const S = textSprite('🌬️ Vento para o céu', { bg: 'rgba(3,169,244,.8)' }); S.position.set(-14, 4, -10.8); w.group.add(S); }
  w.totalCoins = w.coins.length;
  w.spawn.set(-20, 0.1, -7); w.totalCoins = w.coins.length;
  w.wander = [[-75, -75, 75, 75]];
  return w;
}

/* ---------------- Obby Gigante (20 fases) ---------------- */
export function buildGiant(scene) {
  const w = new World(scene); w.id = 'giant'; w.killY = -14;
  let x = 0, y = 0, z = 0; const rnd = (() => { let s = 12345; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  w.block(0, -0.5, 0, 10, 1, 10, P.grass); w.spawn.set(0, 0, -2); z = 5;
  const cols = [P.red, P.orange, P.yellow, P.green, P.blue, P.purple, P.pink, P.teal];
  const types = ['gaps', 'narrow', 'zig', 'mover', 'sweep', 'stairs', 'ymove', 'tiny', 'spin', 'vanish', 'belt', 'bounce', 'fan', 'crumble', 'ladder', 'spin', 'fan', 'bounce'];
  for (let st = 0; st < 20; st++) {
    const col = cols[st % cols.length], t = types[st < 3 ? st : Math.floor(rnd() * types.length)];
    const top = y; // topo atual
    switch (t) {
      case 'gaps': for (let k = 0; k < 4; k++) { z += 2.6 + Math.min(1.2, st * 0.06); w.plat(x, top - 0.5, z + 1.25, 2.5, 1, 2.5, col); z += 2.5; } break;
      case 'narrow': z += 1.5; w.plat(x, top - 0.5, z + 4, 1.1, 1, 8, P.stone); w.lava(x, top + 0.25, z + 4, 1.1, 0.5, 0.5); z += 8; break;
      case 'zig': for (let k = 0; k < 4; k++) { z += 2.2; const nx = x + (k % 2 ? 1.6 : -1.6); y += 0.7; w.plat(nx, y - 0.5, z + 1.1, 2.2, 1, 2.2, col); z += 2.2; } x = 0; z += 2; w.plat(0, y - 0.5, z + 1, 2.4, 1, 2, col); z += 2; break;
      case 'mover': z += 2.4; w.mover(x, top - 0.5, z + 1.5, 2.8, 1, 2.8, col, rnd() < 0.5 ? 'x' : 'z', 2.2, 1.1 + st * 0.03); z += 3; z += 2.4; w.plat(x, top - 0.5, z + 1.5, 3, 1, 3, P.stone); z += 3; break;
      case 'sweep': z += 1; w.plat(x, top - 0.5, z + 5, 6, 1, 10, P.stone); w.lava(x, top + 0.3, z + 3, 1, 0.6, 1, { axis: 'x', amp: 2.4, speed: 2 + st * 0.05 }); w.lava(x, top + 0.3, z + 7, 1, 0.6, 1, { axis: 'x', amp: 2.4, speed: 2 + st * 0.05, phase: Math.PI }); z += 10; break;
      case 'stairs': for (let k = 0; k < 5; k++) { z += 1.2; y += 0.9; w.plat(x, y - 0.5, z + 1, 2, 1, 2, col); z += 2; } break;
      case 'ymove': z += 2; w.mover(x, top + 0.3, z + 1.4, 2.6, 1, 2.6, col, 'y', 1.2, 1.1); z += 2.8; z += 2.2; y += 1.6; w.plat(x, y - 0.5, z + 1.4, 2.8, 1, 2.8, col); z += 2.8; break;
      case 'tiny': for (let k = 0; k < 5; k++) { z += 2.4; w.plat(x + (rnd() - 0.5) * 2, top - 0.5, z + 0.7, 1.4, 1, 1.4, col); z += 1.4; } x = 0; break;
      case 'spin': z += 1; w.plat(0, top - 0.5, z + 5, 7, 1, 10, P.stone); w.spinner(0, top + 0.55, z + 2.6, 3.2, 1.5 + st * 0.03, col); w.spinner(0, top + 0.55, z + 7.4, 3.2, -(1.6 + st * 0.03), '#212121'); z += 10; break;
      case 'vanish': for (let k = 0; k < 4; k++) { z += 2.3; w.vanish((k % 2 ? 1 : -1) * 1.2, top - 0.5, z + 1.2, 2.4, 1, 2.4, '#4dd0e1', 3, k * 0.75); z += 2.4; } break;
      case 'belt': z += 1; w.conveyor(0, top - 0.5, z + 5, 2.4, 1, 10, 0, -1, 3 + st * 0.05); w.lava(0, top + 0.25, z + 6, 2.4, 0.5, 0.5); z += 10; break;
      case 'bounce': z += 1.5; w.bouncer(0, top - 0.25, z + 1.3, 2.6, 2.6, 15.5, col); z += 2.6; z += 2; y += 3.5; w.plat(0, y - 0.5, z + 1.5, 3, 1, 3, col); z += 3; break;
      case 'fan': z += 1.5; w.fan(0, top + 0.25, z + 1.4, 2.6, 2.6, 9); z += 2.8; z += 1.2; y += 7.5; w.plat(0, y - 0.5, z + 1.6, 3.2, 1, 3.2, col); z += 3.2; break;
      case 'crumble': for (let k = 0; k < 5; k++) { z += 2.2; w.crumble((k % 2 ? 1 : -1), top - 0.5, z + 1.1, 2.2, 1, 2.2); z += 2.2; } break;
      case 'ladder': z += 1; w.plat(0, top - 0.5, z + 1, 3, 1, 2, P.stone); z += 2; w.block(0, top + 2, z + 1.5, 3, 5, 3, P.wood); w.ladder(0, top, z - 0.15, 5.2, 'z'); y += 4.5; w.plat(0, y - 0.5, z + 1.5, 3, 1, 3, col); z += 3; break;
    }
    z += 2; w.plat(0, y - 0.5, z + 2, 4, 1, 4, P.green); if (st % 2 === 0) w.coin(0, y + 1.2, z + 2, 10);
    if (st < 19) w.checkpoint(0, y, z + 2); z += 4;
  }
  w.plat(0, y - 0.5, z + 4, 8, 1, 8, '#fafafa'); w.finish(0, y, z + 5);
  w.lava(0, -6, z / 2, 70, 0.6, z + 40);
  w.stages = w.checkpoints.length + 1;
  return w;
}
