// Jogar juntos em tempo real (pai e filha): ligação direta entre aparelhos (WebRTC via PeerJS).
// Quem cria a sala fica "anfitrião" e reencaminha as mensagens entre os outros (até 4 pessoas).
const ALPH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newCode = () => Array.from({ length: 5 }, () => ALPH[Math.floor(Math.random() * ALPH.length)]).join('');
const pid = (code) => 'blocolandia-fam-' + code.toLowerCase();

export class Net {
  constructor(h) { this.h = h; this.peer = null; this.conns = new Map(); this.role = null; this.code = null; this.tries = 0; }
  get connected() { return [...this.conns.values()].some((c) => c.open); }
  cfg() {
    return Object.assign({ debug: 0, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }, { urls: 'stun:global.stun.twilio.com:3478' }] } }, window.__peerCfg || {});
  }
  host(code) {
    this.leave(true); this.role = 'host'; this.code = code || newCode();
    if (!window.Peer) return this.h.status('error', 'sem-biblioteca');
    const p = (this.peer = new window.Peer(pid(this.code), this.cfg()));
    p.on('open', () => { this.tries = 0; this.h.status('host', this.code); });
    p.on('connection', (c) => { if (this.conns.size >= 3) { c.on('open', () => c.close()); return; } this.wire(c); });
    p.on('error', (e) => {
      if (e.type === 'unavailable-id' && this.tries < 4) { this.tries++; this.h.status('wait', this.code); setTimeout(() => this.role === 'host' && this.host(this.code), 4000); }
      else if (e.type === 'unavailable-id') this.host(newCode());
      else this.h.status('error', e.type);
    });
    p.on('disconnected', () => { try { p.reconnect(); } catch (err) {} });
  }
  join(code) {
    this.leave(true); this.role = 'guest'; this.code = code.toUpperCase();
    if (!window.Peer) return this.h.status('error', 'sem-biblioteca');
    const p = (this.peer = new window.Peer(undefined, this.cfg()));
    p.on('open', () => {
      const c = p.connect(pid(this.code), { reliable: true }); this.wire(c); this.h.status('joining', this.code);
      setTimeout(() => { if (this.role === 'guest' && !c.open) { this.h.status('notfound', this.code); this.retry(); } }, 10000);
    });
    p.on('error', (e) => { if (e.type === 'peer-unavailable') { this.h.status('notfound', this.code); this.retry(); } else this.h.status('error', e.type); });
  }
  retry() { if (this.role !== 'guest' || this.retrying) return; this.retrying = true; setTimeout(() => { this.retrying = false; if (this.role === 'guest' && !this.connected) this.join(this.code); }, 5000); }
  wire(c) {
    const owner = this.peer, mine = () => this.peer === owner;
    c.on('open', () => { if (!mine()) return c.close(); this.conns.set(c.peer, c); this.h.open(c.peer); });
    c.on('data', (d) => mine() && this.recv(c.peer, d));
    c.on('close', () => {
      if (!mine()) return; this.conns.delete(c.peer); this.h.close(c.peer);
      if (this.role === 'host') this.send({ t: 'bye', from: c.peer }); else this.retry();
    });
    c.on('error', () => {});
  }
  recv(from, d) {
    if (typeof d === 'string') { try { d = JSON.parse(d); } catch (e) { return; } }
    if (!d || typeof d !== 'object') return;
    const src = d.from || from;
    if (this.role === 'host' && !d.from) for (const [id, c] of this.conns) if (id !== from && c.open) c.send({ ...d, from: src });
    this.h.msg(src, d);
  }
  send(d) { for (const c of this.conns.values()) if (c.open) { try { c.send(d); } catch (e) {} } }
  leave(silent) {
    this.role = silent ? this.role : null; for (const c of this.conns.values()) { try { c.close(); } catch (e) {} } this.conns.clear();
    if (this.peer) { try { this.peer.destroy(); } catch (e) {} this.peer = null; }
    if (!silent) this.h.status('off');
  }
}
