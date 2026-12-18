// Catálogo de itens do avatar — todos desenhados de raiz para a Blocolândia.
// slot: skin | face | hair | hairColor | hat | glasses | shirt | pattern | pants | shoes | back | pet

export const SKINS = ['#ffdbac', '#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#5c3a21', '#ffe0bd', '#fff1e0'];
export const HAIR_COLORS = ['#2b1d0e', '#5a3825', '#a0522d', '#e6be8a', '#f5e050', '#d84315', '#111111', '#e91e63', '#7e57c2', '#29b6f6', '#f8bbd0', '#b0bec5', '#fafafa', '#26a69a', '#ff8a65'];
export const CLOTH = ['#e53935', '#d81b60', '#8e24aa', '#5e35b1', '#1e88e5', '#00acc1', '#43a047', '#7cb342', '#fdd835', '#fb8c00', '#6d4c41', '#546e7a', '#212121', '#fafafa'];

// price 0 = de origem (já é da jogadora)
export const ITEMS = [
  // Caras
  { id: 'face-smile', slot: 'face', name: 'Sorriso', icon: '🙂', price: 0 },
  { id: 'face-happy', slot: 'face', name: 'Muito feliz', icon: '😄', price: 0 },
  { id: 'face-wink', slot: 'face', name: 'Piscar', icon: '😉', price: 20 },
  { id: 'face-wow', slot: 'face', name: 'Surpresa', icon: '😮', price: 20 },
  { id: 'face-tongue', slot: 'face', name: 'Língua de fora', icon: '😛', price: 30 },
  { id: 'face-cute', slot: 'face', name: 'Fofinha', icon: '🥰', price: 40 },
  { id: 'face-cool', slot: 'face', name: 'Confiante', icon: '😎', price: 50 },
  { id: 'face-cat', slot: 'face', name: 'Gatinho', icon: '😺', price: 60 },
  { id: 'face-stars', slot: 'face', name: 'Olhos de estrela', icon: '🤩', price: 70 },
  { id: 'face-sleepy', slot: 'face', name: 'Com sono', icon: '😴', price: 35 },
  { id: 'face-laugh', slot: 'face', name: 'A rir', icon: '😆', price: 45 },
  // Cabelos
  { id: 'hair-none', slot: 'hair', name: 'Sem cabelo', icon: '⚪', price: 0 },
  { id: 'hair-short', slot: 'hair', name: 'Curto', icon: '💇', price: 0 },
  { id: 'hair-long', slot: 'hair', name: 'Comprido', icon: '👱‍♀️', price: 0 },
  { id: 'hair-spiky', slot: 'hair', name: 'Espetado', icon: '⚡', price: 30 },
  { id: 'hair-fringe', slot: 'hair', name: 'Franja', icon: '💁', price: 30 },
  { id: 'hair-pony', slot: 'hair', name: 'Rabo de cavalo', icon: '🎀', price: 40 },
  { id: 'hair-pigtails', slot: 'hair', name: 'Duas tranças', icon: '👧', price: 50 },
  { id: 'hair-buns', slot: 'hair', name: 'Dois puxos', icon: '🐼', price: 50 },
  { id: 'hair-curly', slot: 'hair', name: 'Encaracolado', icon: '🌀', price: 60 },
  { id: 'hair-mohawk', slot: 'hair', name: 'Crista', icon: '🦔', price: 70 },
  { id: 'hair-topknot', slot: 'hair', name: 'Carrapito alto', icon: '🍡', price: 55 },
  { id: 'hair-bob', slot: 'hair', name: 'Cabelo pelos ombros', icon: '💁‍♀️', price: 45 },
  { id: 'hair-curtain', slot: 'hair', name: 'Franja em cortina', icon: '🎤', price: 80 },
  { id: 'hair-twoblock', slot: 'hair', name: 'Corte two-block', icon: '🕺', price: 80 },
  { id: 'hair-longstraight', slot: 'hair', name: 'Liso com franja', icon: '💃', price: 70 },
  { id: 'hair-wavy', slot: 'hair', name: 'Ondulado comprido', icon: '🌊', price: 90 },
  { id: 'hair-highpony', slot: 'hair', name: 'Rabo de cavalo alto', icon: '🎀', price: 75 },
  { id: 'hair-wolf', slot: 'hair', name: 'Corte em camadas', icon: '🐺', price: 85 },
  { id: 'hair-afro', slot: 'hair', name: 'Afro', icon: '🌳', price: 70 },
  { id: 'hair-braids', slot: 'hair', name: 'Tranças compridas', icon: '🧶', price: 80 },
  { id: 'hair-pixie', slot: 'hair', name: 'Curtinho', icon: '✂️', price: 40 },
  // Chapéus
  { id: 'hat-none', slot: 'hat', name: 'Nenhum', icon: '⚪', price: 0 },
  { id: 'hat-cap', slot: 'hat', name: 'Boné', icon: '🧢', price: 0 },
  { id: 'hat-capback', slot: 'hat', name: 'Boné ao contrário', icon: '🔄', price: 25 },
  { id: 'hat-beanie', slot: 'hat', name: 'Gorro', icon: '🧶', price: 30 },
  { id: 'hat-bow', slot: 'hat', name: 'Laço', icon: '🎀', price: 30 },
  { id: 'hat-cat', slot: 'hat', name: 'Orelhas de gato', icon: '🐱', price: 45 },
  { id: 'hat-bunny', slot: 'hat', name: 'Orelhas de coelho', icon: '🐰', price: 45 },
  { id: 'hat-tophat', slot: 'hat', name: 'Cartola', icon: '🎩', price: 60 },
  { id: 'hat-viking', slot: 'hat', name: 'Capacete com chifres', icon: '⚔️', price: 80 },
  { id: 'hat-crown', slot: 'hat', name: 'Coroa', icon: '👑', price: 150 },
  { id: 'hat-halo', slot: 'hat', name: 'Auréola', icon: '😇', price: 200 },
  { id: 'hat-pirate', slot: 'hat', name: 'Chapéu de pirata', icon: '🏴‍☠️', price: 90 },
  { id: 'hat-witch', slot: 'hat', name: 'Chapéu de bruxa', icon: '🧙', price: 90 },
  { id: 'hat-tiara', slot: 'hat', name: 'Tiara', icon: '💎', price: 120 },
  { id: 'hat-phones', slot: 'hat', name: 'Auscultadores', icon: '🎧', price: 70 },
  { id: 'hat-astro', slot: 'hat', name: 'Capacete de astronauta', icon: '👩‍🚀', price: 250 },
  { id: 'hat-party', slot: 'hat', name: 'Chapéu de festa', icon: '🥳', price: 40 },
  // Óculos
  { id: 'glasses-none', slot: 'glasses', name: 'Nenhuns', icon: '⚪', price: 0 },
  { id: 'glasses-round', slot: 'glasses', name: 'Redondos', icon: '👓', price: 25 },
  { id: 'glasses-sun', slot: 'glasses', name: 'De sol', icon: '🕶️', price: 40 },
  { id: 'glasses-star', slot: 'glasses', name: 'Estrela', icon: '⭐', price: 60 },
  { id: 'glasses-heart', slot: 'glasses', name: 'Coração', icon: '💖', price: 60 },
  { id: 'glasses-vr', slot: 'glasses', name: 'Óculos de realidade virtual', icon: '🥽', price: 110 },
  { id: 'glasses-mask', slot: 'glasses', name: 'Máscara de herói', icon: '🦸‍♀️', price: 70 },
  // Padrões da camisola
  { id: 'pat-plain', slot: 'pattern', name: 'Lisa', icon: '⬜', price: 0 },
  { id: 'pat-stripes', slot: 'pattern', name: 'Riscas', icon: '〰️', price: 20 },
  { id: 'pat-star', slot: 'pattern', name: 'Estrela', icon: '⭐', price: 30 },
  { id: 'pat-heart', slot: 'pattern', name: 'Coração', icon: '❤️', price: 30 },
  { id: 'pat-bolt', slot: 'pattern', name: 'Raio', icon: '⚡', price: 40 },
  { id: 'pat-smile', slot: 'pattern', name: 'Carinha', icon: '😊', price: 40 },
  { id: 'pat-hoodie', slot: 'pattern', name: 'Camisola com capuz', icon: '🧥', price: 60 },
  { id: 'pat-number', slot: 'pattern', name: 'Número 10', icon: '🔟', price: 50 },
  { id: 'pat-rainbow', slot: 'pattern', name: 'Arco-íris', icon: '🌈', price: 70 },
  { id: 'pat-check', slot: 'pattern', name: 'Xadrez', icon: '🏁', price: 45 },
  { id: 'pat-flowers', slot: 'pattern', name: 'Flores', icon: '🌸', price: 55 },
  { id: 'pat-camo', slot: 'pattern', name: 'Camuflado', icon: '🌿', price: 55 },
  { id: 'pat-galaxy', slot: 'pattern', name: 'Galáxia', icon: '🌌', price: 90 },
  // Costas
  { id: 'back-none', slot: 'back', name: 'Nada', icon: '⚪', price: 0 },
  { id: 'back-bag', slot: 'back', name: 'Mochila', icon: '🎒', price: 40 },
  { id: 'back-cape', slot: 'back', name: 'Capa', icon: '🦸', price: 80 },
  { id: 'back-angel', slot: 'back', name: 'Asas de anjo', icon: '🪽', price: 150 },
  { id: 'back-fairy', slot: 'back', name: 'Asas de fada', icon: '🧚', price: 150 },
  { id: 'back-jet', slot: 'back', name: 'Mochila foguete', icon: '🚀', price: 250 },
  { id: 'back-guitar', slot: 'back', name: 'Guitarra', icon: '🎸', price: 120 },
  { id: 'back-dragon', slot: 'back', name: 'Asas de dragão', icon: '🐉', price: 220 },
  { id: 'back-balloon', slot: 'back', name: 'Balão', icon: '🎈', price: 50 },
  { id: 'back-skate', slot: 'back', name: 'Skate', icon: '🛹', price: 90 },
  { id: 'back-butterfly', slot: 'back', name: 'Asas de borboleta', icon: '🦋', price: 160 },
  // Animais
  { id: 'pet-none', slot: 'pet', name: 'Nenhum', icon: '⚪', price: 0 },
  { id: 'pet-dog', slot: 'pet', name: 'Cãozinho', icon: '🐶', price: 100 },
  { id: 'pet-cat', slot: 'pet', name: 'Gatinho', icon: '🐱', price: 100 },
  { id: 'pet-chick', slot: 'pet', name: 'Pintainho', icon: '🐥', price: 80 },
  { id: 'pet-panda', slot: 'pet', name: 'Panda', icon: '🐼', price: 200 },
  { id: 'pet-unicorn', slot: 'pet', name: 'Unicórnio', icon: '🦄', price: 300 },
  { id: 'pet-dragon', slot: 'pet', name: 'Dragão bebé', icon: '🐲', price: 350 },
  { id: 'pet-fox', slot: 'pet', name: 'Raposa', icon: '🦊', price: 150 },
  { id: 'pet-penguin', slot: 'pet', name: 'Pinguim', icon: '🐧', price: 150 },
  // Acessórios do animal
  { id: 'pethat-none', slot: 'petHat', name: 'Nenhum', icon: '⚪', price: 0 },
  { id: 'pethat-bow', slot: 'petHat', name: 'Laço', icon: '🎀', price: 25 },
  { id: 'pethat-party', slot: 'petHat', name: 'Chapéu de festa', icon: '🥳', price: 30 },
  { id: 'pethat-crown', slot: 'petHat', name: 'Coroa', icon: '👑', price: 80 },
  { id: 'pethat-scarf', slot: 'petHat', name: 'Cachecol', icon: '🧣', price: 35 },
  { id: 'pethat-shades', slot: 'petHat', name: 'Óculos de sol', icon: '🕶️', price: 45 },
];

export const SLOTS = [
  { slot: 'skin', name: 'Pele', icon: '🖐️', colors: SKINS },
  { slot: 'face', name: 'Cara', icon: '🙂' },
  { slot: 'hair', name: 'Cabelo', icon: '💇', colors: HAIR_COLORS, colorKey: 'hairColor' },
  { slot: 'hat', name: 'Chapéu', icon: '🧢', colors: CLOTH, colorKey: 'hatColor' },
  { slot: 'glasses', name: 'Óculos', icon: '👓' },
  { slot: 'pattern', name: 'Camisola', icon: '👕', colors: CLOTH, colorKey: 'shirt' },
  { slot: 'pants', name: 'Calças', icon: '👖', colors: CLOTH },
  { slot: 'shoes', name: 'Sapatos', icon: '👟', colors: CLOTH },
  { slot: 'back', name: 'Costas', icon: '🎒' },
  { slot: 'pet', name: 'Animal', icon: '🐶' },
  { slot: 'petHat', name: 'Do animal', icon: '🎀' },
];

export const DEFAULT_AVATAR = {
  skin: SKINS[0], face: 'face-smile', hair: 'hair-long', hairColor: HAIR_COLORS[1],
  hat: 'hat-none', hatColor: CLOTH[4], glasses: 'glasses-none',
  shirt: CLOTH[1], pattern: 'pat-heart', pants: CLOTH[5], shoes: CLOTH[13],
  back: 'back-none', pet: 'pet-none', petHat: 'pethat-none',
};

export const item = (id) => ITEMS.find((i) => i.id === id);
export const itemsFor = (slot) => ITEMS.filter((i) => i.slot === slot);

const pick = (a, r) => a[Math.floor(r() * a.length)];
/** Avatar ao calhas para os outros jogadores (pode usar itens da loja). */
export function randomAvatar(r = Math.random) {
  const rich = r() < 0.45; // alguns "jogadores" têm mais itens
  const choose = (slot, noneChance) => {
    const list = itemsFor(slot);
    if (r() < noneChance) return list[0].id;
    const pool = rich ? list : list.filter((i) => i.price <= 60);
    return pick(pool.length ? pool : list, r).id;
  };
  return {
    skin: pick(SKINS, r), face: choose('face', 0), hair: choose('hair', 0.1), hairColor: pick(HAIR_COLORS, r),
    hat: choose('hat', 0.45), hatColor: pick(CLOTH, r), glasses: choose('glasses', 0.7),
    shirt: pick(CLOTH, r), pattern: choose('pattern', 0.3), pants: pick(CLOTH, r), shoes: pick(CLOTH, r),
    back: choose('back', rich ? 0.35 : 0.8), pet: choose('pet', rich ? 0.6 : 0.92), petHat: choose('petHat', 0.5),
  };
}
