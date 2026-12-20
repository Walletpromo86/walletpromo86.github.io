// Objetos da mochila (brinquedos e ferramentas) escondidos pelos mundos — modelos em estilo desenho animado.
import * as THREE from 'three';
import { sph, cap, cone, cyl, tor, box, tube, shape, starShape, heartShape, glow, toon, texMat, paint, inkAll, bake } from './toon.js?v=20261220g';

/** use: ação ao tocar no botão · passive: poder enquanto se segura · mount: 'feet' fica debaixo dos pés */
export const GEAR = [
  { id: 'g-sword', name: 'Espada de espuma', icon: '⚔️', use: 'melee', tip: 'Dá uma espadeirada de espuma (não magoa!)', where: 'lobby', hint: '⛲ Praça — lá em cima, na fonte' },
  { id: 'g-water', name: 'Pistola de água', icon: '💦', use: 'water', tip: 'Molha os outros jogadores', where: 'lobby', hint: '🏬 Centro Comercial — piso do parkour' },
  { id: 'g-speed', name: 'Bobina de velocidade', icon: '🌀', passive: 'speed', tip: 'Corres muito mais depressa', where: 'lobby', hint: '⛲ Praça — escondida atrás do palco' },
  { id: 'g-umbrella', name: 'Guarda-chuva', icon: '☂️', passive: 'umbrella', tip: 'Segura o salto no ar para descer devagar', where: 'lobby', hint: '🏬 Centro Comercial — no cinema' },
  { id: 'g-carpet', name: 'Tapete mágico', icon: '🧞', passive: 'carpet', mount: 'feet', tip: 'Voa sempre que seguras o salto!', where: 'lobby', hint: '☁️ Parque do Céu — na Ilha das Nuvens' },
  { id: 'g-bubble', name: 'Bazuca de bolhas', icon: '🫧', use: 'bubble', tip: 'As bolhas levam os jogadores pelo ar', where: 'obby', hint: '🔥 Obby da Lava — no andar 2' },
  { id: 'g-gravity', name: 'Bobina de gravidade', icon: '🪐', passive: 'gravity', tip: 'Saltas altíssimo, como na lua', where: 'obby', hint: '🔥 Obby da Lava — na meta, lá no alto' },
  { id: 'g-wand', name: 'Varinha mágica', icon: '🪄', use: 'wand', tip: 'Põe os outros pequeninos durante uns segundos', where: 'tower', hint: '🌈 Torre Arco-Íris — na nuvem do topo' },
  { id: 'g-hover', name: 'Prancha voadora', icon: '🛹', passive: 'hover', mount: 'feet', tip: 'Andas mais depressa e planas', where: 'race', hint: '🏁 Grande Corrida — na pista de cima' },
  { id: 'g-binoc', name: 'Binóculos', icon: '🔭', use: 'zoom', tip: 'Vê ao longe (toca outra vez para voltar)', where: 'hide', hint: '🙈 Esconde-Esconde — na torre de vigia' },
  { id: 'g-snow', name: 'Bolas de neve', icon: '❄️', use: 'snow', tip: 'Atira bolas de neve', where: 'hide', hint: '🙈 Esconde-Esconde — na casa da árvore' },
  { id: 'g-block', name: 'Bloco mágico', icon: '🧊', use: 'block', tip: 'Cria uma plataforma onde estás (dura uns segundos)', where: 'build', hint: '🧱 Construção — num canto do mapa' },
  { id: 'g-magnet', name: 'Íman de moedas', icon: '🧲', passive: 'magnet', tip: 'As moedas vêm ter contigo', where: 'city', hint: '🏙️ Cidade — na Ilha do Céu' },
  { id: 'g-camera', name: 'Máquina fotográfica', icon: '📸', use: 'photo', tip: 'Tira uma foto (e todos fazem pose!)', where: 'city', hint: '🏙️ Cidade — num dos parques' },
  { id: 'g-tramp', name: 'Trampolim de bolso', icon: '🟣', use: 'tramp', tip: 'Põe um trampolim à tua frente', where: 'city', hint: '🏙️ Cidade — no telhado de um prédio' },
  { id: 'g-hammer', name: 'Martelo de brinquedo', icon: '🔨', use: 'hammer', tip: 'Boing! Achata os outros por uns segundos', where: 'giant', hint: '🌋 Obby Gigante — a meio do caminho' },
  { id: 'g-teleport', name: 'Varinha de teletransporte', icon: '✨', use: 'teleport', tip: 'Vai ter com a família (ou volta ao último ponto)', where: 'giant', hint: '🌋 Obby Gigante — na meta' },
  { id: 'g-spring', name: 'Botas de mola', icon: '🦘', passive: 'spring', mount: 'feet', tip: 'Molas nos pés: saltas muito mais alto!', where: 'floors', hint: '🏢 Torre dos Pisos — no piso 4' },
  { id: 'g-confetti', name: 'Canhão de confetis', icon: '🎉', use: 'confetti', tip: 'Festa! Toda a gente festeja', where: 'floors', hint: '🏢 Torre dos Pisos — no piso 7' },
  { id: 'g-balloon', name: 'Balão de hélio', icon: '🎈', passive: 'balloon', tip: 'Saltas mais alto e desces devagarinho', where: 'floors', hint: '🏢 Torre dos Pisos — no telhado' },
];
export const gearItem = (id) => GEAR.find((g) => g.id === id);

/** Modelo 3D do objeto. Para objetos de mão, aponta para +Y (a mão roda-o para a frente). */
export function buildGearModel(id, { ink = true, merge = true } = {}) {
  const g = new THREE.Group();
  switch (id) {
    case 'g-sword': cap(g, 0.07, 0.75, '#4fc3f7', 0, 0.62, 0); box(g, 0.34, 0.07, 0.12, '#ffca28', 0, 0.2, 0, 0.03); cap(g, 0.05, 0.12, '#7e57c2', 0, 0.05, 0); sph(g, 0.06, 0.06, 0.06, '#ffca28', 0, -0.07, 0); break;
    case 'g-water': { box(g, 0.14, 0.5, 0.18, '#29b6f6', 0, 0.3, 0, 0.06); cap(g, 0.04, 0.14, '#ffca28', 0, 0.62, 0); box(g, 0.1, 0.12, 0.2, '#29b6f6', 0, 0.05, -0.12, 0.04); sph(g, 0.12, 0.12, 0.12, '#ff7043', 0, 0.35, 0.16); } break;
    case 'g-bubble': { cyl(g, 0.12, 0.16, 0.6, '#ec407a', 0, 0.35, 0); tor(g, 0.15, 0.03, '#fff176', 0, 0.66, 0).rotation.x = Math.PI / 2; const b = sph(g, 0.14, 0.14, 0.14, toon('#b3e5fc', { transparent: true, opacity: 0.6 }), 0.12, 0.85, 0, 0.006); box(g, 0.08, 0.16, 0.14, '#7b1fa2', 0, 0.1, -0.12, 0.03); } break;
    case 'g-snow': sph(g, 0.17, 0.17, 0.17, '#fafafa', 0, 0.12, 0); break;
    case 'g-hammer': cap(g, 0.04, 0.55, '#8d6e63', 0, 0.3, 0); { const h = cyl(g, 0.15, 0.15, 0.36, '#e53935', 0, 0.68, 0); h.rotation.z = Math.PI / 2; [-1, 1].forEach((s) => { const c = cyl(g, 0.155, 0.155, 0.05, '#fdd835', s * 0.17, 0.68, 0); c.rotation.z = Math.PI / 2; }); } break;
    case 'g-wand': cyl(g, 0.025, 0.035, 0.6, '#5d4037', 0, 0.3, 0); { const s = shape(g, starShape(0.14), '#ffd600', 0.03, 0.02); s.position.y = 0.72; } break;
    case 'g-teleport': cyl(g, 0.025, 0.035, 0.6, '#311b92', 0, 0.3, 0); sph(g, 0.1, 0.1, 0.1, glow('#e040fb'), 0, 0.68, 0, 0.012); tor(g, 0.16, 0.015, '#ce93d8', 0, 0.68, 0, 0.004); break;
    case 'g-confetti': cyl(g, 0.16, 0.1, 0.55, '#ab47bc', 0, 0.3, 0); tor(g, 0.16, 0.03, '#ffd600', 0, 0.58, 0, 0.006).rotation.x = Math.PI / 2; ['#e53935', '#43a047', '#1e88e5', '#ffd600'].forEach((c, i) => box(g, 0.05, 0.05, 0.02, c, Math.cos(i * 1.6) * 0.1, 0.66 + i * 0.03, Math.sin(i * 1.6) * 0.1, 0.01, 0)); break;
    case 'g-camera': box(g, 0.36, 0.24, 0.16, '#424242', 0, 0.2, 0, 0.05); cyl(g, 0.08, 0.08, 0.12, '#90a4ae', 0, 0.2, 0.12).rotation.x = Math.PI / 2; box(g, 0.08, 0.05, 0.05, '#fafafa', 0.11, 0.35, 0, 0.02); break;
    case 'g-binoc': [-1, 1].forEach((s) => { const c = cyl(g, 0.07, 0.07, 0.24, '#37474f', s * 0.09, 0.2, 0); }); box(g, 0.1, 0.06, 0.06, '#263238', 0, 0.2, 0, 0.02); break;
    case 'g-speed': for (let i = 0; i < 4; i++) tor(g, 0.13, 0.03, i % 2 ? '#29b6f6' : '#1565c0', 0, 0.12 + i * 0.08, 0, 0.006).rotation.x = Math.PI / 2; cap(g, 0.03, 0.15, '#90a4ae', 0, -0.02, 0); break;
    case 'g-gravity': for (let i = 0; i < 4; i++) tor(g, 0.13, 0.03, i % 2 ? '#ab47bc' : '#6a1b9a', 0, 0.12 + i * 0.08, 0, 0.006).rotation.x = Math.PI / 2; cap(g, 0.03, 0.15, '#90a4ae', 0, -0.02, 0); break;
    case 'g-spring': [-0.165, 0.165].forEach((x) => { for (let i = 0; i < 4; i++) tor(g, 0.09, 0.022, '#ffca28', x, -0.08 + i * 0.045, 0.03, 0.005).rotation.x = Math.PI / 2; cyl(g, 0.13, 0.13, 0.03, '#e53935', x, -0.11, 0.03, 16); }); break;
    case 'g-umbrella': cap(g, 0.02, 0.7, '#5d4037', 0, 0.35, 0); { const c = cone(g, 0.5, 0.25, '#e53935', 0, 0.78, 0, 8); } sph(g, 0.03, 0.03, 0.03, '#ffd600', 0, 0.93, 0); break;
    case 'g-balloon': tube(g, [[0, 0, 0], [0.02, 0.4, 0], [-0.02, 0.8, 0]], 0.006, '#eeeeee', 0, false); sph(g, 0.28, 0.33, 0.28, '#ff4081', 0, 1.1, 0); cone(g, 0.05, 0.07, '#ff4081', 0, 0.76, 0); break;
    case 'g-magnet': { const t = tor(g, 0.17, 0.06, '#e53935', 0, 0.35, 0, 0.012, Math.PI); [-1, 1].forEach((s) => { cyl(g, 0.06, 0.06, 0.12, '#cfd8dc', s * 0.17, 0.29, 0); }); } break;
    case 'g-tramp': box(g, 0.42, 0.34, 0.42, '#7e57c2', 0, 0.2, 0, 0.06); box(g, 0.44, 0.06, 0.44, '#ff4081', 0, 0.4, 0, 0.02); break;
    case 'g-block': box(g, 0.36, 0.36, 0.36, toon('#80deea', { transparent: true, opacity: 0.85 }), 0, 0.2, 0, 0.06); break;
    case 'g-hover': { box(g, 0.62, 0.08, 1.3, '#26c6da', 0, 0.06, 0, 0.04); [-0.4, 0.4].forEach((z) => sph(g, 0.12, 0.04, 0.12, glow('#80deea'), 0, -0.01, z, 0)); } break;
    case 'g-carpet': { const m = texMat('carpet', 64, 64, (gg, w, h) => { paint(gg, w, h, 'vstripes', '#8e24aa', '#ffd54f'); gg.strokeStyle = '#ffd54f'; gg.lineWidth = 6; gg.strokeRect(3, 3, w - 6, h - 6); }); box(g, 1.1, 0.06, 1.6, m, 0, 0.05, 0, 0.03); [[-0.5, -0.8], [0.5, -0.8], [-0.5, 0.8], [0.5, 0.8]].forEach(([x, z]) => sph(g, 0.04, 0.06, 0.04, '#ffd54f', x, 0.0, z, 0)); } break;
  }
  if (ink) inkAll(g); if (merge) bake(g);
  return g;
}
