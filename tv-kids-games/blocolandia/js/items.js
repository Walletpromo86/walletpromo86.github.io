// Catálogo de itens do avatar — todos desenhados de raiz para a Blocolândia.
import { EYES, MOUTHS } from './face.js?v=20261220j';

export const SKINS = ['#ffe3c8', '#ffdbac', '#f6c99b', '#f1c27d', '#e0ac69', '#c68642', '#a86b3c', '#8d5524', '#6b4226', '#4e2f1a', '#fff1e6', '#f3d2c1'];
export const HAIR_COLORS = ['#2b1d0e', '#5a3825', '#8b5a2b', '#a0522d', '#d2a15c', '#f2d27a', '#fff3b0', '#d84315', '#ff8a65', '#111111', '#e91e63', '#f8bbd0', '#ba68c8', '#7e57c2', '#29b6f6', '#26a69a', '#b0bec5', '#fafafa'];
export const CLOTH = ['#e53935', '#ff5c8a', '#d81b60', '#ab47bc', '#7e57c2', '#3f51b5', '#1e88e5', '#4fc3f7', '#00acc1', '#26a69a', '#43a047', '#9ccc65', '#fdd835', '#ffb74d', '#fb8c00', '#a1887f', '#6d4c41', '#90a4ae', '#546e7a', '#212121', '#fafafa', '#f8bbd0', '#b3e5fc', '#c5e1a5'];
export const EYE_COLORS = ['#5d4037', '#3e2723', '#1e88e5', '#4fc3f7', '#43a047', '#8bc34a', '#9c27b0', '#e91e63', '#ff9800', '#607d8b', '#212121', '#26c6da'];

const L = (slot, list, prices, tab) => list.map(([id, name, icon], i) => ({ id, slot, name, icon, price: prices[i] ?? 50, ...(tab ? { tab } : {}) }));

export const ITEMS = [
  ...L('eyes', EYES, [0, 0, 0, 20, 20, 60, 60, 30, 50, 20, 30, 40, 50, 90, 0, 40, 30, 30, 120, 40]),
  ...L('mouth', MOUTHS, [0, 0, 0, 20, 30, 20, 30, 30, 40, 0, 10, 40, 60, 40, 70, 30, 50, 80, 30, 40]),
  ...L('hair', [
    ['hair-none', 'Careca', '⚪'], ['hair-short', 'Curto', '💇'], ['hair-long', 'Comprido', '👱‍♀️'], ['hair-spiky', 'Espetado', '⚡'],
    ['hair-fringe', 'Franja', '💁'], ['hair-pony', 'Rabo de cavalo', '🎀'], ['hair-pigtails', 'Dois rabinhos', '👧'], ['hair-buns', 'Dois puxos', '🐼'],
    ['hair-curly', 'Encaracolado', '🌀'], ['hair-mohawk', 'Crista', '🦔'], ['hair-topknot', 'Carrapito alto', '🍡'], ['hair-bob', 'Pelos ombros', '💁‍♀️'],
    ['hair-curtain', 'Franja em cortina', '🎤'], ['hair-twoblock', 'Corte two-block', '🕺'], ['hair-longstraight', 'Liso com franja', '💃'], ['hair-wavy', 'Ondulado comprido', '🌊'],
    ['hair-highpony', 'Rabo de cavalo alto', '🎀'], ['hair-wolf', 'Corte em camadas', '🐺'], ['hair-afro', 'Afro', '🌳'], ['hair-braids', 'Tranças compridas', '🧶'],
    ['hair-pixie', 'Curtinho', '✂️'], ['hair-swoop', 'Franja de lado', '💫'], ['hair-sidebraid', 'Trança de lado', '🌾'], ['hair-messybun', 'Puxo despenteado', '🧺'],
    ['hair-ringlets', 'Caracóis de princesa', '👸'],
  ], [0, 0, 0, 30, 30, 40, 50, 50, 60, 70, 55, 45, 80, 80, 70, 90, 75, 85, 70, 80, 40, 60, 90, 70, 150]),
  ...L('hat', [
    ['hat-none', 'Nenhum', '⚪'], ['hat-cap', 'Boné', '🧢'], ['hat-capback', 'Boné ao contrário', '🔄'], ['hat-beanie', 'Gorro', '🧶'],
    ['hat-bow', 'Laço', '🎀'], ['hat-cat', 'Orelhas de gato', '🐱'], ['hat-bunny', 'Orelhas de coelho', '🐰'], ['hat-tophat', 'Cartola', '🎩'],
    ['hat-viking', 'Capacete com chifres', '⚔️'], ['hat-crown', 'Coroa', '👑'], ['hat-halo', 'Auréola', '😇'], ['hat-pirate', 'Chapéu de pirata', '🏴‍☠️'],
    ['hat-witch', 'Chapéu de bruxa', '🧙'], ['hat-tiara', 'Tiara', '💎'], ['hat-phones', 'Auscultadores', '🎧'], ['hat-astro', 'Capacete de astronauta', '👩‍🚀'],
    ['hat-party', 'Chapéu de festa', '🥳'], ['hat-flowers', 'Coroa de flores', '🌸'], ['hat-beret', 'Boina', '🎨'], ['hat-cowboy', 'Chapéu de cowboy', '🤠'],
    ['hat-chef', 'Chapéu de chef', '👨‍🍳'], ['hat-santa', 'Gorro de Natal', '🎅'], ['hat-bear', 'Orelhas de urso', '🐻'], ['hat-headband', 'Fita de cabelo', '🎗️'],
    ['hat-unicorn', 'Chifre de unicórnio', '🦄'],
  ], [0, 0, 25, 30, 30, 45, 45, 60, 80, 150, 200, 90, 90, 120, 70, 250, 40, 70, 45, 90, 60, 50, 45, 20, 180]),
  ...L('glasses', [
    ['glasses-none', 'Nenhum', '⚪'], ['glasses-round', 'Óculos redondos', '👓'], ['glasses-sun', 'Óculos de sol', '🕶️'], ['glasses-star', 'Óculos estrela', '⭐'],
    ['glasses-heart', 'Óculos coração', '💖'], ['glasses-vr', 'Realidade virtual', '🥽'], ['glasses-mask', 'Máscara de herói', '🦸‍♀️'], ['glasses-square', 'Óculos quadrados', '🤓'],
    ['glasses-cateye', 'Óculos gatinho', '😼'], ['glasses-ski', 'Óculos de neve', '⛷️'], ['glasses-monocle', 'Monóculo', '🧐'], ['glasses-3d', 'Óculos 3D', '🎬'],
    ['acc-blush', 'Bochechas rosadas', '😊'], ['acc-freckles', 'Sardas', '🟤'], ['acc-whiskers', 'Bigodes de gato', '🐈'], ['acc-bandaid', 'Penso', '🩹'],
    ['acc-stickers', 'Autocolantes', '✨'], ['acc-butterfly', 'Pintura borboleta', '🦋'], ['acc-clown', 'Nariz de palhaço', '🔴'], ['glasses-earrings', 'Brincos', '💎'],
  ], [0, 25, 40, 60, 60, 110, 70, 30, 50, 70, 80, 50, 15, 15, 40, 10, 30, 90, 40, 60]),
  ...L('top', [
    ['top-tee', 'T-shirt', '👕'], ['top-long', 'Manga comprida', '🥼'], ['top-tank', 'Alças', '🎽'], ['top-hoodie', 'Camisola com capuz', '🧥'],
    ['top-sweater', 'Camisola de malha', '🧶'], ['top-jacket', 'Casaco de ganga', '🧥'], ['top-polo', 'Pólo', '👔'], ['top-crop', 'Top curto', '👚'],
    ['top-puffer', 'Casaco de penas', '🧣'], ['top-jersey', 'Camisola de futebol', '⚽'], ['top-raincoat', 'Impermeável', '☔'], ['top-cardigan', 'Casaco de botões', '🧥'],
    ['top-kimono', 'Quimono', '🥋'], ['top-tux', 'Smoking', '🤵'], ['top-astro', 'Fato de astronauta', '👩‍🚀'], ['top-hero', 'Super-herói', '🦸'],
    ['top-princess', 'Mangas de princesa', '👸'], ['top-sailor', 'Marinheiro', '⚓'], ['top-labcoat', 'Bata de cientista', '🧪'], ['top-bomber', 'Blusão', '✈️'],
  ], [0, 0, 0, 60, 40, 80, 30, 30, 90, 50, 60, 50, 90, 120, 200, 150, 140, 70, 80, 90]),
  ...L('pattern', [
    ['pat-plain', 'Lisa', '⬜'], ['pat-stripes', 'Riscas', '〰️'], ['pat-star', 'Estrela', '⭐'], ['pat-heart', 'Coração', '❤️'],
    ['pat-bolt', 'Raio', '⚡'], ['pat-smile', 'Carinha', '😊'], ['pat-number', 'Número 10', '🔟'], ['pat-rainbow', 'Arco-íris', '🌈'],
    ['pat-check', 'Xadrez', '🏁'], ['pat-flowers', 'Flores', '🌸'], ['pat-camo', 'Camuflado', '🌿'], ['pat-galaxy', 'Galáxia', '🌌'],
    ['pat-dino', 'Dinossauro', '🦖'], ['pat-catface', 'Gatinho', '🐱'], ['pat-rocket', 'Foguetão', '🚀'], ['pat-unicorn', 'Unicórnio', '🦄'],
    ['pat-music', 'Música', '🎵'], ['pat-planet', 'Planeta', '🪐'], ['pat-paw', 'Patinha', '🐾'], ['pat-strawberry', 'Morango', '🍓'],
  ], [0, 20, 30, 30, 40, 40, 50, 70, 45, 55, 55, 90, 70, 60, 60, 90, 50, 60, 40, 50]),
  ...L('bottom', [
    ['pants-jeans', 'Calças de ganga', '👖'], ['pants-joggers', 'Calças de fato de treino', '🏃'], ['pants-shorts', 'Calções', '🩳'], ['pants-cargo', 'Calças com bolsos', '🎒'],
    ['pants-leggings', 'Leggings', '🧘'], ['pants-flare', 'Calças à boca de sino', '🕺'], ['pants-overalls', 'Jardineiras', '👩‍🌾'], ['pants-capri', 'Corsário', '⛵'],
    ['pants-ripped', 'Ganga rasgada', '🤘'], ['pants-sport', 'Calções de desporto', '⚽'], ['pants-pajama', 'Calças de pijama', '🌙'], ['pants-camo', 'Camufladas', '🌿'],
    ['pants-rainbow', 'Leggings arco-íris', '🌈'], ['pants-check', 'Calças aos quadrados', '🏁'], ['pants-track', 'Fato de treino com riscas', '🥇'], ['pants-hawaii', 'Bermudas havaianas', '🌺'],
    ['pants-glitter', 'Leggings brilhantes', '✨'], ['pants-dungshort', 'Jardineiras curtas', '🍓'], ['pants-ski', 'Calças de neve', '🏂'], ['pants-tiger', 'Tigresa', '🐯'],
  ], [0, 0, 0, 40, 20, 60, 70, 30, 50, 30, 40, 50, 70, 45, 50, 50, 80, 60, 80, 70], 'pants'),
  ...L('bottom', [
    ['skirt-mini', 'Saia curta', '👗'], ['skirt-midi', 'Saia pelo joelho', '👗'], ['skirt-long', 'Saia comprida', '👘'], ['skirt-tutu', 'Tutu de bailarina', '🩰'],
    ['skirt-pleated', 'Saia plissada', '🎐'], ['skirt-denim', 'Saia de ganga', '👖'], ['skirt-plaid', 'Saia escocesa', '🏴'], ['skirt-polka', 'Saia às bolinhas', '🔴'],
    ['skirt-flowers', 'Saia de flores', '🌼'], ['skirt-ruffle', 'Saia de folhos', '🎀'], ['skirt-balloon', 'Saia balão', '🎈'], ['skirt-mermaid', 'Saia de sereia', '🧜‍♀️'],
    ['skirt-rainbowtutu', 'Tutu arco-íris', '🌈'], ['skirt-princess', 'Saia de princesa', '👸'], ['skirt-tennis', 'Saia de ténis', '🎾'], ['skirt-wrap', 'Saia traçada', '🌀'],
    ['skirt-stars', 'Saia de estrelas', '⭐'], ['skirt-tiered', 'Saia de camadas', '🍰'], ['skirt-hearts', 'Saia de corações', '💕'], ['skirt-cheer', 'Saia de claque', '📣'],
  ], [0, 0, 30, 60, 40, 40, 45, 40, 50, 60, 50, 120, 90, 150, 35, 40, 60, 70, 50, 45], 'skirts'),
  ...L('shoes', [
    ['shoes-sneakers', 'Ténis', '👟'], ['shoes-boots', 'Botas', '🥾'], ['shoes-rain', 'Galochas', '☔'], ['shoes-sandals', 'Sandálias', '🩴'],
    ['shoes-flats', 'Sabrinas', '🥿'], ['shoes-hightops', 'Ténis de cano alto', '🏀'], ['shoes-bunny', 'Pantufas de coelho', '🐰'], ['shoes-light', 'Ténis com luzes', '💡'],
    ['shoes-clogs', 'Socas', '🐊'], ['shoes-cowboy', 'Botas de cowboy', '🤠'], ['shoes-snow', 'Botas de neve', '❄️'], ['shoes-skates', 'Patins', '🛼'],
    ['shoes-flipflops', 'Chinelos', '🩴'], ['shoes-maryjane', 'Sapatos de fivela', '👞'], ['shoes-cleats', 'Chuteiras', '⚽'], ['shoes-platform', 'Plataformas', '👠'],
    ['shoes-ballet', 'Sapatilhas de ballet', '🩰'], ['shoes-astro', 'Botas de astronauta', '🚀'], ['shoes-frog', 'Pantufas de sapo', '🐸'], ['shoes-socks', 'Meias às riscas', '🧦'],
  ], [0, 0, 30, 20, 20, 40, 60, 90, 30, 70, 50, 150, 10, 40, 40, 60, 50, 120, 60, 20]),
  ...L('back', [
    ['back-none', 'Nada', '⚪'], ['back-bag', 'Mochila', '🎒'], ['back-cape', 'Capa', '🦸'], ['back-angel', 'Asas de anjo', '🪽'],
    ['back-fairy', 'Asas de fada', '🧚'], ['back-jet', 'Mochila foguete', '🚀'], ['back-guitar', 'Guitarra', '🎸'], ['back-dragon', 'Asas de dragão', '🐉'],
    ['back-balloon', 'Balão', '🎈'], ['back-skate', 'Skate', '🛹'], ['back-butterfly', 'Asas de borboleta', '🦋'], ['back-bat', 'Asas de morcego', '🦇'],
    ['back-bee', 'Asas de abelha', '🐝'], ['back-teddy', 'Mochila de ursinho', '🧸'], ['back-shell', 'Carapaça de tartaruga', '🐢'], ['back-phoenix', 'Asas de fogo', '🔥'],
    ['back-rainbow', 'Arco-íris', '🌈'], ['back-surf', 'Prancha de surf', '🏄'], ['back-cattail', 'Cauda de gato', '🐈'], ['back-foxtail', 'Cauda de raposa', '🦊'],
    ['back-mermaid', 'Cauda de sereia', '🧜‍♀️'],
  ], [0, 40, 80, 150, 150, 250, 120, 220, 50, 90, 160, 150, 120, 90, 110, 300, 200, 100, 70, 90, 180]),
  ...L('pet', [
    ['pet-none', 'Nenhum', '⚪'], ['pet-dog', 'Cãozinho', '🐶'], ['pet-cat', 'Gatinho', '🐱'], ['pet-chick', 'Pintainho', '🐥'],
    ['pet-panda', 'Panda', '🐼'], ['pet-unicorn', 'Unicórnio', '🦄'], ['pet-dragon', 'Dragão bebé', '🐲'], ['pet-fox', 'Raposa', '🦊'],
    ['pet-penguin', 'Pinguim', '🐧'], ['pet-bunny', 'Coelhinho', '🐰'], ['pet-bear', 'Ursinho', '🧸'], ['pet-pig', 'Porquinho', '🐷'],
    ['pet-frog', 'Sapo', '🐸'], ['pet-owl', 'Mocho', '🦉'], ['pet-koala', 'Coala', '🐨'], ['pet-hamster', 'Hamster', '🐹'],
    ['pet-turtle', 'Tartaruga', '🐢'], ['pet-axolotl', 'Axolote', '🦎'], ['pet-sheep', 'Ovelha', '🐑'], ['pet-lion', 'Leãozinho', '🦁'],
    ['pet-ladybug', 'Joaninha', '🐞'],
  ], [0, 100, 100, 80, 200, 300, 350, 150, 150, 100, 120, 90, 80, 140, 160, 70, 90, 220, 110, 250, 60]),
  ...L('petHat', [
    ['pethat-none', 'Nenhum', '⚪'], ['pethat-bow', 'Laço', '🎀'], ['pethat-party', 'Chapéu de festa', '🥳'], ['pethat-crown', 'Coroa', '👑'],
    ['pethat-scarf', 'Cachecol', '🧣'], ['pethat-shades', 'Óculos de sol', '🕶️'], ['pethat-flower', 'Flor', '🌼'], ['pethat-tophat', 'Cartola', '🎩'],
    ['pethat-cap', 'Boné', '🧢'], ['pethat-halo', 'Auréola', '😇'], ['pethat-beanie', 'Gorro', '🧶'], ['pethat-bandana', 'Bandana', '🟥'],
    ['pethat-bell', 'Coleira com sino', '🔔'], ['pethat-wings', 'Asinhas', '🪽'], ['pethat-tiara', 'Tiara', '💎'], ['pethat-santa', 'Gorro de Natal', '🎅'],
    ['pethat-phones', 'Auscultadores', '🎧'], ['pethat-chef', 'Chapéu de chef', '👨‍🍳'], ['pethat-witch', 'Chapéu de bruxa', '🧙'], ['pethat-propeller', 'Boné com hélice', '🚁'],
  ], [0, 25, 30, 80, 35, 45, 25, 50, 30, 90, 30, 25, 40, 100, 70, 40, 50, 40, 50, 60]),
];

export const OUTFIT_ITEMS = L('outfit', [
  ['outfit-none', 'Sem fato (as minhas peças)', '⚪'], ['outfit-princess', 'Princesa', '👸'], ['outfit-icequeen', 'Rainha do gelo', '❄️'], ['outfit-queen', 'Rainha', '👑'],
  ['outfit-king', 'Rei', '🤴'], ['outfit-ballerina', 'Bailarina', '🩰'], ['outfit-popstar', 'Estrela pop', '🎤'], ['outfit-artist', 'Pintora artista', '🎨'],
  ['outfit-rockstar', 'Estrela rock', '🎸'], ['outfit-doctor', 'Médica', '🩺'], ['outfit-firefighter', 'Bombeira', '🚒'], ['outfit-police', 'Polícia', '👮'],
  ['outfit-chef', 'Cozinheira chef', '👩‍🍳'], ['outfit-astronaut', 'Astronauta', '👩‍🚀'], ['outfit-knight', 'Cavaleira', '🛡️'], ['outfit-wizard', 'Feiticeira', '🧙‍♀️'],
  ['outfit-fairy', 'Fada', '🧚'], ['outfit-mermaid', 'Sereia', '🧜‍♀️'], ['outfit-dino', 'Pijama de dinossauro', '🦖'], ['outfit-unicorn', 'Pijama de unicórnio', '🦄'],
  ['outfit-hero', 'Super-heroína', '🦸‍♀️'], ['outfit-cowgirl', 'Cowgirl', '🤠'], ['outfit-ninja', 'Ninja', '🥷'],
], [0, 250, 400, 450, 300, 200, 300, 200, 250, 200, 250, 200, 200, 400, 350, 300, 300, 350, 250, 250, 350, 200, 200]);
ITEMS.push(...OUTFIT_ITEMS);

export const SLOTS = [
  { slot: 'outfit', name: 'Fatos', icon: '👗' },
  { slot: 'skin', name: 'Pele', icon: '🖐️', colors: SKINS },
  { slot: 'eyes', name: 'Olhos', icon: '👀', colors: EYE_COLORS, colorKey: 'eyeColor' },
  { slot: 'mouth', name: 'Boca', icon: '👄' },
  { slot: 'hair', name: 'Cabelo', icon: '💇', colors: HAIR_COLORS, colorKey: 'hairColor' },
  { slot: 'hat', name: 'Chapéu', icon: '🧢', colors: CLOTH, colorKey: 'hatColor' },
  { slot: 'glasses', name: 'Acessórios', icon: '👓' },
  { slot: 'top', name: 'Camisola', icon: '👕', colors: CLOTH, colorKey: 'shirt' },
  { slot: 'pattern', name: 'Estampa', icon: '⭐' },
  { slot: 'bottom', tab: 'pants', name: 'Calças', icon: '👖', colors: CLOTH, colorKey: 'pants' },
  { slot: 'bottom', tab: 'skirts', name: 'Saias', icon: '👗', colors: CLOTH, colorKey: 'pants' },
  { slot: 'shoes', name: 'Sapatos', icon: '👟', colors: CLOTH, colorKey: 'shoeColor' },
  { slot: 'back', name: 'Costas', icon: '🎒' },
  { slot: 'pet', name: 'Animal', icon: '🐶' },
  { slot: 'petHat', name: 'Do animal', icon: '🎀' },
];

export const DEFAULT_AVATAR = {
  skin: SKINS[1], eyes: 'eyes-round', eyeColor: EYE_COLORS[0], mouth: 'mouth-smile', hair: 'hair-long', hairColor: HAIR_COLORS[1],
  hat: 'hat-none', hatColor: CLOTH[6], glasses: 'glasses-none', top: 'top-tee', shirt: CLOTH[1], pattern: 'pat-heart',
  bottom: 'pants-jeans', pants: CLOTH[6], shoes: 'shoes-sneakers', shoeColor: CLOTH[20],
  back: 'back-none', pet: 'pet-none', petHat: 'pethat-none', outfit: 'outfit-none',
};
/** Converte gravações antigas (cara única, sapatos como cor) para o formato novo. */
export function migrateAvatar(a) {
  const o = { ...DEFAULT_AVATAR, ...a };
  if (a.face && !a.eyes) {
    const m = { 'face-happy': ['eyes-happy', 'mouth-open'], 'face-wink': ['eyes-wink', 'mouth-smile'], 'face-wow': ['eyes-wow', 'mouth-o'], 'face-tongue': ['eyes-happy', 'mouth-tongue'], 'face-cute': ['eyes-big', 'mouth-cat'], 'face-cool': ['eyes-cool', 'mouth-smirk'], 'face-cat': ['eyes-cat', 'mouth-cat'], 'face-stars': ['eyes-star', 'mouth-open'], 'face-sleepy': ['eyes-sleepy', 'mouth-o'], 'face-laugh': ['eyes-laugh', 'mouth-laugh'] }[a.face] || ['eyes-round', 'mouth-smile'];
    o.eyes = m[0]; o.mouth = m[1];
  }
  if (a.shoes && a.shoes.startsWith('#')) { o.shoeColor = a.shoes; o.shoes = 'shoes-sneakers'; }
  delete o.face;
  for (const k of ['eyes', 'mouth', 'hair', 'hat', 'glasses', 'top', 'pattern', 'bottom', 'shoes', 'back', 'pet', 'petHat', 'outfit']) if (!item(o[k])) o[k] = DEFAULT_AVATAR[k];
  return o;
}

export const item = (id) => ITEMS.find((i) => i.id === id);
export const itemsFor = (tab) => ITEMS.filter((i) => (i.tab || i.slot) === tab);

const pick = (a, r) => a[Math.floor(r() * a.length)];
/** Avatar ao calhas para os outros jogadores (pode usar itens da loja). */
export function randomAvatar(r = Math.random) {
  const rich = r() < 0.45;
  const choose = (slot, noneChance, tab) => {
    const list = ITEMS.filter((i) => i.slot === slot && (!tab || i.tab === tab));
    if (r() < noneChance) return list[0].id;
    const pool = rich ? list : list.filter((i) => i.price <= 60);
    return pick(pool.length ? pool : list, r).id;
  };
  return {
    skin: pick(SKINS, r), eyes: choose('eyes', 0), eyeColor: pick(EYE_COLORS, r), mouth: choose('mouth', 0.3),
    hair: choose('hair', 0.05), hairColor: pick(HAIR_COLORS, r), hat: choose('hat', 0.5), hatColor: pick(CLOTH, r), glasses: choose('glasses', 0.6),
    top: choose('top', 0.2), shirt: pick(CLOTH, r), pattern: choose('pattern', 0.3), bottom: choose('bottom', 0, r() < 0.4 ? 'skirts' : 'pants'), pants: pick(CLOTH, r),
    shoes: choose('shoes', 0.3), shoeColor: pick(CLOTH, r), outfit: r() < 0.25 ? choose('outfit', 0) : 'outfit-none', back: choose('back', rich ? 0.35 : 0.8), pet: choose('pet', rich ? 0.6 : 0.92), petHat: choose('petHat', 0.5),
  };
}
