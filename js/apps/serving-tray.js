/* Sample custom app: the serving tray's live demo (from the GNG2101 project).
   Shows how to make your own interactive window: an `html` string, an `init(el, Desktop)` that wires it up,
   and an optional `tour(ctx)` the self-running tour plays. Delete this file and its apps in site.config.js if you don't need it. */
window.ServingTray = (() => {
const css = `body.phone .demo{grid-template-columns:1fr;grid-template-rows:260px auto;overflow:auto}
/* Live demo */
.demo{display:grid;grid-template-columns:1fr 330px;gap:16px;height:100%;padding:16px;box-sizing:border-box}
.demo .view{border-radius:6px;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25),0 2px 8px rgba(0,30,60,.2);background:#e4f6fd}
.rig{width:100%;height:100%;display:block}
.demo .side{display:flex;flex-direction:column;gap:12px}
.demo .card{padding:14px 16px;border-radius:14px}
.switch-box{display:flex;align-items:center;gap:16px}
.sw{position:relative;flex:none;width:128px;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;outline:none}
.sw .halo{position:absolute;left:50%;top:58px;width:170px;height:170px;margin:-85px 0 0 -85px;border-radius:50%;pointer-events:none;opacity:0;background:radial-gradient(circle,rgba(120,220,255,.65),rgba(120,220,255,0) 65%);transition:opacity .2s}
.sw .ring{position:absolute;left:50%;top:58px;width:124px;height:124px;margin:-62px 0 0 -62px;border-radius:50%;pointer-events:none;opacity:0;
  background:conic-gradient(#19c6a6 var(--p,0%),transparent 0);-webkit-mask:radial-gradient(closest-side,transparent 86%,#000 88%);mask:radial-gradient(closest-side,transparent 86%,#000 88%)}
.sw img{position:relative;width:116px;height:116px;display:block;filter:drop-shadow(0 6px 10px rgba(10,40,90,.45));transition:transform .15s cubic-bezier(.34,1.45,.64,1),filter .15s}
.sw:hover .halo{opacity:.9}
.sw:hover img{filter:drop-shadow(0 6px 12px rgba(10,40,90,.5)) brightness(1.1)}
.sw.down img{transform:translateY(3px) scale(.93);filter:drop-shadow(0 2px 4px rgba(10,40,90,.5)) brightness(.92)}
.sw.down .halo{opacity:1}
.sw.down .ring{opacity:1;animation:hold 1s linear forwards}
@property --p{syntax:'<percentage>';inherits:false;initial-value:0%}
@keyframes hold{to{--p:100%}}
.sw .lbl{font-size:14px;font-weight:700;letter-spacing:.12em;padding:2px 14px;border-radius:999px;background:linear-gradient(#fff,#e4eef6);border:1px solid #9fb6c9;color:var(--navy)}
.switch-box p{font-size:15px;line-height:1.4;color:var(--grey)}
.state-k{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--grey);font-weight:600}
.stateTxt{font-size:26px;font-weight:300;color:var(--navy);margin:2px 0 8px}
.read{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.read .fj-stat-card{padding:8px 12px}
.read .fj-stat-card__value{font-size:26px;font-weight:300;font-variant-numeric:tabular-nums}
.mode{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.mode .fj-button{font-size:14px;padding:7px 12px;height:auto;cursor:pointer}
.led{width:20px;height:20px;border-radius:50%;flex:none;border:1px solid rgba(0,0,0,.25);background:radial-gradient(circle at 40% 35%,#fff 0,#d0d8e0 40%,#8796a5 100%)}
.led.on{background:radial-gradient(circle at 40% 35%,#fff 0,#7dffb0 30%,#12b057 100%);box-shadow:0 0 12px 3px rgba(40,220,110,.6)}
.modeNote{font-size:14px;color:#9a5a08;min-height:20px;margin-top:6px}
.demo .hint{font-size:14px;color:var(--grey)}

`;
const st0 = document.createElement('style'); st0.textContent = css; document.head.appendChild(st0);
const html = `
  <div class="demo sky">
    <div class="view"><svg class="rig" viewBox="0 0 900 620" preserveAspectRatio="xMidYMax slice" aria-label="Animated side view of the lift and rail"></svg></div>
    <div class="side">
      <div class="card fj-glass fj-highlight"><div class="switch-box">
        <div class="sw" role="button" tabindex="0" aria-label="Accessibility switch"><span class="halo"></span><span class="ring"></span><img src="assets/icons/accessibility.png" alt="" draggable="false"><span class="lbl">PRESS</span></div>
        <p><b>Press</b> to send the tray out or bring it home.<br><b>Hold 1 s</b> at home to change modes.</p></div></div>
      <div class="card fj-glass fj-highlight"><div class="state-k">Status</div><div class="stateTxt">At home</div>
        <div class="read"><div class="fj-stat-card"><div class="fj-stat-card__content"><div class="fj-stat-card__label">LIFT</div><div class="fj-stat-card__value rH">0.00 m</div></div></div>
        <div class="fj-stat-card"><div class="fj-stat-card__content"><div class="fj-stat-card__label">REACH</div><div class="fj-stat-card__value rX">0.00 m</div></div></div></div></div>
      <div class="card fj-glass fj-highlight"><div class="mode"><span class="led on"></span>
        <span class="fj-button fj-button--aero mbtn" role="button" data-mode="1">Mode 1 · Lift + slide</span><span class="fj-button fj-button--glass mbtn" role="button" data-mode="2">Mode 2 · Slide</span></div>
        <div class="modeNote"></div><p class="hint">Presses during a move are ignored, just like the real controller.</p></div>
    </div>
  </div>`;
function init(el, D) {
  const reduce = D.reduce;
  const svg = el.querySelector('.rig');
  const NS = 'http://www.w3.org/2000/svg';
  const PX = 700;                  // px per metre
  const LIFT = 0.15 * PX, REACH = 0.40 * PX;
  const G = 540, L = 420, H0 = 70, X0 = 150;   // ground y, arm length, closed height, left pin x
  const st = {h: 0, x: 0, out: false, moving: false, liftMode: true};
  function E(tag, at, parent) { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); (parent || svg).appendChild(e); return e; }
  svg.innerHTML = `<defs>
    <linearGradient id="armG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfdbe6"/></linearGradient>
    <linearGradient id="platG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc4ef"/><stop offset=".5" stop-color="#2f93d4"/><stop offset=".51" stop-color="#1c78b8"/><stop offset="1" stop-color="#3d9ad6"/></linearGradient>
    <linearGradient id="trayG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ef0d6"/><stop offset=".5" stop-color="#19b394"/><stop offset=".51" stop-color="#0d9c82"/><stop offset="1" stop-color="#22b89a"/></linearGradient>
    <linearGradient id="cupG" x1="0" x2="1"><stop offset="0" stop-color="#e3f6ff" stop-opacity=".9"/><stop offset=".3" stop-color="#ffffff" stop-opacity=".95"/><stop offset="1" stop-color="#9fd4f2" stop-opacity=".8"/></linearGradient>
    <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="1"/></pattern>
    <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb3e6"/><stop offset=".45" stop-color="#a9dbf5"/><stop offset=".82" stop-color="#e4f6fd"/><stop offset="1" stop-color="#f4fcff"/></linearGradient>
    <radialGradient id="sunG" cx="0.86" cy="0.02" r="0.6"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fe6c6"/><stop offset=".35" stop-color="#4cc49a"/><stop offset="1" stop-color="#1f8f73"/></linearGradient>
    <linearGradient id="floorHi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="reflFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="reflMask" maskUnits="userSpaceOnUse" x="0" y="0" width="900" height="620"><rect x="0" y="0" width="900" height="620" fill="url(#reflFadeAbs)"/></mask>
    <linearGradient id="reflFadeAbs" gradientUnits="userSpaceOnUse" x1="0" y1="540" x2="0" y2="620"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
    <radialGradient id="bubG" cx=".32" cy=".28" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".45" stop-color="#fff" stop-opacity=".08"/><stop offset=".85" stop-color="#bfe8fb" stop-opacity=".25"/><stop offset="1" stop-color="#5fc0f0" stop-opacity=".45"/></radialGradient>
    <marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#3d5468"/></marker>
  </defs>`;
  E('rect', {x:0, y:0, width:900, height:620, fill:'url(#skyG)'});
  E('rect', {x:0, y:0, width:900, height:620, fill:'url(#sunG)'});
  const cl = E('g', {filter:'url(#soft)', fill:'#fff', opacity:.85});
  [[150,90,120,34],[260,70,90,28],[620,150,140,36],[740,130,100,30],[420,230,110,26]].forEach(([cx,cy,rx,ry]) => E('ellipse', {cx, cy, rx, ry}, cl));
  E('rect', {x:0, y:0, width:900, height:G, fill:'url(#grid)'});
  [[810,250,44],[860,330,22],[70,200,30],[520,90,18]].forEach(([cx,cy,r]) => { E('circle', {cx, cy, r, fill:'url(#bubG)', stroke:'#fff', 'stroke-opacity':.8, 'stroke-width':1.5}); E('ellipse', {cx:cx - r*.35, cy:cy - r*.45, rx:r*.28, ry:r*.16, fill:'#fff', opacity:.9, transform:`rotate(-20 ${cx - r*.35} ${cy - r*.45})`}); });
  E('rect', {x:0, y:G, width:900, height:100, fill:'url(#floorG)'});
  E('rect', {x:0, y:G, width:900, height:22, fill:'url(#floorHi)'});
  E('line', {x1:0, y1:G, x2:900, y2:G, stroke:'#ffffff', 'stroke-opacity':.9, 'stroke-width':2});
  const reflWrap = E('g', {mask:'url(#reflMask)', opacity:.6});
  E('use', {href:'#rigG', transform:`translate(0 ${2*G}) scale(1 -1)`}, reflWrap);
  const base = E('rect', {x:X0 - 30, y:G - 22, width:L + 90, height:22, rx:6, fill:'url(#platG)', stroke:'#0e4f7d', 'stroke-width':1.5});
  const g = E('g', {id:'rigG'});
  g.appendChild(base);
  const armA = E('line', {stroke:'#7c8ea0', 'stroke-width':20, 'stroke-linecap':'round'}, g);
  const armA2 = E('line', {stroke:'url(#armG)', 'stroke-width':15, 'stroke-linecap':'round'}, g);
  const armB = E('line', {stroke:'#7c8ea0', 'stroke-width':20, 'stroke-linecap':'round'}, g);
  const armB2 = E('line', {stroke:'url(#armG)', 'stroke-width':15, 'stroke-linecap':'round'}, g);
  const pins = [0,1,2,3,4].map(() => E('circle', {r:7, fill:'#fff', stroke:'#3d5468', 'stroke-width':3}, g));
  const plat = E('rect', {height:20, rx:5, fill:'url(#platG)', stroke:'#0e4f7d', 'stroke-width':1.5}, g);
  const rail = E('rect', {height:10, rx:3, fill:'#b7c6d4', stroke:'#61768a', 'stroke-width':1.2}, g);
  const tray = E('g', {}, g);
  E('rect', {x:-10, y:-26, width:240, height:16, rx:8, fill:'url(#trayG)', stroke:'#076552', 'stroke-width':1.5}, tray);
  E('rect', {x:0, y:-24, width:220, height:5, rx:3, fill:'rgba(255,255,255,.7)'}, tray);
  E('rect', {x:40, y:-10, width:60, height:12, rx:3, fill:'#4b5f72'}, tray);
  E('path', {d:'M150 -26 L144 -92 L196 -92 L190 -26 Z', fill:'url(#cupG)', stroke:'#5aa6d6', 'stroke-width':2}, tray);
  E('path', {d:'M146 -70 L194 -70 L190 -26 L150 -26 Z', fill:'rgba(120,200,240,.35)'}, tray);
  E('path', {d:'M152 -86 L156 -34', stroke:'#fff', 'stroke-width':4, 'stroke-linecap':'round', opacity:.85}, tray);
  const limH = E('circle', {r:9, cx:40, cy:0, stroke:'#fff', 'stroke-width':2});
  const limX = E('circle', {r:9, cx:0, cy:0, stroke:'#fff', 'stroke-width':2});
  const limHt = E('text', {x:24, y:0, 'font-size':14, 'font-weight':700, fill:'#3d5468', 'text-anchor':'end', 'font-family':'Open Sans, sans-serif'}); limHt.textContent = 'LIFT LIMIT';
  const limXt = E('text', {x:0, y:0, 'font-size':14, 'font-weight':700, fill:'#3d5468', 'text-anchor':'middle', 'font-family':'Open Sans, sans-serif'}); limXt.textContent = 'RAIL LIMIT';
  const dimH = E('line', {stroke:'#3d5468', 'stroke-width':2, 'marker-start':'url(#ar)', 'marker-end':'url(#ar)'});
  const dimX = E('line', {stroke:'#3d5468', 'stroke-width':2, 'marker-start':'url(#ar)', 'marker-end':'url(#ar)'});
  const tH = E('text', {'font-size':22, 'font-weight':600, fill:'#0a2e4d', 'text-anchor':'end', 'font-family':'Open Sans, sans-serif'});
  const tX = E('text', {'font-size':22, 'font-weight':600, fill:'#0a2e4d', 'text-anchor':'middle', 'font-family':'Open Sans, sans-serif'});
  const homeLine = E('line', {stroke:'#8fa6bb', 'stroke-width':1.5, 'stroke-dasharray':'6 6'});

  function draw() {
    const h = H0 + st.h * LIFT;              // vertical span of the X
    const s = Math.sqrt(L * L - h * h);      // horizontal span
    const yb = G - 22, yt = yb - h;
    armA.setAttribute('x1', X0); armA.setAttribute('y1', yb); armA.setAttribute('x2', X0 + s); armA.setAttribute('y2', yt);
    armB.setAttribute('x1', X0); armB.setAttribute('y1', yt); armB.setAttribute('x2', X0 + s); armB.setAttribute('y2', yb);
    for (const [a, b] of [[armA, armA2], [armB, armB2]]) for (const k of ['x1','y1','x2','y2']) b.setAttribute(k, a.getAttribute(k));
    [[X0, yb], [X0 + s, yt], [X0, yt], [X0 + s, yb], [X0 + s / 2, yb - h / 2]].forEach(([x, y], k) => { pins[k].setAttribute('cx', x); pins[k].setAttribute('cy', y); });
    const py = yt - 20, pw = L + 60;
    plat.setAttribute('x', X0 - 30); plat.setAttribute('y', py); plat.setAttribute('width', pw);
    rail.setAttribute('x', X0 - 20); rail.setAttribute('y', py - 10); rail.setAttribute('width', pw - 20);
    const tx0 = X0 + 40, tx = tx0 + st.x * REACH;
    tray.setAttribute('transform', `translate(${tx},${py - 10})`);
    // limit switches
    const hOn = st.h > .995, xOn = st.x > .995;
    limH.setAttribute('cx', X0 - 30 + pw + 26); limH.setAttribute('cy', py + 10);
    limH.setAttribute('fill', hOn ? '#22c55e' : '#c7d2dc');
    limH.style.filter = hOn ? 'drop-shadow(0 0 6px rgba(34,197,94,.9))' : 'none';
    limHt.setAttribute('x', X0 - 30 + pw + 70); limHt.setAttribute('y', py + 15); limHt.setAttribute('text-anchor', 'start');
    limX.setAttribute('cx', tx0 + REACH + 232); limX.setAttribute('cy', py - 52);
    limX.setAttribute('fill', xOn ? '#22c55e' : '#c7d2dc');
    limX.style.filter = xOn ? 'drop-shadow(0 0 6px rgba(34,197,94,.9))' : 'none';
    limXt.setAttribute('x', tx0 + REACH + 232); limXt.setAttribute('y', py - 70);
    // dimensions
    const hy0 = G - 22 - H0 - 20, hx = 70;
    dimH.setAttribute('x1', hx); dimH.setAttribute('x2', hx); dimH.setAttribute('y1', hy0); dimH.setAttribute('y2', py);
    dimH.style.opacity = st.h > .04 ? 1 : 0;
    homeLine.setAttribute('x1', hx - 16); homeLine.setAttribute('x2', X0 - 30); homeLine.setAttribute('y1', hy0); homeLine.setAttribute('y2', hy0);
    const my = (hy0 + py) / 2; tH.setAttribute('text-anchor', 'middle'); tH.setAttribute('transform', `translate(${hx - 14},${my}) rotate(-90)`);
    tH.textContent = st.h > .25 ? (st.h * .15).toFixed(2) + ' m' : '';
    const dy = py - 128;
    dimX.setAttribute('x1', tx0 + 220); dimX.setAttribute('x2', tx + 220); dimX.setAttribute('y1', dy); dimX.setAttribute('y2', dy);
    dimX.style.opacity = st.x > .04 ? 1 : 0;
    tX.setAttribute('x', tx0 + 220 + (tx - tx0) / 2); tX.setAttribute('y', dy - 12);
    tX.textContent = st.x > .1 ? (st.x * .40).toFixed(2) + ' m' : '';
    el.querySelector('.rH').textContent = (st.h * .15).toFixed(2) + ' m';
    el.querySelector('.rX').textContent = (st.x * .40).toFixed(2) + ' m';
  }
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function tween(key, to, ms) {
    return new Promise(res => {
      const from = st[key], t0 = performance.now();
      if (reduce) ms = 1;
      (function f(now) {
        const t = Math.min(1, (now - t0) / ms); st[key] = from + (to - from) * ease(t); draw();
        t < 1 ? requestAnimationFrame(f) : res();
      })(t0);
    });
  }

  const stateTxt = el.querySelector('.stateTxt'), led = el.querySelector('.led'), note = el.querySelector('.modeNote');
  const mbtns = [...el.querySelectorAll('.mbtn')], sw = el.querySelector('.sw');
  let noteT;
  const say = m => { note.textContent = m; clearTimeout(noteT); noteT = setTimeout(() => note.textContent = '', 2200); };
  const modeUi = () => { led.classList.toggle('on', st.liftMode);
    mbtns.forEach(b => { const on = (b.dataset.mode === '1') === st.liftMode; b.classList.toggle('fj-button--aero', on); b.classList.toggle('fj-button--glass', !on); }); };
  async function cycle() {
    if (st.moving) return say('Moving. Press ignored.');
    st.moving = true;
    if (!st.out) { if (st.liftMode) { stateTxt.textContent = 'Lifting'; await tween('h', 1, 1500); } stateTxt.textContent = 'Sliding forward'; await tween('x', 1, 1900); stateTxt.textContent = 'At target'; }
    else { stateTxt.textContent = 'Sliding back'; await tween('x', 0, 1900); if (st.h > .001) { stateTxt.textContent = 'Lowering'; await tween('h', 0, 1500); } stateTxt.textContent = 'At home'; }
    st.out = !st.out; st.moving = false;
  }
  function setMode(lift) {
    if (lift === st.liftMode) return;
    if (st.out || st.moving) return say('Bring the tray home first to change modes.');
    st.liftMode = lift; modeUi(); say(lift ? 'Mode 1: lifts, then slides.' : 'Mode 2: slides only.');
  }
  mbtns.forEach(b => b.onclick = () => setMode(b.dataset.mode === '1'));
  let holdT = null, held = false;
  sw.addEventListener('pointerdown', e => { if (e.button > 0) return; sw.classList.add('down'); held = false; holdT = setTimeout(() => { held = true; setMode(!st.liftMode); }, 1000); });
  sw.addEventListener('pointerup', () => { if (!sw.classList.contains('down')) return; sw.classList.remove('down'); clearTimeout(holdT); if (!held) cycle(); });
  sw.addEventListener('pointerleave', () => { sw.classList.remove('down'); clearTimeout(holdT); });
  sw.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); cycle(); } });
  draw(); modeUi();
  return {st, cycle, setMode, sw};
}
async function tour(ctx) {   // the tour presses the switch: out, home, hold (mode 2), out, home, hold (mode 1)
  const api = ctx.api; if (!api) return;
  await ctx.wait(500);
  for (const hold of [0, 0, 1, 0, 0, 1]) {
    if (!(await ctx.moveTo(api.sw, .5, .4))) return;
    api.sw.classList.add('down'); ctx.cursor.classList.add('click');
    await ctx.wait(hold ? 1050 : 160);
    api.sw.classList.remove('down'); ctx.cursor.classList.remove('click');
    if (!ctx.alive()) return;
    hold ? api.setMode(!api.st.liftMode) : api.cycle();
    while (api.st.moving && ctx.alive()) await ctx.wait(120);
    await ctx.wait(300);
  }
}
return {demoApp: {type: 'html', html, init, tour}};
})();
