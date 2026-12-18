// Mundo de blocos + física simples por caixas (partilhada pela jogadora e pelos outros jogadores).
import * as THREE from 'three';

const BOX = new THREE.BoxGeometry(1, 1, 1);
const studs = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.strokeStyle = 'rgba(0,0,0,.13)'; g.lineWidth = 2; g.strokeRect(1, 1, 62, 62);
  g.fillStyle = 'rgba(0,0,0,.07)'; [[16, 16], [48, 16], [16, 48], [48, 48]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); });
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const pmCache = {};
function platMat(color) { return pmCache[color] || (pmCache[color] = new THREE.MeshLambertMaterial({ color, map: studs })); }
const mCache = {};
export function flat(color, emissive) { const k = color + (emissive || ''); return mCache[k] || (mCache[k] = new THREE.MeshLambertMaterial({ color, emissive: emissive || 0 })); }

function blockGeo(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv;
  for (let f = 0; f < 6; f++) { const [a, b] = f < 2 ? [d, h] : f < 4 ? [w, d] : [w, h]; for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * a / 1.5, uv.getY(k) * b / 1.5); } }
  return g;
}

export class World {
  constructor(scene) {
    this.scene = scene; this.group = new THREE.Group(); scene.add(this.group);
    this.solids = []; this.lavas = []; this.movers = []; this.coins = []; this.checkpoints = []; this.triggers = [];
    this.waypoints = []; this.t = 0; this.spawn = new THREE.Vector3(0, 1, 0); this.killY = -30;
  }
  dispose() { this.scene.remove(this.group); this.group.traverse((o) => { if (o.geometry && o.geometry !== BOX) o.geometry.dispose(); }); }

  block(x, y, z, w, h, d, color, opts = {}) {
    const m = new THREE.Mesh(blockGeo(w, h, d), platMat(color)); m.position.set(x, y, z); this.group.add(m);
    const s = { m, x, y, z, w, h, d, dx: 0, dy: 0, dz: 0, top: y + h / 2 };
    if (!opts.noCollide) this.solids.push(s);
    if (opts.wp) this.waypoints.push(s);
    return s;
  }
  /** Plataforma onde se salta (entra na rota dos outros jogadores). */
  plat(x, y, z, w, h, d, color) { return this.block(x, y, z, w, h, d, color, { wp: true }); }
  mover(x, y, z, w, h, d, color, axis, amp, speed, phase = 0) {
    const s = this.plat(x, y, z, w, h, d, color); s.base = { x, y, z }; s.axis = axis; s.amp = amp; s.speed = speed; s.phase = phase; this.movers.push(s); return s;
  }
  deco(x, y, z, w, h, d, color) { const m = new THREE.Mesh(BOX, flat(color)); m.scale.set(w, h, d); m.position.set(x, y, z); this.group.add(m); return m; }
  lava(x, y, z, w, h, d, opts = {}) {
    const m = new THREE.Mesh(BOX, flat('#ff5722', '#bf360c')); m.scale.set(w, h, d); m.position.set(x, y, z); this.group.add(m);
    const l = { m, x, y, z, w, h, d }; if (opts.axis) { l.base = { x, y, z }; l.axis = opts.axis; l.amp = opts.amp; l.speed = opts.speed; l.phase = opts.phase || 0; this.movers.push(l); }
    this.lavas.push(l); return l;
  }
  coin(x, y, z, value = 5) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.1, 20), flat('#ffd600', '#5d4300')); m.rotation.x = Math.PI / 2; m.position.set(x, y, z); this.group.add(m); this.coins.push({ m, x, y, z, value, got: false }); }
  checkpoint(x, y, z) {
    const g = new THREE.Group(); const pad = new THREE.Mesh(BOX, flat('#9e9e9e')); pad.scale.set(1.6, 0.12, 1.6); pad.position.y = 0.06; g.add(pad);
    g.position.set(x, y, z); this.group.add(g); const cp = { x, y, z, pad, on: false, index: this.checkpoints.length, wpIndex: this.waypoints.length - 1 }; this.checkpoints.push(cp); return cp;
  }
  finish(x, y, z) {
    const g = new THREE.Group(); [-1.5, 1.5].forEach((px) => { const p = new THREE.Mesh(BOX, flat('#fafafa')); p.scale.set(0.2, 3.4, 0.2); p.position.set(px, 1.7, 0); g.add(p); });
    for (let r = 0; r < 2; r++) for (let c = 0; c < 10; c++) { const t = new THREE.Mesh(BOX, flat((r + c) % 2 ? '#212121' : '#ffffff')); t.scale.set(0.3, 0.3, 0.1); t.position.set(-1.35 + c * 0.3, 3.25 - r * 0.3, 0); g.add(t); }
    g.position.set(x, y, z); this.group.add(g); this.finishPos = new THREE.Vector3(x, y, z);
  }
  /** Área que dispara uma ação (portais, loja). */
  trigger(x, y, z, w, h, d, fn) { this.triggers.push({ x, y, z, w, h, d, fn, inside: new Set() }); }
  tree(x, z, y = 0) { this.deco(x, y + 1, z, 0.5, 2, 0.5, '#6d4c41'); this.deco(x, y + 2.6, z, 2.2, 1.6, 2.2, '#43a047'); this.deco(x, y + 3.6, z, 1.4, 0.8, 1.4, '#66bb6a'); this.block(x, y + 1, z, 0.5, 2, 0.5, '#6d4c41', { noCollide: false }).m.visible = false; }

  update(dt) {
    this.t += dt;
    for (const s of this.movers) {
      const ox = s.x, oy = s.y, oz = s.z, o = Math.sin(this.t * s.speed + s.phase) * s.amp;
      s.x = s.base.x + (s.axis === 'x' ? o : 0); s.y = s.base.y + (s.axis === 'y' ? o : 0); s.z = s.base.z + (s.axis === 'z' ? o : 0);
      s.dx = s.x - ox; s.dy = s.y - oy; s.dz = s.z - oz; s.top = s.y + s.h / 2; s.m.position.set(s.x, s.y, s.z);
    }
    for (const c of this.coins) if (!c.got) c.m.rotation.z = this.t * 3;
    if (this.onUpdate) this.onUpdate(dt, this.t);
  }

  /** Topo do bloco mais alto por baixo de (x,z) abaixo da altura y. */
  groundBelow(x, z, y) {
    let top = -Infinity, hit = null;
    for (const s of this.solids) if (Math.abs(x - s.x) < s.w / 2 && Math.abs(z - s.z) < s.d / 2) { const t = s.y + s.h / 2; if (t <= y + 0.05 && t > top) { top = t; hit = s; } }
    return { top, hit };
  }
}

export const HW = 0.38, HH = 1.0, GRAV = -28, JUMP = 11.2, SPEED = 6.5;

/** Corpo físico de uma personagem (posição = centro). */
export class Body {
  constructor(x = 0, y = 1, z = 0) { this.p = new THREE.Vector3(x, y, z); this.v = new THREE.Vector3(); this.ground = null; this.face = 0; this.speedMul = 1; }
  overlap(s) { return Math.abs(this.p.x - s.x) < HW + s.w / 2 && Math.abs(this.p.y - s.y) < HH + s.h / 2 && Math.abs(this.p.z - s.z) < HW + s.d / 2; }

  /** dir: {x,z} pedido (comprimento até 1); devolve 'lava' | 'fell' | null */
  step(dt, world, dir, jump) {
    const P = this.p, V = this.v;
    if (this.ground && this.ground.base) { P.x += this.ground.dx; P.y += this.ground.dy; P.z += this.ground.dz; }
    const len = Math.min(1, Math.hypot(dir.x, dir.z)); const target = SPEED * this.speedMul * len;
    const nx = len > 0 ? dir.x / Math.hypot(dir.x, dir.z) : 0, nz = len > 0 ? dir.z / Math.hypot(dir.x, dir.z) : 0;
    const acc = this.ground ? 14 : 6;
    V.x += (nx * target - V.x) * Math.min(1, acc * dt); V.z += (nz * target - V.z) * Math.min(1, acc * dt);
    if (len > 0.1) this.face = Math.atan2(nx, nz);
    let jumped = false;
    if (jump && this.ground) { V.y = JUMP; this.ground = null; jumped = true; }
    V.y = Math.max(-30, V.y + GRAV * dt);
    const S = world.solids;
    P.x += V.x * dt; for (const s of S) if (this.overlap(s)) { P.x = P.x < s.x ? s.x - s.w / 2 - HW - 1e-3 : s.x + s.w / 2 + HW + 1e-3; V.x = 0; }
    P.z += V.z * dt; for (const s of S) if (this.overlap(s)) { P.z = P.z < s.z ? s.z - s.d / 2 - HW - 1e-3 : s.z + s.d / 2 + HW + 1e-3; V.z = 0; }
    P.y += V.y * dt; this.ground = null;
    for (const s of S) if (this.overlap(s)) {
      if (V.y <= 0 && P.y > s.y) { P.y = s.y + s.h / 2 + HH; V.y = 0; this.ground = s; }
      else if (V.y > 0) { P.y = s.y - s.h / 2 - HH - 1e-3; V.y = 0; }
    }
    this.jumped = jumped;
    for (const l of world.lavas) if (Math.abs(P.x - l.x) < HW + l.w / 2 - 0.05 && Math.abs(P.y - l.y) < HH + l.h / 2 - 0.05 && Math.abs(P.z - l.z) < HW + l.d / 2 - 0.05) return 'lava';
    if (P.y < world.killY) return 'fell';
    return null;
  }
  teleport(v) { this.p.copy(v); this.p.y += HH + 0.05; this.v.set(0, 0, 0); this.ground = null; }
  get feet() { return this.p.y - HH; }
}
