/* Custom app: a spinning 3D model of the rocketry retention ring, styled like a 2000s 3D showroom.
   The mesh (assets/projects/rocket-ring/retention-ring.bin) was tessellated from the SolidWorks STEP file.
   three.js is loaded only when this window opens, so the desktop itself stays fast. */
window.RocketRing = (() => {
const THREE_SRC = 'assets/vendor/three-0.160.0.min.js';
const MESH_SRC = 'assets/projects/rocket-ring/retention-ring.bin';
const STEP_SRC = 'assets/projects/rocket-ring/retention-ring.step';

const css = `
.r3{display:grid;grid-template-columns:1fr 300px;gap:14px;height:100%;padding:14px;box-sizing:border-box}
body.phone .r3{grid-template-columns:1fr;grid-template-rows:340px auto;overflow:auto}
.r3 .stage{position:relative;border-radius:6px;overflow:hidden;cursor:grab;touch-action:none;
  background:radial-gradient(120% 80% at 50% 30%,#2f7fd0 0%,#123f7a 38%,#061733 72%,#020814 100%);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.18),inset 0 1px 0 rgba(255,255,255,.35),0 2px 10px rgba(0,30,60,.35)}
.r3 .stage:active{cursor:grabbing}
.r3 canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.r3 .scan{position:absolute;inset:0;pointer-events:none;opacity:.22;background:repeating-linear-gradient(0deg,rgba(255,255,255,.07) 0 1px,transparent 1px 3px)}
.r3 .shine{position:absolute;inset:-20% -60%;pointer-events:none;background:linear-gradient(105deg,transparent 42%,rgba(255,255,255,.16) 48%,rgba(255,255,255,.04) 52%,transparent 56%);transform:translateX(-60%);animation:r3shine 7s ease-in-out infinite}
@keyframes r3shine{0%,55%{transform:translateX(-60%)}85%,100%{transform:translateX(60%)}}
.r3 .gloss{position:absolute;left:0;right:0;top:0;height:46%;pointer-events:none;border-radius:6px 6px 50% 50%/6px 6px 18% 18%;background:linear-gradient(rgba(255,255,255,.16),rgba(255,255,255,.02))}
.r3 .ttl{position:absolute;left:20px;top:14px;pointer-events:none}
.r3 .ttl b{display:block;font:italic 900 34px/1 'Aero Sans','Arial Black',Arial,sans-serif;letter-spacing:.02em;
  background:linear-gradient(#ffffff 0%,#e9f2fc 40%,#8ea6c2 52%,#d7e6f6 70%,#ffffff 100%);-webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 2px 0 #06203f) drop-shadow(0 0 10px rgba(110,190,255,.55))}
.r3 .ttl span{display:block;margin-top:6px;font-size:12px;letter-spacing:.32em;text-transform:uppercase;color:#9fd2ff;text-shadow:0 0 6px rgba(80,170,255,.8)}
.r3 .hud{position:absolute;left:14px;right:14px;bottom:10px;display:flex;justify-content:space-between;pointer-events:none;
  font:12px/1.2 'Source Code Pro',Consolas,monospace;color:#7fe9ff;text-shadow:0 0 6px rgba(60,200,255,.8);letter-spacing:.04em}
.r3 .load{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;color:#dff1ff;font-size:15px;text-shadow:0 1px 2px #000}
.r3 .load .bar{width:220px;height:16px;margin:10px auto 0;border-radius:3px;border:1px solid #8fb4d9;background:#0b2346;overflow:hidden;box-shadow:inset 0 1px 2px #000}
.r3 .load .bar i{display:block;height:100%;width:40%;background:repeating-linear-gradient(90deg,#4fe07a 0 9px,transparent 9px 12px);box-shadow:0 0 8px #3fe070;animation:r3load 1.3s linear infinite}
@keyframes r3load{from{transform:translateX(-100%)}to{transform:translateX(250%)}}
.r3 .side{display:flex;flex-direction:column;gap:12px;min-height:0;overflow:auto}
.r3 .card{padding:12px 14px;border-radius:14px}
.r3 .k{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--grey);font-weight:600;margin-bottom:8px}
.r3 .btns{display:flex;flex-wrap:wrap;gap:6px}
.r3 .btns .fj-button{font-size:14px;padding:6px 11px;height:auto;cursor:pointer}
.r3 .sw{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:6px;vertical-align:-1px;border:1px solid rgba(0,0,0,.3)}
.r3 .specs{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.r3 .specs .fj-stat-card{padding:7px 10px}
.r3 .specs .fj-stat-card__value{font-size:21px;font-weight:300;font-variant-numeric:tabular-nums}
.r3 .note{font-size:14px;line-height:1.45;color:var(--grey)}
.r3 .note a{color:#0b62b5}
`;
const st0 = document.createElement('style'); st0.textContent = css; document.head.appendChild(st0);

const MATS = [
  {id: 'chrome', label: 'Chrome', sw: 'linear-gradient(#fff,#9aa7b5 50%,#eef3f8)'},
  {id: 'alu', label: 'Aluminum', sw: 'linear-gradient(#e6e9ed,#aeb5bd)'},
  {id: 'blue', label: 'Anodized', sw: 'linear-gradient(#6fb6ff,#0d4fb8)'},
  {id: 'wire', label: 'Wireframe', sw: 'radial-gradient(#9ff6ff,#11a9c9)'},
];
const html = `
  <div class="r3 sky">
    <div class="stage" aria-label="3D model of the retention ring. Drag to rotate, scroll to zoom.">
      <canvas></canvas><div class="gloss"></div><div class="scan"></div><div class="shine"></div>
      <div class="ttl"><b>RETENTION RING</b><span>Rocketry · 6 in airframe</span></div>
      <div class="hud"><span class="poly">Loading…</span><span>Drag to spin · scroll to zoom · double-click to reset</span></div>
      <div class="load">Loading 3D model…<div class="bar"><i></i></div></div>
    </div>
    <div class="side">
      <div class="card fj-glass fj-highlight"><div class="k">Material</div><div class="btns mats">
        ${MATS.map((m, i) => `<span class="fj-button ${i ? 'fj-button--glass' : 'fj-button--aero'}" role="button" tabindex="0" data-mat="${m.id}"><i class="sw" style="background:${m.sw}"></i>${m.label}</span>`).join('')}
      </div></div>
      <div class="card fj-glass fj-highlight"><div class="k">View</div><div class="btns">
        <span class="fj-button fj-button--aero" role="button" tabindex="0" data-act="spin">Auto-spin: On</span>
        <span class="fj-button fj-button--glass" role="button" tabindex="0" data-act="reset">Reset view</span>
        <a class="fj-button fj-button--glass" href="${STEP_SRC}" download="retention-ring.step">Download STEP</a>
      </div></div>
      <div class="card fj-glass fj-highlight"><div class="k">Specs</div><div class="specs">
        <div class="fj-stat-card"><div class="fj-stat-card__content"><div class="fj-stat-card__label">OUTER Ø</div><div class="fj-stat-card__value">6.00 in</div></div></div>
        <div class="fj-stat-card"><div class="fj-stat-card__content"><div class="fj-stat-card__label">HEIGHT</div><div class="fj-stat-card__value">2.00 in</div></div></div>
        <div class="fj-stat-card"><div class="fj-stat-card__content"><div class="fj-stat-card__label">VOLUME</div><div class="fj-stat-card__value">111 cm³</div></div></div>
        <div class="fj-stat-card"><div class="fj-stat-card__content"><div class="fj-stat-card__label">POLYGONS</div><div class="fj-stat-card__value pc">48.8k</div></div></div>
      </div></div>
      <div class="card fj-glass fj-highlight"><p class="note" style="margin:0">A retention ring for a 6 in rocket airframe, modelled in SolidWorks. This is the real CAD part, converted to a web mesh.</p></div>
    </div>
  </div>`;

let threeP = null;
function loadThree() {
  if (window.THREE) return Promise.resolve(window.THREE);
  return threeP || (threeP = new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = THREE_SRC;
    s.onload = () => ok(window.THREE); s.onerror = () => { threeP = null; no(new Error('three.js did not load')); };
    document.head.appendChild(s);
  }));
}
let meshP = null;
function loadMesh() {
  return meshP || (meshP = fetch(MESH_SRC).then(r => { if (!r.ok) throw new Error('mesh ' + r.status); return r.arrayBuffer(); }).then(buf => {
    const [nv, ni] = new Uint32Array(buf, 0, 2);
    const pos = new Float32Array(buf, 8, nv * 3);
    const nrm = new Int8Array(buf, 8 + nv * 12, nv * 4);
    const idx = new Uint16Array(buf, 8 + nv * 16, ni);
    return {nv, ni, pos, nrm, idx};
  }).catch(e => { meshP = null; throw e; }));
}

// a 2000s photo-studio environment: bright softboxes overhead, blue horizon, dark glossy floor
function studioEnv(T, renderer) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 512);   // neutral grey studio, so the metal keeps its true colour
  sky.addColorStop(0, '#ffffff'); sky.addColorStop(.3, '#cfd5dc'); sky.addColorStop(.47, '#8a939e');
  sky.addColorStop(.5, '#f4f7fa'); sky.addColorStop(.53, '#6a737e'); sky.addColorStop(.8, '#363d46'); sky.addColorStop(1, '#1a1f25');
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = '#ffffff';
  for (const [x, w] of [[60, 170], [400, 130], [690, 210]]) { g.globalAlpha = 1; g.fillRect(x, 50, w, 80); g.globalAlpha = .45; g.fillRect(x - 14, 36, w + 28, 108); }
  g.globalAlpha = .5; g.fillStyle = '#bfefff'; g.fillRect(0, 250, 1024, 4);
  g.globalAlpha = 1;
  const tex = new T.CanvasTexture(c); tex.mapping = T.EquirectangularReflectionMapping; tex.colorSpace = T.SRGBColorSpace;
  const pm = new T.PMREMGenerator(renderer); const env = pm.fromEquirectangular(tex).texture; tex.dispose(); pm.dispose();
  return env;
}
function discTexture(T) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const r = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  r.addColorStop(0, 'rgba(8,26,56,.55)'); r.addColorStop(.72, 'rgba(8,30,66,.62)'); r.addColorStop(.86, 'rgba(70,190,255,.55)');
  r.addColorStop(.9, 'rgba(160,240,255,.9)'); r.addColorStop(.93, 'rgba(40,140,230,.35)'); r.addColorStop(1, 'rgba(10,40,90,0)');
  g.fillStyle = r; g.fillRect(0, 0, 512, 512);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

function init(el, D) {
  const stage = el.querySelector('.stage'), canvas = el.querySelector('canvas');
  const load = el.querySelector('.load'), poly = el.querySelector('.poly');
  const matBtns = [...el.querySelectorAll('[data-mat]')], spinBtn = el.querySelector('[data-act=spin]'), resetBtn = el.querySelector('[data-act=reset]');
  const api = {stopped: false, mat: 'chrome', spin: !D.reduce, matBtns, spinBtn};
  let renderer, raf = 0;
  const view = {yaw: -.6, pitch: .5, dist: 430, vy: 0}, home = {...view};
  const fail = msg => { load.innerHTML = msg; };

  Promise.all([loadThree(), loadMesh()]).then(([T, M]) => {
    if (api.stopped) return;
    try { renderer = new T.WebGLRenderer({canvas, antialias: true, alpha: true}); }
    catch (e) { return fail('This browser can\'t show 3D models (WebGL is off).'); }
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.outputColorSpace = T.SRGBColorSpace;
    const scene = new T.Scene(); scene.environment = studioEnv(T, renderer);
    const cam = new T.PerspectiveCamera(32, 1, 5, 3000);
    scene.add(new T.HemisphereLight(0xffffff, 0x2a3038, .35));
    const key = new T.DirectionalLight(0xffffff, 2.8); key.position.set(150, 280, 120); key.target.position.set(0, 40, 0); scene.add(key, key.target);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .8; key.shadow.radius = 3;
    Object.assign(key.shadow.camera, {left: -120, right: 120, top: 120, bottom: -120, near: 100, far: 600}); key.shadow.camera.updateProjectionMatrix();
    const fill = new T.DirectionalLight(0xffffff, .3); fill.position.set(-220, 120, 160); scene.add(fill);
    const rim = new T.DirectionalLight(0x9fd8ff, 1.1); rim.position.set(-200, 80, -220); scene.add(rim);

    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(M.pos, 3));
    geo.setAttribute('normal', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(M.nrm, 4), 3, 0, true));
    geo.setIndex(new T.BufferAttribute(M.idx, 1));
    // baked shade: surfaces facing into the ring or downward get darker, so the inside reads as depth
    const col = new Float32Array(M.nv * 3);
    for (let i = 0; i < M.nv; i++) {
      const x = M.pos[i * 3], z = M.pos[i * 3 + 2], nx = M.nrm[i * 4] / 127, ny = M.nrm[i * 4 + 1] / 127, nz = M.nrm[i * 4 + 2] / 127;
      const r = Math.hypot(x, z) || 1, inward = Math.max(0, -(nx * x + nz * z) / r), down = Math.max(0, -ny);
      const v = Math.max(.35, 1 - .5 * inward - .35 * down - .25 * (1 - r / 76.2));
      col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = v;
    }
    geo.setAttribute('color', new T.BufferAttribute(col, 3));
    geo.computeBoundingBox(); const bb = geo.boundingBox, h = bb.max.y - bb.min.y;
    geo.translate(0, -(bb.min.y + h / 2), 0);
    poly.textContent = `▲ ${(M.ni / 3).toLocaleString()} polygons`;
    el.querySelector('.pc').textContent = (M.ni / 3 / 1000).toFixed(1) + 'k';

    const mats = {
      chrome: new T.MeshStandardMaterial({color: 0xf2f4f7, metalness: 1, roughness: .12, vertexColors: true}),
      alu: new T.MeshStandardMaterial({color: 0xd4d9df, metalness: .9, roughness: .35, vertexColors: true}),
      blue: new T.MeshStandardMaterial({color: 0x1d6fe0, metalness: .9, roughness: .2, vertexColors: true}),
      wire: new T.MeshBasicMaterial({color: 0x46f2ff, wireframe: true, transparent: true, opacity: .55, toneMapped: false, blending: T.AdditiveBlending, depthWrite: false}),
    };
    const reflMats = {};
    for (const k in mats) { reflMats[k] = mats[k].clone(); reflMats[k].transparent = true; reflMats[k].opacity = k === 'wire' ? .14 : .3; reflMats[k].depthWrite = false; }

    const part = new T.Mesh(geo, mats.chrome), mirror = new T.Mesh(geo, reflMats.chrome);
    part.castShadow = part.receiveShadow = true;
    // black outline: CAD feature edges plus a back-face shell pushed out along the normals for the silhouette
    const edges = new T.LineSegments(new T.EdgesGeometry(geo, 28), new T.LineBasicMaterial({color: 0x000000, transparent: true, opacity: .85}));
    const hullMat = new T.MeshBasicMaterial({color: 0x000000, side: T.BackSide});
    hullMat.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed += normalize(normal) * 1.0;'); };
    const hull = new T.Mesh(geo, hullMat);
    const spin = new T.Group(); spin.add(part, edges, hull); scene.add(spin);
    const spinR = new T.Group(); spinR.add(mirror); spinR.scale.y = -1; scene.add(spinR);
    const disc = new T.Mesh(new T.CircleGeometry(118, 96), new T.MeshBasicMaterial({map: discTexture(T), transparent: true, depthWrite: false}));
    disc.rotation.x = -Math.PI / 2; disc.renderOrder = 2; scene.add(disc);
    const halo = new T.Mesh(new T.TorusGeometry(110, .8, 8, 160), new T.MeshBasicMaterial({color: 0x9ff0ff, transparent: true, opacity: .8, blending: T.AdditiveBlending}));
    halo.rotation.x = -Math.PI / 2; halo.position.y = .3; scene.add(halo);

    api.setMat = id => {
      if (!mats[id]) return; api.mat = id; part.material = mats[id]; mirror.material = reflMats[id]; edges.visible = hull.visible = id !== 'wire';
      matBtns.forEach(b => { const on = b.dataset.mat === id; b.classList.toggle('fj-button--aero', on); b.classList.toggle('fj-button--glass', !on); });
    };
    function size() {
      const w = stage.clientWidth, hh = stage.clientHeight; if (!w || !hh) return;
      const k = stage.getBoundingClientRect().width / w || 1;           // the desktop is CSS-scaled; render at real screen pixels
      renderer.setPixelRatio(Math.min(2, (devicePixelRatio || 1) * k)); renderer.setSize(w, hh, false);
      cam.aspect = w / hh; cam.updateProjectionMatrix();
    }
    const ro = new ResizeObserver(size); ro.observe(stage); size();
    load.remove();

    let last = performance.now(), t = 0;
    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (document.hidden || el.classList.contains('min')) return;
      t += dt;
      if (!drag) { view.yaw += (api.spin ? .45 : 0) * dt + view.vy; view.vy *= .92; }
      const y = h / 2 + 14 + (D.reduce ? 0 : Math.sin(t * 1.6) * 3);
      spin.position.y = y; spinR.position.y = -y; spin.rotation.y = spinR.rotation.y = view.yaw;
      halo.material.opacity = .55 + .3 * Math.sin(t * 2.4);
      const cy = h / 2 + 10;
      cam.position.set(Math.sin(.6) * view.dist * Math.cos(view.pitch), cy + view.dist * Math.sin(view.pitch), Math.cos(.6) * view.dist * Math.cos(view.pitch));
      cam.lookAt(0, cy, 0);
      renderer.render(scene, cam);
    }
    raf = requestAnimationFrame(frame);
    api.cleanup = () => { ro.disconnect(); renderer.dispose(); renderer.forceContextLoss(); };
    api.setMat(api.mat);
  }).catch(() => fail('The 3D model didn\'t load. Try refreshing the page.'));

  // drag to rotate, wheel to zoom, double-click to reset
  let drag = null;
  stage.addEventListener('pointerdown', e => { if (e.button > 0) return; drag = {x: e.clientX, y: e.clientY}; stage.setPointerCapture(e.pointerId); view.vy = 0; });
  stage.addEventListener('pointermove', e => {
    if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = {x: e.clientX, y: e.clientY};
    view.yaw += dx * .008; view.vy = dx * .008 * .5; view.pitch = Math.min(1.35, Math.max(.05, view.pitch + dy * .006));
  });
  const end = () => { drag = null; };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  stage.addEventListener('wheel', e => { e.preventDefault(); view.dist = Math.min(700, Math.max(200, view.dist * Math.exp(e.deltaY * .0012))); }, {passive: false});
  const reset = () => { Object.assign(view, home, {yaw: view.yaw}); };
  stage.addEventListener('dblclick', reset);

  const press = (b, fn) => { b.onclick = fn; b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }; };
  matBtns.forEach(b => press(b, () => api.setMat ? api.setMat(b.dataset.mat) : (api.mat = b.dataset.mat)));
  api.setSpin = on => { api.spin = on; spinBtn.textContent = 'Auto-spin: ' + (on ? 'On' : 'Off');
    spinBtn.classList.toggle('fj-button--aero', on); spinBtn.classList.toggle('fj-button--glass', !on); };
  press(spinBtn, () => api.setSpin(!api.spin)); press(resetBtn, reset);
  api.setSpin(api.spin);
  api.stop = () => { api.stopped = true; cancelAnimationFrame(raf); api.cleanup?.(); };
  return api;
}

async function tour(ctx) {   // the tour tries each finish, then goes back to chrome
  const api = ctx.api; if (!api) return;
  await ctx.wait(1600);
  for (const id of ['alu', 'blue', 'wire', 'chrome']) {
    const b = api.matBtns.find(x => x.dataset.mat === id);
    if (!(await ctx.clickEl(b))) return;
    await ctx.wait(id === 'chrome' ? 1200 : 1700);
  }
}
return {app: {type: 'html', html, init, tour}};
})();
