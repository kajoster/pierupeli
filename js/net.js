// Multiplayer over WebRTC. One player hosts the world and the others connect straight to them,
// so the game needs no server of its own. PeerJS's free service only introduces the players.
import {MAX_PLAYERS} from './data.js';
const PREFIX = 'pierupeli-fart-game-', LETTERS = 'BCDFGHJKLMNPQRSTVWXZ23456789';
export const net = {mode: 'solo', code: '', id: 0, on: {}, count: 1};
let peer, conns = new Map(), hostConn, nextId = 1, lastHeard = 0, gen = 0;
const opts = () => ({debug: 0, ...(globalThis.FART_PEER || {})});
const send = (c, m) => { try { if (c.open) c.send(m); } catch { /* the close handler tidies up */ } };

export const cleanCode = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
export function broadcast(m, except) { for (const [id, c] of conns) if (id !== except) send(c, m); }
export function toHost(m) { if (hostConn) send(hostConn, m); }
export function toPlayer(id, m) { const c = conns.get(id); if (c) send(c, m); }

export function leave() {
  gen++; const p = peer; peer = hostConn = null; conns = new Map();
  Object.assign(net, {mode: 'solo', code: '', id: 0, count: 1});
  try { p?.destroy(); } catch { /* already gone */ }
}
const explain = e => ({
  'peer-unavailable': 'No world with that code. Check the code and try again.',
  'browser-incompatible': 'This browser cannot do multiplayer.'
}[e?.type] || 'Could not connect. Check your internet and try again.');

export function host(tries = 0) {
  leave(); const my = gen;
  if (!window.Peer) return Promise.reject(new Error(explain()));
  const code = Array.from(crypto.getRandomValues(new Uint8Array(5)), n => LETTERS[n % LETTERS.length]).join('');
  return new Promise((ok, bad) => {
    const p = peer = new window.Peer(PREFIX + code, opts());
    const timer = setTimeout(() => fail(), 15000);
    const fail = e => {
      clearTimeout(timer); if (my !== gen) return;
      leave();
      if (e?.type === 'unavailable-id' && tries < 3) host(tries + 1).then(ok, bad); else bad(new Error(explain(e)));
    };
    p.on('error', e => { if (my === gen && net.mode !== 'host') fail(e); });
    p.on('open', () => {
      if (my !== gen) return;
      clearTimeout(timer); nextId = 1; Object.assign(net, {mode: 'host', code, id: 0, count: 1}); ok(code);
    });
    // Losing the introduction service does not stop the game, but new friends need it.
    p.on('disconnected', () => setTimeout(() => { if (my === gen && !p.destroyed && p.disconnected) p.reconnect(); }, 3000));
    p.on('connection', c => {
      let id = 0, heard = performance.now();
      const drop = () => {
        clearInterval(watch); if (!id || !conns.has(id)) return;
        conns.delete(id); net.count = conns.size + 1; const gone = id; id = 0; net.on.left?.(gone);
      };
      const watch = setInterval(() => {
        if (my !== gen) clearInterval(watch);
        else if (performance.now() - heard > 15000) { c.close(); drop(); }
      }, 3000);
      c.on('data', m => {
        if (my !== gen || !m || typeof m !== 'object') return;
        heard = performance.now();
        if (id) { if (m.t !== 'join') net.on.fromPlayer?.(id, m); return; }
        if (m.t !== 'join') return;
        if (conns.size + 1 >= MAX_PLAYERS) { send(c, {t: 'full'}); setTimeout(() => c.close(), 800); return; }
        id = nextId++; conns.set(id, c); net.count = conns.size + 1; net.on.joined?.(id, m);
      });
      c.on('close', drop); c.on('error', drop);
    });
  });
}

export function join(raw, profile) {
  const code = cleanCode(raw);
  if (code.length !== 5) return Promise.reject(new Error('A world code has 5 letters or numbers.'));
  leave(); const my = gen;
  if (!window.Peer) return Promise.reject(new Error(explain()));
  return new Promise((ok, bad) => {
    const p = peer = new window.Peer(opts());
    let c;
    const fail = msg => { clearTimeout(timer); if (my !== gen) return; leave(); bad(new Error(msg)); };
    const timer = setTimeout(() => fail('Could not reach that world. Try again, or use the same Wi-Fi.'), 20000);
    const lost = () => { if (my !== gen) return; if (net.mode === 'guest') { leave(); net.on.lost?.(); } else fail(explain()); };
    p.on('error', e => { if (net.mode !== 'guest') fail(explain(e)); });
    p.on('open', () => {
      if (my !== gen || c) return;
      c = p.connect(PREFIX + code, {reliable: true, serialization: 'json'});
      c.on('open', () => { hostConn = c; send(c, {t: 'join', p: profile}); });
      c.on('data', m => {
        if (my !== gen || !m || typeof m !== 'object') return;
        lastHeard = performance.now();
        if (m.t === 'full') return fail('That world is full. Only 10 players fit in one world.');
        if (m.t === 'welcome') { clearTimeout(timer); Object.assign(net, {mode: 'guest', code, id: m.id}); ok(m); return; }
        if (net.mode === 'guest') net.on.fromHost?.(m);
      });
      c.on('close', lost); c.on('error', lost);
      const watch = setInterval(() => {
        if (my !== gen) clearInterval(watch);
        else if (net.mode === 'guest' && performance.now() - lastHeard > 15000) lost();
      }, 3000);
    });
  });
}
