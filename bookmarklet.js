(() => {
  const BASE = '__BASE__', ORIGIN = new URL(BASE).origin, NS = 'facepaint', W = window;
  if (W.__facePaint) { W.__facePaint.toggle(); return; }
  if (!navigator.mediaDevices || !W.MediaDevices) { alert('Face paint: this page has no camera access.'); return; }
  const S = { on: true, ready: false, inflight: false, sentAt: 0, out: null, outAt: 0, pipes: new Set(), feeder: null };

  const el = (tag, css, text) => { const e = document.createElement(tag); Object.assign(e.style, css); if (text) e.textContent = text; return e; };
  const box = el('div', { position: 'fixed', right: '16px', bottom: '96px', width: '640px', height: '560px', zIndex: '2147483647', background: '#f7f6f4', borderRadius: '16px', boxShadow: '0 20px 60px rgba(0,0,0,.45)', overflow: 'hidden', display: 'flex', flexDirection: 'column', font: '13px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif', color: '#1c1c1e' });
  const bar = el('div', { display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px 8px 14px', background: '#1c1c1e', color: '#fff', cursor: 'move', userSelect: 'none' });
  const title = el('b', { fontWeight: '600' }, 'Face paint');
  const note = el('span', { flex: '1', opacity: '.75', fontSize: '12px' });
  const btn = (text, tip) => { const b = el('button', { border: '0', borderRadius: '999px', padding: '3px 10px', background: 'rgba(255,255,255,.15)', color: '#fff', font: 'inherit', cursor: 'pointer' }, text); b.title = tip; return b; };
  const bOn = btn('On', 'Turn the effect on or off'), bMin = btn('–', 'Hide the panel, keep painting live'), bX = btn('×', 'Turn off and close');
  bar.append(title, note, bOn, bMin, bX);
  const frame = el('iframe', { border: '0', flex: '1', width: '100%', background: '#f7f6f4' });
  frame.allow = 'clipboard-write'; frame.src = BASE + '?embed';
  box.append(bar, frame);
  document.documentElement.appendChild(box);

  const status = () => {
    note.textContent = !S.on ? 'Off. Your call sees your normal camera.' : !S.pipes.size ? 'Turn your camera off and on to start.' : !S.ready ? 'Loading…' : 'Live in your call';
    bOn.textContent = S.on ? 'On' : 'Off';
  };
  const show = v => { frame.style.display = v ? '' : 'none'; box.style.height = v ? '560px' : 'auto'; bMin.textContent = v ? '–' : '+'; };
  bOn.onclick = () => { S.on = !S.on; status(); };
  bMin.onclick = () => show(frame.style.display === 'none');
  bX.onclick = () => { S.on = false; box.style.display = 'none'; status(); };
  let drag = null;
  bar.addEventListener('pointerdown', e => { if (e.target !== bar && e.target !== title && e.target !== note) return; const r = box.getBoundingClientRect(); drag = [e.clientX - r.left, e.clientY - r.top]; bar.setPointerCapture(e.pointerId); });
  bar.addEventListener('pointermove', e => { if (!drag) return; Object.assign(box.style, { left: Math.max(0, e.clientX - drag[0]) + 'px', top: Math.max(0, e.clientY - drag[1]) + 'px', right: 'auto', bottom: 'auto' }); });
  bar.addEventListener('pointerup', () => { drag = null; });

  W.addEventListener('message', e => {
    const d = e.data;
    if (e.source !== frame.contentWindow || e.origin !== ORIGIN || !d || d.ns !== NS) return;
    if (d.t === 'ready') { S.ready = true; status(); }
    else if (d.t === 'out') { S.inflight = false; if (d.bitmap) { if (S.out) S.out.close(); S.out = d.bitmap; S.outAt = performance.now(); } }
  });
  frame.addEventListener('load', () => frame.contentWindow.postMessage({ ns: NS, t: 'hello' }, ORIGIN));

  const draw = p => {
    const v = p.video;
    if (v.readyState < 2 || !v.videoWidth) return;
    if (p.canvas.width !== v.videoWidth || p.canvas.height !== v.videoHeight) { p.canvas.width = v.videoWidth; p.canvas.height = v.videoHeight; }
    const fresh = S.on && S.out && performance.now() - S.outAt < 500;
    p.ctx.drawImage(fresh ? S.out : v, 0, 0, p.canvas.width, p.canvas.height);
  };
  const feed = p => {
    const now = performance.now(), v = p.video;
    if (!S.on || !S.ready || p !== S.feeder || v.readyState < 2 || !v.videoWidth) return;
    if (S.inflight && now - S.sentAt < 1000) return;
    const k = Math.min(1, 1280 / v.videoWidth);
    S.inflight = true; S.sentAt = now;
    createImageBitmap(v, { resizeWidth: Math.round(v.videoWidth * k), resizeHeight: Math.round(v.videoHeight * k) })
      .then(bm => frame.contentWindow.postMessage({ ns: NS, t: 'frame', bitmap: bm }, ORIGIN, [bm]), () => { S.inflight = false; });
  };
  const teardown = p => {
    if (p.dead) return;
    p.dead = true; clearTimeout(p.timer); S.pipes.delete(p); p.video.srcObject = null;
    if (S.feeder === p) S.feeder = [...S.pipes].pop() || null;
    status();
  };
  const build = async stream => {
    const src = stream.getVideoTracks()[0];
    if (!src) return stream;
    const video = document.createElement('video');
    video.muted = true; video.playsInline = true; video.srcObject = new MediaStream([src]);
    await Promise.race([new Promise(r => { video.onloadedmetadata = r; }), new Promise((_, j) => setTimeout(() => j(new Error('metadata')), 4000))]);
    await video.play();
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640; canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const out = canvas.captureStream(30).getVideoTracks()[0];
    const p = { video, canvas, ctx, src, out, timer: 0, dead: false };
    const stopOut = out.stop.bind(out), getSettings = out.getSettings.bind(out);
    out.stop = () => { stopOut(); src.stop(); teardown(p); };
    out.getSettings = () => ({ ...getSettings(), ...src.getSettings() });
    out.getConstraints = () => src.getConstraints();
    out.getCapabilities = () => src.getCapabilities();
    out.applyConstraints = async c => { try { await src.applyConstraints(c); } catch (e) { } };
    Object.defineProperty(out, 'label', { get: () => src.label });
    src.addEventListener('ended', () => { if (!p.dead) { stopOut(); teardown(p); out.dispatchEvent(new Event('ended')); } });
    const loop = () => { if (p.dead) return; try { draw(p); feed(p); } catch (e) { } p.timer = setTimeout(loop, 1000 / 30); };
    S.pipes.add(p); S.feeder = p; loop(); status();
    return new MediaStream([out, ...stream.getAudioTracks()]);
  };
  const proto = MediaDevices.prototype, original = proto.getUserMedia;
  const wrapped = { async getUserMedia(c) {
    const stream = await original.call(this, c);
    if (!c || !c.video) return stream;
    try { return await build(stream); } catch (e) { return stream; }
  } }.getUserMedia;
  Object.defineProperty(proto, 'getUserMedia', { value: wrapped, writable: true, configurable: true, enumerable: true });

  W.__facePaint = { toggle() { const hidden = box.style.display === 'none'; box.style.display = hidden ? 'flex' : 'none'; if (hidden) { S.on = true; show(true); } status(); }, state: () => ({ on: S.on, ready: S.ready, pipes: S.pipes.size, outAge: S.out ? performance.now() - S.outAt : -1 }) };
  status();
})();
