// Multiplayer over WebRTC. One player hosts the world and the others connect straight to them,
// so the game needs no server of its own. PeerJS's free service only introduces the players.
// Each connection has two lanes: a reliable one for events (hits, bombs, joining) and a fast one for
// positions. The fast lane never waits for a lost packet, because a newer position is already on its way.
import {MAX_PLAYERS, NET_VERSION} from './data.js';
const PREFIX = 'pierupeli-fart-game-', LETTERS = 'BCDFGHJKLMNPQRSTVWXZ23456789';
export const net = {mode: 'solo', code: '', id: 0, on: {}, count: 1, ping: 0, route: ''};
const OLD = 'Your games have different versions. Everyone: close the game and open it again.';
// Lets the host recognise a returning player and drop their old, dead connection at once.
const ME = Array.from(crypto.getRandomValues(new Uint32Array(3)), n => n.toString(36)).join('');
let peer, conns = new Map(), hostConn, nextId = 1, lastHeard = 0, gen = 0;
const opts = () => ({debug: 0, ...(globalThis.FART_PEER || {})});
const FAST = {negotiated: true, id: 100, ordered: false, maxRetransmits: 0};
function openFast(c, heard) {
  try {
    c.fast = c.peerConnection.createDataChannel('fast', FAST);
    c.fast.onmessage = e => { try { if (typeof e.data === 'string' && e.data.length < 16000) heard(JSON.parse(e.data)); } catch { /* skip a broken packet */ } };
  } catch { c.fast = null; }
}
function sendFast(c, m) {
  const f = c.fast;
  // On a slow line, skip a position update instead of letting old ones pile up into lag.
  if (f?.readyState === 'open') { if (f.bufferedAmount < 6000) try { f.send(JSON.stringify(m)); } catch { /* the next one replaces it */ } }
  else if (c.open && !(c.dataChannel?.bufferedAmount > 6000)) send(c, m);
}
const send = (c, m) => { try { if (c.open) c.send(m); } catch { /* the close handler tidies up */ } };

export const cleanCode = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
export function broadcast(m, except) { for (const [id, c] of conns) if (id !== except) send(c, m); }
export function toHost(m) { if (hostConn) send(hostConn, m); }
export function toPlayer(id, m) { const c = conns.get(id); if (c) send(c, m); }
export function toHostFast(m) { if (hostConn) sendFast(hostConn, m); }
export function toPlayerFast(id, m) { const c = conns.get(id); if (c) sendFast(c, m); }
export const silence = () => net.mode === 'guest' ? performance.now() - lastHeard : 0;

export function leave() {
  if (net.mode === 'host') broadcast({t: 'closed'});
  gen++; const p = peer; peer = hostConn = null; conns = new Map();
  Object.assign(net, {mode: 'solo', code: '', id: 0, count: 1, ping: 0, route: ''});
  // A moment's wait lets the goodbye message get out.
  if (p) setTimeout(() => { try { p.destroy(); } catch { /* already gone */ } }, 150);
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
      c.drop = drop;
      let tick = performance.now();
      const watch = setInterval(() => {
        const now = performance.now(), slept = now - tick > 6000; tick = now;
        if (my !== gen) clearInterval(watch);
        else if (slept) heard = now; // this phone was asleep, so give everyone a fresh chance
        else if (now - heard > 15000) { c.close(); drop(); }
      }, 3000);
      const take = m => {
        if (my !== gen || !m || typeof m !== 'object') return;
        heard = performance.now();
        if (m.t === 'ping') { sendFast(c, {t: 'pong', c: m.c}); return; }
        if (id) { if (m.t !== 'join') net.on.fromPlayer?.(id, m); return; }
        if (m.t !== 'join') return;
        if (m.v !== NET_VERSION) { send(c, {t: 'old'}); setTimeout(() => c.close(), 800); return; }
        c.who = String(m.k || ''); if (c.who) for (const o of [...conns.values()]) if (o.who === c.who) { o.drop(); o.close(); }
        if (conns.size + 1 >= MAX_PLAYERS) { send(c, {t: 'full'}); setTimeout(() => c.close(), 800); return; }
        id = nextId++; conns.set(id, c); net.count = conns.size + 1; net.on.joined?.(id, m);
      };
      c.on('data', take); c.on('open', () => openFast(c, take));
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
    const lost = closed => { if (my !== gen) return; if (net.mode === 'guest') { leave(); net.on.lost?.(code, closed === true); } else fail(explain()); };
    p.on('error', e => { if (net.mode !== 'guest') fail(explain(e)); });
    p.on('open', () => {
      if (my !== gen || c) return;
      c = p.connect(PREFIX + code, {reliable: true, serialization: 'json'});
      c.on('open', () => { hostConn = c; openFast(c, take); send(c, {t: 'join', v: NET_VERSION, k: ME, p: profile}); });
      const take = m => {
        if (my !== gen || !m || typeof m !== 'object') return;
        lastHeard = performance.now();
        if (m.t === 'full') return fail('That world is full. Only 10 players fit in one world.');
        if (m.t === 'old' || (m.t === 'welcome' && m.v !== NET_VERSION)) return fail(OLD);
        if (m.t === 'pong') { const d = performance.now() - m.c; if (d >= 0) net.ping = Math.round(net.ping ? net.ping * .7 + d * .3 : d); return; }
        if (m.t === 'welcome') { clearTimeout(timer); Object.assign(net, {mode: 'guest', code, id: m.id}); ok(m); return; }
        if (m.t === 'closed') return lost(true);
        if (net.mode === 'guest') net.on.fromHost?.(m);
      };
      c.on('data', take);
      c.on('close', () => lost()); c.on('error', () => lost());
      const watch = setInterval(() => {
        if (my !== gen) clearInterval(watch);
        else if (net.mode === 'guest') { if (performance.now() - lastHeard > 15000) lost(); else { sendFast(c, {t: 'ping', c: performance.now()}); route(c.peerConnection); } }
      }, 1000);
    });
  });
}

async function route(pc) { // straight between the devices, or through a relay?
  if (net.route) return;
  try {
    const all = await pc.getStats(); let pair;
    all.forEach(q => { if (q.type === 'candidate-pair' && q.state === 'succeeded' && (q.nominated || q.selected)) pair = q; });
    if (pair) net.route = [pair.localCandidateId, pair.remoteCandidateId].some(i => all.get(i)?.candidateType === 'relay') ? 'relay' : 'direct';
  } catch { /* only extra information */ }
}
