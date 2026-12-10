/* Aero Desktop template engine.
   Reads window.SITE (site.config.js) and builds the desktop, windows, taskbar, start menu, gadgets and tour.
   You normally only edit site.config.js. */
(() => {
'use strict';
const SITE = window.SITE;
if (!SITE) { document.body.textContent = 'site.config.js did not load.'; return; }
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const icon = n => !n ? '' : (/[./]/.test(n) ? n : `assets/icons/${n}.png`);
const APPS = SITE.apps;
Object.entries(APPS).forEach(([id, a]) => { a.id = id; a.label = a.label || a.title; a.title = a.title || a.label; });

/* ---------- build the shell ---------- */
const screen = document.createElement('div'); screen.id = 'screen';
screen.innerHTML = `
  <div id="wall"></div><div id="bubbles"></div>
  <div id="icons"></div>
  ${SITE.hint ? `<div id="hintTip" class="fj-glass fj-highlight"><i class="tip-arrow"></i><img src="${icon(SITE.hint.icon || 'help')}" alt="">${esc(SITE.hint.text || SITE.hint)}</div>` : ''}
  <div id="gadgets"></div>
  <div id="wins"></div>
  <div id="tourBanner" class="fj-glass fj-highlight"><img src="${icon('play')}" alt="">${esc(SITE.tour?.banner || 'Self-running tour · click anywhere to take over')}</div>
  <div id="start" class="fj-start-menu" hidden>
    <div class="fj-start-menu-header"><img src="${icon(SITE.owner?.icon || 'user')}" alt=""><div><b>${esc(SITE.owner?.name || '')}</b><span>${esc(SITE.owner?.tagline || '')}</span></div></div>
    <div class="fj-start-menu-body"><div class="fj-start-menu-programs" id="startProgs"></div><div class="fj-start-menu-places" id="startPlaces"></div></div>
    <div class="fj-start-menu-footer"><span style="font-size:14px;color:var(--grey)">${esc(SITE.startMenu?.footer || '')}</span>
      ${SITE.tour ? `<span class="fj-button fj-button--aero btn" role="button" tabindex="0" id="tourBtn"><img src="${icon('play')}" alt="">Play the tour</span>` : ''}</div>
  </div>
  <div class="taskbar">
    <button class="startbutton" id="startBtn" aria-label="Start"></button><div class="startorb"></div>
    <div class="taskbaricons" id="taskbaricons"></div>
    ${SITE.tour ? `<div id="autoBtn" role="switch" aria-checked="true" title="Auto explore: plays a tour by itself when nobody is using it"><img src="${icon('play')}" alt=""><span>Auto explore</span><i></i></div>` : ''}
    <div class="tray" id="tray"></div>
    <div class="datetime"><span id="tbTime"></span><span id="tbDate"></span></div>
    <div class="aeropeek" id="peek" title="Show desktop"></div>
  </div>`;
document.body.prepend(screen);
const fc = document.createElement('div'); fc.id = 'fakeCursor'; fc.setAttribute('aria-hidden', 'true');
fc.innerHTML = '<svg viewBox="0 0 24 36" width="26" height="38"><defs><linearGradient id="curG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e4eaf0"/></linearGradient></defs><path d="M1.5 1.5 L1.5 27 L7.6 21.4 L11.6 31.6 L16 29.8 L12 19.8 L20.5 19.8 Z" fill="url(#curG)" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/></svg>';
document.body.appendChild(fc);
document.title = SITE.title || document.title;
$('#wall').style.backgroundImage = `url("${SITE.wallpaper || 'assets/wallpapers/aurora.webp'}")`;
const winsEl = $('#wins');

/* ---------- scale a 1600 px wide desktop to any screen; phones get a native-size layout ---------- */
let W = 1600, H = 900, K = 1, phone = false;
function viewSize() {   // the area really visible: browser toolbars, zoom and on-screen keyboards can hide part of innerHeight
  const vv = window.visualViewport, de = document.documentElement;
  const vw = Math.min(innerWidth, de.clientWidth || innerWidth, vv ? vv.width * vv.scale : innerWidth);
  const vh = Math.min(innerHeight, de.clientHeight || innerHeight, vv ? vv.height * vv.scale : innerHeight);
  return [Math.floor(vw), Math.floor(vh)];
}
function fit() {
  const [vw, vh] = viewSize();
  phone = vw < 800; document.body.classList.toggle('phone', phone);
  if (phone) { K = 1; W = vw; H = vh; }
  else { W = 1600; K = vw / W; H = Math.max(760, Math.floor(vh / K)); if (H * K > vh) K = vh / H; }
  Object.assign(screen.style, {width: W + 'px', height: H + 'px', transform: `scale(${K})`, left: Math.max(0, (vw - W * K) / 2) + 'px'});
  const rows = Math.max(3, Math.floor((H - 52) / 116)); $('#icons').style.setProperty('--rows', rows);
  const hint = $('#hintTip'); if (hint) hint.style.left = (12 + Math.ceil(desk.length / rows) * 122 + 14) + 'px';
  Object.values(wins).forEach(w => phone ? maxNow(w) : clampWin(w.el));
}
const toScreen = (cx, cy) => { const r = screen.getBoundingClientRect(); return [(cx - r.left) / K, (cy - r.top) / K]; };

/* ---------- desktop icons ---------- */
const desk = Object.values(APPS).filter(a => a.desktop !== false && !a.hidden);
const iconsEl = $('#icons');
desk.forEach(a => {
  const d = document.createElement('div'); d.className = 'dicon' + (a.badge ? ' new' : ''); d.dataset.app = a.id; d.tabIndex = 0;
  d.innerHTML = `<img src="${icon(a.icon)}" alt="" draggable="false"><span>${esc(a.label)}</span>`;
  d.addEventListener('click', () => { iconsEl.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); d.classList.add('sel'); d.classList.remove('new'); launch(a.id, {from: d}); });
  d.addEventListener('keydown', e => { if (e.key === 'Enter') launch(a.id, {from: d}); });
  iconsEl.appendChild(d);
});
function launch(id, opt) { const a = APPS[id]; if (!a) return; if (a.type === 'tour') { setAuto(true); return void setTimeout(startTour, 50); } if (a.type === 'link') return void window.open(a.href, '_blank', 'noopener'); openApp(id, opt); }

/* ---------- gadgets ---------- */
const gEl = $('#gadgets');
(SITE.gadgets || []).forEach(g => {
  const d = document.createElement('div'); d.className = `gadget g-${g.type} ` + (g.type === 'sticky' ? '' : 'fj-glass fj-highlight');
  if (g.open) d.dataset.open = g.open;
  if (g.type === 'clock') d.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="cf" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#e6f3fb"/><stop offset="1" stop-color="#b7d9ef"/></radialGradient><linearGradient id="cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d5ecfb"/><stop offset="1" stop-color="#2f7fbf"/></linearGradient></defs><circle cx="60" cy="60" r="57" fill="url(#cr)"/><circle cx="60" cy="60" r="51" fill="url(#cf)"/><g class="ticks"></g><line class="hh" x1="60" y1="60" x2="60" y2="32" stroke="#1d3c5c" stroke-width="5" stroke-linecap="round"/><line class="mh" x1="60" y1="60" x2="60" y2="20" stroke="#1d3c5c" stroke-width="3.5" stroke-linecap="round"/><line class="sh" x1="60" y1="68" x2="60" y2="16" stroke="#d9442b" stroke-width="1.6" stroke-linecap="round"/><circle cx="60" cy="60" r="4.5" fill="#1d3c5c"/><ellipse cx="50" cy="32" rx="34" ry="18" fill="#fff" opacity=".45"/></svg><div><div class="t"></div><div class="d dd"></div>${g.subtitle ? `<div class="d">${esc(g.subtitle)}</div>` : ''}</div>`;
  else if (g.type === 'stats') d.innerHTML = `<h4>${esc(g.title || '')}</h4><div class="rows">${g.items.map(([v, l]) => `<div class="fj-stat-card"><div class="fj-stat-card__content"><div class="fj-stat-card__value">${esc(v)}</div><div class="fj-stat-card__label">${esc(l)}</div></div></div>`).join('')}</div>`;
  else if (g.type === 'sticky') d.innerHTML = `<h4>${esc(g.title || '')}</h4><ol>${g.items.map(it => Array.isArray(it) ? `<li><b>${esc(it[0])}</b>${esc(it[1])}</li>` : `<li>${esc(it)}</li>`).join('')}</ol>`;
  else if (g.type === 'photo') d.innerHTML = `<img src="${g.src}" alt=""><div class="cap">${esc(g.caption || '')}</div>`;
  else if (g.type === 'html') d.innerHTML = g.html;
  gEl.appendChild(d);
});
document.querySelectorAll('.g-clock .ticks').forEach(tk => { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  l.setAttribute('x1', 60 + 44 * Math.sin(a)); l.setAttribute('y1', 60 - 44 * Math.cos(a)); l.setAttribute('x2', 60 + (i % 3 ? 47 : 40) * Math.sin(a)); l.setAttribute('y2', 60 - (i % 3 ? 47 : 40) * Math.cos(a));
  l.setAttribute('stroke', '#1d3c5c'); l.setAttribute('stroke-width', i % 3 ? 1.5 : 3); tk.appendChild(l); } });
function clock() {
  const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = d.getHours() % 12 + m / 60;
  const t = d.toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'});
  document.querySelectorAll('.g-clock').forEach(g => {
    g.querySelector('.sh').setAttribute('transform', `rotate(${s * 6} 60 60)`); g.querySelector('.mh').setAttribute('transform', `rotate(${m * 6} 60 60)`); g.querySelector('.hh').setAttribute('transform', `rotate(${h * 30} 60 60)`);
    g.querySelector('.t').textContent = t; g.querySelector('.dd').textContent = d.toLocaleDateString([], {weekday: 'long', month: 'long', day: 'numeric'});
  });
  $('#tbTime').textContent = t; $('#tbDate').textContent = d.toLocaleDateString();
}
clock(); setInterval(clock, 1000);

/* ---------- taskbar ---------- */
const tbIcons = $('#taskbaricons'), tbBtns = {}, PINNED = SITE.pinned || [];
function tbButton(id) {
  if (tbBtns[id]) return tbBtns[id];
  const a = APPS[id], b = document.createElement('button'); b.className = 'taskbarbutton idle'; b.title = a.label;
  b.innerHTML = `<img class="taskbaricon" draggable="false" src="${icon(a.icon)}" alt="">`;
  b.addEventListener('click', () => { const w = wins[id];
    if (!w) return launch(id); if (w.el.classList.contains('min')) restore(id); else if (w.el.classList.contains('active')) minimize(id); else focusWin(id); });
  tbIcons.appendChild(b); tbBtns[id] = b; return b;
}
PINNED.forEach(tbButton);
tbIcons.addEventListener('mousemove', e => {   // 7-Aero TaskbarGradient.js: hover glow in the icon's own colour
  for (const card of tbIcons.getElementsByClassName('taskbarbutton')) {
    const ic = card.querySelector('.taskbaricon');
    if (ic && !card.dataset.col && ic.complete && ic.naturalWidth) {
      try { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); x.drawImage(ic, 0, 0, 16, 16);
        const d = x.getImageData(0, 0, 16, 16).data; let r = 0, g = 0, b = 0, n = 0;
        for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
        n = n || 1; card.dataset.col = `rgb(${Math.min(255, r / n * 1.5)},${Math.min(255, g / n * 1.5)},${Math.min(255, b / n * 1.5)})`;
      } catch (err) { card.dataset.col = 'rgb(160,220,255)'; }   // file:// pages can't read pixels; use a soft blue
      card.style.setProperty('--img-colour', card.dataset.col);
    }
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mouse-x', `${(e.clientX - r.left) / K}px`); card.style.setProperty('--mouse-y', `${(e.clientY - r.top) / K}px`);
  }
});
function syncTaskbar() {
  for (const [id, b] of Object.entries(tbBtns)) {
    const w = wins[id];
    if (!w && !PINNED.includes(id)) { b.remove(); delete tbBtns[id]; continue; }
    b.classList.toggle('idle', !w);
    b.classList.toggle('taskbarfocused', !!w && w.el.classList.contains('active') && !w.el.classList.contains('min'));
  }
}
(SITE.tray || []).forEach(t => { const e = document.createElement(t.href ? 'a' : 'span'); if (t.href) { e.href = t.href; e.target = '_blank'; e.rel = 'noopener'; }
  e.title = t.title || ''; e.innerHTML = `<img src="${icon(t.icon)}" alt="${esc(t.title || '')}">`; $('#tray').appendChild(e); });
$('#peek').addEventListener('click', () => { const any = Object.keys(wins).some(id => !wins[id].el.classList.contains('min')); Object.keys(wins).forEach(id => any ? minimize(id) : restore(id)); });

/* ---------- start menu ---------- */
const start = $('#start'), startBtn = $('#startBtn');
const menuItem = it => { const id = typeof it === 'string' ? it : null, a = id ? APPS[id] : it;
  const tag = a.href ? 'a' : 'div';
  return `<${tag} class="fj-start-menu-item" ${a.href ? `href="${esc(a.href)}" target="_blank" rel="noopener"` : `data-open="${esc(id || a.open)}"`}><img src="${icon(a.icon)}" alt="">${esc(a.label)}</${tag}>`; };
$('#startProgs').innerHTML = (SITE.startMenu?.programs || desk.map(a => a.id)).map(menuItem).join('');
$('#startPlaces').innerHTML = (SITE.startMenu?.places || []).map(menuItem).join('');
function toggleStart(open) { open = open ?? start.hidden; start.hidden = !open; startBtn.classList.toggle('startbuttonactive', open); }
startBtn.addEventListener('click', e => { e.stopPropagation(); toggleStart(); });
document.addEventListener('pointerdown', e => { if (!start.hidden && !e.target.closest('#start') && !e.target.closest('#startBtn')) toggleStart(false); });
$('#tourBtn')?.addEventListener('click', e => { e.stopPropagation(); toggleStart(false); startTour(); });

/* any element with data-open="appId" (and optional data-view="n") opens that window */
screen.addEventListener('click', e => {
  const t = e.target.closest('[data-open]'); if (!t || t.closest('.dicon')) return;
  e.stopPropagation(); e.preventDefault(); toggleStart(false);
  launch(t.dataset.open, {view: t.dataset.view !== undefined ? +t.dataset.view : undefined, from: t});
});

/* ---------- window contents by type ---------- */
const btnHtml = b => { const cls = `fj-button fj-button--${b.primary ? 'aero' : 'glass'} btn`;
  return b.href ? `<a class="${cls}" href="${esc(b.href)}" target="_blank" rel="noopener">${b.icon ? `<img src="${icon(b.icon)}" alt="">` : ''}${esc(b.label)}</a>`
                : `<span class="${cls}" role="button" tabindex="0" data-open="${esc(b.open)}">${b.icon ? `<img src="${icon(b.icon)}" alt="">` : ''}${esc(b.label)}</span>`; };
const RENDER = {
  welcome: a => `<div class="welcome"><div class="stage${a.roundImage ? ' round' : ''}"><div class="fj-reflection-wrap"><img src="${a.image}" alt=""><img class="fj-reflection-mirror" src="${a.image}" alt=""></div></div>
    <div class="txt sky">${a.eyebrow ? `<div class="eyebrow">${esc(a.eyebrow)}</div>` : ''}<h1>${esc(a.heading)}</h1>${a.lede ? `<p class="lede">${esc(a.lede)}</p>` : ''}
    <div class="acts">${(a.buttons || []).map(btnHtml).join('')}</div>${a.footer ? `<div class="foot">${a.footer.icon ? `<img src="${icon(a.footer.icon)}" alt="">` : ''}${esc(a.footer.text)}</div>` : ''}</div></div>`,
  document: a => `<div class="wp"><div class="rib"><span class="on">Home</span><span>View</span></div><div class="page doc">${a.html}</div></div>`,
  notepad: a => `<div class="np"><div class="menu"><span>File</span><span>Edit</span><span>Format</span><span>View</span><span>Help</span></div><pre>${a.html || esc(a.text)}</pre><div class="status"><span>${esc(a.status || '')}</span><span class="ln">Ln 1, Col 1</span></div></div>`,
  gallery: () => `<div class="pv"><div class="menu"><span>File ▾</span><span>Print ▾</span><span>E-mail</span><span>Burn ▾</span><span>Open ▾</span></div><div class="img"><img class="main" alt=""><span class="cap"></span><span class="prog"></span></div><div class="thumbs"></div>
    <div class="bar"><img class="nv prev" src="${icon('prev')}" alt="Previous" title="Previous"><img class="pp play" src="${icon('play')}" alt="Play slide show" title="Play slide show"><img class="nv next" src="${icon('next')}" alt="Next" title="Next"></div></div>`,
  folder: a => `<div class="ex"><div class="nav"><span class="sp back off" title="Back"></span><span class="sp fwd"></span><span class="sp up"></span><div class="addr"><span><img src="${icon(a.icon)}" alt=""><b style="font-weight:400" class="path">${esc(a.path || a.title)}</b></span></div><span class="sp search"></span></div>
    <div class="cmd"><span class="t">Organize ▾</span><span class="t">Share with ▾</span><span class="sp views"></span><span class="sp help"></span></div>
    <div class="main"><div class="tree">${(a.sidebar || []).map(s => `<div ${s.open ? `data-open="${esc(s.open)}"` : ''} class="${s.open === a.id ? 'on' : ''}"><img src="${icon(s.icon)}" alt="">${esc(s.label)}</div>`).join('')}</div><div class="files"></div></div>
    <div class="det"><img src="${icon(a.icon)}" alt=""><div class="dtext">${a.details || ''}</div></div></div>`,
  contacts: a => `<div class="msn"><div class="head"><img src="${icon(a.headIcon || a.icon)}" alt=""><div><b>${esc(a.heading || '')}</b><span>${esc(a.sub || '')}</span></div></div>
    ${(a.groups || []).map(g => `<div class="grp">▾ ${esc(g.name)} (${g.people.length})</div>${g.people.map(p => { const tag = p.href ? 'a' : 'div';
      return `<${tag} class="who" ${p.href ? `href="${esc(p.href)}" target="_blank" rel="noopener"` : ''} ${p.open ? `data-open="${esc(p.open)}"` : ''}>${p.icon ? `<img src="${icon(p.icon)}" alt="">` : `<span class="fj-avatar fj-avatar--md">${esc(p.initials || p.name.split(' ').map(x => x[0]).join('').slice(0, 2))}</span>`}
        <div><b>${esc(p.name)}</b><span>${esc(p.status || '')}</span></div>${p.online === false ? '' : `<i class="dot${p.online === 'away' ? ' away' : ''}"></i>`}</${tag}>`; }).join('')}`).join('')}</div>`,
  system: a => `<div class="sys"><h2>${esc(a.heading || '')}</h2>${a.score ? `<div class="hero"><img src="${icon(a.icon)}" alt=""><div><div class="sec" style="margin-top:0">${esc(a.score.title || 'Rating')}</div><div class="score"><div class="n">${esc(a.score.value)}</div><div><b>${esc(a.score.label)}</b><br><span style="color:#5a6e84">${esc(a.score.note || '')}</span></div></div></div></div>` : ''}
    ${(a.sections || []).map(s => `<div class="sec">${esc(s.title)}</div><div class="kv">${s.rows.map(([k, v]) => `<div>${esc(k)}</div><div>${esc(v)}</div>`).join('')}</div>`).join('')}</div>`,
  list: a => `<div class="rb"><div class="hd">${(a.columns || ['', 'Name', 'Details']).map(c => `<div>${esc(c)}</div>`).join('')}</div>${(a.items || []).map((it, i) => `<div class="row" data-i="${i}"><img src="${icon(it.icon)}" alt=""><div><b>${esc(it.name)}</b><br><span>${esc(it.sub || '')}</span></div><div>${esc(it.detail || '')}</div></div>`).join('')}</div>`,
  dialog: a => `<div class="dlgwrap"><div class="dlg"><img src="${icon(a.dialogIcon || a.icon)}" alt=""><div>${a.html}</div></div><div class="dlgbar"><button class="ok">OK</button></div></div>`,
  iframe: a => `<iframe class="ifr" src="${esc(a.src)}" title="${esc(a.title)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`,
  html: a => a.template ? document.getElementById(a.template).innerHTML : a.html,
};

/* ---------- built-in behaviour by type ---------- */
function viewer(el, items, opt) {
  const img = el.querySelector('img.main'), cap = el.querySelector('.cap'), th = el.querySelector('.thumbs'), prog = el.querySelector('.prog'), play = el.querySelector('.play');
  let k = 0, T = null, playing = false;
  const norm = it => typeof it === 'string' ? {src: it, caption: ''} : it;
  function show(n, instant) {
    k = (n + items.length) % items.length; const it = norm(items[k]);
    [...th.children].forEach((t, i) => t.classList.toggle('on', i === k));
    if (instant || reduce) { img.src = it.src; cap.textContent = it.caption || ''; return; }
    img.classList.add('swap'); setTimeout(() => { img.src = it.src; cap.textContent = it.caption || ''; img.classList.remove('swap'); }, 200);
  }
  function load(list, n) { items = list; th.innerHTML = ''; items.map(norm).forEach((it, i) => { const t = document.createElement('img'); t.src = it.src; t.alt = ''; t.onclick = () => { stopPlay(); show(i); }; th.appendChild(t); }); show(n || 0, true); }
  function runProg() { prog.style.transition = 'none'; prog.style.width = '0'; void prog.offsetWidth; prog.style.transition = 'width 3.5s linear'; prog.style.width = '100%'; clearTimeout(T); T = setTimeout(() => { show(k + 1); runProg(); }, 3500); }
  function startPlay() { playing = true; play.src = icon('stop-media'); runProg(); }
  function stopPlay() { playing = false; clearTimeout(T); play.src = icon('play'); prog.style.transition = 'none'; prog.style.width = '0'; }
  el.querySelector('.prev').onclick = () => { stopPlay(); show(k - 1); };
  el.querySelector('.next').onclick = () => { stopPlay(); show(k + 1); };
  play.onclick = () => playing ? stopPlay() : startPlay();
  load(items, opt.view || 0); if (opt.autoplay) startPlay();
  return {show: n => { stopPlay(); show(n); }, load, next: () => show(k + 1), stop: stopPlay};
}
const BEHAVE = {
  gallery: (el, a, opt) => viewer(el, opt.set || a.images, {view: opt.view, autoplay: opt.view === undefined && a.autoplay}),
  folder: (el, a) => {
    const files = el.querySelector('.files');
    const photos = (a.items || []).filter(it => it.image).map(it => ({src: it.image, caption: it.caption || it.name}));
    (a.items || []).forEach(it => {
      const f = document.createElement(it.href ? 'a' : 'div'); f.className = 'file';
      if (it.href) { f.href = it.href; f.target = '_blank'; f.rel = 'noopener'; }
      f.innerHTML = `<div class="th">${it.image || it.thumb ? `<img class="photo" src="${it.thumb || it.image}" alt="">` : `<img class="icon" src="${icon(it.icon || 'document')}" alt="">`}</div><span>${esc(it.name)}</span>`;
      f.addEventListener('click', e => {
        files.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); f.classList.add('sel');
        if (it.note) el.querySelector('.dtext').innerHTML = `<b>${esc(it.name)}</b><br>${esc(it.note)}`;
        if (it.open) { e.stopPropagation(); launch(it.open, {from: f, view: it.view}); }
        else if (it.image) openApp('__photo', {from: f, set: photos, view: photos.findIndex(p => p.src === it.image), title: `${it.name} - Windows Photo Viewer`});
      });
      files.appendChild(f);
    });
  },
  notepad: (el, a) => {
    if (!a.walk) return;
    const pre = el.querySelector('pre'), lines = pre.innerHTML.split('\n'), [lo, hi] = a.walk;
    let i = lo; const T = setInterval(() => { i = i >= hi ? lo : i + 1;
      pre.innerHTML = lines.map((l, k) => k === i ? `<span style="background:linear-gradient(90deg,rgba(25,198,166,.22),rgba(25,198,166,0));display:inline-block;width:100%">${l || ' '}</span>` : l).join('\n');
      el.querySelector('.ln').textContent = `Ln ${i + 1}, Col 1`; }, 900);
    return {stop: () => clearInterval(T)};
  },
  list: (el, a) => { el.querySelectorAll('.row').forEach(r => r.onclick = () => { const it = a.items[+r.dataset.i]; if (it.open) launch(it.open, {from: r}); else if (it.href) window.open(it.href, '_blank', 'noopener'); }); },
  dialog: (el, a) => { el.querySelector('.ok').onclick = () => closeApp(a.id); },
};
APPS.__photo = {id: '__photo', type: 'gallery', title: 'Windows Photo Viewer', label: 'Photo', icon: 'photo', w: 960, h: 650, hidden: true, desktop: false};

/* ---------- window manager ---------- */
const wins = {};
let Z = 10, cascade = 0;
function clampWin(el) {
  const w = el.offsetWidth; let x = parseFloat(el.style.left) || 0, y = parseFloat(el.style.top) || 0;
  x = Math.min(Math.max(x, -w + 140), W - 140); y = Math.min(Math.max(y, 0), H - 80);
  el.style.left = x + 'px'; el.style.top = y + 'px';
}
function maxNow(w) { Object.assign(w.el.style, {left: '0px', top: '0px', width: W + 'px', height: (H - 40) + 'px'}); w.el.classList.add('max'); }
function openApp(id, opt = {}) {
  const a = APPS[id]; if (!a) return console.warn('No app called', id);
  if (!opt.keepHint) $('#hintTip')?.classList.add('gone');
  if (wins[id]) {
    const w = wins[id];
    if (w.el.classList.contains('min')) restore(id); else focusWin(id);
    if (opt.set && w.api?.load) w.api.load(opt.set, opt.view || 0); else if (opt.view !== undefined && w.api?.show) w.api.show(opt.view);
    w.el.classList.remove('flash'); void w.el.offsetWidth; w.el.classList.add('flash');
    return w;
  }
  const el = document.createElement('div'); el.className = 'window app opening'; el.dataset.app = id;
  const leftEdge = 12 + Math.ceil(desk.length / (+getComputedStyle(iconsEl).getPropertyValue('--rows') || 7)) * 122;
  const rightEdge = (SITE.gadgets || []).length ? W - 330 : W - 10;
  const ww = Math.min(a.w || 800, W - 20), hh = Math.min(a.h || 520, H - 60);
  const off = (cascade++ % 4) * 28 - 42;
  const cx = leftEdge + (rightEdge - leftEdge - ww) / 2 + off, cy = Math.max(10, (H - 40 - hh) / 2 + off);
  Object.assign(el.style, {width: ww + 'px', height: hh + 'px', left: Math.round(Math.min(Math.max(cx, 10), W - ww - 10)) + 'px', top: Math.round(cy) + 'px'});
  const ctl = a.type === 'dialog' ? '<button aria-label="Close"></button>' : '<button aria-label="Minimize"></button><button aria-label="Maximize"></button><button aria-label="Close"></button>';
  el.innerHTML = `<div class="title-bar"><img aria-label="windowicon" src="${icon(a.icon)}" alt=""><div class="title-bar-text">${esc(opt.title || a.title)}</div><div class="title-bar-controls">${ctl}</div></div><div class="window-body ${esc(a.className || '')}"></div>`;
  el.querySelector('.window-body').innerHTML = (RENDER[a.type] || RENDER.html)(a);
  winsEl.appendChild(el);
  const w = wins[id] = {el, id};
  if (opt.from && !reduce) { const r = opt.from.getBoundingClientRect(), [fx, fy] = toScreen(r.left + r.width / 2, r.top + r.height / 2);
    el.style.transformOrigin = `${fx - parseFloat(el.style.left)}px ${fy - parseFloat(el.style.top)}px`; }
  wireWin(w); tbButton(id); focusWin(id);
  if (phone || a.maximized) maxNow(w);
  w.api = (BEHAVE[a.type] && BEHAVE[a.type](el, a, opt)) || null;
  if (a.init) { const extra = a.init(el, API, opt); if (extra) w.api = Object.assign(w.api || {}, extra); }
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('opening')));
  return w;
}
function closeApp(id) {
  const w = wins[id]; if (!w) return;
  w.api?.stop?.(); delete wins[id];
  w.el.classList.add('closing'); setTimeout(() => w.el.remove(), 220);
  const rest = Object.values(wins).filter(x => !x.el.classList.contains('min')).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex);
  rest[0] ? focusWin(rest[0].id) : syncTaskbar();
}
function focusWin(id) {
  const w = wins[id]; if (!w) return; w.el.style.zIndex = ++Z;
  for (const o of Object.values(wins)) { o.el.classList.toggle('active', o === w); o.el.classList.toggle('inactive', o !== w); }
  syncTaskbar();
}
function minimize(id) {
  const w = wins[id], b = tbBtns[id]; if (!w) return;
  if (b) { const r = b.getBoundingClientRect(), [bx, by] = toScreen(r.left + r.width / 2, r.top);
    w.el.style.transformOrigin = `${bx - parseFloat(w.el.style.left)}px ${by - parseFloat(w.el.style.top)}px`; }
  w.el.classList.add('min'); w.el.classList.remove('active'); syncTaskbar();
}
function restore(id) { const w = wins[id]; if (!w) return; w.el.classList.remove('min'); focusWin(id); }
function toggleMax(id) {
  const w = wins[id], el = w.el; if (phone) return;
  if (el.classList.contains('max')) { el.classList.remove('max'); Object.assign(el.style, w.prev); }
  else { w.prev = {left: el.style.left, top: el.style.top, width: el.style.width, height: el.style.height}; maxNow(w); }
  setTimeout(() => w.api?.resize?.(), 300);
}
function wireWin(w) {
  const el = w.el, id = w.id;
  el.addEventListener('pointerdown', () => focusWin(id), true);
  el.querySelectorAll('.title-bar-controls button').forEach(b => b.addEventListener('click', e => { e.stopPropagation();
    const k = b.getAttribute('aria-label'); k === 'Close' ? closeApp(id) : k === 'Minimize' ? minimize(id) : toggleMax(id); }));
  const bar = el.querySelector('.title-bar');   // 7-Aero WindowDrag.js, reworked for touch and the scaled screen
  bar.addEventListener('dblclick', e => { if (!e.target.closest('button') && APPS[id].type !== 'dialog') toggleMax(id); });
  bar.addEventListener('pointerdown', e => {
    if (e.target.closest('button') || el.classList.contains('max')) return;
    e.preventDefault(); bar.setPointerCapture(e.pointerId);
    const sx = e.clientX, sy = e.clientY, ox = parseFloat(el.style.left), oy = parseFloat(el.style.top);
    el.classList.add('dragging');
    const mv = ev => { el.style.left = (ox + (ev.clientX - sx) / K) + 'px'; el.style.top = (oy + (ev.clientY - sy) / K) + 'px'; };
    const up = () => { el.classList.remove('dragging'); clampWin(el); bar.removeEventListener('pointermove', mv); bar.removeEventListener('pointerup', up); bar.removeEventListener('pointercancel', up); };
    bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
  });
}
const closeAll = () => Object.keys(wins).forEach(closeApp);

/* ---------- bubbles ---------- */
if (!reduce && SITE.bubbles !== false) for (let i = 0; i < 9; i++) {
  const b = document.createElement('div'); b.className = 'fj-bubble'; const s = 22 + Math.random() * 70;
  Object.assign(b.style, {width: s + 'px', height: s + 'px', left: (20 + Math.random() * 60) + '%', animationDuration: (26 + Math.random() * 30) + 's', animationDelay: (-Math.random() * 50) + 's'});
  b.style.setProperty('--sx', (Math.random() * 120 - 60) + 'px'); $('#bubbles').appendChild(b);
}

/* ---------- self-running tour ---------- */
const banner = $('#tourBanner');
let lastInput = Date.now(), touring = false, tourId = 0, cursorAt = [0, 0];
const wait = ms => new Promise(r => setTimeout(r, ms));
async function moveTo(el, my, fx = .5, fy = .5) {
  if (my !== tourId || !el) return false;
  const r = el.getBoundingClientRect(); cursorAt = [r.left + r.width * fx, r.top + r.height * fy];
  fc.classList.add('show'); fc.style.transform = `translate(${cursorAt[0]}px,${cursorAt[1]}px)`;
  await wait(480); return my === tourId;
}
async function clickEl(el, my, fx, fy) {
  if (!(await moveTo(el, my, fx, fy))) return false;
  fc.classList.add('click'); const rp = document.createElement('div'); rp.className = 'ripple';
  rp.style.left = cursorAt[0] + 'px'; rp.style.top = cursorAt[1] + 'px'; document.body.appendChild(rp); setTimeout(() => rp.remove(), 650);
  await wait(150); fc.classList.remove('click'); if (my !== tourId) return false;
  el.dispatchEvent(new MouseEvent('click', {bubbles: true})); await wait(250); return my === tourId;
}
async function closeOpen(my) {   // click the X on each open window, top one first
  const open = Object.values(wins).sort((x, y) => y.el.style.zIndex - x.el.style.zIndex);
  for (const w of open) { if (my !== tourId) return false;
    const x = w.el.querySelector('.title-bar-controls button[aria-label="Close"]');
    if (x && !w.el.classList.contains('min')) await clickEl(x, my); else closeApp(w.id); }
  return my === tourId;
}
async function tour(my) {
  const steps = SITE.tour.steps || desk.filter(a => !['tour', 'link'].includes(a.type)).map(a => ({open: a.id}));
  while (my === tourId) {
    closeAll(); await wait(400);
    for (const s of steps) {
      if (my !== tourId) return;
      const ic = $(`.dicon[data-app="${s.open}"]`);
      if (ic && !phone) await clickEl(ic, my); else openApp(s.open);
      if (my !== tourId) return;
      const a = APPS[s.open], ctx = {alive: () => my === tourId, wait, moveTo: (e, x, y) => moveTo(e, my, x, y), clickEl: (e, x, y) => clickEl(e, my, x, y), win: wins[s.open], api: wins[s.open]?.api, cursor: fc};
      if (a.tour) await a.tour(ctx); else await wait((s.wait || 3) * 1000 * (SITE.tour.speed || 1));
      if (!(await closeOpen(my))) return;
    }
    await wait(800);
  }
}
function startTour() {
  if (touring || !SITE.tour) return; touring = true; const my = ++tourId;
  banner.classList.add('show'); toggleStart(false); $('#hintTip')?.classList.add('gone');
  fc.style.transition = 'none'; fc.style.transform = `translate(${innerWidth * .5}px,${innerHeight * .6}px)`; void fc.offsetWidth; fc.style.transition = '';
  tour(my);
}
function stopTour() { if (!touring) return; touring = false; tourId++; banner.classList.remove('show'); fc.classList.remove('show', 'click'); }
function userInput(e) { if (e && e.isTrusted === false) return; lastInput = Date.now(); stopTour(); }
addEventListener('pointerdown', userInput, true);
addEventListener('keydown', userInput, true);
addEventListener('wheel', userInput, {passive: true, capture: true});
let lastMove = null;
addEventListener('pointermove', e => { if (!lastMove) { lastMove = [e.clientX, e.clientY]; return; }
  if (Math.hypot(e.clientX - lastMove[0], e.clientY - lastMove[1]) > 40) { lastMove = [e.clientX, e.clientY]; userInput(e); } }, true);
/* Auto explore mode: the taskbar switch turns the idle tour on or off (remembered per browser) */
const autoBtn = $('#autoBtn');
let autoOn = !!SITE.tour && SITE.tour.autoExplore !== false;
try { const v = localStorage.getItem('autoExplore'); if (v) autoOn = v === 'on'; } catch (e) {}
function setAuto(on) {
  autoOn = on; if (!autoBtn) return;
  autoBtn.classList.toggle('on', on); autoBtn.setAttribute('aria-checked', on);
  autoBtn.querySelector('span').textContent = 'Auto explore: ' + (on ? 'On' : 'Off');
  try { localStorage.setItem('autoExplore', on ? 'on' : 'off'); } catch (e) {}
}
setAuto(autoOn);
autoBtn?.addEventListener('click', e => { e.stopPropagation(); setAuto(!autoOn); if (autoOn) startTour(); });
if (SITE.tour) setInterval(() => { if (autoOn && !touring && Date.now() - lastInput > (SITE.tour.idleSeconds || 60) * 1000) startTour(); }, 1000);

/* ---------- kiosk options ---------- */
if (SITE.kiosk?.fullscreenOnFirstClick) addEventListener('pointerdown', () => { try { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {}); } catch (e) {} }, {once: true});
if (SITE.kiosk?.keepAwake) { let lock = null; const awake = async () => { try { if (navigator.wakeLock && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => lock = null); } } catch (e) {} };
  awake(); document.addEventListener('visibilitychange', () => { if (!document.hidden) awake(); }); }
addEventListener('keydown', e => { if (e.key === 'Escape') toggleStart(false); });

/* ---------- go ---------- */
const API = {openApp: launch, closeApp, closeAll, focusWin, minimize, restore, wins, apps: APPS, startTour, stopTour, icon, esc, reduce};
window.Desktop = API;
addEventListener('resize', fit); window.visualViewport?.addEventListener('resize', fit); fit(); setTimeout(fit, 300);
const first = (location.hash.match(/^#open=([\w-]+)/) || [])[1] || SITE.openOnLoad;
if (first) openApp(first, {keepHint: true});
})();
