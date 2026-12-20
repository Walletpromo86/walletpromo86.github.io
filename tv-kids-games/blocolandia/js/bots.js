// Jogadores simulados: andam, saltam, falham, falam e fazem emotes como se fossem pessoas online.
import * as THREE from 'three';
import { Avatar } from './avatar.js?v=20261220g';
import { Body, HH } from './engine.js?v=20261220g';
import { randomAvatar } from './items.js?v=20261220g';

export const NAMES = [
  'Bia_Estrela', 'Tiago2016', 'LeoGamerPT', 'Mia_Unicornio', 'Duarte_Pro', 'Inesinha12', 'RafaBlocks', 'Matilde_xD', 'GuiNinja', 'Leonor_Fofa',
  'Santi_777', 'Carolina_Arco', 'Tomas_Turbo', 'Lara_Panda', 'Afonso_YT', 'Beatriz_Gatinha', 'Rodrigo_Max', 'Maria_Doce', 'Salvador_Zx', 'Alice_Brilho',
  'Vicente_Rapido', 'Clara_Saltos', 'Diogo_Mestre', 'Ana_Arcoiris', 'Martim_GG', 'Sofia_Estrelinha', 'Gabriel_Foguete', 'Luana_Flor', 'Simao_Lava', 'Joana_Nuvem',
  'Kiko_Obby', 'Rita_Sorriso', 'Henrique_King', 'Eva_Coracao', 'Nuno_Blocos', 'Pipa_Princesa', 'Xavi_Salta', 'Madalena_Lua', 'Dinis_Dragao', 'Lia_Fada',
];

const SAY = {
  lobby: ['olá!', 'oi oi 👋', 'alguém quer ir ao obby?', 'bora para a torre!', 'gosto do teu chapéu', 'quem quer ser meu amigo?', 'vou à loja 🛒', 'lol 😂', 'sou novo aqui', 'esta praça é fixe', 'bora corrida??', 'tenho um animal novo!', 'gg', 'alguém joga comigo?', 'eu já acabei o obby 😎', 'olha a minha dança 💃'],
  obby: ['esta parte é difícil', 'caí 😭', 'consegui passar!', 'espera por mim!', 'cuidado com a lava', 'quase!!', 'bora bora', 'gg', 'eu consigo!', 'só mais uma vez'],
  tower: ['é muito alto 😱', 'não olhes para baixo', 'quase no topo!', 'caí outra vez lol', 'bora subir', 'que vista!', 'gg'],
  race: ['vou ganhar!', 'corre corre!', 'nãooo caí', 'gg', 'boa corrida', 'estou em primeiro 😎', 'espera aí!'],
  fail: ['nãoo 😭', 'outra vez??', 'ugh', 'quase…', 'esta lava!!'],
  win: ['CONSEGUI!! 🎉', 'gg ez', 'yesss', 'acabei!', '🏆🏆'],
  quit: ['isto é difícil demais 😭 vou sair', 'tenho de ir jantar, adeus!', 'a minha mãe chamou-me, xau', 'vou para outro jogo'],
  hide: ['ninguém me encontra 😎', 'já me escondi!', 'shhh 🤫', 'conta até 10!'],
  found: ['nããão, encontraste-me! 😭', 'ahh! como é que me viste?', 'eu estava tão bem escondida 😂', 'encontraste-me!'],
  build: ['olha o que construí!', 'que casa fixe!', 'vou fazer uma torre', 'gosto das cores', 'ajudas-me a construir?', 'faz um castelo!'],
  greet: ['olá {n}!', 'oi {n} 👋', '{n} queres jogar comigo?', 'gosto da tua roupa {n}', '{n} bora ao obby!'],
};
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export class Bot {
  constructor(scene, world, name, opts = {}) {
    this.name = name; this.world = world; this.scene = scene;
    this.avatar = new Avatar(opts.avatar || randomAvatar(), name); scene.add(this.avatar.root); this.avatar.buildPet(scene);
    this.body = new Body(); this.skill = 0.55 + Math.random() * 0.4; this.body.speedMul = 0.82 + Math.random() * 0.18;
    this.chatT = 4 + Math.random() * 25; this.wp = 0; this.fails = 0; this.failsAt = -1; this.offset = 0; this.pause = 0;
    this.cp = null; this.finished = false; this.place = 0; this.gone = false; this.friend = !!opts.friend;
    this.target = null; this.stuck = 0; this.lastPos = new THREE.Vector3();
    const sp = world.spawn.clone(); sp.x += (Math.random() - 0.5) * 6; sp.z += (Math.random() - 0.5) * 3;
    if (opts.at) sp.copy(opts.at);
    this.body.teleport(sp); this.cpPos = world.spawn.clone();
    this.newOffset();
  }
  newOffset() { const s = this.world.waypoints[this.wp]; this.offset = s ? (Math.random() - 0.5) * Math.max(0, s.w - 1.4) * (1.1 - this.skill) : 0; this.pause = Math.random() < 0.15 ? Math.random() * 1.2 : 0; }

  say(text, ctx, kind = 'chat') { this.avatar.say(text); ctx.chat(this.name, text, kind); }

  update(dt, ctx) {
    if (this.gone) return;
    const w = this.world, B = this.body; let dir = { x: 0, z: 0 }, jump = false;
    this.chatT -= dt;
    if (this.chatT <= 0 && w.hide && this.hiding) this.chatT = 5; // escondidos não falam
    if (this.chatT <= 0) {
      this.chatT = 22 + Math.random() * 35;
      const near = ctx.player && ctx.player.p.distanceTo(B.p) < 9;
      const txt = near && Math.random() < 0.35 ? pick(SAY.greet).replace('{n}', ctx.playerName) : pick(SAY[w.id] || SAY.lobby);
      this.say(txt, ctx);
    }
    if (this.stun > 0) { this.stun -= dt; dir = { x: 0, z: 0 }; }
    else if (this.burnT > 0) { this.burnT -= dt; const a = performance.now() / 300 + this.name.length; dir = { x: Math.cos(a), z: Math.sin(a) }; jump = Math.random() < 0.04; }
    else if (this.intruder) ({ dir, jump } = this.intruderBrain(dt, ctx));
    else if (this.anger > 0 && !this.hiding) ({ dir, jump } = this.angryBrain(dt, ctx));
    else if (w.race && !ctx.raceStarted) { dir = { x: 0, z: 0 }; }
    else if (w.hide) ({ dir, jump } = this.hideBrain(dt, ctx));
    else if (w.build) { ({ dir, jump } = this.lobbyBrain(dt, ctx)); this.buildT = (this.buildT ?? 8 + Math.random() * 20) - dt; if (this.buildT <= 0) { this.buildT = 15 + Math.random() * 25; ctx.botBuild?.(this); } }
    else if (w.id === 'lobby' || w.explore) ({ dir, jump } = this.lobbyBrain(dt, ctx));
    else if (!this.finished) ({ dir, jump } = this.courseBrain(dt, ctx));
    else if (w.race) dir = { x: 0, z: 0 };

    const res = B.step(dt, w, dir, jump, jump);
    if (res) { if (this.intruder) { this.lost = 99; } else this.onFail(ctx); }
    this.avatar.root.position.set(B.p.x, B.p.y - HH, B.p.z);
    let dr = B.face - this.avatar.body.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); this.avatar.body.rotation.y += dr * 0.2;
    this.avatar.update(dt, { speed: Math.hypot(B.v.x, B.v.z), grounded: !!B.ground, vy: B.v.y });
  }

  /** Levou com um brinquedo/poder: cai, refila e às vezes contra-ataca. */
  hurt(kind, ctx) {
    if (this.gone) return; this.hp = (this.hp ?? 4) - 1; const a = this.avatar;
    if (this.hp <= 0 && this.intruder) { this.hp = 4; a.emote('ko'); a.setDizzy(5); this.stun = 5; this.lost = -8; this.say(pick(['ai ai ai… vou voltar! 😵', 'ganhaste… desta vez 😤', 'au! chega! 💫']), ctx); return; }
    if (this.hp <= 0) { this.hp = 4; a.emote('ko'); a.setDizzy(3); this.stun = 2.8; this.say(pick(['chega!! 😵‍💫', 'ko… 💫', 'estou tonto 😵', 'já não aguento 😂']), ctx); this.anger = 0; a.setHeld(null); return; }
    a.emote('fall'); a.setDizzy(1.6); this.stun = 1.3;
    if (Math.random() < 0.8) setTimeout(() => !this.gone && this.say(pick(['ai! 😣', 'ei!! não vale!', 'porque é que fizeste isso?! 😤', 'ui, doeu 😖', 'vais ver! 😠', 'para lá com isso!', 'aaai o meu rabo 😂']), ctx), 350);
    if (!this.anger && !this.intruder && Math.random() < 0.6) { this.anger = 7 + Math.random() * 4; this.atkCd = 1.6; this.weapon = pick(['g-sword', 'g-hammer', 'g-water', 'g-snow', 'g-bubble']); setTimeout(() => { if (!this.gone && this.anger > 0) { a.setHeld(this.weapon); this.say(pick(['agora é a minha vez! 😈', 'toma lá!', 'vou-te apanhar!', 'contra-ataque!! ⚔️']), ctx); } }, 1400); }
  }
  /** Intruso: persegue, empurra e atira poderes. Perde-se se fugires para longe. */
  intruderBrain(dt, ctx) {
    const B = this.body, P = ctx.player; this.atkCd = (this.atkCd ?? 2) - dt; this.talkT = (this.talkT ?? 6) - dt; this.lost = (this.lost || 0) + dt;
    if (!P || (this.world.race && !ctx.raceStarted)) return { dir: { x: 0, z: 0 }, jump: false };
    const dx = P.p.x - B.p.x, dz = P.p.z - B.p.z, dy = P.p.y - B.p.y, d = Math.hypot(dx, dz) || 1;
    const hidden = ctx.playerHidden || ctx.playerSafe;
    if (!hidden && d < 30 && Math.abs(dy) < 8) this.lost = 0;
    // perdeu-te de vista há muito tempo: aparece perto de ti
    if (this.lost > (this.world.explore || this.world.id === 'lobby' ? 14 : 9) && !hidden) { this.lost = 0; const sp = ctx.intruderSpot?.(this); if (sp) { B.teleport(sp); ctx.puff?.(B.p); this.say(pick(['encontrei-te! 😈', 'não me escapas!', 'cheguei! hehehe', 'estou aqui 👀']), ctx); } }
    if (hidden || d > 34) { const a = performance.now() / 2000 + this.name.length; return { dir: { x: Math.cos(a) * 0.5, z: Math.sin(a) * 0.5 }, jump: false }; }
    if (this.talkT <= 0) { this.talkT = 7 + Math.random() * 8; this.say(pick(['vou apanhar-te! 😈', 'não fujas!', 'hehehe 😈', 'és muito lenta!', 'anda cá!', 'este mundo é meu!']), ctx); }
    B.face = Math.atan2(dx, dz);
    if (this.atkCd <= 0 && !ctx.graceIntr) {
      if (d < 2.1 && Math.abs(dy) < 2) { this.atkCd = 2.8; this.avatar.useAnim(); ctx.botAttack?.(this, 'push'); }
      else if (d < 11 && Math.abs(dy) < 4) { this.atkCd = 3 + Math.random() * 1.5; this.avatar.useAnim(); ctx.botShoot?.(this, pick(['g-snow', 'g-water', 'fire', 'pie', 'g-bubble'])); }
    }
    let jump = dy > 0.8 && !!B.ground && Math.random() < 0.08;
    if (B.p.distanceTo(this.lastPos) < dt * 1.2 && d > 1.5) { this.stuck += dt; if (this.stuck > 0.5) jump = true; if (this.stuck > 3) this.lost = 99; } else this.stuck = 0; this.lastPos.copy(B.p);
    // à frente há um buraco? salta
    if (B.ground && !jump) { const ax = B.p.x + dx / d * 1.2, az = B.p.z + dz / d * 1.2; const g = this.world.groundBelow(ax, az, B.feet + 0.5); if (g.top < B.feet - 1.5) jump = true; }
    return { dir: { x: dx / d * (d > 1.6 ? 1 : 0), z: dz / d * (d > 1.6 ? 1 : 0) }, jump };
  }

  /** Zangado: persegue a jogadora e ataca de volta (com brinquedos). */
  angryBrain(dt, ctx) {
    const B = this.body, P = ctx.player; this.anger -= dt; this.atkCd = (this.atkCd || 0) - dt;
    if (this.anger <= 0 || !P || ctx.playerHidden) { this.anger = 0; this.avatar.setHeld(null); if (Math.random() < 0.6) this.say(pick(['pronto, estamos quites 😄', 'ok ok, paz ✌️', 'hehe foi giro', 'amigos outra vez?']), ctx); return { dir: { x: 0, z: 0 }, jump: false }; }
    const dx = P.p.x - B.p.x, dz = P.p.z - B.p.z, d = Math.hypot(dx, dz) || 1; const ranged = ['g-water', 'g-snow', 'g-bubble'].includes(this.weapon);
    B.face = Math.atan2(dx, dz);
    if (this.atkCd <= 0 && this.avatar.held) {
      if (!ranged && d < 2 && Math.abs(P.p.y - B.p.y) < 2) { this.atkCd = 1.5; this.avatar.useAnim(); ctx.botAttack?.(this, this.weapon === 'g-hammer' ? 'hammer' : 'sword'); }
      else if (ranged && d < 9) { this.atkCd = 1.4; this.avatar.useAnim(); ctx.botShoot?.(this, this.weapon); }
    }
    const want = ranged ? 5 : 1.4; const go = d > want ? 1 : 0;
    let jump = P.p.y > B.p.y + 1 && !!B.ground && Math.random() < 0.1;
    if (B.p.distanceTo(this.lastPos) < dt * 1.5 && go) { this.stuck += dt; if (this.stuck > 0.6) jump = true; } else this.stuck = 0; this.lastPos.copy(B.p);
    return { dir: { x: dx / d * go, z: dz / d * go }, jump };
  }

  onFail(ctx) {
    const B = this.body;
    if (this.failsAt === this.wp) this.fails++; else { this.fails = 1; this.failsAt = this.wp; }
    if (Math.random() < 0.35) this.say(pick(SAY.fail), ctx);
    if (this.fails >= 6 && Math.random() < 0.5) { this.say(pick(SAY.quit), ctx); setTimeout(() => this.leave(ctx), 2200); }
    B.teleport(this.cpPos); this.wp = this.cpWp ?? 0; this.newOffset();
  }

  /* ---- Praça: passear, cumprimentar, ir aos portais ---- */
  lobbyBrain(dt, ctx) {
    const B = this.body; let jump = false;
    if (this.pause > 0) { this.pause -= dt; return { dir: { x: 0, z: 0 }, jump: false }; }
    if (this.follow > 0 && ctx.player) {
      this.follow -= dt; const f = ctx.player.p; const dx = f.x - B.p.x, dz = f.z - B.p.z, d = Math.hypot(dx, dz);
      if (this.follow <= 0) this.target = null;
      return { dir: d > 2.2 ? { x: dx / d, z: dz / d } : { x: 0, z: 0 }, jump: ctx.player.v.y > 4 && !!B.ground && Math.random() < 0.5 };
    }
    if (!this.target || B.p.distanceTo(this.target) < 1.2) {
      const r = Math.random();
      if (r < 0.15 && this.world.points?.length && ctx.lobbyAge > 25) { this.target = pick(this.world.points).clone(); this.goingPortal = true; }
      else if (r < 0.35 && ctx.player) { this.target = ctx.player.p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 4, 0, (Math.random() - 0.5) * 4)); }
      else { const [x0, z0, x1, z1] = this.world.wander[0]; this.target = new THREE.Vector3(x0 + Math.random() * (x1 - x0), 0, z0 + Math.random() * (z1 - z0)); }
      if (Math.random() < 0.3) { this.pause = 1 + Math.random() * 4; if (Math.random() < 0.5) this.avatar.emote(pick(['dance', 'wave', 'cheer', 'dance'])); }
    }
    const dx = this.target.x - B.p.x, dz = this.target.z - B.p.z, d = Math.hypot(dx, dz);
    if (B.p.distanceTo(this.lastPos) < dt * 1.5 && d > 1.5) { this.stuck += dt; if (this.stuck > 0.6) jump = true; if (this.stuck > 2.5) { this.target = null; this.stuck = 0; } } else this.stuck = 0;
    this.lastPos.copy(B.p);
    if (B.ground && Math.random() < dt * 0.25) jump = true; // as crianças saltam por saltar
    return { dir: d > 0.5 ? { x: dx / d, z: dz / d } : { x: 0, z: 0 }, jump };
  }

  /* ---- Esconde-esconde: correr para o esconderijo e ficar quieto ---- */
  hideBrain(dt, ctx) {
    const B = this.body;
    const goal = this.found ? this.world.spawn : this.spot;
    if (!goal || (this.hiding && !this.found)) return { dir: { x: 0, z: 0 }, jump: false };
    const dx = goal.x - B.p.x, dz = goal.z - B.p.z, d = Math.hypot(dx, dz);
    let jump = false;
    if (B.p.distanceTo(this.lastPos) < dt * 1.5 && d > 1) { this.stuck += dt; if (this.stuck > 0.5) jump = true; if (this.stuck > 3) { this.stuck = 0; B.teleport(new THREE.Vector3(goal.x, goal.y || 0, goal.z)); } } else this.stuck = 0;
    this.lastPos.copy(B.p);
    if (d < 0.6) {
      if (this.found) { if (!this.cheered) { this.cheered = true; this.avatar.emote('cheer'); } return { dir: { x: 0, z: 0 }, jump: false }; }
      this.hiding = true; this.avatar.emote('sit'); if (this.avatar.tag) this.avatar.tag.visible = false; return { dir: { x: 0, z: 0 }, jump: false };
    }
    return { dir: { x: dx / d, z: dz / d }, jump };
  }
  reveal(ctx) { this.found = true; this.hiding = false; this.avatar.anim.emote = null; if (this.avatar.tag) this.avatar.tag.visible = true; this.say(pick(SAY.found), ctx); }

  /* ---- Mundos: seguir as plataformas, com erros humanos ---- */
  courseBrain(dt, ctx) {
    const w = this.world, B = this.body, wps = w.waypoints;
    if (this.pause > 0) { this.pause -= dt; return { dir: { x: 0, z: 0 }, jump: false }; }
    // avançar quando já está na plataforma-alvo (ou noutra mais à frente)
    { const G = B.ground || B.bouncedFrom || B.inFan?.base; if (G) { const gi = wps.indexOf(G); if (gi >= this.wp) { this.wp = gi + 1; this.newOffset(); } } }
    // pontos de controlo
    for (const c of w.checkpoints) if (Math.hypot(B.p.x - c.x, B.p.z - c.z) < 1.4 && Math.abs(B.feet - c.y) < 1.2 && (!this.cp || c.index > this.cp.index)) { this.cp = c; this.cpPos = new THREE.Vector3(c.x, c.y, c.z); this.cpWp = Math.max(0, wps.indexOf(B.ground) + 1); }
    // chegada
    if (w.finishPos && Math.hypot(B.p.x - w.finishPos.x, B.p.z - w.finishPos.z) < 2.2 && Math.abs(B.feet - w.finishPos.y) < 2) { this.finish(ctx); return { dir: { x: 0, z: 0 }, jump: false }; }
    let tx, tz, target = wps[this.wp];
    if (target) { tx = target.x + (target.w > 3 ? this.offset : this.offset * 0.4); tz = target.z; if (w.race) { tx = this.lane ?? 0; tz = target.z + target.d / 2 - 0.5; } }
    else if (w.finishPos) { tx = w.finishPos.x; tz = w.finishPos.z; }
    else return { dir: { x: 0, z: 0 }, jump: false };
    // a subir (trampolim, elevador): não bater no teto, esperar até passar a altura do alvo
    if (!B.ground && B.v.y > 2 && target && target.top > B.feet + 1 && !B.inFan) return { dir: { x: 0, z: 0 }, jump: false };
    // dentro da coluna de vento: ficar no centro até estar acima da plataforma seguinte
    if (B.inFan && target && B.feet < target.top + 0.6) { const f = B.inFan, fx = f.x - B.p.x, fz = f.z - B.p.z, fd = Math.hypot(fx, fz); return { dir: fd > 0.3 ? { x: fx / fd * 0.6, z: fz / fd * 0.6 } : { x: 0, z: 0 }, jump: false }; }
    const dx = tx - B.p.x, dz = tz - B.p.z, d = Math.hypot(dx, dz) || 1;
    const dir = { x: dx / d, z: dz / d };
    let jump = false;
    if (B.ground) {
      const look = 0.55 + 0.25 * this.skill, ax = B.p.x + dir.x * look, az = B.p.z + dir.z * look;
      const g = w.groundBelow(ax, az, B.feet + 0.3);
      const noFloor = g.top < B.feet - 0.8;
      let lavaAhead = false;
      for (const l of w.lavas) { const lx = B.p.x + dir.x * 1.3, lz = B.p.z + dir.z * 1.3; if (Math.abs(lx - l.x) < l.w / 2 + 0.3 && Math.abs(lz - l.z) < l.d / 2 + 0.3 && l.y + l.h / 2 > B.feet - 0.1 && l.y - l.h / 2 < B.feet + 1) lavaAhead = true; }
      const higher = target && target.top > B.feet + 0.35 && d < 3.4;
      // espera pela plataforma que se mexe quando está longe
      if (noFloor && target?.base) {
        const gapX = Math.max(0, Math.abs(target.x - B.p.x) - target.w / 2), gapZ = Math.max(0, Math.abs(target.z - B.p.z) - target.d / 2);
        if (Math.hypot(gapX, gapZ) > 2.6 + this.skill * 0.6 || target.top > B.feet + 1.8) return { dir: { x: 0, z: 0 }, jump: false };
      }
      // lava a varrer: às vezes espera, às vezes arrisca
      if (lavaAhead) { const moving = w.lavas.some((l) => l.base && Math.hypot(l.x - B.p.x, l.z - B.p.z) < 2.5); if (moving && Math.random() < this.skill * 0.8) return { dir: { x: 0, z: 0 }, jump: false }; }
      if (noFloor || higher || lavaAhead) jump = Math.random() < 0.85 + this.skill * 0.15; // por vezes salta tarde demais
    }
    return { dir, jump };
  }

  finish(ctx) {
    if (this.finished) return; this.finished = true; this.place = ctx.onBotFinish?.(this) || 0;
    this.avatar.emote('cheer'); setTimeout(() => this.say(pick(SAY.win), ctx), 400);
    if (!this.world.race) setTimeout(() => this.leave(ctx), 6000 + Math.random() * 8000);
  }
  leave(ctx) { if (this.gone) return; this.gone = true; this.avatar.dispose(); ctx.onBotLeave?.(this); }
}
