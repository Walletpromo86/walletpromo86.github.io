// Cara desenhada (olhos + boca + acessórios pintados), em estilo de desenho animado.
// O desenho é feito numa "casca" esférica à frente da cabeça; as coordenadas abaixo são virtuais
// (já corrigidas da distorção da esfera): centro x=128, olhos em y≈128, boca em y≈188.
import { texMat } from './toon.js?v=20261220d';

export const EYES = [
  ['eyes-round', 'Redondos', '👀'], ['eyes-big', 'Grandes brilhantes', '🥺'], ['eyes-happy', 'Felizes ^^', '😊'], ['eyes-wink', 'Piscar', '😉'],
  ['eyes-sleepy', 'Com sono', '😪'], ['eyes-star', 'Estrelas', '🤩'], ['eyes-heart', 'Corações', '😍'], ['eyes-lash', 'Pestanas', '👁️'],
  ['eyes-cat', 'Gatinho', '🐱'], ['eyes-wow', 'Surpresa', '😮'], ['eyes-brave', 'Determinados', '😤'], ['eyes-cool', 'Confiantes', '😏'],
  ['eyes-dizzy', 'Tonto', '😵‍💫'], ['eyes-anime', 'Anime', '✨'], ['eyes-dot', 'Pontinhos', '•'], ['eyes-sad', 'Cachorrinho', '🥹'],
  ['eyes-side', 'Olhar de lado', '👀'], ['eyes-calm', 'Calmos', '😌'], ['eyes-glow', 'Mágicos', '🔮'], ['eyes-laugh', 'A rir >_<', '😆'],
];
export const MOUTHS = [
  ['mouth-smile', 'Sorriso', '🙂'], ['mouth-grin', 'Sorrisão', '😁'], ['mouth-open', 'Boca aberta', '😃'], ['mouth-tongue', 'Língua de fora', '😛'],
  ['mouth-cat', 'Gatinho :3', '😺'], ['mouth-o', 'Ohh', '😮'], ['mouth-smirk', 'Meio sorriso', '😏'], ['mouth-teeth', 'Dentes', '😬'],
  ['mouth-laugh', 'Gargalhada', '🤣'], ['mouth-small', 'Pequenino', '☺️'], ['mouth-flat', 'Sério', '😐'], ['mouth-kiss', 'Beijinho', '😘'],
  ['mouth-fang', 'Dentinho de vampiro', '🧛'], ['mouth-gap', 'Janela no dente', '😄'], ['mouth-gum', 'Pastilha elástica', '🫧'], ['mouth-wavy', 'Ondulado', '🥴'],
  ['mouth-lips', 'Batom', '💄'], ['mouth-moustache', 'Bigode', '🥸'], ['mouth-pout', 'Amuado', '😗'], ['mouth-yum', 'Hmm que bom', '😋'],
];

const INK = '#2b2440';
function drawEye(g, kind, x, y, s, col, right) {
  g.save(); g.translate(x, y); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.fillStyle = INK;
  const iris = (rx, ry, hl = 1) => {
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fill(); g.lineWidth = 3.5; g.stroke();
    g.fillStyle = col; g.beginPath(); g.ellipse(0, ry * 0.12, rx * 0.78, ry * 0.8, 0, 0, 7); g.fill();
    g.fillStyle = INK; g.beginPath(); g.ellipse(0, ry * 0.18, rx * 0.42, ry * 0.46, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-rx * 0.32, -ry * 0.32, rx * 0.26 * hl, ry * 0.22 * hl, 0, 0, 7); g.fill();
    g.beginPath(); g.arc(rx * 0.3, ry * 0.36, rx * 0.12, 0, 7); g.fill();
  };
  const arc = (up = true, w = 3.4 * s) => { g.lineWidth = w; g.beginPath(); up ? g.arc(0, 8 * s, 15 * s, Math.PI * 1.15, Math.PI * 1.85) : g.arc(0, -6 * s, 15 * s, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); };
  switch (kind) {
    case 'eyes-big': iris(19 * s, 24 * s, 1.3); break;
    case 'eyes-happy': arc(true, 5); break;
    case 'eyes-wink': if (right) { g.lineWidth = 5; g.beginPath(); g.moveTo(-12, 2); g.quadraticCurveTo(0, -8, 12, 2); g.stroke(); } else iris(14, 18); break;
    case 'eyes-sleepy': iris(14, 16); g.fillStyle = '#fff0'; g.fillStyle = INK; g.save(); g.beginPath(); g.rect(-20, -22, 40, 20); g.clip(); g.fillStyle = 'rgba(0,0,0,0)'; g.restore(); g.fillStyle = g.__skin || '#f1c27d'; g.beginPath(); g.ellipse(0, -6, 18, 14, 0, Math.PI, 0); g.fill(); g.lineWidth = 4; g.beginPath(); g.moveTo(-16, -2); g.lineTo(16, -2); g.stroke(); break;
    case 'eyes-star': g.fillStyle = '#ffc107'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 8 : 19; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.lineWidth = 3; g.stroke(); break;
    case 'eyes-heart': g.fillStyle = '#ff3d71'; g.beginPath(); g.moveTo(0, 16); g.bezierCurveTo(-28, -2, -12, -24, 0, -9); g.bezierCurveTo(12, -24, 28, -2, 0, 16); g.fill(); g.lineWidth = 3; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-7, -6, 3.5, 0, 7); g.fill(); break;
    case 'eyes-lash': iris(14, 18); g.lineWidth = 3.5; [[-1, -0.9], [-0.5, -1.15], [0.1, -1.25]].forEach(([dx, dy]) => { const sx = right ? -dx : dx; g.beginPath(); g.moveTo(sx * 12, dy * 14); g.lineTo(sx * 18, dy * 20); g.stroke(); }); break;
    case 'eyes-cat': g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, 15, 18, 0, 0, 7); g.fill(); g.lineWidth = 3.5; g.stroke(); g.fillStyle = INK; g.beginPath(); g.ellipse(0, 0, 4, 14, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-6, -7, 3.5, 0, 7); g.fill(); break;
    case 'eyes-wow': g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill(); g.lineWidth = 3.5; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); break;
    case 'eyes-brave': iris(14, 16); g.lineWidth = 6; g.beginPath(); g.moveTo(right ? 18 : -18, -26); g.lineTo(right ? -14 : 14, -18); g.stroke(); break;
    case 'eyes-cool': iris(15, 16); g.fillStyle = g.__skin || '#f1c27d'; g.beginPath(); g.rect(-20, -20, 40, 15); g.fill(); g.lineWidth = 4.5; g.beginPath(); g.moveTo(-17, -5); g.lineTo(17, -5); g.stroke(); break;
    case 'eyes-dizzy': g.lineWidth = 3.5; g.beginPath(); for (let a = 0; a < 16; a += 0.2) { const r = a * 1.1; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); break;
    case 'eyes-anime': { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 2, 17, 24, 0, 0, 7); g.fill(); const gr = g.createLinearGradient(0, -20, 0, 26); gr.addColorStop(0, INK); gr.addColorStop(0.5, col); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 4, 14, 21, 0, 0, 7); g.fill(); g.lineWidth = 5; g.beginPath(); g.ellipse(0, 2, 17, 24, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-6, -8, 6, 8, 0, 0, 7); g.fill(); g.beginPath(); g.arc(6, 12, 3.5, 0, 7); g.fill(); } break;
    case 'eyes-dot': g.beginPath(); g.ellipse(0, 0, 7, 9, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-2, -3, 2.2, 0, 7); g.fill(); break;
    case 'eyes-sad': iris(17, 21, 1.4); g.lineWidth = 4; g.beginPath(); g.moveTo(right ? -16 : 16, -30); g.lineTo(right ? 14 : -14, -24); g.stroke(); g.fillStyle = 'rgba(120,200,255,.8)'; g.beginPath(); g.ellipse(right ? 12 : -12, 22, 4, 6, 0, 0, 7); g.fill(); break;
    case 'eyes-side': g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 15, 18, 0, 0, 7); g.fill(); g.lineWidth = 3.5; g.stroke(); g.fillStyle = col; g.beginPath(); g.ellipse(7, 2, 8, 12, 0, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(8, 3, 5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(5, -3, 2.5, 0, 7); g.fill(); break;
    case 'eyes-calm': arc(false, 4.5); g.lineWidth = 3; g.beginPath(); g.moveTo(right ? 10 : -10, 10); g.lineTo(right ? 16 : -16, 14); g.stroke(); break;
    case 'eyes-glow': { const gr = g.createRadialGradient(0, 0, 2, 0, 0, 20); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, col); gr.addColorStop(1, INK); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 16, 20, 0, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, r = i % 2 ? 2 : 7; g.lineTo(-4 + Math.cos(a) * r, -7 + Math.sin(a) * r); } g.fill(); } break;
    case 'eyes-laugh': g.lineWidth = 5; g.beginPath(); const d = right ? -1 : 1; g.moveTo(-12 * d, -10); g.lineTo(10 * d, 0); g.lineTo(-12 * d, 10); g.stroke(); break;
    default: iris(14, 18);
  }
  g.restore();
}
function drawMouth(g, kind, x, y) {
  g.save(); g.translate(x, y); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 4.5;
  const openMouth = (w, h, tongue = true) => { g.beginPath(); g.moveTo(-w, -h * 0.25); g.quadraticCurveTo(0, -h * 0.05, w, -h * 0.25); g.quadraticCurveTo(w * 0.8, h, 0, h); g.quadraticCurveTo(-w * 0.8, h, -w, -h * 0.25); g.closePath(); g.fillStyle = '#7a2238'; g.fill(); if (tongue) { g.save(); g.clip(); g.fillStyle = '#ff7a95'; g.beginPath(); g.ellipse(0, h * 0.95, w * 0.6, h * 0.5, 0, 0, 7); g.fill(); g.restore(); } g.stroke(); };
  switch (kind) {
    case 'mouth-grin': openMouth(22, 18, false); g.fillStyle = '#fff'; g.beginPath(); g.rect(-18, -5, 36, 7); g.fill(); break;
    case 'mouth-open': openMouth(16, 18); break;
    case 'mouth-tongue': g.beginPath(); g.arc(0, -10, 16, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); g.fillStyle = '#ff6f8e'; g.beginPath(); g.ellipse(6, 8, 8, 10, 0, 0, Math.PI); g.lineTo(-2, 4); g.lineTo(14, 4); g.fill(); g.lineWidth = 3; g.beginPath(); g.ellipse(6, 8, 8, 10, 0, 0, Math.PI); g.stroke(); break;
    case 'mouth-cat': g.beginPath(); g.arc(-7, 0, 7, 0, Math.PI); g.arc(7, 0, 7, 0, Math.PI); g.stroke(); break;
    case 'mouth-o': g.fillStyle = '#7a2238'; g.beginPath(); g.ellipse(0, 4, 8, 10, 0, 0, 7); g.fill(); g.stroke(); break;
    case 'mouth-smirk': g.beginPath(); g.moveTo(-14, 2); g.quadraticCurveTo(4, 8, 16, -6); g.stroke(); break;
    case 'mouth-teeth': g.fillStyle = '#fff'; g.beginPath(); g.roundRect ? g.roundRect(-20, -6, 40, 16, 6) : g.rect(-20, -6, 40, 16); g.fill(); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.moveTo(-20, 2); g.lineTo(20, 2); [-10, 0, 10].forEach((xx) => { g.moveTo(xx, -6); g.lineTo(xx, 10); }); g.stroke(); break;
    case 'mouth-laugh': openMouth(24, 24); break;
    case 'mouth-small': g.beginPath(); g.arc(0, -4, 8, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); break;
    case 'mouth-flat': g.beginPath(); g.moveTo(-12, 2); g.lineTo(12, 2); g.stroke(); break;
    case 'mouth-kiss': g.lineWidth = 4; g.beginPath(); g.arc(0, -3, 5, -Math.PI / 2, Math.PI / 2); g.arc(0, 7, 5, -Math.PI / 2, Math.PI / 2); g.stroke(); g.fillStyle = '#ff3d71'; g.beginPath(); g.moveTo(24, 2); g.bezierCurveTo(14, -6, 20, -14, 24, -8); g.bezierCurveTo(28, -14, 34, -6, 24, 2); g.fill(); break;
    case 'mouth-fang': g.beginPath(); g.arc(0, -12, 18, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); g.fillStyle = '#fff'; [-8, 8].forEach((xx) => { g.beginPath(); g.moveTo(xx - 4, 3); g.lineTo(xx, 11); g.lineTo(xx + 4, 3); g.closePath(); g.fill(); g.lineWidth = 2; g.stroke(); }); break;
    case 'mouth-gap': openMouth(20, 14, false); g.fillStyle = '#fff'; g.fillRect(-15, -4, 12, 7); g.fillRect(3, -4, 12, 7); break;
    case 'mouth-gum': g.beginPath(); g.arc(0, -8, 10, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); g.fillStyle = 'rgba(255,128,171,.92)'; g.beginPath(); g.arc(0, 12, 18, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-6, 5, 5, 3, -0.5, 0, 7); g.fill(); break;
    case 'mouth-wavy': g.beginPath(); g.moveTo(-18, 2); for (let i = 0; i <= 6; i++) g.lineTo(-18 + i * 6, 2 + (i % 2 ? -4 : 4)); g.stroke(); break;
    case 'mouth-lips': g.fillStyle = '#e53950'; g.beginPath(); g.moveTo(-16, 0); g.quadraticCurveTo(-6, -10, 0, -4); g.quadraticCurveTo(6, -10, 16, 0); g.quadraticCurveTo(0, 16, -16, 0); g.fill(); g.lineWidth = 3; g.stroke(); g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(0, 4, 14, 0); g.stroke(); break;
    case 'mouth-moustache': g.beginPath(); g.arc(0, 0, 10, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); g.fillStyle = '#4e342e'; g.beginPath(); g.moveTo(0, -10); g.bezierCurveTo(-10, -20, -26, -16, -30, -6); g.bezierCurveTo(-22, -10, -12, -6, 0, -4); g.bezierCurveTo(12, -6, 22, -10, 30, -6); g.bezierCurveTo(26, -16, 10, -20, 0, -10); g.fill(); g.lineWidth = 2.5; g.stroke(); break;
    case 'mouth-pout': g.fillStyle = '#ff8fa3'; g.beginPath(); g.ellipse(0, 2, 7, 5, 0, 0, 7); g.fill(); g.lineWidth = 3.5; g.stroke(); break;
    case 'mouth-yum': g.beginPath(); g.arc(0, -10, 16, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); g.fillStyle = '#ff6f8e'; g.beginPath(); g.ellipse(12, 2, 6, 6, -0.6, 0, 7); g.fill(); g.lineWidth = 2.5; g.stroke(); break;
    default: g.beginPath(); g.arc(0, -12, 18, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  }
  g.restore();
}
/** Acessórios pintados na cara (do separador de acessórios). */
function drawFaceAcc(g, acc) {
  switch (acc) {
    case 'acc-blush': g.fillStyle = 'rgba(255,92,138,.45)'; [[-78, 160], [78, 160]].forEach(([x, y]) => { g.beginPath(); g.ellipse(128 + x, y, 17, 11, 0, 0, 7); g.fill(); }); break;
    case 'acc-freckles': g.fillStyle = 'rgba(141,85,36,.7)'; [[-80, 152], [-68, 160], [-88, 162], [-74, 148], [80, 152], [68, 160], [88, 162], [74, 148]].forEach(([x, y]) => { g.beginPath(); g.arc(128 + x, y, 2.6, 0, 7); g.fill(); }); break;
    case 'acc-whiskers': g.strokeStyle = '#2b2440'; g.lineWidth = 3; g.lineCap = 'round'; [-1, 1].forEach((s) => [-8, 2, 12].forEach((dy) => { g.beginPath(); g.moveTo(128 + s * 50, 165 + dy * 0.5); g.lineTo(128 + s * 100, 160 + dy); g.stroke(); })); g.fillStyle = '#2b2440'; g.beginPath(); g.ellipse(128, 165, 7, 5, 0, 0, 7); g.fill(); break;
    case 'acc-bandaid': g.save(); g.translate(205, 160); g.rotate(-0.5); g.fillStyle = '#f5c99a'; g.fillRect(-20, -7, 40, 14); g.fillStyle = '#e0a370'; g.fillRect(-7, -7, 14, 14); g.strokeStyle = '#2b2440'; g.lineWidth = 2; g.strokeRect(-20, -7, 40, 14); g.restore(); break;
    case 'acc-stickers': [[-82, 165, '#ffd600'], [86, 162, '#ff4081'], [70, 92, '#40c4ff']].forEach(([x, y, c]) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.5 : 9; g.lineTo(128 + x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); }); break;
    case 'acc-butterfly': { const cx = 128; [[-1, '#ba68c8'], [1, '#4fc3f7']].forEach(([s, c]) => { g.fillStyle = c; g.globalAlpha = 0.85; g.beginPath(); g.ellipse(cx + s * 58, 108, 28, 20, s * 0.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx + s * 46, 140, 18, 14, -s * 0.4, 0, 7); g.fill(); g.globalAlpha = 1; }); } break;
    case 'acc-clown': g.fillStyle = '#ff1744'; g.beginPath(); g.arc(128, 158, 13, 0, 7); g.fill(); g.strokeStyle = '#2b2440'; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(124, 153, 4, 0, 7); g.fill(); break;
  }
}

export function faceMaterial(eyes, mouth, eyeColor, skin, acc) {
  return texMat(`face5:${eyes}:${mouth}:${eyeColor}:${skin}:${acc}`, 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.save(); g.translate(128, 0); g.scale(0.7, 1); g.translate(-128, 0); g.__skin = skin; // corrigir a distorção horizontal da esfera
    if (acc === 'acc-butterfly') drawFaceAcc(g, acc);
    const E = (x, right) => { g.save(); g.translate(x, 124); g.scale(2.05, 2.05); drawEye(g, eyes, 0, 0, 1, eyeColor, right); g.restore(); };
    E(128 - 66, false); E(128 + 66, true);
    g.save(); g.translate(128, 196); g.scale(1.45, 1.45); drawMouth(g, mouth, 0, 0); g.restore();
    if (acc && acc !== 'acc-butterfly') drawFaceAcc(g, acc);
    g.restore();
  }, true, true);
}
export const FACE_ACCS = ['acc-blush', 'acc-freckles', 'acc-whiskers', 'acc-bandaid', 'acc-stickers', 'acc-butterfly', 'acc-clown'];
