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

function darken(hex) { const c = new THREE.Color(hex); c.multiplyScalar(0.88); return '#' + c.getHexString(); }

export class World {
  constructor(scene) {
    this.scene = scene; this.group = new THREE.Group(); scene.add(this.group);
    this.solids = []; this.lavas = []; this.movers = []; this.coins = []; this.checkpoints = []; this.triggers = [];
    this.gearSpots = []; this.ramps = []; this.spinners = []; this.fans = []; this.climbs = []; this.timed = []; this.belts = []; this.powerups = []; this.anims = [];
    this.waypoints = []; this.t = 0; this.spawn = new THREE.Vector3(0, 1, 0); this.killY = -30;
  }
  /** Junta todos os blocos parados num só desenho por material (muito mais leve no telemóvel). */
  finalize() {
    const groups = new Map(), done = [];
    for (const m of this.group.children) {
      if (!m.isMesh || m.userData.dyn || !m.visible || Array.isArray(m.material) || m.material.transparent) continue;
      const g = m.geometry; if (!g.index || !g.attributes.normal) continue; const needUV = !!m.material.map; if (needUV && !g.attributes.uv) continue;
      const k = m.material.uuid; if (!groups.has(k)) groups.set(k, { mat: m.material, list: [], uv: needUV }); groups.get(k).list.push(m); done.push(m);
    }
    const M = new THREE.Matrix4(), N3 = new THREE.Matrix3(), v = new THREE.Vector3();
    for (const { mat, list, uv } of groups.values()) {
      if (list.length < 2) { list.forEach((m) => done.splice(done.indexOf(m), 1)); continue; }
      let nv = 0, ni = 0; for (const m of list) { nv += m.geometry.attributes.position.count; ni += m.geometry.index.count; }
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uvs = uv ? new Float32Array(nv * 2) : null, idx = new Uint32Array(ni); let vo = 0, io = 0;
      for (const m of list) { m.updateMatrix(); M.copy(m.matrix); N3.getNormalMatrix(M); const g = m.geometry, P = g.attributes.position, Nn = g.attributes.normal, U = g.attributes.uv, I = g.index.array;
        for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); pos[(vo + i) * 3] = v.x; pos[(vo + i) * 3 + 1] = v.y; pos[(vo + i) * 3 + 2] = v.z; v.fromBufferAttribute(Nn, i).applyMatrix3(N3).normalize(); nor[(vo + i) * 3] = v.x; nor[(vo + i) * 3 + 1] = v.y; nor[(vo + i) * 3 + 2] = v.z; if (uvs) { uvs[(vo + i) * 2] = U.getX(i); uvs[(vo + i) * 2 + 1] = U.getY(i); } }
        for (let t = 0; t < I.length; t++) idx[io++] = I[t] + vo; vo += P.count; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); if (uvs) geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeBoundingSphere();
      this.group.add(new THREE.Mesh(geo, mat));
    }
    for (const m of done) { this.group.remove(m); m.userData.merged = true; }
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
    const s = this.plat(x, y, z, w, h, d, color); s.m.userData.dyn = true; s.base = { x, y, z }; s.axis = axis; s.amp = amp; s.speed = speed; s.phase = phase; this.movers.push(s); return s;
  }
  deco(x, y, z, w, h, d, color) { const m = new THREE.Mesh(BOX, flat(color)); m.scale.set(w, h, d); m.position.set(x, y, z); this.group.add(m); return m; }
  lava(x, y, z, w, h, d, opts = {}) {
    const m = new THREE.Mesh(BOX, flat('#ff5722', '#bf360c')); m.scale.set(w, h, d); m.position.set(x, y, z); this.group.add(m);
    const l = { m, x, y, z, w, h, d }; if (opts.axis) { m.userData.dyn = true; l.base = { x, y, z }; l.axis = opts.axis; l.amp = opts.amp; l.speed = opts.speed; l.phase = opts.phase || 0; this.movers.push(l); }
    this.lavas.push(l); return l;
  }
  coin(x, y, z, value = 5) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.1, 20), flat('#ffd600', '#5d4300')); m.rotation.x = Math.PI / 2; m.position.set(x, y, z); m.userData.dyn = true; this.group.add(m); this.coins.push({ m, x, y, z, value, got: false }); }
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

  /* ---------- obstáculos avançados ---------- */
  /** Barra giratória que empurra (não mata). */
  spinner(x, y, z, len, speed, color = '#e53935') {
    const g = new THREE.Group(); g.position.set(x, y, z); this.group.add(g);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.1, 16), flat('#455a64')); post.position.y = -0.1; g.add(post);
    const arm = new THREE.Mesh(BOX, flat(color)); arm.scale.set(len * 2, 0.45, 0.45); g.add(arm);
    [-1, 1].forEach((s) => { const k = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), flat('#fafafa')); k.position.x = s * len; arm.add(k); k.scale.set(1 / (len * 2), 1 / 0.45, 1 / 0.45); });
    const sp = { g, x, y, z, len, speed, a: Math.random() * 6 }; this.spinners.push(sp); this.block(x, y - 0.1, z, 0.7, 1.1, 0.7, '#455a64').m.visible = false; return sp;
  }
  /** Plataforma que aparece e desaparece (pisca antes de sumir). */
  vanish(x, y, z, w, h, d, color, period = 3, phase = 0) {
    const s = this.plat(x, y, z, w, h, d, color); s.m.userData.dyn = true; s.m.material = s.m.material.clone(); s.m.material.transparent = true;
    s.cycle = { period, phase }; this.timed.push(s); return s;
  }
  /** Plataforma que cai pouco depois de a pisarem (e volta passado um bocado). */
  crumble(x, y, z, w, h, d, color = '#bcaaa4') { const s = this.plat(x, y, z, w, h, d, color); s.m.userData.dyn = true; s.crumble = true; s.home = y; s.m.material = s.m.material.clone(); this.timed.push(s); return s; }
  /** Tapete rolante. */
  conveyor(x, y, z, w, h, d, dx, dz, speed = 3.5) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#37474f'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#ffca28';
    g.beginPath(); g.moveTo(16, 44); g.lineTo(32, 20); g.lineTo(48, 44); g.lineTo(40, 44); g.lineTo(32, 32); g.lineTo(24, 44); g.fill();
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    const along = Math.abs(dz) > Math.abs(dx); t.repeat.set(along ? w : d, along ? d : w); if (!along) t.rotation = dx > 0 ? -Math.PI / 2 : Math.PI / 2; else if (dz < 0) t.rotation = Math.PI;
    t.center.set(0.5, 0.5);
    const s = this.plat(x, y, z, w, h, d, '#455a64'); s.m.material = [flat('#455a64'), flat('#455a64'), new THREE.MeshLambertMaterial({ map: t }), flat('#455a64'), flat('#455a64'), flat('#455a64')];
    s.belt = { x: dx, z: dz, speed, tex: t, along }; this.belts.push(s); return s;
  }
  /** Trampolim (força = velocidade do salto). */
  bouncer(x, y, z, w, d, power = 18, color = '#e91e63') {
    const s = this.plat(x, y, z, w, 0.5, d, color); s.bouncy = power;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => this.deco(x + a * (w / 2 - 0.2), y - 0.45, z + b * (d / 2 - 0.2), 0.25, 0.5, 0.25, '#616161'));
    return s;
  }
  /** Ventoinha: coluna de vento que faz voar para cima. */
  fan(x, y, z, w, d, h, power = 44) {
    h += 1.5; // a coluna passa sempre um pouco acima da plataforma de chegada
    const base = this.plat(x, y - 0.25, z, w + 0.6, 0.5, d + 0.6, '#78909c');
    const blades = new THREE.Group(); blades.position.set(x, y + 0.05, z); this.group.add(blades);
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(BOX, flat('#eceff1')); b.scale.set(Math.min(w, d) * 0.45, 0.06, 0.35); b.position.x = Math.min(w, d) * 0.22; const p = new THREE.Group(); p.rotation.y = i * 2.094; p.add(b); blades.add(p); }
    const col = new THREE.Mesh(new THREE.CylinderGeometry(Math.min(w, d) / 2, Math.min(w, d) / 2, h, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#e1f5fe', transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
    col.position.set(x, y + h / 2, z); this.group.add(col);
    const rings = []; for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(Math.min(w, d) * 0.38, 0.05, 6, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 })); r.rotation.x = Math.PI / 2; r.position.set(x, y, z); this.group.add(r); rings.push(r); }
    const f = { x, y, z, w, d, h, power, blades, rings, base }; this.fans.push(f); return f;
  }
  /** Escada para trepar (encostar e andar para a frente, ou segurar o salto). */
  ladder(x, y0, z, h, face = 'z', w = 1.4) {
    const along = face === 'x'; const rail = (o) => this.deco(x + (along ? 0 : o), y0 + h / 2, z + (along ? o : 0), 0.12, h, 0.12, '#8d6e63');
    rail(-w / 2); rail(w / 2); for (let k = 0.4; k < h; k += 0.5) this.deco(x, y0 + k, z, along ? 0.1 : w, 0.08, along ? w : 0.1, '#a1887f');
    const c = { x, y: y0, z, w: along ? 1.2 : w + 0.4, d: along ? w + 0.4 : 1.2, h }; this.climbs.push(c); return c;
  }
  /** Poder especial que se apanha (fly = voar durante uns segundos). */
  powerup(x, y, z, kind = 'fly') {
    const g = new THREE.Group(); g.position.set(x, y, z); this.group.add(g);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 18, 14), new THREE.MeshBasicMaterial({ color: '#b3e5fc', transparent: true, opacity: 0.55 })); g.add(orb);
    [-1, 1].forEach((s) => { const wg = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), flat('#ffffff', '#4fc3f7')); wg.scale.set(1.2, 0.5, 0.15); wg.position.set(s * 0.32, 0.05, 0); wg.rotation.z = s * 0.5; g.add(wg); });
    const p = { g, x, y, z, kind, off: 0 }; this.powerups.push(p); return p;
  }
  /** Ilha flutuante redonda (decorativa e sólida). */
  island(x, y, z, r, color = '#7cb342') {
    const top = this.plat(x, y - 0.4, z, r * 1.8, 0.8, r * 1.8, color);
    const rock = new THREE.Mesh(new THREE.ConeGeometry(r * 1.05, r * 1.6, 7), flat('#8d6e63')); rock.rotation.x = Math.PI; rock.position.set(x, y - 0.8 - r * 0.8, z); this.group.add(rock);
    return top;
  }
  isOff(s) { return !!s.off; }
  /** Rampa (subida/descida). slide=true faz escorregar (escorrega). */
  ramp(x0, z0, y0, x1, z1, y1, width, color = '#a1887f', opts = {}) {
    const len = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / len, dz = (z1 - z0) / len, dy = y1 - y0, th = opts.thick ?? 0.4;
    const r = { x0, z0, y0, x1, z1, y1, w: width, len, dx, dz, slide: !!opts.slide, top: Math.max(y0, y1), ramp: true };
    const L = Math.hypot(len, dy); const m = new THREE.Mesh(new THREE.BoxGeometry(width, th, L), flat(color)); m.rotation.order = 'YXZ'; m.rotation.y = Math.atan2(dx, dz); m.rotation.x = -Math.atan2(dy, len);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2 - th / 2 * Math.cos(Math.atan2(dy, len)), (z0 + z1) / 2); this.group.add(m); r.m = m;
    if (opts.rails) { [-1, 1].forEach((sd) => { const rl = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.5, L), flat(opts.rails)); rl.rotation.copy(m.rotation); rl.position.set(m.position.x + dz * sd * (width / 2), m.position.y + 0.3, m.position.z - dx * sd * (width / 2)); this.group.add(rl); }); }
    this.ramps.push(r); return r;
  }
  /** Monte: topo plano com 4 rampas à volta. */
  hill(x, z, h, top, slope, color = '#7cb342') {
    this.block(x, h / 2, z, top, h, top, color); const a = top / 2;
    this.ramp(x, z - a - slope, 0, x, z - a, h, top, color, { thick: 0.6 }); this.ramp(x, z + a + slope, 0, x, z + a, h, top, color, { thick: 0.6 });
    this.ramp(x - a - slope, z, 0, x - a, z, h, top, color, { thick: 0.6 }); this.ramp(x + a + slope, z, 0, x + a, z, h, top, color, { thick: 0.6 });
  }
  /** Plataforma que segue um caminho fn(t) -> {x,y,z,ry} (carros, rodas gigantes, carrosséis). Leva quem está em cima. */
  pathMover(w, h, d, fn, opts = {}) {
    const p0 = fn(0); const s = this.plat(p0.x, p0.y, p0.z, w, h, d, opts.color || '#9e9e9e'); s.m.userData.dyn = true; s.base = { x: p0.x, y: p0.y, z: p0.z }; s.fn = fn; s.w0 = w; s.d0 = d;
    if (opts.visual) { s.m.visible = false; s.vis = opts.visual; this.group.add(opts.visual); }
    const i = this.waypoints.indexOf(s); if (i >= 0) this.waypoints.splice(i, 1); this.movers.push(s); return s;
  }
  /** Caminho retangular (para carros à volta de um quarteirão). */
  static loopPath(x0, z0, x1, z1, y, speed, offset = 0) {
    const W = x1 - x0, D = z1 - z0, P = 2 * (W + D);
    return (t) => { let s = ((t * speed + offset) % P + P) % P;
      if (s < W) return { x: x0 + s, y, z: z0, ry: Math.PI / 2 }; s -= W;
      if (s < D) return { x: x1, y, z: z0 + s, ry: 0 }; s -= D;
      if (s < W) return { x: x1 - s, y, z: z1, ry: -Math.PI / 2 }; s -= W;
      return { x: x0, y, z: z1 - s, ry: Math.PI }; };
  }
  gear(id, x, y, z) { this.gearSpots.push({ id, x, y, z }); }
  /** Escadaria: n degraus a partir de (x,y0,z) no sentido (dx,dz). */
  stairs(x, y0, z, dx, dz, n, w = 3, stepH = 0.5, stepD = 1, color = '#bcaaa4') {
    for (let i = 0; i < n; i++) { const top = y0 + (i + 1) * stepH, cx = x + dx * (i + 0.5) * stepD, cz = z + dz * (i + 0.5) * stepD;
      this.plat(cx, top - stepH / 2 - 0.25, cz, dx ? stepD : w, stepH + 0.5, dz ? stepD : w, i % 2 ? color : darken(color)); }
  }
  /** Laje (chão de um piso) com um buraco retangular. */
  slab(x, y, z, w, d, h, color, hole) {
    if (!hole) return this.block(x, y - h / 2, z, w, h, d, color);
    const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, hx0 = hole.x - hole.w / 2, hx1 = hole.x + hole.w / 2, hz0 = hole.z - hole.d / 2, hz1 = hole.z + hole.d / 2;
    const B = (a0, a1, b0, b1) => { if (a1 - a0 > 0.01 && b1 - b0 > 0.01) this.block((a0 + a1) / 2, y - h / 2, (b0 + b1) / 2, a1 - a0, h, b1 - b0, color); };
    B(x0, hx0, z0, z1); B(hx1, x1, z0, z1); B(hx0, hx1, z0, hz0); B(hx0, hx1, hz1, z1);
  }
  removeSolid(s) { const i = this.solids.indexOf(s); if (i >= 0) this.solids.splice(i, 1); const j = this.waypoints.indexOf(s); if (j >= 0) this.waypoints.splice(j, 1); this.group.remove(s.m); }

  update(dt) {
    this.t += dt;
    for (const sp of this.spinners) { sp.a += sp.speed * dt; sp.g.rotation.y = -sp.a; }
    for (const f of this.anims) f(dt, this.t);
    for (const f of this.fans) { f.blades.rotation.y += dt * 14; f.rings.forEach((r, i) => { const k = ((this.t * 0.6 + i / f.rings.length) % 1); r.position.y = f.y + k * f.h; r.material.opacity = 0.6 * (1 - k); }); }
    for (const b of this.belts) { const t = b.belt.tex; t.offset.y -= dt * b.belt.speed * 0.5; }
    for (const p of this.powerups) { p.g.rotation.y += dt * 2; p.g.position.y = p.y + Math.sin(this.t * 2.5) * 0.15; if (p.off > 0) { p.off -= dt; p.g.visible = p.off <= 0; } }
    for (const s of this.timed) {
      if (s.cycle) { const k = ((this.t + s.cycle.phase) % s.cycle.period) / s.cycle.period; s.off = k > 0.62; const blink = k > 0.45 && k <= 0.62; s.m.visible = !s.off; s.m.material.opacity = blink ? (Math.sin(this.t * 30) > 0 ? 1 : 0.35) : 1; }
      if (s.crumble) {
        if (s.trig != null) { const e = this.t - s.trig; if (e < 0.7) { s.m.position.x = s.x + Math.sin(this.t * 60) * 0.06; } else if (e < 3.5) { s.off = true; s.m.position.set(s.x, s.home - (e - 0.7) * 6, s.z); s.m.visible = e < 2; } else { s.off = false; s.trig = null; s.m.visible = true; s.m.position.set(s.x, s.home, s.z); } }
      }
    }
    for (const s of this.movers) {
      const ox = s.x, oy = s.y, oz = s.z;
      if (s.fn) { const p = s.fn(this.t); s.x = p.x; s.y = p.y; s.z = p.z; if (p.ry !== undefined) { const sw = Math.abs(Math.sin(p.ry)) > 0.707; s.w = sw ? s.d0 : s.w0; s.d = sw ? s.w0 : s.d0; if (s.vis) s.vis.rotation.y = p.ry; } if (s.vis) s.vis.position.set(s.x, s.y - s.h / 2, s.z); }
      else { const o = Math.sin(this.t * s.speed + s.phase) * s.amp; s.x = s.base.x + (s.axis === 'x' ? o : 0); s.y = s.base.y + (s.axis === 'y' ? o : 0); s.z = s.base.z + (s.axis === 'z' ? o : 0); }
      s.dx = s.x - ox; s.dy = s.y - oy; s.dz = s.z - oz; if (Math.abs(s.dx) + Math.abs(s.dy) + Math.abs(s.dz) > 3) s.dx = s.dy = s.dz = 0; s.top = s.y + s.h / 2; if (s.m) s.m.position.set(s.x, s.y, s.z);
    }
    for (const c of this.coins) if (!c.got) c.m.rotation.z = this.t * 3;
    if (this.onUpdate) this.onUpdate(dt, this.t);
  }

  /** Topo do bloco mais alto por baixo de (x,z) abaixo da altura y. */
  groundBelow(x, z, y) {
    let top = -Infinity, hit = null;
    for (const s of this.solids) if (!s.off && Math.abs(x - s.x) < s.w / 2 && Math.abs(z - s.z) < s.d / 2) { const t = s.y + s.h / 2; if (t <= y + 0.05 && t > top) { top = t; hit = s; } }
    return { top, hit };
  }
}

export const HW = 0.38, HH = 1.0, GRAV = -28, JUMP = 11.2, SPEED = 6.5;

/** Corpo físico de uma personagem (posição = centro). */
export class Body {
  constructor(x = 0, y = 1, z = 0) { this.p = new THREE.Vector3(x, y, z); this.v = new THREE.Vector3(); this.ground = null; this.face = 0; this.speedMul = 1; this.fly = 0; this.glide = false; this.airJumps = 0; this.airLeft = 0; this.jumpMul = 1; this.gravMul = 1; this.glideV = 2.6; this.jet = false; this.fuel = 2.5; this.shield = 0; }
  overlap(s) { return Math.abs(this.p.x - s.x) < HW + s.w / 2 && Math.abs(this.p.y - s.y) < HH + s.h / 2 - 0.002 && Math.abs(this.p.z - s.z) < HW + s.d / 2; }

  /** dir: {x,z} pedido (comprimento até 1); devolve 'lava' | 'fell' | null */
  step(dt, world, dir, jump, held = false) {
    const P = this.p, V = this.v; this.bounced = false; this.bouncedFrom = null; this.knocked = false; this.climbing = false; this.inFan = false;
    // em cima de uma diversão/carro (plataforma com caminho): acompanha-a sempre, mesmo a descer depressa
    const ride = this.ground && this.ground.fn ? this.ground : null;
    if (ride && this.rel) { P.x = ride.x + this.rel.x; P.z = ride.z + this.rel.z; P.y = ride.top + HH + 0.001; if (V.y < 0) V.y = 0; }
    else if (this.ground && this.ground.base) { P.x += this.ground.dx; P.y += this.ground.dy; P.z += this.ground.dz; }
    if (this.ground?.belt) { const b = this.ground.belt; P.x += b.x * b.speed * dt; P.z += b.z * b.speed * dt; }
    if (this.fly > 0) this.fly -= dt;
    const len = Math.min(1, Math.hypot(dir.x, dir.z)); const target = SPEED * this.speedMul * len;
    const nx = len > 0 ? dir.x / Math.hypot(dir.x, dir.z) : 0, nz = len > 0 ? dir.z / Math.hypot(dir.x, dir.z) : 0;
    const acc = this.sliding ? 2 : this.ground ? 14 : this.inFanPrev ? 12 : 10;
    V.x += (nx * target - V.x) * Math.min(1, acc * dt); V.z += (nz * target - V.z) * Math.min(1, acc * dt);
    if (len > 0.1) this.face = Math.atan2(nx, nz);
    let jumped = false;
    if (jump && this.ground) { V.y = JUMP * this.jumpMul; this.ground = null; jumped = true; }
    else if (jump && this.inFanPrev) { V.y = Math.max(V.y, JUMP * this.jumpMul); jumped = true; }
    else if (jump && this.airLeft > 0 && this.fly <= 0) { V.y = JUMP * 0.95; this.airLeft--; jumped = true; this.airJumped = true; }
    // escadas
    for (const c of world.climbs) if (Math.abs(P.x - c.x) < c.w / 2 && Math.abs(P.z - c.z) < c.d / 2 && this.p.y - HH > c.y - 0.3 && this.p.y - HH < c.y + c.h) { this.climbing = true; if (len > 0.1 || held) V.y = 5; else V.y = Math.max(V.y, 0); }
    // vento das ventoinhas
    for (const f of world.fans) { const feet = P.y - HH; if (Math.abs(P.x - f.x) < f.w / 2 && Math.abs(P.z - f.z) < f.d / 2 && feet > f.y - 0.4 && feet < f.y + f.h) { this.inFan = f; const top = f.y + f.h; if (feet < top - 2.5) V.y = Math.min(11, V.y + f.power * dt); else V.y += (1.2 - V.y) * Math.min(1, 7 * dt) - GRAV * dt * 0.98; } } // no topo do vento fica-se a pairar
    // mochila foguete: segurar o salto no ar dá impulso (o combustível recarrega no chão)
    this.jetting = false;
    if (this.jet && !this.climbing && this.fly <= 0) { if (this.ground) this.fuel = Math.min(2.5, this.fuel + dt * 1.5); else if (held && this.fuel > 0) { if (V.y < 8.5) V.y = Math.min(8.5, V.y + 60 * dt); this.fuel -= dt; this.jetting = true; } }
    if (!this.climbing) {
      if (this.fly > 0) { V.y += GRAV * 0.35 * dt; if (held) V.y = Math.min(7, V.y + 34 * dt); V.y = Math.max(-3.5, V.y); }
      else { V.y = Math.max(-30, V.y + GRAV * this.gravMul * dt); if (this.glide && held && V.y < -this.glideV && !this.inFan) V.y = -this.glideV; }
    }
    const S = world.solids;
    const stepUp = (s) => { const d = s.top - (P.y - HH); if (this.ground && d > 0 && d <= 0.55 && V.y <= 0.01) { const oy = P.y; P.y = s.top + HH + 0.001; for (const o of S) if (o !== s && !o.off && this.overlap(o)) { P.y = oy; return false; } return true; } return false; };
    P.x += V.x * dt; for (const s of S) if (!s.off && this.overlap(s) && !stepUp(s)) { P.x = P.x < s.x ? s.x - s.w / 2 - HW - 1e-3 : s.x + s.w / 2 + HW + 1e-3; V.x = 0; }
    P.z += V.z * dt; for (const s of S) if (!s.off && this.overlap(s) && !stepUp(s)) { P.z = P.z < s.z ? s.z - s.d / 2 - HW - 1e-3 : s.z + s.d / 2 + HW + 1e-3; V.z = 0; }
    P.y += V.y * dt; this.ground = null;
    for (const s of S) if (!s.off && this.overlap(s)) {
      if (V.y <= 0 && P.y > s.y) { P.y = s.y + s.h / 2 + HH; V.y = 0; this.ground = s; }
      else if (V.y > 0) { P.y = s.y - s.h / 2 - HH - 1e-3; V.y = 0; }
    }
    // continua agarrado à diversão se ela fugiu por baixo dos pés (sem ter saltado)
    if (!this.ground && ride && !jumped && Math.abs(P.x - ride.x) < ride.w / 2 + HW && Math.abs(P.z - ride.z) < ride.d / 2 + HW && P.y - HH - ride.top > -0.7 && P.y - HH - ride.top < 1.6) { P.y = ride.top + HH + 0.001; V.y = 0; this.ground = ride; }
    if (this.ground && this.ground.fn) { (this.rel ||= { x: 0, z: 0 }); this.rel.x = Math.max(-this.ground.w / 2, Math.min(this.ground.w / 2, P.x - this.ground.x)); this.rel.z = Math.max(-this.ground.d / 2, Math.min(this.ground.d / 2, P.z - this.ground.z)); } else this.rel = null;
    // rampas e escorregas
    this.sliding = false;
    if (!this.ground) for (const r of world.ramps) {
      const px = P.x - r.x0, pz = P.z - r.z0, t = (px * r.dx + pz * r.dz) / r.len; if (t < 0 || t > 1) continue;
      if (Math.abs(px * r.dz - pz * r.dx) > r.w / 2) continue;
      const surf = r.y0 + (r.y1 - r.y0) * t, feet = P.y - HH, was = this.onRamp === r;
      if (V.y <= 0.5 && feet <= surf + (was ? 0.45 : 0.05) && feet >= surf - 0.9) { P.y = surf + HH; V.y = 0; r.top = surf; this.ground = r; this.onRamp = r;
        if (r.slide) { const down = Math.sign(r.y0 - r.y1); V.x += r.dx * down * 16 * dt; V.z += r.dz * down * 16 * dt; this.sliding = true; }
        break; }
    }
    if (!this.ground || !this.ground.ramp) this.onRamp = null;
    if (this.ground) { this.airLeft = this.airJumps; if (this.ground.crumble && this.ground.trig == null) this.ground.trig = world.t; if (this.ground.bouncy) { V.y = this.ground.bouncy; this.bouncedFrom = this.ground; this.ground = null; this.bounced = true; } }
    // barras giratórias: empurram com força
    for (const sp of world.spinners) {
      if (P.y - HH > sp.y + 0.35 || P.y + HH < sp.y - 0.35) continue;
      const cx = Math.cos(sp.a) * sp.len, cz = Math.sin(sp.a) * sp.len; const px = P.x - sp.x, pz = P.z - sp.z;
      const t = Math.max(-1, Math.min(1, (px * cx + pz * cz) / (sp.len * sp.len))); const qx = px - cx * t, qz = pz - cz * t, dd = Math.hypot(qx, qz);
      if (dd < HW + 0.25) { const side = (Math.sign(t) || 1) * Math.sign(sp.speed); const tx = -Math.sin(sp.a) * side, tz = Math.cos(sp.a) * side; const k = Math.min(1, Math.abs(t) + 0.4);
        V.x = (qx / (dd || 1)) * 5 + tx * 9 * k; V.z = (qz / (dd || 1)) * 5 + tz * 9 * k; V.y = 6.5; this.ground = null; this.knocked = true; P.x += (qx / (dd || 1)) * 0.2; P.z += (qz / (dd || 1)) * 0.2; }
    }
    this.inFanPrev = this.inFan;
    this.jumped = jumped;
    for (const l of world.lavas) if (Math.abs(P.x - l.x) < HW + l.w / 2 - 0.05 && Math.abs(P.y - l.y) < HH + l.h / 2 - 0.05 && Math.abs(P.z - l.z) < HW + l.d / 2 - 0.05) return 'lava';
    if (P.y < world.killY) return 'fell';
    return null;
  }
  teleport(v) { this.p.copy(v); this.p.y += HH + 0.05; this.v.set(0, 0, 0); this.ground = null; }
  get feet() { return this.p.y - HH; }
}
