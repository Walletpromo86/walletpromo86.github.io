// Ferramentas de desenho em estilo "desenho animado": sombreado em tons, contorno escuro e formas suaves.
import * as THREE from 'three';

const gd = new Uint8Array([120, 120, 120, 255, 195, 195, 195, 255, 255, 255, 255, 255]);
export const GRAD = new THREE.DataTexture(gd, 3, 1, THREE.RGBAFormat);
GRAD.minFilter = GRAD.magFilter = THREE.NearestFilter; GRAD.needsUpdate = true;

const matCache = new Map();
/** Material de desenho animado (cacheado por cor/opções). */
export function toon(color, opts = {}) {
  const k = color + JSON.stringify(opts);
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshToonMaterial({ color, gradientMap: GRAD, side: THREE.DoubleSide, ...opts }));
  return matCache.get(k);
}
export function glow(color) { const k = 'glow' + color; if (!matCache.has(k)) matCache.set(k, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })); return matCache.get(k); }
export function texMat(key, w, h, draw, basic = false, transparent = false) {
  const k = 'tex:' + key; if (matCache.has(k)) return matCache.get(k);
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = basic ? new THREE.MeshBasicMaterial({ map: t, transparent, side: THREE.DoubleSide })
    : new THREE.MeshToonMaterial({ map: t, gradientMap: GRAD, transparent, side: THREE.DoubleSide });
  if (transparent) { m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; }
  matCache.set(k, m); return m;
}

export const INK = new THREE.MeshBasicMaterial({ color: '#2b2440', side: THREE.BackSide });
const hullCache = new Map();
function hullGeo(geo, t) {
  const own = geo.userData.own; const k = geo.uuid + ':' + t; if (!own && hullCache.has(k)) return hullCache.get(k);
  const g = geo.clone(); g.userData.own = !!own; if (!g.attributes.normal) g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * t, p.getY(i) + n.getY(i) * t, p.getZ(i) + n.getZ(i) * t);
  if (!own) hullCache.set(k, g); return g;
}
/** Liberta as geometrias próprias (não partilhadas) de um objeto. */
export function disposeOwn(root) { root.traverse((o) => { if (o.geometry?.userData.own) o.geometry.dispose(); }); }
/** Contorno: cópia ligeiramente maior, só com as faces de trás, a preto. */
export function outline(mesh, t = 0.02) {
  const s = (Math.abs(mesh.scale.x) + Math.abs(mesh.scale.y) + Math.abs(mesh.scale.z)) / 3 || 1;
  const tg = Math.max(0.002, Math.round((t / s) * 400) / 400);
  const h = new THREE.Mesh(hullGeo(mesh.geometry, tg), INK); h.userData.hull = true; h.raycast = () => {}; mesh.add(h); return mesh;
}

/* ---------- geometrias partilhadas ---------- */
const G = new Map();
const geo = (k, f) => { if (!G.has(k)) G.set(k, f()); return G.get(k); };
export const SPH = geo('sph', () => new THREE.SphereGeometry(1, 22, 15));
export const capGeo = (r, len) => geo(`cap${r.toFixed(3)}:${len.toFixed(3)}`, () => new THREE.CapsuleGeometry(r, Math.max(0.001, len), 6, 14));
export const coneGeo = (r, h, seg = 18) => geo(`cone${r}:${h}:${seg}`, () => new THREE.ConeGeometry(r, h, seg));
export const cylGeo = (rt, rb, h, seg = 22, open = false) => geo(`cyl${rt}:${rb}:${h}:${seg}:${open}`, () => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open));
export const torGeo = (r, t, arc = Math.PI * 2) => geo(`tor${r}:${t}:${arc}`, () => new THREE.TorusGeometry(r, t, 10, 28, arc));
export function rbox(w, h, d, r) {
  r = Math.min(r ?? Math.min(w, h, d) * 0.3, w / 2, h / 2, d / 2);
  return geo(`rb${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}|${r.toFixed(3)}`, () => {
    const g = new THREE.BoxGeometry(w, h, d, 6, 6, 6); const p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
    const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(Math.max(-hx, Math.min(hx, v.x)), Math.max(-hy, Math.min(hy, v.y)), Math.max(-hz, Math.min(hz, v.z))); v.sub(c); if (v.lengthSq() > 0) v.setLength(r); v.add(c); p.setXYZ(i, v.x, v.y, v.z); }
    // juntar vértices iguais para normais suaves (contorno sem falhas)
    g.deleteAttribute('uv'); const merged = mergeSmooth(g); return merged;
  });
}
function mergeSmooth(g) {
  const p = g.attributes.position, idx = g.index.array, map = new Map(), pos = [], remap = [];
  for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`; if (!map.has(k)) { map.set(k, pos.length / 3); pos.push(p.getX(i), p.getY(i), p.getZ(i)); } remap[i] = map.get(k); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const ni = []; for (let i = 0; i < idx.length; i += 3) { const a = remap[idx[i]], b = remap[idx[i + 1]], c = remap[idx[i + 2]]; if (a !== b && b !== c && a !== c) ni.push(a, b, c); }
  out.setIndex(ni); out.computeVertexNormals(); return out;
}
/** Sólido de revolução (perfil [raio, y]). */
export const latheGeo = (key, pts, seg = 28, phiStart = Math.PI, phiLength = Math.PI * 2) => geo('lathe' + key, () => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(0.0005, r), y)), seg, phiStart, phiLength));

/* ---------- primitivas (pai, cor, posição) ---------- */
function put(parent, geom, material, x = 0, y = 0, z = 0, o = 0.02) {
  const m = new THREE.Mesh(geom, material); m.position.set(x, y, z); parent.add(m); m.userData.o = o; return m;
}
const M = (c) => (typeof c === 'string' ? toon(c) : c);
/** Elipsoide. */
export function sph(p, rx, ry, rz, c, x, y, z, o = 0.02) { const m = put(p, SPH, M(c), x, y, z, o); m.scale.set(rx, ry, rz); return fin(m); }
export function cap(p, r, len, c, x, y, z, rx = 0, rz = 0, o = 0.02) { const m = put(p, capGeo(r, len), M(c), x, y, z, o); m.rotation.set(rx, 0, rz); return fin(m); }
export function cone(p, r, h, c, x, y, z, seg = 18, o = 0.018) { return fin(put(p, coneGeo(r, h, seg), M(c), x, y, z, o)); }
export function cyl(p, rt, rb, h, c, x, y, z, seg = 22, o = 0.018) { return fin(put(p, cylGeo(rt, rb, h, seg), M(c), x, y, z, o)); }
export function tor(p, r, t, c, x, y, z, o = 0.012, arc) { return fin(put(p, torGeo(r, t, arc), M(c), x, y, z, o)); }
export function box(p, w, h, d, c, x, y, z, r, o = 0.018) { return fin(put(p, rbox(w, h, d, r), M(c), x, y, z, o)); }
export function mesh(p, geom, c, x, y, z, o = 0.02) { return fin(put(p, geom, M(c), x, y, z, o)); }
function fin(m) { m._needsHull = true; return m; }
/** Aplica contornos a todos os objetos marcados dentro de um grupo (depois de rodados/escalados). */
export function inkAll(root) {
  const list = []; root.traverse((o) => { if (o.isMesh && o._needsHull && !o.userData.hull) list.push(o); });
  list.forEach((m) => { m._needsHull = false; if (m.userData.o > 0) outline(m, m.userData.o); });
}
/** "Madeixa"/peça alongada entre dois pontos, achatada na direção para fora do centro c. */
const _y = new THREE.Vector3(0, 1, 0);
export function lock(p, a, b, w, d, c, center = [0, 0.36, 0], o = 0.016) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), dir = B.clone().sub(A); const L = dir.length(); dir.normalize();
  const mid = A.clone().add(B).multiplyScalar(0.5); const n = mid.clone().sub(new THREE.Vector3(...center));
  const zz = n.sub(dir.clone().multiplyScalar(n.dot(dir))); if (zz.lengthSq() < 1e-6) zz.set(0, 0, 1); zz.normalize();
  const xx = new THREE.Vector3().crossVectors(dir, zz);
  const m = put(p, SPH, M(c), mid.x, mid.y, mid.z, o); m.scale.set(w, L / 2, d);
  m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xx, dir, zz)); return fin(m);
}
/** Tubo suave por vários pontos (rabos de cavalo, tranças, ossos de asas). */
export function tube(p, pts, r, c, o = 0.016, taper = true) {
  const curve = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)));
  const g = new THREE.TubeGeometry(curve, 28, r, 12, false);
  if (taper) { const pos = g.attributes.position, seg = 29, rad = 13; const P = new THREE.Vector3(), C = new THREE.Vector3();
    for (let i = 0; i < seg; i++) { const t = i / (seg - 1), k = 1 - t * 0.75; curve.getPointAt(t, C); for (let j = 0; j < rad; j++) { const id = i * rad + j; if (id >= pos.count) break; P.fromBufferAttribute(pos, id).sub(C).multiplyScalar(k).add(C); pos.setXYZ(id, P.x, P.y, P.z); } }
    g.computeVertexNormals(); }
  g.userData.own = true; return fin(put(p, g, M(c), 0, 0, 0, o));
}
/** Forma 2D extrudida com bordos boleados (asas, laços, estrelas). */
export function shape(p, s, c, depth = 0.03, bevel = 0.02, o = 0.018) {
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 18 }); g.translate(0, 0, -depth / 2); g.userData.own = true;
  return fin(put(p, g, M(c), 0, 0, 0, o));
}
export function starShape(r, k = 0.45, n = 5) { const s = new THREE.Shape(); for (let i = 0; i <= n * 2; i++) { const a = Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r * k : r; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? s.lineTo(x, y) : s.moveTo(x, y); } return s; }
export function heartShape(r) { const s = new THREE.Shape(); s.moveTo(0, -r); s.bezierCurveTo(-r * 1.6, -r * 0.1, -r * 0.6, r * 1.1, 0, r * 0.4); s.bezierCurveTo(r * 0.6, r * 1.1, r * 1.6, -r * 0.1, 0, -r); return s; }
export function darker(hex, f = 0.8) { const c = new THREE.Color(hex); c.multiplyScalar(f); return '#' + c.getHexString(); }
export function lighter(hex, f = 0.35) { const c = new THREE.Color(hex); c.lerp(new THREE.Color('#ffffff'), f); return '#' + c.getHexString(); }
export function isLight(hex) { return new THREE.Color(hex).getHSL({}).l > 0.62; }

/* ---------- padrões desenhados em canvas (tecidos) ---------- */
export function paint(g, w, h, kind, base, ink) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  ink = ink || (isLight(base) ? 'rgba(40,30,60,.55)' : 'rgba(255,255,255,.85)'); g.fillStyle = ink; g.strokeStyle = ink;
  const star = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); };
  const heart = (x, y, r) => { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.7, y, x - r * 0.6, y - r * 1.2, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.6, y - r * 1.2, x + r * 1.7, y, x, y + r); g.fill(); };
  switch (kind) {
    case 'stripes': for (let y = 0; y < h; y += h / 8) g.fillRect(0, y, w, h / 16); break;
    case 'vstripes': for (let x = 0; x < w; x += w / 16) g.fillRect(x, 0, w / 32, h); break;
    case 'side': g.fillRect(w * 0.23, 0, w * 0.04, h); g.fillRect(w * 0.73, 0, w * 0.04, h); break;
    case 'dots': for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) { g.beginPath(); g.arc((x + (y % 2) * 0.5) * w / 16, (y + 0.5) * h / 8, Math.min(w / 16, h / 8) * 0.22, 0, 7); g.fill(); } break;
    case 'stars': for (let k = 0; k < 28; k++) star((k * 97) % w, (k * 57 + (k % 3) * 20) % h, Math.min(w, h) * 0.04); break;
    case 'hearts': g.fillStyle = '#ff5c8a'; for (let k = 0; k < 24; k++) heart((k * 89) % w, (k * 61) % h, Math.min(w, h) * 0.04); break;
    case 'check': g.globalAlpha = 0.35; for (let x = 0; x < w; x += w / 8) g.fillRect(x, 0, w / 16, h); for (let y = 0; y < h; y += h / 6) g.fillRect(0, y, w, h / 12); g.globalAlpha = 1; break;
    case 'plaid': g.globalAlpha = 0.4; g.fillStyle = '#1a237e'; for (let x = 0; x < w; x += w / 8) g.fillRect(x, 0, w / 20, h); for (let y = 0; y < h; y += h / 6) g.fillRect(0, y, w, h / 14); g.fillStyle = '#ffeb3b'; g.globalAlpha = 0.6; for (let x = w / 16; x < w; x += w / 8) g.fillRect(x, 0, 2, h); g.globalAlpha = 1; break;
    case 'camo': ['#33691e', '#827717', '#3e2723', '#558b2f'].forEach((c, i) => { g.fillStyle = c; for (let k = 0; k < 10; k++) { g.beginPath(); g.ellipse((k * 47 + i * 29) % w, (k * 31 + i * 53) % h, w * 0.06, h * 0.05, k, 0, 7); g.fill(); } }); break;
    case 'flowers': [[0.1, 0.2], [0.35, 0.6], [0.6, 0.25], [0.85, 0.7], [0.2, 0.85], [0.7, 0.9], [0.5, 0.45], [0.95, 0.3]].forEach(([x, y]) => { const X = x * w, Y = y * h, r = Math.min(w, h) * 0.04; g.fillStyle = '#fff59d'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(X + Math.cos(i * 1.26) * r, Y + Math.sin(i * 1.26) * r, r * 0.8, 0, 7); g.fill(); } g.fillStyle = '#ff7043'; g.beginPath(); g.arc(X, Y, r * 0.6, 0, 7); g.fill(); }); break;
    case 'hawaii': [[0.1, 0.2], [0.4, 0.7], [0.7, 0.3], [0.9, 0.8], [0.25, 0.55]].forEach(([x, y], i) => { const X = x * w, Y = y * h, r = Math.min(w, h) * 0.07; g.fillStyle = ['#ff4081', '#ffeb3b', '#ff7043'][i % 3]; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(X + Math.cos(k * 1.26) * r, Y + Math.sin(k * 1.26) * r, r * 0.7, r * 0.4, k * 1.26, 0, 7); g.fill(); } g.fillStyle = '#2e7d32'; g.beginPath(); g.ellipse(X + r * 1.6, Y + r, r, r * 0.35, 0.6, 0, 7); g.fill(); }); break;
    case 'rainbow': ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5', '#ab47bc'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, (i * h) / 6, w, h / 6 + 1); }); break;
    case 'galaxy': { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1a237e'); gr.addColorStop(0.5, '#6a1b9a'); gr.addColorStop(1, '#0d47a1'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let k = 0; k < 70; k++) { g.beginPath(); g.arc((k * 73) % w, (k * 41) % h, k % 5 ? 1.2 : 2.6, 0, 7); g.fill(); } } break;
    case 'denim': g.fillStyle = 'rgba(255,255,255,.08)'; for (let k = 0; k < w; k += 3) g.fillRect(k, 0, 1, h); g.strokeStyle = '#ffb74d'; g.setLineDash([5, 4]); g.lineWidth = 2; [0.25, 0.75].forEach((x) => { g.beginPath(); g.moveTo(w * x - 8, 0); g.lineTo(w * x - 8, h); g.stroke(); }); g.setLineDash([]); break;
    case 'ripped': paint(g, w, h, 'denim', base); g.fillStyle = '#ffffff'; [[0.25, 0.55], [0.75, 0.6], [0.3, 0.3]].forEach(([x, y]) => { g.fillRect(w * x - 12, h * y, 24, 5); g.fillRect(w * x - 10, h * y + 9, 20, 4); }); break;
    case 'leopard': g.fillStyle = '#5d4037'; for (let k = 0; k < 40; k++) { g.beginPath(); g.ellipse((k * 53) % w, (k * 37) % h, 7, 5, k, 0, 5); g.lineWidth = 3; g.strokeStyle = '#3e2723'; g.stroke(); } break;
    case 'zebra': g.fillStyle = '#212121'; for (let k = 0; k < 12; k++) { g.beginPath(); g.moveTo(k * w / 12, 0); g.quadraticCurveTo(k * w / 12 + 14, h / 2, k * w / 12, h); g.lineTo(k * w / 12 + 8, h); g.quadraticCurveTo(k * w / 12 + 22, h / 2, k * w / 12 + 8, 0); g.fill(); } break;
    case 'glitter': for (let k = 0; k < 160; k++) { g.fillStyle = ['#ffffff', '#fff59d', '#f8bbd0', '#b3e5fc'][k % 4]; g.globalAlpha = 0.85; g.fillRect((k * 71) % w, (k * 43) % h, 2.5, 2.5); } g.globalAlpha = 1; break;
    case 'ombre': { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, base); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } break;
    case 'pajama': g.fillStyle = '#fff59d'; for (let k = 0; k < 18; k++) { const x = (k * 83) % w, y = (k * 47) % h; g.beginPath(); g.arc(x, y, 7, 0.6, Math.PI * 1.6); g.arc(x + 4, y - 2, 6, Math.PI * 1.5, 0.7, true); g.fill(); } paint2(g, w, h, 'stars-small'); break;
    case 'tiger': g.fillStyle = '#212121'; for (let k = 0; k < 14; k++) { const y = (k * h) / 14; g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(w * 0.2, y + 6, w * 0.3, y + 2); g.lineTo(0, y + 6); g.fill(); g.beginPath(); g.moveTo(w, y + 4); g.quadraticCurveTo(w * 0.8, y + 10, w * 0.65, y + 5); g.lineTo(w, y + 10); g.fill(); } break;
  }
}
function paint2(g, w, h, kind) { if (kind === 'stars-small') { g.fillStyle = '#ffffff'; for (let k = 0; k < 40; k++) g.fillRect((k * 37) % w, (k * 91) % h, 2, 2); } }

/* ---------- juntar peças: menos chamadas de desenho (muito mais leve no telemóvel) ---------- */
const _m = new THREE.Matrix4(), _inv = new THREE.Matrix4(), _n3 = new THREE.Matrix3(), _v = new THREE.Vector3();
/** Junta todas as malhas de cada "articulação" (userData.rig) por material. */
export function bake(root) {
  root.updateMatrixWorld(true);
  const buckets = new Map(), done = [];
  const rigOf = (o) => { let p = o.parent; while (p && p !== root && !p.userData.rig) p = p.parent; return p || root; };
  root.traverse((o) => {
    if (!o.isMesh || o.userData.noMerge) return;
    for (let p = o.parent; p && p !== root; p = p.parent) if (p.isMesh && p.userData.noMerge) return;
    const needUV = !!o.material.map; if (needUV && !o.geometry.attributes.uv) return;
    const rig = rigOf(o); let b = buckets.get(rig); if (!b) buckets.set(rig, (b = new Map()));
    const k = o.material.uuid; let e = b.get(k); if (!e) b.set(k, (e = { mat: o.material, items: [], ro: 0, hull: !!o.userData.hull, needUV }));
    e.items.push(o); e.ro = Math.max(e.ro, o.renderOrder); done.push(o);
  });
  for (const [rig, b] of buckets) {
    _inv.copy(rig.matrixWorld).invert();
    for (const e of b.values()) {
      if (e.items.length < 2 && !e.hull) { /* sozinha: não vale a pena */ }
      let nv = 0, ni = 0; for (const o of e.items) { const g = o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = e.needUV ? new Float32Array(nv * 2) : null, idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
      let vo = 0, io = 0;
      for (const o of e.items) {
        const g = o.geometry; if (!g.attributes.normal) g.computeVertexNormals();
        _m.multiplyMatrices(_inv, o.matrixWorld); _n3.getNormalMatrix(_m); const flip = _m.determinant() < 0;
        const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
        for (let i = 0; i < P.count; i++) {
          _v.fromBufferAttribute(P, i).applyMatrix4(_m); pos.set([_v.x, _v.y, _v.z], (vo + i) * 3);
          _v.fromBufferAttribute(N, i).applyMatrix3(_n3).normalize(); nor.set([_v.x, _v.y, _v.z], (vo + i) * 3);
          if (uv) { uv[(vo + i) * 2] = U.getX(i); uv[(vo + i) * 2 + 1] = U.getY(i); }
        }
        const I = g.index ? g.index.array : null, cnt = I ? I.length : P.count;
        for (let t = 0; t < cnt; t += 3) { const a = I ? I[t] : t, b2 = I ? I[t + 1] : t + 1, c = I ? I[t + 2] : t + 2; idx[io++] = vo + a; idx[io++] = vo + (flip ? c : b2); idx[io++] = vo + (flip ? b2 : c); }
        vo += P.count;
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); if (uv) geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeBoundingSphere(); geo.userData.own = true;
      const m = new THREE.Mesh(geo, e.mat); m.renderOrder = e.ro; if (e.hull) { m.userData.hull = true; m.raycast = () => {}; } rig.add(m);
    }
  }
  for (const o of done) { o.parent?.remove(o); if (o.geometry.userData.own) o.geometry.dispose(); }
}
