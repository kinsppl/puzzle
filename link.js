/* Links two phones by team code, using PeerJS (WebRTC: a direct phone-to-phone connection).
   Player 0 opens the code, player 1 connects to it. Phones lock while people walk between stops,
   which drops the link, so both sides keep trying to come back and then resend their latest state. */
window.linkTeam = async (code, role) => {
  const id = 'kinsppl-puzzle-' + code.toLowerCase(), opts = window.PEER_OPTIONS || {};
  let me = {}, other = null, conn = null, peer = null, hear = null, status = null, gone = false, timer = 0, heard = 0;
  const fire = () => hear && hear({ peers: other ? [{ sameTab: false, kind: 'viewer', presence: other }] : [] });
  const push = () => { if (conn && conn.open) conn.send(me) };
  const drop = c => { if (c !== conn) return; conn = null; if (other) { other = null; fire() } };
  const use = c => { if (role === 0 && conn && conn.open && other && Date.now() - heard < 6000) return void c.on('open', () => c.close()); // the team is full
    const old = conn; conn = c; if (old && old !== c) try { old.close() } catch {}
    c.on('open', () => { heard = Date.now(); push() });
    c.on('data', d => { if (c !== conn || !d || typeof d !== 'object') return; heard = Date.now(); if (d.ping) return; other = d; fire() });
    c.on('close', () => drop(c)); c.on('error', () => drop(c)) };
  const dial = () => { if (role === 1 && peer && peer.open && !conn) { const c = peer.connect(id, { reliable: true }); use(c); setTimeout(() => { if (c === conn && !c.open) { drop(c); try { c.close() } catch {} } }, 9000) } };
  const open = () => { const p = peer = role === 0 ? new Peer(id, opts) : new Peer(opts);
    p.on('open', dial); p.on('connection', c => role === 0 ? use(c) : c.close());
    p.on('error', e => { if (p !== peer || gone) return;
      if (e.type === 'peer-unavailable') { drop(conn); status && status('missing') }
      else if (e.type === 'browser-incompatible') status && status('failed');
      else if (!other) status && status('retry') }) };
  const check = () => { if (gone) return;
    if (conn && conn.open) { conn.send({ ping: 1 }); if (Date.now() - heard > 9000) { const c = conn; drop(c); try { c.close() } catch {} } }
    if (!peer || peer.destroyed) open(); else if (peer.disconnected) try { peer.reconnect() } catch {} 
    dial() };
  const wake = () => document.hidden || check();
  open(); timer = setInterval(check, 3000); document.addEventListener('visibilitychange', wake);
  return {
    presence: async p => { me = { ...me, ...p }; push() },
    onPeers: (fn, onStatus) => { hear = fn; status = onStatus; fire(); return () => { hear = status = null } },
    leave: async () => { gone = true; clearInterval(timer); document.removeEventListener('visibilitychange', wake); if (peer) peer.destroy() },
  };
};
