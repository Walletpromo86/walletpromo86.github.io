import * as THREE from 'three';
import { Avatar } from './avatar.js?v=20261229d';
import { Body, HH } from './engine.js?v=20261229d';
import { buildTown, buildPark, buildHideMagic } from './worlds2.js?v=20261229d';
import { WORLDS, buildLobby, buildObby, buildTower, buildRace, buildHide, buildBuild, buildCity, buildGiant, buildFloors, BUILD_COLORS } from './worlds.js?v=20261229d';
import { POWERS, EFFECTS, power, effect, Aura } from './magic.js?v=20261229d';
import { GEAR, gearItem, buildGearModel } from './gear.js?v=20261229d';
import { Bot, NAMES } from './bots.js?v=20261229d';
import { ITEMS, SLOTS, DEFAULT_AVATAR, item, itemsFor, migrateAvatar } from './items.js?v=20261229d';
import { buildPetModel, buildPetHat } from './extras.js?v=20261229d';
import { Net, newCode } from './net.js?v=20261229d';
import { inkAll, disposeOwn } from './toon.js?v=20261229d';

const $ = (id) => document.getElementById(id);
const rnd = (a) => a[Math.floor(Math.random() * a.length)];

/* ================= gravação ================= */
const SAVE_KEY = 'tk-blocolandia-v1';
const freeItems = ITEMS.filter((i) => i.price === 0).map((i) => i.id);
function loadSave() {
  let s = {}; try { s = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}'); } catch (e) {}
  return { coins: 1000, owned: [...freeItems], avatar: { ...DEFAULT_AVATAR }, friends: [], name: 'Jogador', done: {}, raceWins: 0, ...s, avatar: migrateAvatar(s.avatar || {}) };
}
const save = loadSave();
for (const id of freeItems) if (!save.owned.includes(id)) save.owned.push(id);
// Presente dos pais (uma só vez): fica com pelo menos 1000 moedas.
let gift1000 = false;
if (!save.gift1000) { save.coins = Math.max(save.coins || 0, 1000); save.gift1000 = true; gift1000 = true; }
function store() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }

/* ================= som ================= */
let actx; const audio = () => { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } return actx; };
function tone(f = 440, d = 0.12, type = 'sine', v = 0.1) { const a = audio(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; o.connect(g); g.connect(a.destination); const t = a.currentTime; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.start(t); o.stop(t + d + 0.02); }
const sfx = {
  jump: () => tone(520, 0.08, 'square', 0.04), coin: () => { tone(880, 0.07, 'triangle'); setTimeout(() => tone(1320, 0.1, 'triangle'), 60); },
  check: () => [660, 880, 990].forEach((f, i) => setTimeout(() => tone(f, 0.1, 'triangle'), i * 80)), die: () => tone(150, 0.3, 'sawtooth', 0.06),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.12), i * 120)), pop: () => tone(700, 0.05, 'triangle', 0.06),
  buy: () => [784, 988, 1175].forEach((f, i) => setTimeout(() => tone(f, 0.1, 'triangle', 0.1), i * 70)), msg: () => tone(980, 0.05, 'sine', 0.04),
};

/* ================= render ================= */
const canvas = $('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 400);
scene.add(new THREE.HemisphereLight(0xffffff, 0x7a8f6a, 1.7));
const sun = new THREE.DirectionalLight(0xffffff, 1.3); sun.position.set(20, 40, 12); scene.add(sun);
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.25, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; scene.add(shadow);

/* ================= estado ================= */
const me = { body: new Body(), avatar: null }; me.body.isPlayer = true;
me.avatar = new Avatar(save.avatar, save.name); scene.add(me.avatar.root); me.avatar.buildPet(scene);
me.avatar.setName(save.name, 'rgba(41,98,255,.6)');
let world = null, bots = [], mode = 'title', lobbyAge = 0, serverId = 0, raceState = null, worldStart = 0, deaths = 0;
let camYaw = 0, camPitch = 0.4, camDist = 9;
window.__camYawSet = (y, d) => { camYaw = y; if (d) camDist = d; };
const ctx = {
  get player() { return me.body; }, get playerName() { return save.name; }, get lobbyAge() { return lobbyAge; }, get raceStarted() { return !!raceState?.started; },
  chat: (name, text, kind) => addChat(name, text, kind),
  onBotLeave: (b) => { bots = bots.filter((x) => x !== b); sysMsg(`${b.name} saiu do jogo`); updServer(); if (world?.id === 'lobby' || !b.finished) scheduleJoin(); },
  onBotFinish: (b) => onBotFinish(b),
  botBuild: (b) => botBuild(b),
  botAttack: (b, kind) => hitByBot(b, kind),
  botShoot: (b, kind) => botShoot(b, kind),
  get playerSafe() { return mode !== 'play'; },
  otherIntruder: (b) => bots.find((x) => x.intruder && x !== b && !x.gone),
  intruderKO: (b) => { save.coins += 15; store(); updCoins(); sfx.win(); toast('🏆 Derrotaste o intruso! +15 🪙 — vai-se embora a fugir', 2500); },
  get graceIntr() { return performance.now() - worldStart < 9000 || (me.stun > 0) || (me.koGrace || 0) > performance.now(); },
  puff: (p) => { myAura.burst('💨', p.clone(), 10, 2.5, 0.8, 0.6); myAura.burst('😈', p.clone().add(new THREE.Vector3(0, 1, 0)), 3, 1.5, 1, 0.6); },
  intruderSpot: (b, dist = 11) => { // um sítio com chão perto da jogadora (atrás dela)
    if (!world) return null; const P = me.lastSafe || me.body.p; const back = new THREE.Vector3(-Math.sin(me.avatar.body.rotation.y), 0, -Math.cos(me.avatar.body.rotation.y));
    for (let k = 0; k < 10; k++) { const a = (k % 2 ? 1 : -1) * Math.floor(k / 2) * 0.5; const dx = back.x * Math.cos(a) - back.z * Math.sin(a), dz = back.x * Math.sin(a) + back.z * Math.cos(a);
      for (const dd of [dist, dist * 0.6, 4]) { const x = P.x + dx * dd, z = P.z + dz * dd; const g = world.groundBelow(x, z, P.y + 2); if (g.top > -50 && Math.abs(g.top - (P.y - 1)) < 3) return new THREE.Vector3(x, g.top, z); } }
    return null; },
  get playerHidden() { return (me.invisT || 0) > 0; },
};

/* ================= chat ================= */
function addChat(name, text, kind = 'chat') {
  const log = $('chatlog'); const d = document.createElement('div');
  if (kind === 'sys') { d.className = 'sys'; d.textContent = text; }
  else { if (name === save.name) d.className = 'me'; const b = document.createElement('b'); b.textContent = name + ': '; d.append(b, document.createTextNode(text)); }
  log.appendChild(d); while (log.children.length > 4) log.removeChild(log.firstChild);
  setTimeout(() => { d.style.opacity = '0'; setTimeout(() => d.remove(), 1000); }, 9000);
  if (kind !== 'sys' && name !== save.name) sfx.msg();
}
const sysMsg = (t) => addChat('', t, 'sys');
let toastT; function toast(t, ms = 1800) { const e = $('toast'); e.textContent = t; e.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('show'), ms); }

/* ================= jogadores simulados ================= */
const BOT_COUNT = { lobby: 12, obby: 5, tower: 4, race: 5, hide: 8, build: 4, city: 10, giant: 6, floors: 6, town: 12, park: 12 };
const botCount = (id) => (save.noBots && id !== 'hide' ? 0 : BOT_COUNT[id]);
function freeName() {
  const used = new Set(bots.map((b) => b.name));
  const fr = save.friends.filter((n) => !used.has(n));
  if (fr.length && Math.random() < 0.35) return fr[0 | Math.random() * fr.length];
  const pool = NAMES.filter((n) => !used.has(n)); return rnd(pool.length ? pool : NAMES) + (pool.length ? '' : (10 + (0 | Math.random() * 89)));
}
const friendAvatars = () => { try { return JSON.parse(localStorage.getItem(SAVE_KEY + '-fa') || '{}'); } catch (e) { return {}; } };
function spawnBot(opts = {}) {
  const name = opts.name || freeName(); const fa = friendAvatars();
  const b = new Bot(scene, world, name, { ...opts, avatar: fa[name], friend: save.friends.includes(name) });
  if (b.friend) b.avatar.setName('⭐ ' + name, 'rgba(46,125,50,.65)');
  if (world.race) b.lane = -4.5 + (bots.length % 6) * 1.8;
  if (opts.intruder) { b.intruder = true; b.body.speedMul = 0.78; b.hp = 3; b.home = (opts.at || b.body.p).clone(); b.avatar.setName('😈 Intruso', 'rgba(198,40,40,.92)'); b.lost = 0; }
  bots.push(b); updServer(); return b;
}
const hiders = () => bots.filter((b) => !b.intruder);
function villainAvatar() {
  const r = Math.random(); return migrateAvatar({ skin: rnd(['#f1c27d', '#e0ac69', '#c68642', '#ffdbac']), eyes: rnd(['eyes-brave', 'eyes-cool', 'eyes-glow']), eyeColor: '#e53935', mouth: rnd(['mouth-smirk', 'mouth-fang']), hair: rnd(['hair-spiky', 'hair-mohawk', 'hair-short']), hairColor: rnd(['#111111', '#7e57c2', '#e53935']),
    outfit: r < 0.5 ? 'outfit-ninja' : 'outfit-none', top: 'top-hoodie', shirt: '#212121', pattern: 'pat-bolt', bottom: 'pants-joggers', pants: '#263238', shoes: 'shoes-boots', shoeColor: '#212121', glasses: r < 0.5 ? 'glasses-none' : 'glasses-mask', back: rnd(['back-bat', 'back-none', 'back-cape']) });
}
function spawnIntruders() {
  if (save.noIntruders || !world || world.build) return;
  // dois cantos opostos do mundo, longe do início e um do outro
  const S = world.spawn, cands = [];
  for (const r of [45, 35, 26, 18]) for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, x = S.x + Math.cos(a) * r, z = S.z + Math.sin(a) * r; const g = world.groundBelow(x, z, S.y + 12); if (g.top > -50 && g.top < S.y + 10) cands.push(new THREE.Vector3(x, g.top + HH + 0.05, z)); }
  let p1 = cands[0], p2 = null, bd = 0;
  for (const c of cands) for (const e of cands) { const dd = c.distanceTo(e); if (dd > bd) { bd = dd; p1 = c; p2 = e; } if (bd > 60) break; }
  [p1 || S.clone().add(new THREE.Vector3(-20, 0, 20)), p2 || S.clone().add(new THREE.Vector3(20, 0, -20))].forEach((sp, i) => spawnBot({ intruder: true, name: 'Intruso' + (i + 1), avatar: villainAvatar(), at: sp }));
}
let joinTimer = null;
function scheduleJoin() {
  clearTimeout(joinTimer);
  joinTimer = setTimeout(() => {
    if (!world || world.race) return;
    if (bots.filter((x) => !x.intruder).length < botCount(world.id)) { const b = spawnBot(); sysMsg(`${b.name} entrou no jogo`); }
    if (world.id === 'lobby' && !save.noBots && Math.random() < 0.4 && bots.length > 5) { const b = rnd(hiders()); b.say?.(rnd(['adeus!', 'xau xau', 'vou jogar obby']), ctx); setTimeout(() => b.leave(ctx), 1500); }
    scheduleJoin();
  }, 14000 + Math.random() * 20000);
}
function updServer() { $('server').textContent = `👥 ${bots.length + 1 + (typeof remotesHere === 'function' ? remotesHere().length : 0)}`; }

/* ================= mundos ================= */
function clearWorld() {
  clearTimeout(joinTimer); bots.forEach((b) => b.avatar.dispose()); bots = [];
  stars.forEach((s) => scene.remove(s.m)); stars = [];
  if (world) world.dispose(); world = null; me.body.fly = 0; raceState = null; hideState = null; $('count').classList.add('hidden'); show('buildBar', false); ghost.visible = false;
}
function loadWorld(id, fromPortal) {
  closePanels(); show('hud', false);
  const L = $('loading'); L.classList.remove('hidden');
  serverId = 1000 + (0 | Math.random() * 8999);
  $('loadTitle').textContent = `${WORLDS[id].icon} ${WORLDS[id].name}`;
  $('loadSub').textContent = `A ligar ao servidor #${serverId}…`;
  setTimeout(() => { $('loadSub').textContent = `Servidor #${serverId} · ${BOT_COUNT[id] + 1}/${BOT_COUNT[id] + 4} jogadores`; }, 600);
  setTimeout(() => {
    clearWorld();
    world = id === 'lobby' ? buildLobby(scene, onPortal, onShopTrigger) : ({ obby: buildObby, tower: buildTower, race: buildRace, hide: buildHideMagic, build: buildBuild, city: buildCity, giant: buildGiant, floors: buildFloors, town: buildTown, park: buildPark })[id](scene);
    world.finalize(); setupStars();
    scene.background = new THREE.Color(WORLDS[id].sky); scene.fog = new THREE.Fog(WORLDS[id].sky, 70, 200);
    const sp = world.spawn.clone(); const fromP = fromPortal && id === 'lobby' && world.portals.find((p) => p.id === fromPortal); if (fromP) sp.set(fromP.x, 0, 28);
    me.body.teleport(sp); camYaw = 0; deaths = 0; me.cp = null; me.cpPos = world.spawn.clone(); me.finished = false;
    me.avatar.buildPet(scene);
    for (let i = 0; i < botCount(id); i++) spawnBot(world.race ? {} : { at: id === 'lobby' ? undefined : world.spawn.clone().add(new THREE.Vector3((Math.random() - 0.5) * 6, 0, Math.random() * 2)) });
    if (!world.race && !world.hide && !world.build && !world.explore && id !== 'lobby') bots.forEach((b, i) => { b.body.teleport(world.spawn.clone().add(new THREE.Vector3((Math.random() - 0.5) * 6, 0, 0))); b.pause = i * 1.5 + Math.random() * 2; if (i % 2) { // alguns já vão a meio
        const k = Math.min(world.checkpoints.length - 1, 0 | Math.random() * world.checkpoints.length); const c = world.checkpoints[k];
        if (c && Math.random() < 0.6) { b.cp = c; b.cpPos = new THREE.Vector3(c.x, c.y, c.z); b.cpWp = Math.max(0, world.waypoints.findIndex((s) => Math.abs(s.x - c.x) < s.w / 2 && Math.abs(s.z - c.z) < s.d / 2 && Math.abs(s.top - c.y) < 1.2) + 1); b.wp = b.cpWp; b.body.teleport(b.cpPos); } } });
    me.lastSafe = null; spawnIntruders();
    mode = 'play'; lobbyAge = 0; worldStart = performance.now();
    $('where').textContent = WORLDS[id].icon + ' ' + (id === 'lobby' ? 'Praça' : WORLDS[id].name);
    $('bHome').classList.toggle('hidden', id === 'lobby'); $('bShop').classList.toggle('hidden', id !== 'lobby');
    L.classList.add('hidden'); show('hud', true); updCoins(); updServer();
    sysMsg(`Entraste no servidor #${serverId}`);
    if (world.race) startRace(); else if (world.hide) startHide(); else scheduleJoin();
    if (world.build) startBuild();
    if (id === 'lobby') setTimeout(dailyPrize, 3500);
    netWorldChanged(); spawnGear(); applyHeld();
    if (world.explore) toast(`🏙️ Explora a cidade! Há ${world.totalCoins} moedas escondidas — algumas nos telhados.`, 3500);
    else if (id !== 'lobby' && !world.race && !world.hide && !world.build) toast(`${WORLDS[id].name} — chega à bandeira! 🏁`, 2200);
    if (id === 'lobby') setTimeout(() => { const b = bots[0]; if (b) b.say(`olá ${save.name}! 👋`, ctx); }, 2500);
  }, 1300);
}
function onPortal(id, who) {
  if (who === me.body) { if (mode === 'play' && !me.portalLock) { me.portalLock = true; sfx.pop(); loadWorld(id); } return; }
  const b = bots.find((x) => x.body === who); if (b && b.goingPortal) { b.leave({ ...ctx, onBotLeave: (bb) => { bots = bots.filter((x) => x !== bb); sysMsg(`${bb.name} foi para ${WORLDS[id].name}`); updServer(); scheduleJoin(); } }); }
}
function onShopTrigger(who) { if (who === me.body && mode === 'play' && !me.shopLock) { me.shopLock = true; openShop(); } }

/* ---- corrida ---- */
function startRace() {
  raceState = { order: [], started: false, t: 3.5 };
  bots.forEach((b, i) => { b.body.teleport(new THREE.Vector3(b.lane, 0, -1 + (i % 2) * 1.5)); b.pause = 0; });
  me.body.teleport(new THREE.Vector3(0.9, 0, -3));
  toast('A corrida vai começar!', 1500);
}
function onBotFinish(b) {
  if (!world.race) { sysMsg(`${b.name} chegou à bandeira! 🏁`); return 0; }
  raceState.order.push(b.name); return raceState.order.length;
}
function raceTick(dt) {
  const r = raceState; if (!r) return;
  if (!r.started) {
    r.t -= dt; const n = Math.ceil(r.t - 0.5); const c = $('count'); c.classList.remove('hidden');
    const txt = n > 0 ? String(n) : 'JÁ!'; if (c.textContent !== txt) { c.textContent = txt; tone(n > 0 ? 600 : 1000, 0.15, 'square', 0.08); }
    if (r.t <= 0.5) { r.started = true; world.solids.splice(world.solids.indexOf(world.gate), 1); world.gate.m.visible = false; setTimeout(() => c.classList.add('hidden'), 700); bots.forEach((b) => { b.pause = Math.random() * 0.4; }); }
  }
}

/* ---- esconde-esconde ---- */
let hideState = null;
function startHide() {
  const spots = [...world.spots].sort(() => Math.random() - 0.5);
  hiders().forEach((b, i) => { b.spot = spots[i % spots.length]; b.hiding = false; b.found = false; b.body.teleport(world.spawn.clone().add(new THREE.Vector3((i - 2) * 1.5, 0, 2))); });
  me.body.teleport(world.spawn.clone()); camYaw = Math.PI; // de costas para o mapa enquanto conta
  hideState = { phase: 'count', t: 10.5, found: 0, total: hiders().length, left: 180 };
  setTimeout(() => bots[0]?.say('conta até 10! 🙈', ctx), 600);
}
function hideTick(dt) {
  const h = hideState; if (!h) return; const c = $('count');
  if (h.phase === 'count') {
    h.t -= dt; const n = Math.ceil(h.t - 0.5); c.classList.remove('hidden'); const txt = n > 0 ? `🙈 ${n}` : 'Vou procurar!';
    if (c.textContent !== txt) { c.textContent = txt; c.style.fontSize = n > 0 ? '90px' : '52px'; tone(n > 0 ? 500 : 900, 0.12, 'triangle', 0.07); }
    if (h.t <= 0.3) { h.phase = 'seek'; setTimeout(() => { c.classList.add('hidden'); c.style.fontSize = ''; }, 700); hiders().forEach((b) => { if (!b.hiding) { b.body.teleport(new THREE.Vector3(b.spot.x, b.spot.y, b.spot.z)); b.hiding = true; b.avatar.emote('sit'); if (b.avatar.tag) b.avatar.tag.visible = false; } }); toast('Encontra toda a gente! 🔍', 2000); }
    return;
  }
  if (h.phase !== 'seek') return;
  h.left -= dt;
  $('where').textContent = `🔍 ${h.found}/${h.total} · ${fmt(Math.max(0, h.left))}`;
  for (const b of bots) if (b.hiding && !b.found && Math.hypot(b.body.p.x - me.body.p.x, b.body.p.z - me.body.p.z) < 2.3 && Math.abs(b.body.p.y - me.body.p.y) < 2.5) {
    b.reveal(ctx); h.found++; save.coins += 10; store(); updCoins(); sfx.coin(); toast(`Encontraste ${b.name}! +10 🪙`);
  }
  if (h.found >= h.total || h.left <= 0) endHide();
}
function endHide() {
  const h = hideState; h.phase = 'end'; const all = h.found >= h.total; if (all) { save.coins += 25; store(); updCoins(); sfx.win(); setTimeout(() => earnFor('hide'), 4000); }
  hiders().filter((b) => !b.found).forEach((b, i) => setTimeout(() => { b.reveal(ctx); b.say(rnd(['estava aqui! 😂', 'não me encontraste 😎', 'ganhei!']), ctx); }, 500 + i * 700));
  setTimeout(() => modal(`<h3>${all ? '🎉 Encontraste toda a gente!' : '⏰ Acabou o tempo!'}</h3><p>Encontraste <b>${h.found} de ${h.total}</b> jogadores.</p><p style="font-size:22px;font-weight:900;color:#f57f17">+${h.found * 10 + (all ? 25 : 0)} 🪙</p>
    <div class="row"><button class="btn y" id="mAgain">Outra vez</button><button class="btn" id="mHome">🏠 Praça</button></div>`, () => {
      $('mAgain').onclick = () => { closeModal(); loadWorld('hide'); };
      $('mHome').onclick = () => { closeModal(); loadWorld('lobby', 'hide'); };
    }), 1800);
}

/* ---- construção ---- */
const BUILD_KEY = SAVE_KEY + '-build';
const ghost = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.02, 1.02), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false }));
ghost.visible = false; scene.add(ghost);
let buildColor = BUILD_COLORS[0];
function startBuild() {
  let saved = []; try { saved = JSON.parse(localStorage.getItem(BUILD_KEY) || '[]'); } catch (e) {}
  saved.forEach((c) => world.place(c.x, c.y, c.z, c.c, true));
  const bar = $('buildBar');
  bar.innerHTML = BUILD_COLORS.map((c) => `<button class="sw ${c === buildColor ? 'sel' : ''}" style="background:${c}" data-bc="${c}"></button>`).join('') +
    '<button class="btn y" id="bPlace">🧱 Pôr</button><button class="btn g" id="bRemove">✖ Tirar</button><button class="btn" id="bFly">🕊️ Voar</button>';
  bar.querySelectorAll('[data-bc]').forEach((b) => b.onclick = () => { buildColor = b.dataset.bc; bar.querySelectorAll('[data-bc]').forEach((x) => x.classList.toggle('sel', x === b)); ghost.material.color.set(buildColor); sfx.pop(); });
  $('bPlace').onclick = placeBlock; $('bRemove').onclick = removeBlock;
  $('bFly').onclick = () => { const on = me.body.fly < 1e6; me.body.fly = on ? 1e9 : 0; $('bFly').textContent = on ? '🚶 Andar' : '🕊️ Voar'; sfx.pop(); if (on) toast('Segura o botão de saltar para subir 🕊️', 2200); };
  ghost.material.color.set(buildColor); ghost.visible = true; show('buildBar', true);
  toast(saved.length ? `A tua construção (${saved.length} blocos) está guardada 🧱` : 'Escolhe uma cor e carrega em 🧱 Pôr', 2400);
}
function targetCell() { const B = me.body; const x = Math.round(B.p.x + Math.sin(B.face) * 1.35), z = Math.round(B.p.z + Math.cos(B.face) * 1.35); return { x, z, y: world.topAt(x, z) }; }
function buildTick() {
  if (!world?.build || mode !== 'play') { ghost.visible = false; return; }
  const c = targetCell(); ghost.visible = c.y < 40; ghost.position.set(c.x, c.y + 0.5, c.z);
}
function saveBuild() { const list = [...world.placed.values()].filter((s) => s.mine).map((s) => s.cell); try { localStorage.setItem(BUILD_KEY, JSON.stringify(list)); } catch (e) {} }
function placeBlock() {
  const c = targetCell(); const B = me.body;
  if (c.y >= 40) return toast('Já está muito alto!');
  if ([...world.placed.values()].filter((s) => s.mine).length >= 800) return toast('Chegaste ao máximo de 800 blocos');
  if (Math.abs(B.p.x - c.x) < 0.5 + 0.38 && Math.abs(B.p.z - c.z) < 0.5 + 0.38 && Math.abs(B.p.y - (c.y + 0.5)) < 1.5) return toast('Afasta-te um bocadinho');
  if (world.place(c.x, c.y, c.z, buildColor, true)) { tone(420 + c.y * 30, 0.06, 'square', 0.05); saveBuild(); net.send({ t: 'blk', op: 1, x: c.x, y: c.y, z: c.z, c: buildColor }); }
}
function removeBlock() {
  const c = targetCell(); if (c.y === 0) return toast('Não há blocos aqui');
  const s = world.placed.get(`${c.x},${c.y - 1},${c.z}`); if (!s) return;
  world.remove(s); tone(260, 0.08, 'square', 0.05); saveBuild(); net.send({ t: 'blk', op: 0, x: c.x, y: c.y - 1, z: c.z });
}
function botBuild(b) {
  if (!world?.build) return; const bx = Math.round(b.body.p.x + 2), bz = Math.round(b.body.p.z + 2); const col = rnd(BUILD_COLORS);
  const shapes = [[[0, 0], [0, 0], [0, 0]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [0, 0], [1, 0], [1, 0]]];
  const shape = rnd(shapes); let k = 0;
  const step = () => { if (!world?.build || k >= shape.length) return; const [dx, dz] = shape[k++]; const x = bx + dx, z = bz + dz; if (Math.abs(x) < 19 && Math.abs(z) < 19) world.place(x, world.topAt(x, z), z, col, false); setTimeout(step, 500); };
  step(); if (Math.random() < 0.6) b.say(rnd(['olha o que construí!', 'vou fazer uma torre', 'gosto desta cor', 'faz um castelo!']), ctx);
}

/* ---- prémio diário ---- */
function dailyPrize() {
  const today = new Date().toISOString().slice(0, 10); if (save.lastDaily === today || mode !== 'play' || world?.id !== 'lobby') return;
  save.lastDaily = today; save.streak = (save.streak || 0) + 1; const prize = Math.min(100, 40 + (save.streak - 1) * 10); save.coins += prize; store(); updCoins(); sfx.buy();
  modal(`<h3>🎁 Prémio diário!</h3><p>Voltaste à Blocolândia — dia ${save.streak} seguido.</p><p style="font-size:26px;font-weight:900;color:#f57f17">+${prize} 🪙</p><div class="row"><button class="btn y" id="dOk">Boa!</button></div>`, () => { $('dOk').onclick = closeModal; });
}

/* ================= comandos ================= */
const keys = {}; let joy = { x: 0, y: 0 }, jumpPressed = false, jumpHeld = false;
addEventListener('keydown', (e) => { keys[e.code] = true; if (e.code === 'Space') { if (!e.repeat) jumpPressed = true; jumpHeld = true; e.preventDefault(); } });
addEventListener('keyup', (e) => { keys[e.code] = false; if (e.code === 'Space') jumpHeld = false; });
const stick = $('stick'), knob = $('knob'); let stickId = null, camId = null, camLast = null;
stick.addEventListener('pointerdown', (e) => { stickId = e.pointerId; stick.setPointerCapture(e.pointerId); moveStick(e); audio(); });
stick.addEventListener('pointermove', (e) => { if (e.pointerId === stickId) moveStick(e); });
const endStick = (e) => { if (e.pointerId === stickId) { stickId = null; joy = { x: 0, y: 0 }; knob.style.transform = ''; } };
stick.addEventListener('pointerup', endStick); stick.addEventListener('pointercancel', endStick);
function moveStick(e) { const r = stick.getBoundingClientRect(); let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); const max = r.width / 2 - 10, d = Math.hypot(dx, dy); if (d > max) { dx *= max / d; dy *= max / d; } knob.style.transform = `translate(${dx}px,${dy}px)`; joy = { x: dx / max, y: dy / max }; }
const jb = $('jump');
jb.addEventListener('pointerdown', (e) => { e.preventDefault(); jumpPressed = true; jumpHeld = true; jb.setPointerCapture?.(e.pointerId); jb.classList.add('on'); audio(); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => jb.addEventListener(ev, () => { jumpHeld = false; jb.classList.remove('on'); }));
canvas.addEventListener('pointerdown', (e) => { if (camId === null) { camId = e.pointerId; camLast = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); } });
canvas.addEventListener('pointermove', (e) => { if (e.pointerId !== camId) return; camYaw -= (e.clientX - camLast.x) * 0.008; camPitch = Math.max(0.05, Math.min(1.25, camPitch + (e.clientY - camLast.y) * 0.005)); camLast = { x: e.clientX, y: e.clientY }; });
['pointerup', 'pointercancel'].forEach((ev) => canvas.addEventListener(ev, (e) => { if (e.pointerId === camId) camId = null; }));
canvas.addEventListener('wheel', (e) => { camDist = Math.max(4, Math.min(16, camDist + e.deltaY * 0.01)); }, { passive: true });

/* ================= ciclo ================= */
function playerStep(dt) {
  const B = me.body;
  let ix = joy.x, iz = -joy.y;
  if (keys.ArrowLeft || keys.KeyA) ix -= 1; if (keys.ArrowRight || keys.KeyD) ix += 1; if (keys.ArrowUp || keys.KeyW) iz += 1; if (keys.ArrowDown || keys.KeyS) iz -= 1;
  const len = Math.hypot(ix, iz); if (len > 1) { ix /= len; iz /= len; }
  const s = Math.sin(camYaw), c = Math.cos(camYaw);
  let dir = { x: -ix * c + iz * s, z: ix * s + iz * c };
  if (mode !== 'play' || (raceState && !raceState.started) || me.finished || hideState?.phase === 'count') dir = { x: 0, z: 0 };
  if (me.stun > 0) { me.stun -= dt; dir = { x: 0, z: 0 }; }
  if (window.__bl?.forceDir) dir = window.__bl.forceDir;
  const res = B.step(dt, world, dir, jumpPressed && mode === 'play' && !(me.stun > 0), jumpHeld && mode === 'play' && !(me.stun > 0)); if (B.jumped || B.bounced) sfx.jump(); if (B.ground && !B.ground.base && !B.ground.crumble && !B.ground.cycle && !B.ground.ramp) (me.lastSafe ||= new THREE.Vector3()).copy(B.p);
  if (B.knocked && !me.knockT) { me.knockT = 0.6; tone(180, 0.12, 'sawtooth', 0.06); } if (me.knockT) me.knockT = Math.max(0, me.knockT - dt);
  for (const pu of world.powerups) if (pu.off <= 0 && Math.hypot(B.p.x - pu.x, B.p.y - pu.y, B.p.z - pu.z) < 1.5) { pu.off = 20; pu.g.visible = false; B.fly = Math.max(B.fly, 12); sfx.buy(); toast('🪽 Podes voar 12 segundos! Segura o botão de saltar', 2600); }
  { const fl = $('flyT'); if (B.fly > 0) { fl.classList.remove('hidden'); fl.textContent = B.fly > 1e6 ? '🪽 voar' : `🪽 ${Math.ceil(B.fly)}s`; } else if (B.jet && B.fuel < 2.49) { fl.classList.remove('hidden'); fl.textContent = '🚀 ' + '▮'.repeat(Math.ceil(B.fuel / 0.5)) + '▯'.repeat(5 - Math.ceil(B.fuel / 0.5)); } else fl.classList.add('hidden'); }
  if (B.inFan && !me.fanHint) { me.fanHint = true; toast('🌬️ O vento leva-te para cima!', 1800); }
  if (B.climbing && !me.climbHint) { me.climbHint = true; toast('🪜 Anda para a escada para subir', 1800); }
  jumpPressed = false;
  if (res) { deaths++; sfx.die(); toast(res === 'lava' ? 'Ai, lava! 🔥' : 'Ups!'); B.teleport(me.cpPos); }
  // moedas, pontos de controlo, chegada
  for (const k of world.coins) if (!k.got && Math.hypot(B.p.x - k.x, B.p.y - k.y, B.p.z - k.z) < 1.2) { k.got = true; k.m.visible = false; save.coins += k.value; store(); updCoins(); sfx.coin(); if (world.explore && world.coins.every((c) => c.got)) earnFor('city'); }
  for (const cp of world.checkpoints) if (!cp.on && Math.hypot(B.p.x - cp.x, B.p.z - cp.z) < 1.4 && Math.abs(B.feet - cp.y) < 1.2) {
    world.checkpoints.forEach((o) => { if (o.index <= cp.index) { o.on = true; o.pad.material = o.pad.material.clone(); o.pad.material.color.set('#43a047'); } });
    me.cpPos = new THREE.Vector3(cp.x, cp.y, cp.z); sfx.check(); toast(`Ponto de controlo ${cp.index + 1}/${world.stages - 1} ✅`);
  }
  if (world.finishPos && !me.finished && Math.hypot(B.p.x - world.finishPos.x, B.p.z - world.finishPos.z) < 2.2 && Math.abs(B.feet - world.finishPos.y) < 2) playerFinish();
  // gatilhos (portais, loja)
  for (const t of world.triggers) {
    const all = [B, ...bots.map((b) => b.body)];
    for (const who of all) {
      const inside = Math.abs(who.p.x - t.x) < t.w / 2 && Math.abs(who.p.z - t.z) < t.d / 2 && Math.abs(who.feet - (t.y - t.h / 2)) < t.h;
      if (inside && !t.inside.has(who)) { t.inside.add(who); t.fn(who); } else if (!inside) t.inside.delete(who);
    }
  }
  if (world.id === 'lobby') { const ins = world.triggers.some((t) => t.inside.has(B)); if (!ins) { me.portalLock = false; me.shopLock = false; } }
}
function playerFinish() {
  me.finished = true; sfx.win(); me.avatar.emote('cheer');
  const secs = (performance.now() - worldStart) / 1000; let reward = 0, title, extra = '';
  if (world.race) {
    raceState.order.push(save.name); const place = raceState.order.length; reward = [60, 40, 25][place - 1] || 10;
    if (place === 1) save.raceWins = (save.raceWins || 0) + 1;
    title = place === 1 ? '🥇 Ganhaste a corrida!' : place === 2 ? '🥈 2.º lugar!' : place === 3 ? '🥉 3.º lugar!' : `🏁 ${place}.º lugar`;
    addChat(save.name, 'gg!', 'chat'); me.avatar.say('gg!');
    setTimeout(() => { const b = bots.find((x) => !x.finished); if (b) b.say(rnd(['gg', 'és muito rápida!', 'boa corrida 👏']), ctx); }, 900);
  } else {
    const first = !save.done[world.id]; reward = first ? WORLDS[world.id].reward : Math.round(WORLDS[world.id].reward / 2);
    save.done[world.id] = (save.done[world.id] || 0) + 1; title = '🏁 Conseguiste!'; extra = first ? '<br>Primeira vez! Prémio a dobrar.' : '';
    setTimeout(() => bots.slice(0, 2).forEach((b, i) => setTimeout(() => b.say(rnd(['parabéns ' + save.name + '!', 'gg!', 'boa!! 👏', 'és mesmo boa']), ctx), i * 900)), 700);
  }
  save.coins += reward; store(); updCoins();
  if (!world.race || raceState.order.length === 1) setTimeout(() => earnFor(world.id), 2500);
  setTimeout(() => modal(`<h3>${title}</h3><p>Tempo: ${fmt(secs)} · Quedas: ${deaths}${extra}</p>${world.race ? resultsHtml() : ''}<p style="font-size:22px;font-weight:900;color:#f57f17">+${reward} 🪙</p>
    <div class="row"><button class="btn y" id="mAgain">Outra vez</button><button class="btn" id="mHome">🏠 Praça</button></div>`, () => {
      $('mAgain').onclick = () => { closeModal(); loadWorld(world.id); };
      $('mHome').onclick = () => { closeModal(); loadWorld('lobby', world.id); };
    }), 1400);
}
function resultsHtml() { return `<div class="res">${raceState.order.map((n, i) => `<div class="${n === save.name ? 'me' : ''}"><span>${i + 1}.º ${n}</span><span>${['🥇', '🥈', '🥉'][i] || ''}</span></div>`).join('')}</div>`; }
const fmt = (s) => `${0 | s / 60}:${String(0 | s % 60).padStart(2, '0')}`;

let last = performance.now(), inkT = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (world) {
    lobbyAge += dt; raceTick(dt); hideTick(dt); buildTick();
    const n = Math.ceil(dt / 0.0167);
    for (let i = 0; i < n; i++) { const h = dt / n; world.update(h); if (mode !== 'title') playerStep(h); for (const b of [...bots]) b.update(h, ctx); }
  }
  try { netTick(dt); } catch (e) { console.warn(e); }
  gearTick(dt, now); magicTick(dt); powersTick(dt); starsTick(dt);
  { const vis = mode !== 'shop'; for (const b of bots) if (b.avatar.root.visible !== vis) { b.avatar.root.visible = vis; if (b.avatar.pet) b.avatar.pet.visible = vis; } }
  inkT -= dt; if (inkT <= 0) { inkT = 0.4; for (const b of bots) b.avatar.setInk(b.avatar.root.position.distanceTo(camera.position) < 16); }
  // personagem
  const B = me.body; me.avatar.root.position.set(B.p.x, B.p.y - HH, B.p.z);
  if (mode === 'shop' || mode === 'title') me.avatar.body.rotation.y += dt * 0.6;
  else { let dr = B.face - me.avatar.body.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); me.avatar.body.rotation.y += dr * 0.25; }
  me.avatar.update(dt, { speed: Math.hypot(B.v.x, B.v.z), grounded: !!B.ground || !world, vy: B.v.y, jet: B.jet ? B.jetting : undefined });
  myAura.update(dt, me.avatar.root, true, me.avatar.root.visible && me.avatar.body.visible);
  if (world) { const g = world.groundBelow(B.p.x, B.p.z, B.feet); shadow.visible = g.top > -1e8; if (shadow.visible) { shadow.position.set(B.p.x, g.top + 0.02, B.p.z); shadow.scale.setScalar(Math.max(0.4, 1 - (B.feet - g.top) * 0.08)); } }
  // câmara
  if (mode === 'shop' || mode === 'title') {
    // na loja a personagem fica na metade de cima do ecrã (o painel ocupa a de baixo)
    const front = new THREE.Vector3(B.p.x, B.p.y + (mode === 'shop' ? 1.2 : 0.5), B.p.z + (mode === 'shop' ? 7.5 : 6.5));
    camera.position.lerp(front, 0.12); camera.lookAt(B.p.x, B.p.y + (mode === 'shop' ? -1.9 : 0.35), B.p.z);
  } else {
    const cx = B.p.x - Math.sin(camYaw) * Math.cos(camPitch) * camDist, cz = B.p.z - Math.cos(camYaw) * Math.cos(camPitch) * camDist, cy = B.p.y + 1 + Math.sin(camPitch) * camDist;
    const hx = B.p.x, hy = B.p.y + 0.8, hz = B.p.z; const t = world ? camHit(hx, hy, hz, cx, cy, cz) : 1;
    const want = new THREE.Vector3(hx + (cx - hx) * t, hy + (cy - hy) * t, hz + (cz - hz) * t);
    if (t < 0.999) camera.position.copy(want); else camera.position.lerp(want, 0.15); camera.lookAt(hx, hy, hz);
    if (zoomOn) { camera.fov += (22 - camera.fov) * 0.15; camera.updateProjectionMatrix(); } else if (camera.fov !== 60) { camera.fov += (60 - camera.fov) * 0.2; if (Math.abs(camera.fov - 60) < 0.2) camera.fov = 60; camera.updateProjectionMatrix(); }
  }
  if (world?.portals) world.portals.forEach((p, i) => { p.glow.material.opacity = 0.45 + Math.sin(now / 300 + i) * 0.15; });
  renderer.render(scene, camera); requestAnimationFrame(loop);
}

/* ================= interface ================= */
function show(id, on) { $(id).classList.toggle('hidden', !on); }
function updCoins() { $('coins').textContent = `🪙 ${save.coins}`; $('shopCoins').textContent = `🪙 ${save.coins}`; $('titleCoins').textContent = `🪙 ${save.coins} moedas`; }
function closePanels() { ['shop', 'chatP', 'emoteP', 'playersP', 'worldsP', 'familyP', 'bagP', 'magicP'].forEach((p) => show(p, false)); if (mode === 'shop') { mode = world ? 'play' : 'title'; if (world) show('hud', true); } }
document.querySelectorAll('[data-close]').forEach((b) => b.onclick = () => { closePanels(); sfx.pop(); });
function modal(html, after) { $('modalCard').innerHTML = html; show('modal', true); after?.(); }
function closeModal() { show('modal', false); }
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---- loja e avatar ---- */
let shopTab = 'hair';
function openShop() { closePanels(); mode = 'shop'; me.body.v.set(0, me.body.v.y, 0); show('shop', true); show('hud', false); drawShop(); }
function drawShop() {
  updCoins();
  $('shopTabs').innerHTML = SLOTS.map((s) => `<button class="tab ${(s.tab || s.slot) === shopTab ? 'sel' : ''}" data-tab="${s.tab || s.slot}">${s.icon} ${s.name}</button>`).join('') + `<button class="tab ${shopTab === 'name' ? 'sel' : ''}" data-tab="name">✏️ Nome</button>`;
  $('shopTabs').querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => { shopTab = b.dataset.tab; sfx.pop(); drawShop(); });
  const S = SLOTS.find((s) => (s.tab || s.slot) === shopTab); const a = save.avatar; let h = '';
  if (shopTab === 'name') {
    h = `<div class="row"><input id="nameIn" maxlength="16" value="${esc(save.name)}" placeholder="O teu nome"><button class="btn" id="nameOk">Guardar</button></div><p style="color:#78909c;font-size:13px">É o nome que aparece por cima da tua personagem.</p>`;
  } else {
    if (S.colors) {
      const key = S.colorKey || S.slot; h += `<div class="sws">${S.colors.map((c) => `<button class="sw ${a[key] === c ? 'sel' : ''}" style="background:${c}" data-color="${c}"></button>`).join('')}</div>`;
    }
    const list = itemsFor(shopTab);
    if (list.length) h += `<div class="grid">${list.map((i) => { const own = save.owned.includes(i.id), sel = a[i.slot] === i.id;
      return `<button class="it ${sel ? 'sel' : ''}" data-item="${i.id}"><span class="e"><img class="th" data-th="${i.id}" alt="">${i.icon}</span>${i.name}${POWERS_TXT[i.id] ? `<small style="display:block;color:#0288d1;font-weight:800">${POWERS_TXT[i.id]}</small>` : ''}${own ? (sel ? '<span class="ok">✔ A usar</span>' : '<span class="ok">Teu</span>') : `<span class="pr">🪙 ${i.price}</span>`}</button>`; }).join('')}</div>`;
  }
  $('shopBody').innerHTML = h;
  $('shopBody').querySelectorAll('[data-color]').forEach((b) => b.onclick = () => { save.avatar[S.colorKey || S.slot] = b.dataset.color; applyAvatar(); drawShop(); sfx.pop(); });
  $('shopBody').querySelectorAll('[data-item]').forEach((b) => b.onclick = () => tapItem(item(b.dataset.item)));
  queueThumbs();
  const ok = $('nameOk'); if (ok) ok.onclick = () => { const v = $('nameIn').value.trim().replace(/\s+/g, '_').slice(0, 16); if (v.length < 2) return toast('Escolhe um nome com 2 letras ou mais'); save.name = v; save.named = true; store(); me.avatar.setName(v, 'rgba(41,98,255,.6)'); toast('Nome guardado ✅'); sfx.buy(); };
}
function tapItem(it) {
  if (save.owned.includes(it.id)) { save.avatar[it.slot] = it.id; applyAvatar(); drawShop(); sfx.pop(); return; }
  const prevCfg = { ...save.avatar }; me.avatar.setConfig({ ...save.avatar, [it.slot]: it.id }, scene); // experimentar
  const can = save.coins >= it.price;
  modal(`<h3>${it.icon} ${it.name}</h3><p>${can ? `Comprar por <b>🪙 ${it.price}</b>?` : `Faltam <b>🪙 ${it.price - save.coins}</b> moedas. Ganha moedas nos mundos!`}</p>
    <div class="row">${can ? '<button class="btn y" id="mBuy">Comprar</button>' : ''}<button class="btn g" id="mNo">${can ? 'Agora não' : 'OK'}</button></div>`, () => {
    if ($('mBuy')) $('mBuy').onclick = () => { save.coins -= it.price; save.owned.push(it.id); save.avatar[it.slot] = it.id; store(); applyAvatar(); closeModal(); drawShop(); sfx.buy(); toast(`${it.icon} Comprado!`); };
    $('mNo').onclick = () => { closeModal(); me.avatar.setConfig(prevCfg, scene); };
  });
}
function applyAvatar() { store(); me.avatar.setConfig(save.avatar, scene); me.avatar.setName(save.name, 'rgba(41,98,255,.6)'); setAbilities(); net.send(helloMsg()); }
const POWERS_TXT = { 'back-jet': '🚀 voa com o salto', ...Object.fromEntries(['back-angel', 'back-fairy', 'back-dragon', 'back-butterfly', 'back-bat', 'back-bee', 'back-phoenix', 'back-cape', 'back-balloon'].map((k) => [k, '🪽 plana no ar'])) };
/** Itens das costas dão poderes: asas e capa planam, mochila foguete dá salto duplo. */
function setAbilities() {
  const bk = save.avatar.back || '';
  me.body.speedMul = 1; me.body.jumpMul = 1; me.body.gravMul = 1; me.body.glideV = 2.6;
  me.body.glide = ['back-angel', 'back-fairy', 'back-dragon', 'back-butterfly', 'back-bat', 'back-bee', 'back-phoenix', 'back-cape', 'back-balloon'].includes(bk);
  me.body.airJumps = 0; me.body.jet = bk === 'back-jet';
  if (typeof heldPassive === 'function') heldPassive();
}

/* ---- chat ---- */
const PHRASES = ['olá! 👋', 'queres ser meu amigo?', 'bora ao obby!', 'bora para a torre!', 'bora corrida!', 'gosto da tua roupa', 'segue-me!', 'gg', 'lol 😂', 'espera por mim!', 'consegui! 🎉', 'adeus!'];
$('bChat').onclick = () => { closePanels(); show('chatP', true); $('chatBody').innerHTML = PHRASES.map((p) => `<button class="phr">${p}</button>`).join(''); $('chatBody').querySelectorAll('.phr').forEach((b) => b.onclick = () => { sayMe(b.textContent); closePanels(); }); };
function sayMe(t) {
  me.avatar.say(t); addChat(save.name, t); net.send({ t: 'say', text: t });
  const near = bots.filter((b) => b.body.p.distanceTo(me.body.p) < 14).sort(() => Math.random() - 0.5);
  const reply = (b, txt, d = 900) => setTimeout(() => { if (!b.gone) b.say(txt.replace('{n}', save.name), ctx); }, d + Math.random() * 1200);
  if (/olá|oi/.test(t)) near.slice(0, 2).forEach((b, i) => reply(b, rnd(['olá {n}!', 'oi oi 👋', 'olá!!', 'oi {n}']), 700 + i * 900));
  else if (/amigo/.test(t)) { const b = near[0]; if (b) { reply(b, rnd(['sim!! 😄', 'claro!', 'bora!']), 800); setTimeout(() => friendRequest(b, true), 2400); } }
  else if (/bora/.test(t)) near.slice(0, 2).forEach((b, i) => reply(b, rnd(['bora!', 'siiim', 'vou contigo', 'já vou']), 700 + i * 800));
  else if (/gg/.test(t)) near.slice(0, 1).forEach((b) => reply(b, 'gg'));
  else if (/roupa/.test(t)) near.slice(0, 1).forEach((b) => reply(b, rnd(['obrigada!! 😊', 'obrigado! comprei na loja', 'a tua também é fixe'])));
  else if (/segue/.test(t)) near.slice(0, 1).forEach((b) => { reply(b, 'ok!'); b.target = null; b.follow = 25; });
  else if (/adeus/.test(t)) near.slice(0, 2).forEach((b) => reply(b, rnd(['adeus!', 'xau {n}', 'até logo 👋'])));
  else if (near[0] && Math.random() < 0.6) reply(near[0], rnd(['lol', 'sim', 'haha', '😂']));
}

/* ---- emotes ---- */
$('bEmote').onclick = () => { closePanels(); show('emoteP', true); };
document.querySelectorAll('[data-emote]').forEach((b) => b.onclick = () => { me.avatar.emote(b.dataset.emote); net.send({ t: 'emote', k: b.dataset.emote }); closePanels(); sfx.pop(); });

/* ---- jogadores e amigos ---- */
$('bPlayers').onclick = () => { closePanels(); show('playersP', true); drawPlayers(); };
function drawPlayers() {
  $('playersTitle').textContent = `👥 Servidor #${serverId} · ${bots.length + 1} jogadores`;
  const row = (name, color, right, sub = '') => `<div class="pl"><span class="dot" style="background:${color}"></span><span class="n">${esc(name)}<small>${sub}</small></span>${right}</div>`;
  let h = row(save.name + ' (tu)', save.avatar.shirt, '', `🪙 ${save.coins}`);
  for (const r of remotes.values()) h += row('🟠 ' + r.name, r.cfg?.shirt || '#ff9800', `<span style="color:#ef6c00;font-weight:900">a jogar contigo</span>`, r.world ? `${WORLDS[r.world]?.icon || ''} ${WORLDS[r.world]?.name || ''}` : '');
  bots.forEach((b) => { const fr = save.friends.includes(b.name); h += row(b.name, b.avatar.cfg.shirt, fr ? '<span style="color:#2e7d32;font-weight:900">⭐ Amigo</span>' : `<button class="btn" data-add="${esc(b.name)}">➕ Amigo</button>`, b.finished ? 'acabou o mundo 🏁' : b.hiding && !b.found ? 'escondido 🤫' : 'a jogar'); });
  if (save.friends.length) h += `<h3 style="margin:14px 0 6px">⭐ Os meus amigos (${save.friends.length})</h3>` + save.friends.map((n) => row(n, '#81c784', bots.some((b) => b.name === n) ? '<span style="color:#43a047;font-weight:800">● neste servidor</span>' : '<span style="color:#90a4ae">offline</span>')).join('');
  $('playersBody').innerHTML = h;
  $('playersBody').querySelectorAll('[data-add]').forEach((btn) => btn.onclick = () => { const b = bots.find((x) => x.name === btn.dataset.add); btn.disabled = true; btn.textContent = 'Pedido enviado…'; setTimeout(() => { if (b) { addFriend(b); b.say(rnd(['aceitei! 😄', 'boa, somos amigos!', 'yay ⭐']), ctx); } drawPlayers(); }, 1500 + Math.random() * 1500); });
}
function addFriend(b) {
  if (save.friends.includes(b.name)) return; save.friends.push(b.name); store();
  const fa = friendAvatars(); fa[b.name] = b.avatar.cfg; try { localStorage.setItem(SAVE_KEY + '-fa', JSON.stringify(fa)); } catch (e) {}
  b.friend = true; b.avatar.setName('⭐ ' + b.name, 'rgba(46,125,50,.65)'); sysMsg(`Tu e ${b.name} são agora amigos ⭐`); sfx.buy();
}
function friendRequest(b, auto) {
  if (save.friends.includes(b.name) || b.gone) return;
  if (auto) { addFriend(b); return; }
  modal(`<h3>⭐ Pedido de amizade</h3><p><b>${esc(b.name)}</b> quer ser teu amigo.</p><div class="row"><button class="btn y" id="fOk">Aceitar</button><button class="btn g" id="fNo">Agora não</button></div>`, () => {
    $('fOk').onclick = () => { closeModal(); addFriend(b); b.say('yay! 😄', ctx); };
    $('fNo').onclick = () => { closeModal(); };
  });
}
setInterval(() => { if (mode === 'play' && world?.id === 'lobby' && lobbyAge > 40 && Math.random() < 0.25 && $('modal').classList.contains('hidden')) { const b = bots.find((x) => !save.friends.includes(x.name) && x.body.p.distanceTo(me.body.p) < 15); if (b) friendRequest(b); } }, 30000);

/* ---- botões ---- */
$('bShop').onclick = openShop;
$('bHome').onclick = () => modal(`<h3>🏠 Voltar à praça?</h3><div class="row"><button class="btn" id="hY">Sim</button><button class="btn g" id="hN">Ficar</button></div>`, () => { $('hY').onclick = () => { closeModal(); loadWorld('lobby', world.id); }; $('hN').onclick = closeModal; });
$('bPlay').onclick = () => { audio(); show('title', false); loadWorld('lobby'); };
$('bAvatarTitle').onclick = () => { audio(); show('title', false); openShop(); };
document.querySelectorAll('[data-close="shop"]').forEach((b) => b.addEventListener('click', () => { if (!world) { show('title', true); mode = 'title'; } }));

/* ---- arranque: ecrã inicial com a personagem ---- */
function titleScene() {
  scene.background = new THREE.Color('#9fd8ff');
  const g = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 0.4, 32), new THREE.MeshLambertMaterial({ color: '#7cb342' })); g.position.y = -0.2; scene.add(g); titleScene.g = g;
  me.body.p.set(0, HH, 0);
}
titleScene(); store(); updCoins(); mode = 'title';
if (gift1000) setTimeout(() => toast('🎁 Presente: tens agora 1000 moedas!', 3500), 800);
const _load = loadWorld; // remover o pedestal ao entrar num mundo
window.__bl = { get info() { return renderer.info.render; }, get bots() { return bots; }, get world() { return world; }, me, save, loadWorld: (id) => { if (titleScene.g) { scene.remove(titleScene.g); titleScene.g = null; } _load(id); } };
$('bPlay').onclick = () => {
  audio();
  const go = () => { show('title', false); save.coins = (save.coins || 0) + 100; store(); updCoins(); window.__bl.loadWorld('lobby'); setTimeout(() => { toast('🎁 Bónus de entrada: +100 moedas!', 3000); sfx.buy(); }, 1200); };
  if (save.named) return go();
  modal(`<h3>👋 Como te chamas?</h3><p>O teu nome aparece por cima da tua personagem.</p><div class="row"><input id="firstName" maxlength="16" placeholder="O teu nome"></div><div class="row"><button class="btn y" id="fnOk">Entrar ▶</button></div>`, () => {
    $('fnOk').onclick = () => { const v = $('firstName').value.trim().replace(/\s+/g, '_').slice(0, 16); if (v.length < 2) return toast('Escreve o teu nome (2 letras ou mais)'); save.name = v; save.named = true; store(); me.avatar.setName(v, 'rgba(41,98,255,.6)'); closeModal(); go(); };
  });
};
document.addEventListener('visibilitychange', () => { if (document.hidden) { keys.KeyW = keys.KeyA = keys.KeyS = keys.KeyD = false; } });
requestAnimationFrame(loop);

/* ================= escolher mundo ================= */
function drawWorlds() {
  const cur = world?.id;
  $('worldsBody').innerHTML = `<label style="display:flex;gap:10px;align-items:center;margin:0 0 10px;font-weight:800;color:#c62828"><input type="checkbox" id="wIntr" ${save.noIntruders ? '' : 'checked'} style="width:22px;height:22px"> 😈 Intrusos nos mundos (2 maus que te perseguem)</label>` + Object.entries(WORLDS).map(([id, w]) => `<button class="wcard${id === cur ? ' cur' : ''}" data-world="${id}"><span class="wi">${w.icon}</span><span><b>${w.name}</b><small>${w.desc || ''}${save.done?.[id] ? ' · ✅ feito' : ''}</small></span><span class="wn">👥 ${BOT_COUNT[id] + 1}</span></button>`).join('');
  $('wIntr').onchange = (e) => { save.noIntruders = !e.target.checked; store(); if (save.noIntruders) { bots.filter((b) => b.intruder).forEach((b) => b.avatar.dispose()); bots = bots.filter((b) => !b.intruder); updServer(); toast('Sem intrusos 😇'); } else { spawnIntruders(); toast('😈 Cuidado: chegaram os intrusos!'); } };
  document.querySelectorAll('[data-world]').forEach((b) => b.onclick = () => { sfx.pop(); const id = b.dataset.world; closePanels(); if (id !== cur) loadWorld(id, cur); });
}
$('bWorlds').onclick = () => { closePanels(); show('worldsP', true); drawWorlds(); };

/* ================= miniaturas desenhadas dos itens ================= */
const thumbCache = new Map(); let thumbR = null, thumbQ = [], thumbBusy = false;
const thumbScene = new THREE.Scene(); thumbScene.add(new THREE.HemisphereLight(0xffffff, 0x8a9aa8, 1.8)); { const l = new THREE.DirectionalLight(0xffffff, 1.4); l.position.set(2, 4, 5); thumbScene.add(l); }
const thumbCam = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
const VIEW = { eyes: [1.97, 1.45, 0], mouth: [1.92, 1.5, 0], hair: [2.05, 2.3, 0.35], hat: [2.2, 2.6, 0.35], glasses: [1.97, 1.6, 0.2], top: [1.25, 2.0, 0.25], pattern: [1.3, 1.7, 0], bottom: [0.62, 2.1, 0.25], shoes: [0.12, 1.4, 0.6], back: [1.3, 3.2, Math.PI - 0.5] };
function thumbFor(it) {
  if (!thumbR) { try { thumbR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); thumbR.setSize(112, 112); thumbR.setPixelRatio(1); } catch (e) { return null; } }
  const cfg = { ...save.avatar, [it.slot]: it.id }; if (it.slot === 'back') cfg.hair = 'hair-short'; const key = it.id + JSON.stringify(cfg);
  if (thumbCache.has(key)) return thumbCache.get(key);
  let root;
  if (it.slot === 'pet' || it.slot === 'petHat') {
    const petId = it.slot === 'pet' ? it.id : (save.avatar.pet !== 'pet-none' ? save.avatar.pet : 'pet-dog'); if (petId === 'pet-none') return null;
    const { group, head } = buildPetModel(petId); buildPetHat(head, it.slot === 'petHat' ? it.id : 'pethat-none'); inkAll(group); root = group; root.rotation.y = 0.5;
    thumbCam.position.set(0, 0.62, 2.0); thumbCam.lookAt(0, 0.48, 0);
  } else {
    const a = new Avatar(cfg); root = a.root; a.update(0, { speed: 0, grounded: true, vy: 0 });
    const [y, d, yaw] = VIEW[it.slot] || [1.3, 3, 0]; root.rotation.y = yaw;
    thumbCam.position.set(0, y + 0.08, d); thumbCam.lookAt(0, y, 0);
  }
  thumbScene.add(root); thumbR.render(thumbScene, thumbCam); thumbScene.remove(root); disposeOwn(root);
  const url = thumbR.domElement.toDataURL('image/png'); thumbCache.set(key, url); return url;
}
function queueThumbs() {
  thumbQ = [...document.querySelectorAll('img[data-th]')];
  if (!thumbBusy) { thumbBusy = true; requestAnimationFrame(stepThumbs); }
}
function stepThumbs() {
  const t0 = performance.now();
  while (thumbQ.length && performance.now() - t0 < 24) {
    const img = thumbQ.shift(); if (!img.isConnected) continue;
    const url = thumbFor(item(img.dataset.th)); if (url) { img.src = url; img.parentElement.classList.add('has'); }
  }
  if (thumbQ.length) requestAnimationFrame(stepThumbs); else thumbBusy = false;
}

setAbilities();

/* ================= baús do céu (prémio uma vez por dia) ================= */
function openChest(id, coins) {
  const k = 'chest:' + id, today = new Date().toISOString().slice(0, 10);
  save.chests = save.chests || {}; if (save.chests[k] === today) { toast('Este baú já foi aberto hoje 🎁 Volta amanhã!', 2200); return; }
  save.chests[k] = today; save.coins += coins; store(); updCoins(); sfx.win(); toast(`🎁 Baú do céu: +${coins} 🪙`, 2600); me.avatar.emote('cheer');
}
window.__openChest = openChest;

/* ================= jogar juntos (tempo real) ================= */
const NET_KEY = SAVE_KEY + '-net';
let netSave = {}; try { netSave = JSON.parse(localStorage.getItem(NET_KEY) || '{}'); } catch (e) {}
const storeNet = () => { try { localStorage.setItem(NET_KEY, JSON.stringify(netSave)); } catch (e) {} };
const remotes = new Map(); // id -> { name, cfg, world, avatar, target, rot, sp, g, vy }
let netStatus = 'off', netSendT = 0, netHelloT = 0;
function remotesHere() { return [...remotes.values()].filter((r) => r.world && r.world === world?.id); }
const helloMsg = () => ({ t: 'hi', name: save.name, cfg: save.avatar, w: world?.id || null, h: save.held || null, fx: save.effect || null });
const net = new Net({
  status: (st, info) => { netStatus = st;
    if (st === 'host') { netSave.role = 'host'; netSave.code = info; storeNet(); }
    if (st === 'notfound') toast('A sala ainda não está aberta. A tentar outra vez…', 2400);
    if (st === 'error') toast('Não foi possível ligar 😕 (' + info + ')', 2600);
    drawFamily(); updFamBtn(); },
  open: (id) => { net.send(helloMsg()); netStatus = 'on'; if (net.role === 'guest') { netSave.role = 'guest'; netSave.code = net.code; storeNet(); } sfx.buy(); drawFamily(); updFamBtn(); },
  close: (id) => { dropRemote(id); drawFamily(); updFamBtn(); },
  msg: (from, d) => onNet(from, d),
});
function dropRemote(id) { const r = remotes.get(id); if (!r) return; if (r.avatar) r.avatar.dispose(); r.aura?.clear(); remotes.delete(id); sysMsg(`${r.name} saiu da sala`); updServer(); updFollow(); }
function onNet(from, d) {
  if (d.t === 'bye') return dropRemote(d.from);
  let r = remotes.get(from);
  if (!r) { if (d.t !== 'hi' && d.t !== 'st') return; r = { name: d.name || '…', cfg: d.cfg || null, world: null, avatar: null, target: new THREE.Vector3(), rot: 0, sp: 0, g: true, vy: 0 }; remotes.set(from, r); if (d.t === 'hi') { sysMsg(`🟠 ${r.name} entrou na sala — estão a jogar juntos!`); toast(`👨‍👧 ${r.name} está a jogar contigo!`, 2600); } net.send(helloMsg()); }
  if (d.t === 'hi') { const changed = JSON.stringify(d.cfg) !== JSON.stringify(r.cfg) || d.name !== r.name; r.name = d.name; r.cfg = d.cfg; r.held = d.h; if (r.avatar) r.avatar.setHeld(r.held); r.fx = d.fx; if (r.aura) r.aura.set(r.fx); if (d.w) setRemoteWorld(r, d.w); if (changed && r.avatar) { r.avatar.dispose(); r.avatar = null; ensureRemoteAvatar(r); } }
  else if (d.t === 'st') { if (d.w !== r.world) setRemoteWorld(r, d.w); r.target.set(d.p[0], d.p[1], d.p[2]); r.rot = d.r; r.sp = d.s; r.g = d.g; r.vy = d.v; r.jet = d.j; if (!r.seen) { r.seen = true; r.cur = r.target.clone(); } }
  else if (d.t === 'say') { addChat('🟠 ' + r.name, d.text); r.avatar?.say(d.text); }
  else if (d.t === 'emote') r.avatar?.emote(d.k);
  else if (d.t === 'use') { r.avatar?.useAnim(); if (r.avatar && r.world === world?.id) gearFx(d.k, r.avatar, false); }
  else if (d.t === 'hit' && d.to === net.peer?.id) hitMe(d.k, r.name);
  else if (d.t === 'cast' && r.avatar && r.world === world?.id) castFx(d.k, r.avatar, r.aura, r, d);
  else if (d.t === 'blk' && world?.build && r.world === 'build') { if (d.op) world.place(d.x, d.y, d.z, d.c, true); else { const s = world.placed.get(`${d.x},${d.y},${d.z}`); if (s) world.remove(s); } saveBuild(); }
  else if (d.t === 'come' && d.w && d.w !== world?.id) { toast(`${r.name} chama-te para ${WORLDS[d.w]?.name || ''}!`, 2600); updFollow(); }
}
function setRemoteWorld(r, w) {
  const old = r.world; r.world = w; r.seen = false;
  if (old && w && old !== w) sysMsg(`🟠 ${r.name} foi para ${WORLDS[w]?.icon || ''} ${w === 'lobby' ? 'a Praça' : WORLDS[w]?.name || ''}`);
  if (r.avatar && w !== world?.id) { r.avatar.dispose(); r.avatar = null; }
  updServer(); updFollow();
}
function ensureRemoteAvatar(r) {
  if (r.avatar || !r.cfg || r.world !== world?.id) return;
  r.avatar = new Avatar(migrateAvatar(r.cfg), r.name); r.avatar.setName('🟠 ' + r.name, 'rgba(239,108,0,.8)'); scene.add(r.avatar.root); r.avatar.buildPet(scene); if (r.held) r.avatar.setHeld(r.held);
  if (r.cur) r.avatar.root.position.copy(r.cur);
}
function netWorldChanged() {
  for (const r of remotes.values()) { if (r.avatar) { r.avatar.dispose(); r.avatar = null; } r.seen = false; }
  net.send({ ...helloMsg() }); updServer(); updFollow();
}
function netTick(dt) {
  if (!net.connected) return;
  netSendT -= dt; netHelloT -= dt;
  if (netSendT <= 0 && world) { netSendT = 1 / 12; const B = me.body; net.send({ t: 'st', w: world.id, p: [+B.p.x.toFixed(2), +(B.p.y - HH).toFixed(2), +B.p.z.toFixed(2)], r: +me.avatar.body.rotation.y.toFixed(2), s: +Math.hypot(B.v.x, B.v.z).toFixed(1), g: !!B.ground, v: +B.v.y.toFixed(1), j: !!B.jetting }); }
  if (netHelloT <= 0) { netHelloT = 5; net.send(helloMsg()); }
  for (const r of remotes.values()) {
    if (r.world !== world?.id || !r.seen) continue;
    ensureRemoteAvatar(r); if (!r.avatar) continue;
    r.cur = r.cur || r.target.clone(); const d = r.cur.distanceTo(r.target);
    if (d > 6) r.cur.copy(r.target); else r.cur.lerp(r.target, Math.min(1, dt * 12));
    r.avatar.root.position.copy(r.cur);
    let dr = r.rot - r.avatar.body.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); r.avatar.body.rotation.y += dr * 0.3;
    r.avatar.update(dt, { speed: r.sp, grounded: r.g, vy: r.vy, jet: r.cfg?.back === 'back-jet' ? !!r.jet : undefined });
    if (!r.aura) { r.aura = new Aura(scene); r.aura.set(r.fx); } r.aura.update(dt, r.avatar.root, true, r.avatar.body.visible);
  }
}
function updFollow() {
  const b = $('followBtn'); if (!b) return;
  const other = [...remotes.values()].find((r) => r.world && r.world !== world?.id && mode === 'play');
  if (other) { b.textContent = `👉 Ir ter com ${other.name} (${WORLDS[other.world]?.icon || ''} ${other.world === 'lobby' ? 'Praça' : WORLDS[other.world]?.name || ''})`; b.dataset.w = other.world; b.classList.remove('hidden'); }
  else b.classList.add('hidden');
}
$('followBtn').onclick = () => { const w = $('followBtn').dataset.w; if (w && w !== world?.id) { sfx.pop(); loadWorld(w, world?.id); } };
function updFamBtn() { const b = $('bFamily'); b.classList.toggle('on', net.connected); b.textContent = net.connected ? '👨‍👧✅' : '👨‍👧'; }
$('bFamily').onclick = () => { closePanels(); show('familyP', true); drawFamily(); };
function drawFamily() {
  const el = $('familyBody'); if (!el) return;
  const names = [...remotes.values()].map((r) => esc(r.name));
  let h = '';
  if (net.connected) {
    h += `<p class="fam-ok">✅ Ligados! A jogar com <b>${names.join(', ') || '…'}</b></p>`;
    if (net.role === 'host') h += `<p>Código da sala: <span class="code">${net.code}</span></p>`;
    h += `<div class="row"><button class="btn y" id="famCall">📣 Chamar para este mundo</button></div>`;
    h += `<label style="display:flex;gap:10px;align-items:center;margin:12px 0;font-weight:800;color:#37474f"><input type="checkbox" id="famNoBots" ${save.noBots ? 'checked' : ''} style="width:22px;height:22px"> Só a família (sem os jogadores a fingir)</label>`;
    h += `<div class="row"><button class="btn g" id="famLeave">Sair da sala</button></div>`;
  } else if (net.role === 'host') {
    h += `<p>Sala aberta! No outro aparelho, abre <b>👨‍👧 Jogar juntos</b> → <b>Entrar</b> e escreve este código:</p><p class="code big">${net.code}</p><p class="muted">${netStatus === 'wait' ? 'A preparar a sala…' : 'À espera que entrem… (podem ser até 4 pessoas)'}</p><div class="row"><button class="btn g" id="famLeave">Fechar sala</button></div>`;
  } else if (net.role === 'guest') {
    h += `<p>A ligar à sala <span class="code">${esc(net.code)}</span>…</p><p class="muted">O outro aparelho tem de ter a sala aberta, com o jogo aberto.</p><div class="row"><button class="btn g" id="famLeave">Cancelar</button></div>`;
  } else {
    h += `<p>Joga com a família <b>em tempo real</b>, cada um no seu aparelho. Vêem-se um ao outro, falam no chat e podem construir juntos.</p>
      <div class="row"><button class="btn y" id="famHost">➕ Criar sala</button></div>
      ${netSave.role === 'host' && netSave.code ? `<div class="row"><button class="btn" id="famReHost">🔁 Abrir a minha sala ${netSave.code}</button></div>` : ''}
      <h3 style="margin:16px 0 6px">Entrar numa sala</h3>
      <div class="row"><input id="famCode" maxlength="5" placeholder="CÓDIGO" value="${netSave.role === 'guest' && netSave.code ? netSave.code : ''}" style="text-transform:uppercase;font-size:22px;letter-spacing:4px;text-align:center;width:150px"><button class="btn y" id="famJoin">Entrar</button></div>
      <p class="muted">Funciona melhor com os dois aparelhos na mesma rede Wi-Fi de casa.</p>`;
  }
  el.innerHTML = h;
  const on = (id, f) => { const b = $(id); if (b) b.onclick = f; };
  on('famHost', () => { sfx.pop(); net.host(); drawFamily(); });
  on('famReHost', () => { sfx.pop(); net.host(netSave.code); drawFamily(); });
  on('famJoin', () => { const v = ($('famCode').value || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (v.length !== 5) return toast('O código tem 5 letras/números'); sfx.pop(); net.join(v); drawFamily(); });
  on('famLeave', () => { net.leave(); for (const id of [...remotes.keys()]) dropRemote(id); drawFamily(); updFamBtn(); });
  { const cb = $('famNoBots'); if (cb) cb.onchange = () => { save.noBots = cb.checked; store(); if (save.noBots && world?.id !== 'hide') { bots.forEach((b) => b.avatar.dispose()); bots = []; updServer(); toast('Agora só estão vocês 👨‍👧'); } else if (!save.noBots) toast('Os outros jogadores voltam no próximo mundo'); }; }
  on('famCall', () => { net.send({ t: 'come', w: world?.id }); toast('Chamaste a família para este mundo 📣'); });
}
// voltar a ligar automaticamente à última sala
if (netSave.role === 'guest' && netSave.code) setTimeout(() => net.join(netSave.code), 2500);
else if (netSave.role === 'host' && netSave.code && netSave.auto) setTimeout(() => net.host(netSave.code), 2500);
window.__net = net; window.__remotes = remotes; window.__dbg = { get jet() { return me.body.jet; }, useGear: () => useGear(), botsInFront: (r) => botsInFront(r) };

/* ================= câmara: não atravessar paredes nem tetos ================= */
window.__camHit = (...a) => camHit(...a);
function camHit(ax, ay, az, bx, by, bz) {
  const dx = bx - ax, dy = by - ay, dz = bz - az; let best = 1;
  for (const s of world.solids) {
    if (s.off || !s.m.visible && s.w < 1) continue;
    const m = 0.25, lo = [s.x - s.w / 2 - m, s.y - s.h / 2 - m, s.z - s.d / 2 - m], hi = [s.x + s.w / 2 + m, s.y + s.h / 2 + m, s.z + s.d / 2 + m];
    const o = [ax, ay, az], d = [dx, dy, dz]; let t0 = 0, t1 = best, ok = true;
    for (let i = 0; i < 3 && ok; i++) {
      if (Math.abs(d[i]) < 1e-9) { if (o[i] < lo[i] || o[i] > hi[i]) ok = false; continue; }
      let a = (lo[i] - o[i]) / d[i], b = (hi[i] - o[i]) / d[i]; if (a > b) [a, b] = [b, a];
      t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) ok = false;
    }
    if (ok && t0 > 0.04 && t0 < best) best = t0;
  }
  return best >= 1 ? 1 : Math.max(0.12, best * 0.94);
}

/* ================= mochila: objetos escondidos ================= */
let gearGroup = null, zoomOn = false, useCd = 0;
const fx = []; // projéteis e partículas
save.gear = save.gear || []; save.held = save.held && save.gear.includes(save.held) ? save.held : null;
function spawnGear() {
  if (gearGroup) { scene.remove(gearGroup); disposeOwn(gearGroup); } gearGroup = new THREE.Group(); scene.add(gearGroup);
  for (const sp of world.gearSpots || []) {
    if (save.gear.includes(sp.id)) continue;
    const g = new THREE.Group(); g.position.set(sp.x, sp.y, sp.z); const m = buildGearModel(sp.id); m.scale.setScalar(gearItem(sp.id)?.mount === 'feet' ? 0.8 : 1.5); m.position.y = -0.4; g.add(m);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.05, 8, 32), new THREE.MeshBasicMaterial({ color: '#fff59d', transparent: true, opacity: 0.8 })); halo.rotation.x = Math.PI / 2; halo.position.y = -0.7; g.add(halo);
    const sp2 = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), new THREE.MeshBasicMaterial({ color: '#fffde7', transparent: true, opacity: 0.18, depthWrite: false })); g.add(sp2);
    g.userData = { id: sp.id, base: sp.y, model: m, halo }; gearGroup.add(g);
  }
}
function gearTick(dt, now) {
  if (useCd > 0) useCd -= dt;
  if (gearGroup) for (const g of [...gearGroup.children]) {
    g.userData.model.rotation.y += dt * 1.6; g.position.y = g.userData.base + Math.sin(now / 400) * 0.15; g.userData.halo.scale.setScalar(1 + Math.sin(now / 250) * 0.08);
    if (mode === 'play' && g.position.distanceTo(me.body.p) < 1.6) pickGear(g);
  }
  // íman de moedas
  if (save.held === 'g-magnet' && world) for (const k of world.coins) if (!k.got) { const dx = me.body.p.x - k.x, dy = me.body.p.y - k.y, dz = me.body.p.z - k.z, d = Math.hypot(dx, dy, dz); if (d < 9 && d > 0.3) { const s = Math.min(1, dt * 6 / d * 3); k.x += dx * s; k.y += dy * s; k.z += dz * s; k.m.position.set(k.x, k.y, k.z); } }
  // efeitos
  for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t -= dt; if (f.v) { if (f.grav) f.v.y -= f.grav * dt; f.m.position.addScaledVector(f.v, dt); }
    if (f.grow) f.m.scale.multiplyScalar(1 + f.grow * dt); if (f.fade) f.m.material.opacity = Math.max(0, f.t / f.life) * f.fade;
    if (f.hit && !f.done) { const P = f.m.position;
      for (const b of bots) if (!b.gone && b.body.p.distanceTo(P) < (f.hit === 'fire' ? 1.8 : 1.35)) { f.done = true; botHit(b, f.hit); break; }
      if (!f.done) for (const [id, r] of remotes) if (r.avatar && r.world === world?.id && r.cur && Math.hypot(r.cur.x - P.x, r.cur.y + 1 - P.y, r.cur.z - P.z) < 1.2) { f.done = true; net.send({ t: 'hit', to: id, k: f.hit }); r.avatar.say({ water: '💦', snow: '🥶', bubble: '🫧' }[f.hit] || '!'); break; }
      if (f.done && f.hit !== 'water') f.t = 0; }
    if (f.t <= 0) { scene.remove(f.m); if (f.own) f.m.geometry.dispose(); fx.splice(i, 1); } }
  // tamanhos temporários (varinha, martelo)
  for (const b of bots) if (b.fxT > 0) { b.fxT -= dt; if (b.fxT <= 0) b.avatar.root.scale.set(1, 1, 1); }
  if (me.fxT > 0) { me.fxT -= dt; if (me.fxT <= 0) me.avatar.root.scale.set(1, 1, 1); }
}
function pickGear(g) {
  const id = g.userData.id, it = gearItem(id); gearGroup.remove(g); disposeOwn(g);
  if (!save.gear.includes(id)) save.gear.push(id); store(); sfx.win(); me.avatar.emote('cheer');
  toast(`🎒 Encontraste: ${it.icon} ${it.name}! Está na mochila (${save.gear.length}/${GEAR.length})`, 3200); setTimeout(() => toast('Abre a 🎒 e toca nele para o segurar', 2600), 3300);
}
function heldPassive() {
  const B = me.body, p = gearItem(save.held)?.passive;
  if (B.fly > 1e6 && !world?.build) B.fly = 0;
  if (p === 'speed') B.speedMul = 1.6; if (p === 'hover') { B.speedMul = 1.45; B.glide = true; B.glideV = 2; }
  if (p === 'gravity') { B.jumpMul = 1.12; B.gravMul = 0.5; } if (p === 'spring') B.jumpMul = 1.42;
  if (p === 'umbrella') { B.glide = true; B.glideV = 1.6; } if (p === 'balloon') { B.glide = true; B.glideV = 1.1; B.jumpMul = 1.15; }
  if (p === 'carpet') B.fly = 1e9;
}
function applyHeld() {
  me.avatar.setHeld(save.held); setAbilities();
  const u = $('useBtn'), it = gearItem(save.held);
  if (it && it.use) { u.textContent = it.icon; u.dataset.punch = ''; u.classList.remove('hidden'); } else { u.textContent = '👊'; u.dataset.punch = '1'; u.classList.add('hidden'); }
  if (!it || it.use !== 'zoom') zoomOn = false;
  net.send(helloMsg());
}
const fwd = () => new THREE.Vector3(Math.sin(me.avatar.body.rotation.y), 0, Math.cos(me.avatar.body.rotation.y));
function shoot(kind, opts) {
  const f = fwd(), B = me.body; const geo = new THREE.SphereGeometry(opts.r, 12, 10);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: opts.color, transparent: true, opacity: opts.op ?? 0.95 }));
  m.position.set(B.p.x + f.x * 0.8, B.p.y + 0.5, B.p.z + f.z * 0.8); scene.add(m);
  const v = f.clone().multiplyScalar(opts.speed); v.y = opts.up || 0;
  fx.push({ m, v, t: opts.life, life: opts.life, grav: opts.grav || 0, hit: kind, own: true, fade: opts.fade });
}
function burst(pos, colors, n = 26, speed = 5) {
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.03), new THREE.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true })); m.position.copy(pos); scene.add(m);
    const a = Math.random() * Math.PI * 2, e = Math.random() * 1.2; fx.push({ m, v: new THREE.Vector3(Math.cos(a) * speed * Math.cos(e), Math.sin(e) * speed + 2, Math.sin(a) * speed * Math.cos(e)), t: 1.4, life: 1.4, grav: 9, own: true, fade: 1 }); }
}
function botsInFront(range, cos = 0.35) { const f = fwd(), B = me.body; return bots.filter((b) => { const dx = b.body.p.x - B.p.x, dz = b.body.p.z - B.p.z, d = Math.hypot(dx, dz); return d < range && Math.abs(b.body.p.y - B.p.y) < 2.5 && (d < 0.8 || (dx * f.x + dz * f.z) / d > cos); }); }
function remotesInFront(range) { const f = fwd(), B = me.body; return [...remotes.entries()].filter(([, r]) => { if (!r.avatar || r.world !== world?.id || !r.cur) return false; const dx = r.cur.x - B.p.x, dz = r.cur.z - B.p.z, d = Math.hypot(dx, dz); return d < range && (d < 0.8 || (dx * f.x + dz * f.z) / d > 0.35); }); }
const BOT_SAY = { sword: ['ai! 😂', 'ei!! 🤣', 'não vale!', 'espera aí!'], water: ['molhaste-me! 💦', 'aaah água fria!', 'hahaha 💦'], snow: ['brrr 🥶', 'que frio!', 'vou-me vingar ❄️'], bubble: ['estou a voar! 🫧', 'uiii', 'tira-me daqui 😂'], wand: ['fiquei pequenino!', 'magia?! 🪄', 'heheh'], hammer: ['boing! 😵', 'fiquei achatado!', 'haha'], photo: ['📸', 'xis!', 'sai bem?'], confetti: ['festa!! 🎉', 'yay!', 'woo!'] };
function botHit(b, kind) {
  const B = me.body, dx = b.body.p.x - B.p.x, dz = b.body.p.z - B.p.z, d = Math.hypot(dx, dz) || 1;
  if (b.shieldT > 0) return;
  if (kind === 'snow') kind = 'ice';
  if (['sword', 'hammer', 'fire', 'water'].includes(kind)) { b.body.v.set(dx / d * (kind === 'fire' ? 9 : 5), 5, dz / d * (kind === 'fire' ? 9 : 5)); b.body.ground = null; }
  if (kind === 'pie') { b.avatar.creamFace(4); b.stun = 1.2; b.say(rnd(['não vejo nada!! 🥧', 'hmm é de natas 😋', 'a minha cara!!']), ctx); return; }
  if (kind === 'fire') { b.burnT = 2.6; }
  if (kind === 'ice') { b.stun = 3; freeze(b.avatar, 3); b.say(rnd(['estou congelado!! 🥶', 'brrrr', 'não me consigo mexer!']), ctx); burst(b.body.p.clone(), ['#b3e5fc', '#e1f5fe', '#4fc3f7'], 14, 2); return; }
  if (kind === 'tornado') { b.body.fly = 2.2; b.body.v.set(dx / d * 4, 11, dz / d * 4); b.body.ground = null; b.say(rnd(['uaaaaa 🌪️', 'socorro estou a voar!', 'que tontura 😵']), ctx); b.avatar.setDizzy(3); return; }
  if (['sword', 'hammer', 'fire', 'water', 'bubble', 'wand'].includes(kind)) { b.hurt(kind, ctx); if (kind === 'fire') { b.stun = 0.3; setTimeout(() => !b.gone && b.say(rnd(['ai que quente!! 🔥', 'estou a arder 😱', 'água! água!']), ctx), 200); } }
  if (kind === 'bubble') { b.body.fly = 2.5; b.body.v.y = 7; }
  if (kind === 'snow') { b.pause = 1.6; }
  if (kind === 'wand') { b.avatar.root.scale.setScalar(0.5); b.fxT = 8; }
  if (kind === 'hammer') { b.avatar.root.scale.set(1.15, 0.5, 1.15); b.fxT = 2; }
  if (kind === 'photo' || kind === 'confetti') b.avatar.emote(kind === 'photo' ? 'wave' : 'cheer');
  if ((kind === 'photo' || kind === 'confetti') && Math.random() < 0.7) b.say(rnd(BOT_SAY[kind] || ['!']), ctx);
}
/** Quando alguém da família me acerta. */
function hitMe(kind, who) {
  const B = me.body;
  const msg = { sword: `⚔️ ${who} deu-te com a espada de espuma!`, water: `💦 ${who} molhou-te!`, snow: `❄️ ${who} acertou-te com uma bola de neve!`, bubble: `🫧 ${who} pôs-te numa bolha!`, wand: `🪄 ${who} pôs-te pequenino!`, hammer: `🔨 Boing! ${who} achatou-te!`, fire: `🔥 ${who} atirou-te uma bola de fogo mágica!`, beam: `💥 ${who} acertou-te com um raio de energia!`, lightning: `🌩️ ${who} mandou-te um relâmpago!`, rain: `🌧️ ${who} pôs-te uma nuvem de chuva em cima!`, pie: `🥧 ${who} atirou-te uma tarte à cara!`, ice: `❄️ ${who} congelou-te!`, tornado: `🌪️ ${who} fez um tornado!` }[kind];
  if (msg) toast(msg, 2200);
  if ((me.shieldT || 0) > 0) { hurtMe(kind, who); return; }
  if (kind === 'pie') { me.avatar.creamFace(4); const c = $('cream'); c.classList.add('on'); setTimeout(() => c.classList.remove('on'), 3000); return; }
  if (kind === 'rain') { me.rainT = 6; return; }
  if (kind === 'lightning') { me.stun = 1.5; me.avatar.setDizzy(2); }
  if (kind === 'beam') { const f = fwd(); B.v.set(-f.x * 14, 9, -f.z * 14); B.ground = null; }
  if (kind === 'ice' || kind === 'snow') { me.stun = 2.5; freeze(me.avatar, 2.5); myAura.burst('❄️', B.p.clone(), 12, 2); return; }
  if (kind === 'tornado') { B.fly = Math.max(B.fly, 2); B.v.y = 11; B.ground = null; me.avatar.setDizzy(3); return; }
  if (!hurtMe(kind, who)) return;
  if (kind === 'fire') { const f = fwd(); B.v.set(-f.x * 8, 7, -f.z * 8); B.ground = null; me.burnT = 2.5; }
  if (kind === 'sword') { B.v.y = 6; B.ground = null; } if (kind === 'bubble') { B.fly = Math.max(B.fly, 2.5); B.v.y = 7; }
  if (kind === 'wand') { me.avatar.root.scale.setScalar(0.5); me.fxT = 8; } if (kind === 'hammer') { me.avatar.root.scale.set(1.15, 0.5, 1.15); me.fxT = 2; }
  if (kind === 'water') burst(B.p.clone().add(new THREE.Vector3(0, 1, 0)), ['#4fc3f7', '#b3e5fc'], 12, 2);
}
/** Efeito visual de usar um objeto (também para o avatar da família). */
function gearFx(kind, av, mine) {
  const p = av.root.position, f = new THREE.Vector3(Math.sin(av.body.rotation.y), 0, Math.cos(av.body.rotation.y));
  if (kind === 'confetti') burst(p.clone().add(new THREE.Vector3(f.x * 0.6, 2.2, f.z * 0.6)), ['#e53935', '#43a047', '#1e88e5', '#ffd600', '#ab47bc'], 40, 6);
  if (kind === 'photo') { const fl = $('flash'); fl.classList.add('on'); setTimeout(() => fl.classList.remove('on'), 120); }
  if (kind === 'wand' || kind === 'teleport') burst(p.clone().add(new THREE.Vector3(f.x, 1.6, f.z)), ['#fff59d', '#e1bee7', '#ffffff'], 18, 3);
}
function useGear() {
  const it = gearItem(save.held); if (useCd > 0 || mode !== 'play') return;
  if (!it || !it.use) { // murro: sem acessório na mão
    me.avatar.useAnim(); net.send({ t: 'use', k: 'melee' }); useCd = 0.45; tone(220, 0.08, 'triangle', 0.08);
    botsInFront(2.6).forEach((b) => botHit(b, 'sword')); remotesInFront(2.6).forEach(([id]) => net.send({ t: 'hit', to: id, k: 'sword' })); return; }
  const k = it.use, B = me.body; me.avatar.useAnim(); net.send({ t: 'use', k }); useCd = 0.35;
  switch (k) {
    case 'melee': case 'hammer': { const kind = k === 'melee' ? 'sword' : 'hammer'; tone(k === 'melee' ? 300 : 160, 0.1, 'triangle', 0.08); botsInFront(2.8).forEach((b) => botHit(b, kind)); remotesInFront(2.8).forEach(([id]) => net.send({ t: 'hit', to: id, k: kind })); useCd = 0.5; } break;
    case 'water': for (let i = 0; i < 4; i++) setTimeout(() => shoot('water', { r: 0.12, color: '#4fc3f7', speed: 16, up: 2.5, grav: 9, life: 1.1, op: 0.85 }), i * 60); tone(900, 0.12, 'sine', 0.04); useCd = 0.3; break;
    case 'snow': shoot('snow', { r: 0.2, color: '#ffffff', speed: 14, up: 5, grav: 14, life: 2 }); tone(500, 0.08, 'triangle', 0.05); useCd = 0.45; break;
    case 'bubble': shoot('bubble', { r: 0.45, color: '#b3e5fc', speed: 6, up: 0.6, life: 3.5, op: 0.5 }); tone(700, 0.15, 'sine', 0.05); useCd = 0.8; break;
    case 'wand': { const t = botsInFront(9, 0.6); t.slice(0, 1).forEach((b) => botHit(b, 'wand')); remotesInFront(9).slice(0, 1).forEach(([id]) => net.send({ t: 'hit', to: id, k: 'wand' })); gearFx('wand', me.avatar, true); tone(1200, 0.2, 'sine', 0.05); useCd = 1; } break;
    case 'confetti': gearFx('confetti', me.avatar, true); bots.filter((b) => b.body.p.distanceTo(B.p) < 14).forEach((b) => botHit(b, 'confetti')); sfx.win(); useCd = 1.5; break;
    case 'photo': gearFx('photo', me.avatar, true); bots.filter((b) => b.body.p.distanceTo(B.p) < 12).forEach((b) => botHit(b, 'photo')); tone(1500, 0.05, 'square', 0.05); toast('📸 Que linda foto!'); useCd = 1.2; break;
    case 'zoom': zoomOn = !zoomOn; toast(zoomOn ? '🔭 A ver ao longe' : '🔭 Vista normal'); break;
    case 'teleport': { const r = [...remotes.values()].find((x) => x.world === world?.id && x.cur); gearFx('teleport', me.avatar, true);
      if (r) { B.teleport(r.cur.clone().add(new THREE.Vector3(1.2, 0.2, 0))); toast(`✨ Foste ter com ${r.name}!`); } else { B.teleport(me.cpPos); toast('✨ Voltaste ao último ponto'); } sfx.check(); useCd = 2; } break;
    case 'tramp': { const f = fwd(); const x = B.p.x + f.x * 2, z = B.p.z + f.z * 2, y = (B.ground ? B.feet : world.groundBelow(x, z, B.feet + 0.5).top); if (y < -50) return; const s = world.bouncer(x, y + 0.25, z, 2.2, 2.2, 18, '#ff4081'); tempSolid(s, 10); sfx.pop(); useCd = 1.5; } break;
    case 'block': { const s = world.block(B.p.x, B.feet - 0.3, B.p.z, 2.4, 0.6, 2.4, '#80deea'); if (B.v.y < 0) B.v.y = 0; tempSolid(s, 6); tone(600, 0.06, 'square', 0.05); useCd = 0.6; } break;
  }
}
function tempSolid(s, secs) { const w0 = world; setTimeout(() => { if (world === w0) world.removeSolid(s); }, secs * 1000); }
$('useBtn').addEventListener('pointerdown', (e) => { e.preventDefault(); useGear(); audio(); });
addEventListener('keydown', (e) => { if (e.code === 'KeyE' || e.code === 'KeyF') useGear(); });
$('bBag').onclick = () => { closePanels(); show('bagP', true); drawBag(); };
function drawBag() {
  $('bagTitle').textContent = `🎒 A minha mochila · ${save.gear.length}/${GEAR.length}`;
  $('bagBody').innerHTML = `<p style="color:#607d8b;margin:0 0 10px">Os objetos estão escondidos pelos mundos. Toca num que já tenhas para o segurar.</p><div class="grid">` + GEAR.map((g) => {
    const has = save.gear.includes(g.id), sel = save.held === g.id;
    return has ? `<button class="it ${sel ? 'sel' : ''}" data-g="${g.id}"><span class="e">${g.icon}</span>${g.name}<small>${sel ? '✋ Na mão · tocar para guardar' : '🎒 Guardado · tocar para segurar'}</small></button>`
      : `<button class="it lock" disabled><span class="e">❓</span><small style="color:#78909c">${g.hint}</small></button>`;
  }).join('') + `</div>${save.held ? '<div class="row"><button class="btn y" id="bagNone">🎒 Guardar tudo na mochila (mãos livres)</button></div>' : ''}`;
  $('bagBody').querySelectorAll('[data-g]').forEach((b) => b.onclick = () => { const g = gearItem(b.dataset.g); if (save.held === g.id) { save.held = null; store(); applyHeld(); sfx.pop(); toast(`${g.icon} Guardado na mochila 🎒`); } else { save.held = g.id; store(); applyHeld(); sfx.pop(); toast(`${g.icon} ${g.tip}`, 2400); } drawBag(); });
  const n = $('bagNone'); if (n) n.onclick = () => { save.held = null; store(); applyHeld(); drawBag(); };
}
applyHeld();

/* ================= levar pancada: cair, ficar tonto, corações ================= */
me.hp = 5;
function updHearts() { const h = $('hearts'); h.textContent = '❤️'.repeat(Math.max(0, me.hp)) + '🤍'.repeat(5 - Math.max(0, me.hp)); h.classList.toggle('hidden', me.hp >= 5); }
setInterval(() => { if (me.hp < 5 && !(me.stun > 0)) { me.hp++; updHearts(); } }, 4000);
/** Devolve false se o escudo bloqueou. */
function hurtMe(kind, who) {
  if ((me.shieldT || 0) > 0) { toast('🛡️ O escudo mágico bloqueou!'); myAura.burst('✨', me.avatar.root.position.clone().add(new THREE.Vector3(0, 1.3, 0)), 8, 2); return false; }
  if (['photo', 'confetti'].includes(kind)) return true;
  me.hp--; tone(200, 0.15, 'sawtooth', 0.06);
  if (me.hp <= 0) { me.koGrace = performance.now() + 7000; me.hp = 5; me.avatar.emote('ko'); me.avatar.setDizzy(3); me.stun = 2.6; toast('😵‍💫 Ficaste KO! Já te levantas…', 2400); net.send({ t: 'emote', k: 'ko' }); }
  else { me.avatar.emote('fall'); me.avatar.setDizzy(1.5); me.stun = 1.1; net.send({ t: 'emote', k: 'fall' }); }
  const line = rnd(['ai!! 😣', 'ei, não vale! 😤', 'ui, doeu 😖', 'vais ver! 😠', 'o meu rabo! 😂']); me.avatar.say(line); if (who) net.send({ t: 'say', text: line });
  updHearts(); return true;
}
function hitByBot(b, kind) {
  if ((me.invisT || 0) > 0) return; const B = me.body, dx = B.p.x - b.body.p.x, dz = B.p.z - b.body.p.z, d = Math.hypot(dx, dz) || 1;
  if (!hurtMe(kind, null)) return;
  if (kind === 'snow' || kind === 'ice') { me.stun = 2; freeze(me.avatar, 2); }
  if (kind === 'fire') me.burnT = 2.5;
  if (kind === 'pie') { me.avatar.creamFace(4); const c = $('cream'); c.classList.add('on'); setTimeout(() => c.classList.remove('on'), 2500); }
  B.v.set(dx / d * (kind === 'push' ? (b.intruder ? 5 : 9) : 6), b.intruder ? 4.5 : 6, dz / d * (kind === 'push' ? (b.intruder ? 5 : 9) : 6)); B.ground = null; toast(b.intruder ? ({ push: '😈 O intruso empurrou-te! Foge!', fire: '😈🔥 O intruso atirou-te fogo!', pie: '😈🥧 Tarte na cara!', snow: '😈❄️ Congelaste!', water: '😈💦 Molhaste-te!', bubble: '😈🫧 Uma bolha!' }[kind] || '😈 Cuidado com o intruso!') : `${kind === 'hammer' ? '🔨' : '⚔️'} ${b.name} contra-atacou!`, 1800);
}
function botShoot(b, weapon) {
  const P = me.body.p, from = b.body.p.clone().add(new THREE.Vector3(0, 0.5, 0)); const dir = new THREE.Vector3(P.x - from.x, 0, P.z - from.z).normalize();
  const o = { fire: { r: 0.3, color: '#ff7043', speed: 12, up: 1, grav: 2, life: 1.6, k: 'fire' }, pie: { r: 0.25, color: '#fff9c4', speed: 11, up: 3, grav: 8, life: 1.6, k: 'pie' }, 'g-water': { r: 0.13, color: '#4fc3f7', speed: 14, up: 2.5, grav: 9, life: 1.2, k: 'water' }, 'g-snow': { r: 0.2, color: '#ffffff', speed: 13, up: 4.5, grav: 12, life: 2, k: 'snow' }, 'g-bubble': { r: 0.45, color: '#b3e5fc', speed: 6, up: 0.5, life: 3, op: 0.5, k: 'bubble' } }[weapon];
  const m = new THREE.Mesh(new THREE.SphereGeometry(o.r, 12, 10), new THREE.MeshBasicMaterial({ color: o.color, transparent: true, opacity: o.op ?? 0.95 })); m.position.copy(from).addScaledVector(dir, 0.8); scene.add(m);
  const v = dir.multiplyScalar(o.speed); v.y = o.up; fx.push({ m, v, t: o.life, life: o.life, grav: o.grav || 0, own: true, atPlayer: o.k, from: b });
}

/* ================= magia: poderes e efeitos especiais ================= */
const myAura = new Aura(scene);
save.magic = save.magic || []; myAura.set(save.effect);
let castCd = 0;
function earnFor(wid) {
  const got = [...POWERS, ...EFFECTS].filter((x) => x.earn === wid && !save.magic.includes(x.id));
  if (!got.length) return; got.forEach((x) => save.magic.push(x.id)); store();
  modal(`<h3>✨ Ganhaste magia nova!</h3>${got.map((x) => `<p style="font-size:20px;margin:6px 0">${x.icon} <b>${x.name}</b></p>`).join('')}<p>Escolhe-a no botão <b>✨ Magia</b>.</p><div class="row"><button class="btn y" id="mOk">Boa!</button></div>`, () => { $('mOk').onclick = closeModal; });
  sfx.win();
}
function updCastBtn() { const p = power(save.power), b = $('castBtn'); if (p) { b.classList.remove('hidden'); b.querySelector('span').textContent = p.icon; } else b.classList.add('hidden'); }
$('bMagic').onclick = () => { closePanels(); show('magicP', true); drawMagic(); };
let magicTab = 'p';
function drawMagic() {
  const list = magicTab === 'p' ? POWERS : EFFECTS, cur = magicTab === 'p' ? save.power : save.effect;
  $('magicBody').innerHTML = `<div class="tabs"><button class="tab ${magicTab === 'p' ? 'sel' : ''}" data-mt="p">🔮 Poderes</button><button class="tab ${magicTab === 'e' ? 'sel' : ''}" data-mt="e">🌟 Efeitos</button></div>
    <p style="color:#607d8b;margin:8px 0">${magicTab === 'p' ? 'Escolhe um poder e usa-o com o botão roxo 🔮.' : 'Os efeitos acompanham a tua personagem para todo o lado.'} Alguns ganham-se a acabar mundos 🏆.</p><div class="grid">` +
    list.map((x) => { const has = save.magic.includes(x.id), sel = cur === x.id;
      const sub = sel ? '✅ A usar' : has ? 'Teu' : `🪙 ${x.price}${x.earn ? `<br>🏆 ou acaba ${WORLDS[x.earn].icon}` : ''}`;
      return `<button class="it ${sel ? 'sel' : ''}" data-m="${x.id}"><span class="e">${x.icon}</span>${x.name}<small style="display:block;font-size:11px;color:${has ? '#2e7d32' : '#f57f17'};font-weight:800">${sub}</small>${x.desc ? `<small style="display:block;font-size:10px;color:#78909c">${x.desc}</small>` : ''}</button>`; }).join('') +
    `</div><div class="row"><button class="btn g" id="mNone">${magicTab === 'p' ? 'Sem poder' : 'Sem efeito'}</button></div>`;
  document.querySelectorAll('[data-mt]').forEach((b) => b.onclick = () => { magicTab = b.dataset.mt; drawMagic(); });
  $('mNone').onclick = () => { if (magicTab === 'p') save.power = null; else { save.effect = null; myAura.set(null); net.send(helloMsg()); } store(); updCastBtn(); drawMagic(); };
  document.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => {
    const x = power(b.dataset.m) || effect(b.dataset.m), isP = !!power(x.id);
    const equip = () => { if (isP) save.power = x.id; else { save.effect = x.id; myAura.set(x.id); net.send(helloMsg()); } store(); updCastBtn(); drawMagic(); sfx.pop(); };
    if (save.magic.includes(x.id)) return equip();
    if (save.coins < x.price) return toast(`Faltam ${x.price - save.coins} 🪙${x.earn ? ` — ou acaba ${WORLDS[x.earn].name} para ganhar!` : ''}`, 2600);
    modal(`<h3>${x.icon} ${x.name}</h3><p>${x.desc || 'Efeito especial que te acompanha.'}</p><p>Custa <b>🪙 ${x.price}</b></p><div class="row"><button class="btn y" id="mBuy2">Comprar</button><button class="btn g" id="mNo2">Agora não</button></div>`, () => {
      $('mNo2').onclick = closeModal; $('mBuy2').onclick = () => { save.coins -= x.price; save.magic.push(x.id); store(); updCoins(); closeModal(); sfx.buy(); equip(); toast(`${x.icon} É teu!`); };
    });
  });
}
/** Efeitos visuais de um poder (meu ou da família). */
function castFx(k, av, aura, who, ex = {}) {
  const f = new THREE.Vector3(Math.sin(av.body.rotation.y), 0, Math.cos(av.body.rotation.y));
  const p = av.root.position.clone(), up = (y) => p.clone().add(new THREE.Vector3(0, y, 0));
  const P = power(k); if (aura && P) aura.burst(P.icon, up(1.4), 14, 3.5, 1.2, 0.45);
  if (k === 'm-giant') { av.root.scale.setScalar(2); setTimeout(() => av.root.scale.setScalar(1), 10000); }
  if (k === 'm-tiny') { av.root.scale.setScalar(0.5); setTimeout(() => av.root.scale.setScalar(1), 10000); }
  if (k === 'm-invisible') { av.body.visible = false; if (av.tag) av.tag.material.opacity = 0.35; setTimeout(() => { av.body.visible = true; if (av.tag) av.tag.material.opacity = 1; }, 8000); }
  if (k === 'm-shield') { const s = new THREE.Mesh(new THREE.SphereGeometry(1.5, 24, 16), new THREE.MeshBasicMaterial({ color: '#80deea', transparent: true, opacity: 0.25, depthWrite: false })); s.position.y = 1.3; av.root.add(s); setTimeout(() => { av.root.remove(s); s.geometry.dispose(); }, 8000); }
  if (k === 'm-stars' && aura) for (let i = 0; i < 30; i++) setTimeout(() => aura.spawn('⭐', up(5).add(new THREE.Vector3((Math.random() - 0.5) * 10, 0, (Math.random() - 0.5) * 10)), new THREE.Vector3(0, -4, 0), 1.4, 0.5), i * 60);
  if (k === 'm-tornado' && aura) for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 4; aura.spawn('🌪️', up(0.3 + i * 0.15).add(new THREE.Vector3(Math.cos(a) * 2.5, 0, Math.sin(a) * 2.5)), new THREE.Vector3(-Math.sin(a) * 3, 1, Math.cos(a) * 3), 1.2, 0.6); }
  if (k === 'm-heal' && aura) aura.burst('💖', up(1.5), 16, 2.5, 1.5, 0.45);
  const d = ex.d ? new THREE.Vector3(ex.d[0], 0, ex.d[1]) : f;
  if (k === 'm-golden') { av.setGolden(true); const end = () => av.setGolden(false); setTimeout(end, 15000); if (aura) aura.burst('⚡', up(1.4), 20, 5, 1, 0.5); }
  if (k === 'm-beam') {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), new THREE.MeshBasicMaterial({ color: '#80d8ff', transparent: true, opacity: 0.9 })); ball.position.copy(up(1.2)).addScaledVector(d, 0.7); scene.add(ball);
    fx.push({ m: ball, t: 0.85, life: 0.85, grow: 2.2, own: true }); if (av === me.avatar) tone(300, 0.8, 'sine', 0.05);
    setTimeout(() => { const big = ex.gold, len = big ? 32 : 24, r = big ? 1.1 : 0.7; const g = new THREE.CylinderGeometry(r, r * 0.8, len, 20, 1, true); g.rotateX(Math.PI / 2); g.translate(0, 0, len / 2);
      const beam = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: big ? '#fff59d' : '#80d8ff', transparent: true, opacity: 0.85, side: THREE.DoubleSide })); const core = new THREE.Mesh(g.clone().scale(0.45, 0.45, 1), new THREE.MeshBasicMaterial({ color: '#ffffff' })); beam.add(core);
      beam.position.copy(up(1.2)); beam.lookAt(up(1.2).add(d)); scene.add(beam); fx.push({ m: beam, t: 0.9, life: 0.9, fade: 0.85, own: true }); if (av === me.avatar) tone(70, 0.7, 'sawtooth', 0.09); }, 850);
  }
  if (k === 'm-lightning' && ex.p) { const T = new THREE.Vector3(...ex.p); const pts = []; for (let i = 0; i <= 8; i++) pts.push(new THREE.Vector3(T.x + (i && i < 8 ? (Math.random() - 0.5) * 1.6 : 0), T.y + 16 - i * 2, T.z + (i && i < 8 ? (Math.random() - 0.5) * 1.6 : 0)));
    const bolt = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0), 24, 0.12, 6), new THREE.MeshBasicMaterial({ color: '#fff9c4', transparent: true })); scene.add(bolt); fx.push({ m: bolt, t: 0.45, life: 0.45, fade: 1, own: true });
    const fl = $('flash'); fl.classList.add('on'); setTimeout(() => fl.classList.remove('on'), 80); if (aura) aura.burst('⚡', T.clone().add(new THREE.Vector3(0, 1, 0)), 10, 3, 0.7, 0.5); }
  if (k === 'm-dragon') { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture('🐉'), transparent: true })); sp.scale.setScalar(3); sp.position.copy(up(1.6)).addScaledVector(d, 1.5); scene.add(sp);
    fx.push({ m: sp, v: d.clone().multiplyScalar(13), t: 1.8, life: 1.8, trail: '🔥', dragon: av === me.avatar }); if (av === me.avatar) tone(140, 0.6, 'sawtooth', 0.06); }
  if (k === 'm-zerograv' && aura) aura.burst('🪐', up(1), 12, 3, 1.4, 0.5);
  if (k === 'm-clone') for (const sx of [-1.6, 1.6]) { const c = new Avatar(av.cfg); c.setName('Clone', 'rgba(126,87,194,.7)'); const fwdv = new THREE.Vector3(Math.sin(av.body.rotation.y), 0, Math.cos(av.body.rotation.y)); c.root.position.copy(p).add(new THREE.Vector3(fwdv.z * sx, 0, -fwdv.x * sx)); c.body.rotation.y = av.body.rotation.y; c.emote('dance'); scene.add(c.root); clones.push({ a: c, t: 8 }); if (aura) aura.burst('✨', c.root.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 8, 2, 0.8, 0.4); }
  if (k === 'm-wall' && av !== me.avatar && world) { const ax = Math.abs(d.x) > Math.abs(d.z); const s2 = world.block(p.x + d.x * 2.2, p.y + 1.5, p.z + d.z * 2.2, ax ? 0.6 : 4.2, 3, ax ? 4.2 : 0.6, '#8d6e63'); tempSolid(s2, 8); }
  if (k === 'm-banana') { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture('🍌'), transparent: true })); sp.scale.setScalar(0.7); sp.position.copy(p).addScaledVector(d, -1.4); sp.position.y += 0.3; scene.add(sp); bananas.push({ m: sp, t: 25, mine: av === me.avatar }); }
}
const clones = [], bananas = [];
function nearestTarget(range) {
  const P = me.body.p; let best = null, bd = range;
  for (const b of bots) { if (b.gone) continue; const d = b.body.p.distanceTo(P); if (d < bd) { bd = d; best = { bot: b, pos: b.body.p.clone() }; } }
  for (const [id, r] of remotes) if (r.cur && r.world === world?.id) { const d = r.cur.distanceTo(P); if (d < bd) { bd = d; best = { id, pos: r.cur.clone().add(new THREE.Vector3(0, 1, 0)) }; } }
  return best;
}
const emojiCache = new Map();
function emojiTexture(ch) { if (emojiCache.has(ch)) return emojiCache.get(ch); const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.font = '100px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 64, 70); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; emojiCache.set(ch, t); return t; }
function powersTick(dt) {
  { const u = $('useBtn'); if (u.dataset.punch === '1') { const near = mode === 'play' && bots.some((b) => b.intruder && !b.gone && b.body.p.distanceTo(me.body.p) < 8); u.classList.toggle('hidden', !near); } }
  for (let i = clones.length - 1; i >= 0; i--) { const c = clones[i]; c.t -= dt; c.a.update(dt, { speed: 0, grounded: true, vy: 0 }); if (c.a.anim.emote !== 'dance') c.a.emote('dance'); if (c.t <= 0) { myAura.burst('✨', c.a.root.position.clone().add(new THREE.Vector3(0, 1, 0)), 8, 2, 0.6, 0.4); c.a.dispose(); clones.splice(i, 1); } }
  for (let i = bananas.length - 1; i >= 0; i--) { const n = bananas[i]; n.t -= dt; let used = false;
    for (const b of bots) if (!b.gone && b.body.ground && Math.hypot(b.body.p.x - n.m.position.x, b.body.p.z - n.m.position.z) < 0.9 && Math.abs(b.body.feet - n.m.position.y + 0.3) < 0.8) { used = true; b.body.v.set(b.body.v.x * 1.5 + 2, 5, b.body.v.z * 1.5 + 2); b.body.ground = null; b.hurt('slip', ctx); b.say(rnd(['uaaa uma banana!! 🍌', 'escorreguei 😂', 'quem deixou isto aqui?!']), ctx); break; }
    if (!used && !n.mine && me.body.ground && Math.hypot(me.body.p.x - n.m.position.x, me.body.p.z - n.m.position.z) < 0.9) { used = true; me.body.v.y = 5; me.body.ground = null; hurtMe('slip', null); toast('🍌 Escorregaste numa casca de banana!'); }
    if (used || n.t <= 0) { scene.remove(n.m); n.m.material.dispose(); bananas.splice(i, 1); } }
  // dragão: queima o que apanhar
  for (const f of fx) if (f.dragon) for (const b of bots) if (!b.gone && !(b.burnT > 0) && b.body.p.distanceTo(f.m.position) < 2.6) { b.burnT = 2.6; b.hurt('fire', ctx); b.stun = 0.3; }
  // nuvens de chuva
  for (const b of bots) if (b.rainT > 0) { b.rainT -= dt; b.body.speedMul = 0.4; if (!b.cloud) { b.cloud = new THREE.Group(); [[0, 0], [0.5, 0.1], [-0.5, 0.05], [0.2, 0.3], [-0.25, 0.28]].forEach(([x, y]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), new THREE.MeshLambertMaterial({ color: '#90a4ae' })); m.position.set(x, y, 0); b.cloud.add(m); }); scene.add(b.cloud); }
    b.cloud.position.copy(b.body.p).add(new THREE.Vector3(0, 3.2, 0)); if (Math.random() < 0.8) myAura.spawn('💧', b.body.p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.2, 2.6, (Math.random() - 0.5) * 1.2)), new THREE.Vector3(0, -6, 0), 0.45, 0.25);
    if (b.rainT <= 0) { b.body.speedMul = 0.85; scene.remove(b.cloud); b.cloud = null; } }
  if (me.rainT > 0) { me.rainT -= dt; me.body.speedMul = Math.min(me.body.speedMul, 0.5); if (Math.random() < 0.8) myAura.spawn('💧', me.body.p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.2, 2.6, (Math.random() - 0.5) * 1.2)), new THREE.Vector3(0, -6, 0), 0.45, 0.25); if (me.rainT <= 0) setAbilities(); }
  if (me.goldT > 0) { me.goldT -= dt; me.body.speedMul = Math.max(me.body.speedMul, 1.5); me.body.jumpMul = Math.max(me.body.jumpMul, 1.5); if (Math.random() < 0.5) myAura.spawn(Math.random() < 0.5 ? '⚡' : '✨', me.body.p.clone().add(new THREE.Vector3((Math.random() - 0.5), Math.random() * 1.8 - 0.5, (Math.random() - 0.5))), new THREE.Vector3(0, 2, 0), 0.5, 0.35); if (me.goldT <= 0) { me.avatar.setGolden(false); setAbilities(); } }
  if (me.zeroT > 0) { me.zeroT -= dt; me.body.gravMul = 0.3; if (me.zeroT <= 0) setAbilities(); }
}
function castPower() {
  const P = power(save.power); if (!P || castCd > 0 || mode !== 'play') return;
  castCd = P.cd; me.avatar.useAnim(); const B = me.body, k = P.id; const f = fwd();
  const tgt = nearestTarget(18); const extra = { d: [f.x, f.z], p: tgt ? [tgt.pos.x, tgt.pos.y, tgt.pos.z] : null, gold: me.goldT > 0 };
  net.send({ t: 'cast', k, ...extra }); castFx(k, me.avatar, myAura, null, extra);
  switch (k) {
    case 'm-fireball': { const m = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 10), new THREE.MeshBasicMaterial({ color: '#ff7043' })); const halo = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffca28', transparent: true, opacity: 0.4 })); m.add(halo);
      m.position.set(B.p.x + f.x, B.p.y + 0.6, B.p.z + f.z); scene.add(m); fx.push({ m, v: f.clone().multiplyScalar(15), t: 1.6, life: 1.6, hit: 'fire', own: true, trail: '🔥' }); tone(180, 0.25, 'sawtooth', 0.06); } break;
    case 'm-ice': { botsInFront(10, 0.5).forEach((b) => botHit(b, 'ice')); remotesInFront(10).forEach(([id]) => net.send({ t: 'hit', to: id, k: 'ice' })); for (let i = 1; i < 10; i++) myAura.spawn('❄️', B.p.clone().add(new THREE.Vector3(f.x * i, 0.6, f.z * i)), new THREE.Vector3(0, 0.5, 0), 0.8, 0.5); tone(1400, 0.2, 'sine', 0.05); } break;
    case 'm-shield': me.shieldT = 8; toast('🛡️ Escudo mágico durante 8 segundos'); break;
    case 'm-superjump': B.v.y = 22; B.ground = null; sfx.jump(); break;
    case 'm-blink': { let dist = 8; if (world) { const t = camHit(B.p.x, B.p.y, B.p.z, B.p.x + f.x * 8, B.p.y, B.p.z + f.z * 8); dist = 8 * t; } B.p.x += f.x * dist; B.p.z += f.z * dist; myAura.burst('💨', B.p.clone(), 10, 2, 0.8, 0.5); } break;
    case 'm-giant': me.bigT = 10; break;
    case 'm-tiny': me.smallT = 10; break;
    case 'm-invisible': me.invisT = 8; bots.forEach((b) => { if (b.anger > 0) b.anger = 0.01; }); toast('👻 Estás invisível!'); break;
    case 'm-tornado': bots.filter((b) => b.body.p.distanceTo(B.p) < 7).forEach((b) => botHit(b, 'tornado')); [...remotes.entries()].filter(([, r]) => r.cur && r.world === world?.id && r.cur.distanceTo(B.p) < 7).forEach(([id]) => net.send({ t: 'hit', to: id, k: 'tornado' })); tone(120, 0.5, 'sawtooth', 0.05); break;
    case 'm-speed': me.fastT = 6; break;
    case 'm-heal': me.hp = 5; updHearts(); toast('💖 Corações cheios!'); break;
    case 'm-stars': bots.filter((b) => b.body.p.distanceTo(B.p) < 14).forEach((b) => { b.avatar.emote('cheer'); if (Math.random() < 0.4) b.say(rnd(['uau!! 🌠', 'que lindo!', 'mais!!']), ctx); }); sfx.win(); break;
    case 'm-golden': me.goldT = 15; toast('🌟 SUPER GUERREIRO DOURADO! Mais força, velocidade e saltos!', 2600); tone(110, 0.9, 'sawtooth', 0.05); break;
    case 'm-beam': setTimeout(() => { if (!world) return; const big = me.goldT > 0, len = big ? 32 : 24, rad = big ? 2.2 : 1.6; const o = me.body.p.clone(), d = fwd();
      for (const b of bots) { const v = b.body.p.clone().sub(o); const along = v.x * d.x + v.z * d.z; const side = Math.abs(v.x * d.z - v.z * d.x); if (along > 0 && along < len && side < rad && Math.abs(v.y) < 2.5) { b.body.v.set(d.x * 16, 9, d.z * 16); b.body.ground = null; b.hurt('beam', ctx); b.avatar.setDizzy(2.5); if (Math.random() < 0.6) setTimeout(() => !b.gone && b.say(rnd(['uaaaaaa!! 💥', 'que raio foi aquilo?!', 'vou parar à lua!']), ctx), 300); } }
      for (const [id, r] of remotes) if (r.cur && r.world === world.id) { const v = r.cur.clone().sub(o); const along = v.x * d.x + v.z * d.z; if (along > 0 && along < len && Math.abs(v.x * d.z - v.z * d.x) < rad) net.send({ t: 'hit', to: id, k: 'beam' }); } }, 850); break;
    case 'm-lightning': { const t = nearestTarget(18); if (!t) { toast('Não há ninguém perto 🌩️'); castCd = 0.5; break; } if (t.bot) { t.bot.stun = 2; t.bot.hurt('lightning', ctx); t.bot.avatar.setDizzy(2.5); setTimeout(() => !t.bot.gone && t.bot.say(rnd(['bzzzt ⚡😵', 'fiquei com o cabelo em pé!', 'aaai que choque!']), ctx), 300); } else net.send({ t: 'hit', to: t.id, k: 'lightning' }); tone(80, 0.4, 'sawtooth', 0.08); } break;
    case 'm-dragon': break; // queima ao passar (ver castFx)
    case 'm-rain': { const t = nearestTarget(15); if (!t) { toast('Não há ninguém perto 🌧️'); castCd = 0.5; break; } if (t.bot) { t.bot.rainT = 6; t.bot.say(rnd(['está a chover só em cima de mim?! 🌧️', 'estou todo molhado 😭', 'arranja-me um guarda-chuva!']), ctx); } else net.send({ t: 'hit', to: t.id, k: 'rain' }); } break;
    case 'm-zerograv': bots.filter((b) => b.body.p.distanceTo(B.p) < 12).forEach((b) => { b.body.fly = 4; b.body.v.y = 4; b.body.ground = null; if (Math.random() < 0.4) b.say(rnd(['estou a flutuar! 🪐', 'uiii', 'sou um astronauta!']), ctx); }); me.zeroT = 6; break;
    case 'm-clone': break; // os clones aparecem em castFx
    case 'm-wall': { const ax = Math.abs(f.x) > Math.abs(f.z); const x = B.p.x + f.x * 2.2, z = B.p.z + f.z * 2.2; const s2 = world.block(x, B.feet + 1.5, z, ax ? 0.6 : 4.2, 3, ax ? 4.2 : 0.6, '#8d6e63'); tempSolid(s2, 8); tone(90, 0.3, 'square', 0.06); } break;
    case 'm-banana': break;
    case 'm-pie': { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture('🥧'), transparent: true })); sp.scale.setScalar(0.7); sp.position.set(B.p.x + f.x, B.p.y + 0.6, B.p.z + f.z); scene.add(sp); fx.push({ m: sp, v: f.clone().multiplyScalar(13).setY(2.5), t: 1.6, life: 1.6, grav: 6, hit: 'pie' }); } break;
  }
}
function magicTick(dt) {
  if (castCd > 0) castCd -= dt; const cb = $('castBtn'), P = power(save.power);
  if (P) cb.style.setProperty('--cd', `${Math.max(0, castCd / P.cd) * 100}%`);
  const B = me.body;
  for (const k of ['shieldT', 'invisT', 'bigT', 'smallT', 'fastT']) if (me[k] > 0) { me[k] -= dt; if (me[k] <= 0) { me[k] = 0; setAbilities(); } }
  if (me.fastT > 0) B.speedMul = 2.1; if (me.bigT > 0) { B.jumpMul = Math.max(B.jumpMul, 1.3); }
  const sc = me.bigT > 0 ? 2 : me.smallT > 0 ? 0.5 : null; if (sc) me.avatar.root.scale.setScalar(sc); else if (!(me.fxT > 0) && me.avatar.root.scale.x !== 1) me.avatar.root.scale.setScalar(1);
  me.avatar.body.visible = !(me.invisT > 0);
  if (me.fastT > 0 && Math.random() < 0.5) myAura.spawn('⚡', me.avatar.root.position.clone().add(new THREE.Vector3(0, 0.6, 0)), new THREE.Vector3(0, 0.3, 0), 0.5, 0.35);
  // a arder: chamas
  for (const b of bots) if (b.burnT > 0 && Math.random() < 0.7) myAura.spawn('🔥', b.body.p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.8, Math.random() * 1.6 - 0.6, (Math.random() - 0.5) * 0.8)), new THREE.Vector3(0, 1.5, 0), 0.6, 0.45);
  if (me.burnT > 0) { me.burnT -= dt; if (Math.random() < 0.7) myAura.spawn('🔥', B.p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.8, Math.random() * 1.6 - 0.6, (Math.random() - 0.5) * 0.8)), new THREE.Vector3(0, 1.5, 0), 0.6, 0.45); }
  for (let i = ices.length - 1; i >= 0; i--) { const c = ices[i]; c.t -= dt; if (c.t <= 0) { c.av.root.remove(c.m); c.m.geometry.dispose(); ices.splice(i, 1); } }
  // projéteis dos outros jogadores contra mim + rasto da bola de fogo
  for (const f of fx) {
    if (f.hit === 'fire' && !f.done) { let best = null, bd = 14; for (const b of bots) { if (b.gone) continue; const d = b.body.p.distanceTo(f.m.position); const to = b.body.p.clone().sub(f.m.position).normalize(); if (d < bd && to.dot(f.v.clone().normalize()) > 0.5) { bd = d; best = b; } }
      if (best) { const want = best.body.p.clone().sub(f.m.position).normalize().multiplyScalar(15); f.v.lerp(want, Math.min(1, dt * 4)); } }
    if (f.trail && Math.random() < 0.6) myAura.spawn(f.trail, f.m.position.clone(), new THREE.Vector3(0, 0.5, 0), 0.4, 0.4);
    if (f.atPlayer && !f.done && f.m.position.distanceTo(B.p) < 1.2) { f.done = true; f.t = 0; hitByBot(f.from, f.atPlayer); }
  }
}
$('castBtn').addEventListener('pointerdown', (e) => { e.preventDefault(); castPower(); audio(); });
addEventListener('keydown', (e) => { if (e.code === 'KeyQ') castPower(); });
updCastBtn(); updHearts();

/* ================= congelar (bloco de gelo à volta) ================= */
const ices = [];
function freeze(av, secs) {
  const old = ices.find((c) => c.av === av); if (old) { old.t = Math.max(old.t, secs); return; }
  const m = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.6, 1.3), new THREE.MeshLambertMaterial({ color: '#b3e5fc', transparent: true, opacity: 0.55, depthWrite: false })); m.position.y = 1.3; av.root.add(m); ices.push({ av, m, t: secs });
}

/* ---- ⭐ Estrelas mágicas: escondidas em todos os mundos, renovam-se todos os dias ---- */
let stars = [];
function starSave() { const today = new Date().toISOString().slice(0, 10); if (!save.stars || save.stars.day !== today) save.stars = { day: today, w: {} }; return save.stars; }
function setupStars() {
  stars = []; if (!world || world.build) return;
  let pos = world.stars;
  if (!pos) { // escolhe sítios bons (de preferência altos e variados), sempre os mesmos para cada mundo
    let seed = [...world.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0; const rnd2 = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const ok = world.solids.filter((s) => !s.fn && !s.crumble && !s.cycle && !s.vanish && !s.bouncy && !s.off && s.w >= 1.2 && s.d >= 1.2 && s.w < 40 && s.top > 0.4 && s.top < 60);
    const pool = ok.map((s) => ({ s, k: s.top + rnd2() * 6 })).sort((a, b) => b.k - a.k).slice(0, 60).sort(() => rnd2() - 0.5);
    pos = []; for (const { s } of pool) { const p = new THREE.Vector3(s.x, s.top + 1, s.z); if (pos.every((q) => q.distanceTo(p) > 8)) pos.push(p); if (pos.length >= 8) break; }
  }
  const got = starSave().w[world.id] || [];
  pos.forEach((p, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture('⭐'), depthWrite: false })); m.scale.set(1.3, 1.3, 1); m.position.copy(p); m.visible = !got.includes(i); scene.add(m); stars.push({ m, p: p.clone(), i, got: got.includes(i) }); });
  if (stars.length) { const n = stars.filter((s) => s.got).length; setTimeout(() => toast(n >= stars.length ? `🌟 Já encontraste as ${stars.length} estrelas deste mundo hoje!` : `⭐ Há ${stars.length} estrelas mágicas escondidas aqui (${n}/${stars.length}). Encontra-as!`, 3500), 2500); }
}
function starsTick(dt) {
  if (!stars.length || mode !== 'play') return; const B = me.body, t = performance.now() / 1000;
  for (const st of stars) { if (st.got) continue; st.m.position.y = st.p.y + Math.sin(t * 2 + st.i) * 0.2; st.m.material.rotation = Math.sin(t * 1.5 + st.i) * 0.3;
    if (Math.hypot(B.p.x - st.p.x, B.p.y - st.p.y, B.p.z - st.p.z) < 1.5) { st.got = true; st.m.visible = false; const sv = starSave(); (sv.w[world.id] ||= []).push(st.i);
      const n = sv.w[world.id].length; save.coins += 10; sfx.coin(); myAura.burst('✨', st.p.clone(), 14, 3, 1, 0.8);
      if (n >= stars.length) { save.coins += 50; sfx.win(); me.avatar.emote('cheer'); toast(`🌟 Encontraste TODAS as estrelas de ${WORLDS[world.id].name}! +60 🪙`, 3500); }
      else toast(`⭐ Estrela mágica ${n}/${stars.length} · +10 🪙`, 2000);
      store(); updCoins(); } }
}
window.__portalFx = (who) => { if (who !== me.body) return; sfx.check(); myAura.burst('✨', who.p.clone(), 16, 3, 1, 0.7); toast('✨ Viagem mágica!', 1200); };
