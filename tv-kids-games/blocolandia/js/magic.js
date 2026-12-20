// Poderes mágicos e efeitos especiais (auras/rastos) — compram-se com moedas ou ganham-se a acabar mundos.
import * as THREE from 'three';

export const POWERS = [
  { id: 'm-fireball', name: 'Bola de fogo mágica', icon: '🔥', price: 300, cd: 2.5, earn: 'obby', desc: 'Lança uma bola de fogo de brincar: quem leva cai de rabo!' },
  { id: 'm-ice', name: 'Raio de gelo', icon: '❄️', price: 250, cd: 6, desc: 'Congela quem está à tua frente durante uns segundos.' },
  { id: 'm-shield', name: 'Escudo mágico', icon: '🛡️', price: 200, cd: 14, desc: '8 segundos em que nada te acerta.' },
  { id: 'm-superjump', name: 'Super salto', icon: '🚀', price: 150, cd: 5, earn: 'tower', desc: 'Um salto gigante até lá acima.' },
  { id: 'm-blink', name: 'Teletransporte rápido', icon: '💨', price: 250, cd: 4, desc: 'Apareces 8 metros à frente num instante.' },
  { id: 'm-giant', name: 'Ficar gigante', icon: '🦖', price: 400, cd: 20, earn: 'floors', desc: 'Ficas enorme durante 10 segundos (e saltas mais).' },
  { id: 'm-tiny', name: 'Ficar pequenino', icon: '🐭', price: 150, cd: 15, desc: 'Ficas pequenino durante 10 segundos.' },
  { id: 'm-invisible', name: 'Invisibilidade', icon: '👻', price: 350, cd: 20, desc: 'Ninguém te vê durante 8 segundos.' },
  { id: 'm-tornado', name: 'Tornado', icon: '🌪️', price: 450, cd: 12, earn: 'giant', desc: 'Atira pelo ar toda a gente à tua volta.' },
  { id: 'm-speed', name: 'Super velocidade', icon: '⚡', price: 200, cd: 10, earn: 'race', desc: 'Corres a dobrar durante 6 segundos.' },
  { id: 'm-heal', name: 'Cura mágica', icon: '💖', price: 100, cd: 8, desc: 'Recupera os corações todos.' },
  { id: 'm-stars', name: 'Chuva de estrelas', icon: '🌠', price: 120, cd: 6, desc: 'Faz chover estrelas e toda a gente festeja.' },
  { id: 'm-golden', name: 'Super guerreiro dourado', icon: '🌟', price: 600, cd: 25, desc: 'Transforma-te: cabelo dourado espetado, aura de energia, mais força, velocidade e saltos durante 15 segundos.' },
  { id: 'm-beam', name: 'Raio de energia', icon: '💥', price: 500, cd: 6, desc: 'Carrega a energia nas mãos e dispara um raio enorme! (ainda maior se estiveres dourado)' },
  { id: 'm-lightning', name: 'Relâmpago', icon: '🌩️', price: 350, cd: 5, desc: 'Cai um relâmpago em cima de quem está mais perto.' },
  { id: 'm-dragon', name: 'Dragão de fogo', icon: '🐉', price: 550, cd: 12, desc: 'Um dragão de fogo voa à tua frente e queima tudo pelo caminho.' },
  { id: 'm-rain', name: 'Nuvem de chuva', icon: '🌧️', price: 200, cd: 8, desc: 'Põe uma nuvem de chuva em cima de alguém: fica lento e molhado.' },
  { id: 'm-zerograv', name: 'Gravidade zero', icon: '🪐', price: 300, cd: 12, desc: 'Toda a gente à tua volta flutua pelo ar.' },
  { id: 'm-clone', name: 'Clones', icon: '👯', price: 300, cd: 15, desc: 'Aparecem 2 cópias de ti a dançar.' },
  { id: 'm-wall', name: 'Muro de pedra', icon: '🧱', price: 150, cd: 6, desc: 'Um muro aparece à tua frente (bom para fugir dos intrusos).' },
  { id: 'm-banana', name: 'Casca de banana', icon: '🍌', price: 80, cd: 3, desc: 'Deixa uma casca de banana: quem a pisa escorrega e cai.' },
  { id: 'm-pie', name: 'Tarte na cara', icon: '🥧', price: 100, cd: 2.5, desc: 'Atira uma tarte de natas: fica com a cara cheia de creme!' },
];
export const EFFECTS = [
  { id: 'e-stars', name: 'Rasto de estrelas', icon: '⭐', price: 150, earn: 'obby' },
  { id: 'e-hearts', name: 'Corações', icon: '💖', price: 150, earn: 'hide' },
  { id: 'e-sparkle', name: 'Brilhos', icon: '✨', price: 120 },
  { id: 'e-bubbles', name: 'Bolhas', icon: '🫧', price: 120 },
  { id: 'e-music', name: 'Notas musicais', icon: '🎵', price: 150 },
  { id: 'e-snow', name: 'Flocos de neve', icon: '❄️', price: 180 },
  { id: 'e-fire', name: 'Aura de fogo', icon: '🔥', price: 300, earn: 'giant' },
  { id: 'e-thunder', name: 'Relâmpagos', icon: '⚡', price: 300 },
  { id: 'e-flowers', name: 'Flores', icon: '🌸', price: 150 },
  { id: 'e-rainbow', name: 'Rasto arco-íris', icon: '🌈', price: 250, earn: 'floors' },
  { id: 'e-butterflies', name: 'Borboletas', icon: '🦋', price: 200 },
  { id: 'e-gold', name: 'Moedas douradas', icon: '🪙', price: 400, earn: 'city' },
];
export const power = (id) => POWERS.find((p) => p.id === id);
export const effect = (id) => EFFECTS.find((p) => p.id === id);

/* ---------- partículas com emoji ---------- */
const texCache = new Map();
function emojiTex(ch) {
  if (texCache.has(ch)) return texCache.get(ch);
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.font = '50px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 32, 36);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; texCache.set(ch, t); return t;
}
const RB = ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5', '#ab47bc'];
const STYLE = {
  'e-stars': { ch: '⭐', rate: 9, life: 1.2, size: 0.32, v: [0, 0.6, 0], spread: 0.4, at: 'feet', trail: true },
  'e-hearts': { ch: '💖', rate: 4, life: 2, size: 0.38, v: [0, 1.2, 0], spread: 0.6, at: 'body' },
  'e-sparkle': { ch: '✨', rate: 8, life: 0.9, size: 0.3, v: [0, 0.4, 0], spread: 0.8, at: 'body' },
  'e-bubbles': { ch: '🫧', rate: 4, life: 2.2, size: 0.4, v: [0, 1, 0], spread: 0.6, at: 'body' },
  'e-music': { ch: '🎵', rate: 3, life: 2, size: 0.4, v: [0, 1, 0], spread: 0.5, at: 'head' },
  'e-snow': { ch: '❄️', rate: 7, life: 1.8, size: 0.3, v: [0, -0.6, 0], spread: 1.1, at: 'above' },
  'e-fire': { ch: '🔥', rate: 12, life: 0.7, size: 0.42, v: [0, 1.6, 0], spread: 0.45, at: 'feet' },
  'e-thunder': { ch: '⚡', rate: 4, life: 0.35, size: 0.5, v: [0, 0, 0], spread: 0.8, at: 'body' },
  'e-flowers': { ch: '🌸', rate: 5, life: 2.2, size: 0.34, v: [0, -0.2, 0], spread: 0.5, at: 'feet', trail: true },
  'e-rainbow': { rainbow: true, rate: 22, life: 1.1, size: 0.22, v: [0, 0.1, 0], spread: 0.15, at: 'feet', trail: true },
  'e-butterflies': { ch: '🦋', rate: 2, life: 3, size: 0.4, v: [0, 0.5, 0], spread: 0.9, at: 'body', flutter: true },
  'e-gold': { ch: '🪙', rate: 5, life: 1.3, size: 0.3, v: [0, 2.2, 0], spread: 0.5, at: 'body', grav: 5 },
};
/** Aura que segue um avatar (o meu ou o dos outros). */
export class Aura {
  constructor(scene) { this.scene = scene; this.parts = []; this.acc = 0; this.id = null; this.last = new THREE.Vector3(); }
  set(id) { this.id = id && STYLE[id] ? id : null; }
  burst(ch, pos, n = 20, speed = 4, life = 1.4, size = 0.4) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, e = Math.random() * 1.2; this.spawn(ch, pos.clone(), new THREE.Vector3(Math.cos(a) * Math.cos(e) * speed, Math.sin(e) * speed + 1.5, Math.sin(a) * Math.cos(e) * speed), life, size, 6); } }
  spawn(ch, pos, vel, life, size, grav = 0, color) {
    let m;
    if (ch) m = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTex(ch), transparent: true, depthWrite: false }));
    else m = new THREE.Sprite(new THREE.SpriteMaterial({ color, transparent: true, depthWrite: false }));
    m.scale.setScalar(size); m.position.copy(pos); this.scene.add(m); this.parts.push({ m, vel, life, t: life, grav, size, ph: Math.random() * 6 });
    if (this.parts.length > 90) { const o = this.parts.shift(); this.scene.remove(o.m); o.m.material.dispose(); }
  }
  update(dt, root, moving, visible = true) {
    if (this.id && visible) {
      const S = STYLE[this.id]; const moved = this.last.distanceTo(root.position); this.last.copy(root.position);
      const rate = S.trail ? (moved > 0.01 ? S.rate * 1.4 : S.rate * 0.25) : S.rate; this.acc += dt * rate;
      while (this.acc >= 1) { this.acc -= 1;
        const y = { feet: 0.15, body: 1.2, head: 2.5, above: 3 }[S.at]; const r = S.spread;
        const p = root.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2 * r, y + (Math.random() - 0.5) * (S.at === 'body' ? 1.4 : 0.3), (Math.random() - 0.5) * 2 * r));
        const v = new THREE.Vector3(S.v[0] + (Math.random() - 0.5) * 0.4, S.v[1] + Math.random() * 0.3, S.v[2] + (Math.random() - 0.5) * 0.4);
        this.spawn(S.ch, p, v, S.life, S.size * root.scale.y, S.grav || 0, S.rainbow ? RB[(Math.random() * 6) | 0] : undefined);
      }
    }
    for (let i = this.parts.length - 1; i >= 0; i--) { const q = this.parts[i]; q.t -= dt; q.vel.y -= q.grav * dt; q.m.position.addScaledVector(q.vel, dt);
      if (STYLE[this.id]?.flutter) q.m.position.x += Math.sin(q.t * 8 + q.ph) * dt * 0.8;
      const k = q.t / q.life; q.m.material.opacity = Math.min(1, k * 2); q.m.scale.setScalar(q.size * (0.6 + 0.4 * Math.min(1, (1 - k) * 4)));
      if (q.t <= 0) { this.scene.remove(q.m); q.m.material.dispose(); this.parts.splice(i, 1); } }
  }
  clear() { this.parts.forEach((q) => { this.scene.remove(q.m); q.m.material.dispose(); }); this.parts = []; }
}
