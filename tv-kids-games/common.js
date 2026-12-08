// Tv Kids Control — utilitários comuns dos jogos (som, voz, confettis, recordes).
const TK = (() => {
  let ctx;
  function audio() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } return ctx; }
  function tone(freq = 440, dur = 0.12, type = 'sine', vol = 0.15) {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq; g.gain.value = vol;
    o.connect(g); g.connect(a.destination);
    const t = a.currentTime; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t); o.stop(t + dur + 0.02);
  }
  const good = () => { tone(660, .1, 'triangle'); setTimeout(() => tone(880, .14, 'triangle'), 90); };
  const bad = () => tone(180, .22, 'sawtooth', .08);
  const tap = () => tone(520, .05, 'square', .05);
  function win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, .18, 'triangle'), i * 120)); confetti(); }
  function confetti(n = 40) {
    const e = ['🎉', '⭐', '🎈', '✨', '🌈', '💖'];
    for (let i = 0; i < n; i++) {
      const s = document.createElement('div'); s.className = 'confetti';
      s.textContent = e[i % e.length]; s.style.left = Math.random() * 100 + 'vw';
      s.style.animationDuration = 1.8 + Math.random() * 1.6 + 's'; s.style.animationDelay = Math.random() * .5 + 's';
      document.body.appendChild(s); setTimeout(() => s.remove(), 4200);
    }
  }
  function speak(text) {
    try {
      const u = new SpeechSynthesisUtterance(text); u.lang = 'pt-PT'; u.rate = 0.95;
      const v = speechSynthesis.getVoices().find(v => v.lang === 'pt-PT') || speechSynthesis.getVoices().find(v => v.lang.startsWith('pt'));
      if (v) u.voice = v; speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) {}
  }
  function best(key, value) {
    const k = 'tk-best-' + key;
    try {
      const old = +localStorage.getItem(k) || 0;
      if (value !== undefined && value > old) { localStorage.setItem(k, value); return value; }
      return old;
    } catch (e) { return 0; }
  }
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  function overlay(title, text, button, onClick) {
    let o = document.getElementById('tk-overlay');
    if (!o) { o = document.createElement('div'); o.id = 'tk-overlay'; o.className = 'overlay'; document.body.appendChild(o); }
    o.innerHTML = `<h2>${title}</h2>${text ? `<p>${text}</p>` : ''}<button class="btn alt">${button}</button>`;
    o.classList.remove('hidden');
    o.querySelector('button').onclick = () => { o.classList.add('hidden'); audio(); onClick && onClick(); };
  }
  return { tone, good, bad, tap, win, confetti, speak, best, shuffle, rnd, overlay };
})();
