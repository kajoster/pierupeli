// Multiplayer over WebRTC. One player hosts the world and the others connect straight to them,
// so the game needs no server of its own. PeerJS's free service only introduces the players.
// Each connection has two lanes: a reliable one for events (hits, bombs, joining) and a fast one for
// positions. The fast lane never waits for a lost packet, because a newer position is already on its way.
import {MAX_PLAYERS, NET_VERSION} from './data.js';
import {arvoVara, onVara, varayhteys} from './vara.js';
const PREFIX = 'pierupeli-fart-game-', LETTERS = 'BCDFGHJKLMNPQRSTVWXZ23456789';
export const net = {mode: 'solo', code: '', id: 0, on: {}, count: 1, ping: 0, route: ''};
const OLD = 'Your games have different versions. Everyone: close the game and open it again.';
// Lets the host recognise a returning player and drop their old, dead connection at once.
const ME = Array.from(crypto.getRandomValues(new Uint32Array(3)), n => n.toString(36)).join('');
let peer, conns = new Map(), hostConn, nextId = 1, lastHeard = 0, gen = 0, relays = new Set();
// First straight from device to device. If the Wi-Fi keeps the devices apart, the same messages take the relay route (vara.js).
// PeerJS's own relay servers (turn.peerjs.com) are gone, so we no longer ask for them.
const ICE = [{urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478']}];
const opts = () => ({debug: 0, config: {iceServers: ICE}, ...(globalThis.FART_PEER || {})});
const DIRECT = 7000, RELAY = 15000, LOOKUPS = 2; // how long to wait for each route, and how many times to look for the host
const FAST = {negotiated: true, id: 100, ordered: false, maxRetransmits: 0};
function openFast(c, heard) {
  if (c.vara) return;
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
  for (const v of relays) v.close(); relays = new Set();
  // A moment's wait lets the goodbye message get out.
  if (p) setTimeout(() => { try { p.destroy(); } catch { /* already gone */ } }, 150);
}
const explain = e => ({
  'peer-unavailable': 'No world with that code. Check the code. The host must keep the game open on the screen.',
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
      take(c); const v = c.metadata?.vara; if (!onVara(v)) return;
      setTimeout(() => { if (my !== gen || c.joined || relays.size > 20) return; const w = varayhteys(v, true); relays.add(w); w.on('close', () => relays.delete(w)); take(w); }, DIRECT - 2500); // the direct route did not open
    });
    const take = c => {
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
        else if (now - heard > (c.vara && !id ? 25000 : 15000)) { c.close(); drop(); }
      }, 3000);
      const hear = m => {
        if (my !== gen || !m || typeof m !== 'object') return;
        heard = performance.now();
        if (m.t === 'ping') { sendFast(c, {t: 'pong', c: m.c}); return; }
        if (id) { if (m.t !== 'join') net.on.fromPlayer?.(id, m); return; }
        if (m.t !== 'join') return; c.joined = true;
        if (m.v !== NET_VERSION) { send(c, {t: 'old'}); setTimeout(() => c.close(), 800); return; }
        c.who = String(m.k || ''); if (c.who) for (const o of [...conns.values()]) if (o.who === c.who) { o.drop(); o.close(); }
        if (conns.size + 1 >= MAX_PLAYERS) { send(c, {t: 'full'}); setTimeout(() => c.close(), 800); return; }
        id = nextId++; conns.set(id, c); net.count = conns.size + 1; net.on.joined?.(id, m);
      };
      c.on('data', hear); c.on('open', () => openFast(c, hear));
      c.on('close', drop); c.on('error', drop);
    };
  });
}
// When the host comes back to the game, for example after sending the code in a message, the introduction service may have dropped out unnoticed. Open it again.
let hidden = 0;
globalThis.document?.addEventListener('visibilitychange', () => {
  if (document.hidden) { hidden = performance.now(); return; } const p = peer; if (!p || p.destroyed || net.mode !== 'host') return;
  try { if (!p.disconnected && performance.now() - hidden > 8000) p.disconnect(); if (p.disconnected) p.reconnect(); } catch { /* 'disconnected' tries again */ }
});

export function join(raw, profile) {
  const code = cleanCode(raw);
  if (code.length !== 5) return Promise.reject(new Error('A world code has 5 letters or numbers.'));
  leave(); const my = gen;
  if (!window.Peer) return Promise.reject(new Error(explain()));
  return new Promise((ok, bad) => {
    const p = peer = new window.Peer(opts()), keys = arvoVara(); let c, timer, lookups = 0, found = false;
    const fail = msg => { clearTimeout(timer); if (my !== gen) return; leave(); bad(new Error(msg)); };
    timer = setTimeout(() => fail('Could not reach the connection service. Check your internet and try again.'), 15000);
    const lost = closed => { if (my !== gen || net.mode !== 'guest') return; leave(); net.on.lost?.(code, closed === true); };
    const take = m => {
      if (my !== gen || !m || typeof m !== 'object') return;
      lastHeard = performance.now();
      if (m.t === 'full') return fail('That world is full. Only 10 players fit in one world.');
      if (m.t === 'old' || (m.t === 'welcome' && m.v !== NET_VERSION)) return fail(OLD);
      if (m.t === 'pong') { const d = performance.now() - m.c; if (d >= 0) net.ping = Math.round(net.ping ? net.ping * .7 + d * .3 : d); return; }
      if (m.t === 'welcome') { if (net.mode === 'guest') return; clearTimeout(timer); Object.assign(net, {mode: 'guest', code, id: m.id}); ok(m); return; }
      if (m.t === 'closed') return lost(true);
      if (net.mode === 'guest') net.on.fromHost?.(m);
    };
    const listen = d => {
      d.on('open', () => { if (d !== c || my !== gen) return; hostConn = d; if (d.vara) net.route = 'relay'; openFast(d, m => { if (d === c) take(m); }); send(d, {t: 'join', v: NET_VERSION, k: ME, p: profile}); });
      const broken = () => { if (d !== c || my !== gen) return; if (net.mode === 'guest') lost(); else if (!d.vara) useRelay(d); };
      d.on('data', m => { if (d === c) take(m); }); d.on('close', broken); d.on('error', broken);
    };
    async function useRelay(d) { // the direct route did not open: same game over the relay
      if (d !== c || my !== gen || net.mode === 'guest') return; clearTimeout(timer); const v = c = varayhteys(keys, false); relays.add(v); listen(v);
      timer = setTimeout(() => fail(`Your devices could not connect to each other. Try again, or put both on a phone hotspot. (${found ? 'found' : 'no answer'}, ${v.open ? 'relay open' : 'no relay'})`), RELAY); try { d.close(); } catch { /* already closed */ }
    }
    function connect() {
      const d = c = p.connect(PREFIX + code, {reliable: true, serialization: 'json', metadata: {vara: keys}}); if (!d) return fail(explain()); clearTimeout(timer); timer = setTimeout(() => { if (found) useRelay(d); else timer = setTimeout(() => useRelay(d), 4000); }, DIRECT); // the service reports a wrong code only after about 6 seconds
      d.peerConnection?.addEventListener('signalingstatechange', () => { if (d.peerConnection?.remoteDescription) found = true; }); listen(d);
    }
    p.on('error', e => {
      if (net.mode === 'guest' || my !== gen || c?.vara) return;
      if (e?.type === 'peer-unavailable' && ++lookups < LOOKUPS) { clearTimeout(timer); const d = c; c = null; try { d?.close(); } catch { /* already closed */ } timer = setTimeout(() => { if (my === gen) connect(); }, 1500); return; } // the host may be on the way back to the game
      if (c && ['webrtc', 'negotiation-failed', 'connection-closed'].includes(e?.type)) return; // useRelay() handles it
      fail(explain(e));
    });
    p.on('open', () => {
      if (my !== gen || c) return; connect();
      const watch = setInterval(() => {
        if (my !== gen) clearInterval(watch);
        else if (net.mode === 'guest') { if (performance.now() - lastHeard > 15000) lost(); else { sendFast(c, {t: 'ping', c: performance.now()}); if (!c.vara) route(c.peerConnection); } }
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
