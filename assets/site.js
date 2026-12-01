// VBS Tools — getvbstools.com
// 1. EN / FR switch (English is the page text, each translatable element carries data-fr)
// 2. nav, scroll reveal, timecode readouts
// 3. home cover: a dimmed curved LED wall (canvas)
// 4. live mock-ups of each app: Pixel2Pixel (canvas), PowerCue, VBS Timer, VBS Timeline (DOM)
// Animations run only while visible and stop entirely with prefers-reduced-motion.
(() => {
  'use strict';
  const doc = document.documentElement;
  doc.classList.add('js');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. language ---------- */
  const els = () => document.querySelectorAll('[data-fr]');
  for (const el of els()) if (!('en' in el.dataset)) el.dataset.en = el.textContent;
  let relang = null;
  const setLang = (l) => {
    doc.lang = l;
    if (relang) setTimeout(relang, 0);
    for (const el of els()) el.textContent = l === 'fr' ? el.dataset.fr : el.dataset.en;
    for (const b of document.querySelectorAll('.lang button')) b.setAttribute('aria-pressed', String(b.dataset.l === l));
    try { localStorage.setItem('vbs-lang', l); } catch (_) {}
  };
  for (const b of document.querySelectorAll('.lang button')) b.addEventListener('click', () => setLang(b.dataset.l));
  let lang = 'en';
  try { const s = localStorage.getItem('vbs-lang') || localStorage.getItem('p2p-lang'); if (s === 'fr' || s === 'en') lang = s; else if ((navigator.language || '').startsWith('fr')) lang = 'fr'; } catch (_) {}
  setLang(lang);

  /* ---------- 2. nav, reveal, timecode ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => nav && nav.classList.toggle('solid', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const rvs = document.querySelectorAll('.rv');
  if (RM || !('IntersectionObserver' in window)) rvs.forEach((e) => e.classList.add('on'));
  else {
    const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvs.forEach((e) => io.observe(e));
  }

  const pad = (n, w = 2) => String(n).padStart(w, '0');
  const tcNow = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()) + ':' + pad(Math.floor(d.getMilliseconds() / 40)); };
  const tcs = document.querySelectorAll('[data-tc]');

  /* ---------- shared animation loop (only visible things tick) ---------- */
  const anims = new Set();       // {el, tick(t, dt), visible}
  const vis = 'IntersectionObserver' in window ? new IntersectionObserver((es) => { for (const e of es) if (e.target._anim) e.target._anim.visible = e.isIntersecting; }, { rootMargin: '100px' }) : null;
  const addAnim = (el, tick) => { const a = { el, tick, visible: !vis }; el._anim = a; anims.add(a); if (vis) vis.observe(el); tick(0, 0); return a; };
  let last = performance.now(), t0 = last;
  const loop = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const t = (now - t0) / 1000;
    if (!document.hidden) {
      for (const a of anims) if (a.visible) a.tick(t, dt);
      const s = tcNow(); for (const e of tcs) e.textContent = s;
    }
    requestAnimationFrame(loop);
  };
  if (!RM) requestAnimationFrame(loop); else { const s = tcNow(); for (const e of tcs) e.textContent = s; }

  /* ---------- colour helpers ---------- */
  const STOPS = [[230, 44, 240], [140, 50, 245], [79, 107, 255], [52, 150, 246], [46, 230, 193], [140, 50, 245], [230, 44, 240]];
  const pal = (x) => { x = ((x % 1) + 1) % 1; const f = x * (STOPS.length - 1), i = Math.floor(f), k = f - i, a = STOPS[i], b = STOPS[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
  const rgb = (c, m = 1, a) => a === undefined ? `rgb(${c[0] * m | 0},${c[1] * m | 0},${c[2] * m | 0})` : `rgba(${c[0] * m | 0},${c[1] * m | 0},${c[2] * m | 0},${a})`;
  const hex2 = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const fitCanvas = (cv, maxDpr = 1.5) => {
    const r = cv.getBoundingClientRect(), d = Math.min(maxDpr, devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; return true; }
    return false;
  };

  /* ---------- 3. cover: a curved LED wall, dimmed and soft, behind the home hero ---------- */
  const stage = document.getElementById('stage');
  if (stage) {
    const ctx = stage.getContext('2d');
    let W = 0, H = 0, crowd = [], seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const build = () => {
      fitCanvas(stage, 1); W = stage.width; H = stage.height; seed = 7; crowd = [];
      const n = 0;
      for (let row = 0; row < 3; row++) for (let i = 0; i < n + 2; i++) {
        const s = 0.8 + row * 0.2;
        const x = (i + rnd() * 0.8 - 0.4) / n * W, free = x > W * 0.6;
        crowd.push({ x, row, s: s * (0.85 + rnd() * 0.3), arm: free && rnd() < 0.14, phone: free && rnd() < 0.1, sway: rnd() * 6.28 });
      }
    };
    // three looks on the wall, cross-faded
    const looks = [
      (u, v, t) => { const c = pal(u * 0.7 + Math.sin(v * 3 + t * 0.6) * 0.12 + t * 0.04); const b = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(u * 11 - t * 1.8 + Math.sin(v * 4 + t) * 1.6), 1.6); return [c, b]; },
      (u, v, t, asp) => { const dx = (u - 0.5) * asp, dy = v - 0.5, d = Math.sqrt(dx * dx + dy * dy); const c = pal(d * 0.9 - t * 0.08); const b = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(d * 26 - t * 3.2), 2); return [c, b]; },
      (u, v, t, asp, cols, rows, ci, ri) => {
        const cab = ((ci >> 2) + (ri >> 2)) % 2; const c = pal(u * 0.9 + 0.05); let b = cab ? 0.95 : 0.6;
        const dx = (u - 0.5) * asp, dy = v - 0.5, d = Math.sqrt(dx * dx + dy * dy);
        const lw = 1.2 / rows;
        if (Math.abs(d - 0.36) < lw * 0.6 || Math.abs(u - 0.5) < 0.6 / cols || Math.abs(v - 0.5) < 0.6 / rows) return [[255, 255, 255], 1];
        const scan = ((t * 0.25) % 1.2) - 0.1; if (Math.abs(u - scan) < 0.02) b = 1.4;
        return [c, b];
      },
    ];
    const LOOK = 7.5;
    const draw = (t) => {
      if (!W) return;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#05070e'; ctx.fillRect(0, 0, W, H);
      const mob = W < 900;
      const cols = mob ? 36 : 64, rows = mob ? 14 : 18;
      const L = W * (mob ? 0.02 : 0.08), R = W - L;
      const top = H * (mob ? 0.06 : 0.1), bot = H * (mob ? 0.6 : 0.78), sag = H * 0.07;
      const yT = (u) => top + sag * Math.sin(Math.PI * u), yB = (u) => bot - sag * 0.6 * Math.sin(Math.PI * u);
      const X = (u) => L + (R - L) * (0.5 + (u - 0.5) * (1 - 0.06 * Math.cos(Math.PI * (u - 0.5) * 2) ));
      const asp = (R - L) / (bot - top);
      const li = Math.floor(t / LOOK) % looks.length, ln = (li + 1) % looks.length, ph = (t % LOOK) / LOOK, mix = ph > 0.85 ? (ph - 0.85) / 0.15 : 0;
      let ar = 0, ag = 0, ab = 0;
      const cw = (R - L) / cols, seam = Math.max(0.6, cw * 0.08);
      // wall + reflection
      for (let c = 0; c < cols; c++) {
        const u0 = c / cols, u1 = (c + 1) / cols, x0 = X(u0), x1 = X(u1);
        const t0 = yT(u0), t1 = yT(u1), b0 = yB(u0), b1 = yB(u1);
        for (let r = 0; r < rows; r++) {
          const v0 = r / rows, v1 = (r + 1) / rows, u = (c + 0.5) / cols, v = (r + 0.5) / rows;
          let [col, br] = looks[li](u, v, t, asp, cols, rows, c, r);
          if (mix) { const [c2, b2] = looks[ln](u, v, t, asp, cols, rows, c, r); col = [col[0] + (c2[0] - col[0]) * mix, col[1] + (c2[1] - col[1]) * mix, col[2] + (c2[2] - col[2]) * mix]; br = br + (b2 - br) * mix; }
          br = Math.min(1.3, br) * 0.9;
          const fc = [Math.min(255, col[0] * br), Math.min(255, col[1] * br), Math.min(255, col[2] * br)];
          ar += fc[0]; ag += fc[1]; ab += fc[2];
          const s = seam * ((c % 4 === 3) ? 2 : 1), sr = (r % 4 === 3) ? seam * 2 : seam;
          ctx.fillStyle = rgb(fc);
          ctx.beginPath();
          ctx.moveTo(x0, t0 + (b0 - t0) * v0); ctx.lineTo(x1 - s, t1 + (b1 - t1) * v0);
          ctx.lineTo(x1 - s, t1 + (b1 - t1) * v1 - sr); ctx.lineTo(x0, t0 + (b0 - t0) * v1 - sr); ctx.fill();
          if (r >= rows - 6) { // floor reflection
            const k = (r - (rows - 6)) / 6;
            ctx.fillStyle = rgb(fc, 1, 0.05 + 0.13 * k);
            const ry = (y, yb) => 2 * yb - y;
            ctx.beginPath();
            ctx.moveTo(x0, ry(t0 + (b0 - t0) * v0, b0) + 6); ctx.lineTo(x1 - s, ry(t1 + (b1 - t1) * v0, b1) + 6);
            ctx.lineTo(x1 - s, ry(t1 + (b1 - t1) * v1, b1) + 6); ctx.lineTo(x0, ry(t0 + (b0 - t0) * v1, b0) + 6); ctx.fill();
          }
        }
      }
      const n = cols * rows, avg = [ar / n, ag / n, ab / n];
      // screen glow on the haze and the floor
      ctx.globalCompositeOperation = 'lighter';
      let g = ctx.createRadialGradient(W / 2, (top + bot) / 2, 0, W / 2, (top + bot) / 2, W * 0.6);
      g.addColorStop(0, rgb(avg, 1, 0.22)); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      g = ctx.createLinearGradient(0, bot, 0, H);
      g.addColorStop(0, rgb(avg, 1, 0.18)); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, bot, W, H - bot);
      ctx.globalCompositeOperation = 'source-over';
    };
    build();
    addEventListener('resize', () => { build(); draw(performance.now() / 1000); });
    addAnim(stage, (t) => draw(t));
  }

  /* ---------- 3b. click a capture to see it full size ---------- */
  if (!/[?&]edit=1/.test(location.search) && !document.querySelector('base')) document.addEventListener('click', (e) => {
    const m = e.target.closest('.frame img, .frame video'); if (!m) return;
    const box = document.createElement('div'); box.className = 'lbx';
    const c = m.cloneNode(); if (c.tagName === 'VIDEO') { c.muted = true; c.loop = true; c.autoplay = true; c.controls = true; c.playsInline = true; }
    box.appendChild(c); document.body.appendChild(box); requestAnimationFrame(() => box.classList.add('on'));
    const close = () => { box.remove(); removeEventListener('keydown', esc); };
    const esc = (k) => { if (k.key === 'Escape') close(); };
    box.addEventListener('click', close); addEventListener('keydown', esc);
  });

  /* ---------- 3c. tutorials: play the YouTube video in a window on the page ---------- */
  if (!/[?&]edit=1/.test(location.search) && !document.querySelector('base')) document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-yt]'); if (!a || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    const box = document.createElement('div'); box.className = 'ytm';
    box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&rel=0" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe><button aria-label="Close">✕</button>`;
    document.body.appendChild(box);
    const close = () => { box.remove(); removeEventListener('keydown', esc); };
    const esc = (k) => { if (k.key === 'Escape') close(); };
    box.addEventListener('click', (ev) => { if (ev.target !== box.querySelector('iframe')) close(); }); addEventListener('keydown', esc);
  });

  /* ---------- 4. mock-ups ---------- */
  const h = (s) => { const d = document.createElement('div'); d.innerHTML = s.trim(); return d.firstChild; };

  // VBS Timer — the real main window: presets, Preparation, LIVE output, transport bar with signals
  const mkTimer = (el) => {
    const L = (en, fr) => (doc.lang === 'fr' ? fr : en);
    const PR = [5, 10, 15, 20, 25, 30, 45, 60];
    const fmt = (s) => s >= 3600 ? pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60) : pad(Math.floor(s / 60)) + ':' + pad(s % 60);
    const root = h(`<div class="mk tmx">
      <div class="tmx-top"><span class="tmx-logo">◷</span><b>VBS <i>Timer</i></b><em>v2.0.57</em><span>${L('File', 'Fichier')}</span><span class="tmx-dim">${L('Untitled', 'Sans titre')}</span><span class="pcx-sp"></span><span class="tmx-dim">${L('Screen output OFF', 'Sortie écran OFF')}</span><span class="tmx-mode">● <b class="tmx-mlab">${L('CLOCK', 'HORLOGE')}</b></span></div>
      <div class="tmx-tabs">${[['General', 'Général'], ['Screen output', 'Sortie écran'], ['OSC output', 'Sortie OSC'], ['Video / NDI', 'Vidéo / NDI'], ['Stream Deck', 'Stream Deck'], ['Timer style (Global)', 'Style Timer (Global)'], ['Clock style', 'Style Clock']].map((x) => `<span>${L(...x)}</span>`).join('')}</div>
      <div class="tmx-body">
        <div class="tmx-pane tmx-pre"><div class="tmx-ph"><b>Presets</b><span class="tmx-btn">+ ${L('New', 'Nouveau')}</span></div><small class="tmx-hint">${L('Click: prepare · Load: arm · ▶: start and show', 'Clic : préparer · Charger : armer · ▶ : lancer et afficher')}</small>
          ${PR.map((m, j) => `<div class="tmx-row" data-j="${j}"><div><b>${m} min</b><small>${L('Countdown', 'Compte à rebours')} · ${fmt(m * 60)}</small></div><span class="tmx-load">${L('Load', 'Charger')}</span><span class="tmx-play">▶</span></div>`).join('')}</div>
        <div class="tmx-pane tmx-prep"><div class="tmx-ph"><b>${L('Preparation', 'Préparation')}</b></div><small class="tmx-hint">${L('Preparation · to move items: Customise Timer / Clock', 'Préparation · pour déplacer les éléments : Personnaliser Timer / Horloge')}</small>
          <div class="tmx-seg"><span>${L('Customise Timer', 'Personnaliser Timer')}</span><span>${L('Customise Clock', 'Personnaliser Horloge')}</span></div>
          <div class="tmx-form"><span class="tmx-dim">Mode</span><span class="tmx-sel">${L('Countdown', 'Compte à rebours')} ⌄</span><span class="tmx-dim">${L('Duration', 'Durée')}</span><span class="tmx-in tmx-dur">05:00</span><i class="tmx-tg"></i><span>${L('Show in LIVE on start', 'Afficher en LIVE au lancement')}</span></div>
          <div class="tmx-screen"><b class="tmx-pv">05:00</b><i class="tmx-bar"><i></i></i></div>
          <div class="tmx-foot"><span class="tmx-dim tmx-msg">${L('Ready — choose a preset then START', 'Prêt — choisissez un preset puis DÉMARRER')}</span><span class="tmx-btn">▶ ${L('Test', 'Tester')}</span><span class="tmx-btn">+ Preset</span><span class="tmx-send">➤ ${L('SEND TO LIVE', 'ENVOYER EN LIVE')}</span></div></div>
        <div class="tmx-right"><div class="tmx-pane"><div class="tmx-ph"><b>${L('LIVE output', 'Sortie LIVE')}</b><span class="tmx-mode sm">● <b class="tmx-mlab">${L('CLOCK', 'HORLOGE')}</b></span></div>
          <div class="tmx-live"><b class="tmx-lv">00:00:00</b><i class="tmx-bar sm"><i></i></i><span class="tmx-lmsg">${L('THANK YOU', 'MERCI')}</span></div><div class="tmx-sub"><span>${L('RETURN 16:9', 'RETOUR 16:9')}</span><span>${L('Screen output OFF', 'Sortie écran OFF')}</span></div></div>
          <div class="tmx-pane tmx-help"><div class="tmx-ph"><b>${L('How to change it?', 'Comment modifier ?')}</b><span class="tmx-dim">ACTIONS</span></div><b>${L('What do you want to do?', 'Que voulez-vous faire ?')}</b><small>${L('Choose a preset on the left to prepare it.', 'Choisissez un preset à gauche pour le préparer.')}</small><small class="tmx-cap">${L('CUSTOMISE THE DISPLAY', 'PERSONNALISER L’AFFICHAGE')}</small><div class="tmx-seg"><span>Timer</span><span>${L('Clock', 'Horloge')}</span></div><small>${L('No effect on LIVE before an explicit send.', 'Sans effet sur le LIVE avant un envoi explicite.')}</small></div></div>
      </div>
      <div class="tmx-trans"><span class="tmx-big g tmx-start">▶ ${L('START', 'DÉMARRER')}</span><span class="tmx-big r">■<small>STOP</small></span><span class="tmx-big">↻<small>RESET</small></span>
        <div class="tmx-st"><small class="tmx-stl">LIVE · ${L('READY', 'PRÊT')} · ${L('CLOCK', 'HORLOGE')}</small><b class="tmx-stv">00:00:00</b><small>${L('Quick set', 'Réglage rapide')}</small><small class="tmx-nx">▶ ${L('START will run: 5 min · 05:00', 'DÉMARRER lancera : 5 min · 05:00')}</small></div>
        <div class="tmx-grp"><small>SIGNAL LIVE</small><div><span class="k-red">${L('RED', 'ROUGE')}</span><span class="k-fl">FLASH</span><span class="k-msg">MESSAGE</span></div></div>
        <div class="tmx-grp"><small>${L('ADJUST LIVE · MINUTES', 'AJUSTER LIVE · MINUTES')}</small><div class="dim">${['−10', '−5', '−1', '+1', '+5', '+10'].map((x) => `<span>${x}</span>`).join('')}</div></div>
        <div class="tmx-grp out"><div><span class="o-noir">◐<small>${L('BLACK', 'NOIR')}</small></span><span class="o-clk">◷<small>${L('CLOCK', 'HORLOGE')}</small></span><span class="o-tim">⏱<small>TIMER</small></span></div></div></div>
      <div class="tmx-status"><span class="tmx-tod2"></span><span class="tmx-msg2">${L('Ready — choose a preset then START', 'Prêt — choisissez un preset puis DÉMARRER')}</span><span class="pcx-sp"></span><span>API 127.0.0.1:43994</span></div></div>`);
    el.appendChild(root);
    const q = (s) => root.querySelector(s), qa = (s) => root.querySelectorAll(s);
    const rows = qa('.tmx-row'), lv = q('.tmx-lv'), live = q('.tmx-live'), lbar = q('.tmx-bar.sm>i'), stv = q('.tmx-stv'), stl = q('.tmx-stl'), mlabs = qa('.tmx-mlab'), start = q('.tmx-start'), send = q('.tmx-send');
    const kr = q('.k-red'), kf = q('.k-fl'), km = q('.k-msg'), oc = q('.o-clk'), ot = q('.o-tim'), lmsg = q('.tmx-lmsg'), tod2 = q('.tmx-tod2'), m2 = q('.tmx-msg2');
    const A = 3, RUN = 20, END = 4, CYC = A + RUN + END;
    return (t) => {
      const c = t % CYC, d = new Date(), clock = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
      tod2.textContent = clock;
      const running = c >= A && c < A + RUN, ended = c >= A + RUN, rem = running ? Math.ceil(A + RUN - c) : 0;
      rows.forEach((r, j) => r.classList.toggle('on', j === 0 && c > 1));
      send.classList.toggle('hit', c > A - 0.5 && c < A); start.classList.toggle('hit', c > A - 0.35 && c < A + 0.1);
      const mode = running || ended ? 'TIMER' : L('CLOCK', 'HORLOGE');
      mlabs.forEach((m) => { m.textContent = mode; });
      oc.classList.toggle('on', !running && !ended); ot.classList.toggle('on', running || ended);
      const red = running && rem <= 10 || ended;
      kr.classList.toggle('on', red); kf.classList.toggle('on', ended); km.classList.toggle('on', ended);
      live.classList.toggle('red', red); live.classList.toggle('flash', ended); lmsg.classList.toggle('on', ended);
      const val = running ? '00:' + pad(rem) : ended ? '00:00' : clock;
      lv.textContent = val; stv.textContent = val;
      lbar.style.width = running ? (rem / RUN * 100) + '%' : ended ? '0%' : '100%';
      live.classList.toggle('clock', !running && !ended);
      stl.textContent = 'LIVE · ' + (running ? L('RUNNING', 'EN COURS') : ended ? L('FINISHED', 'TERMINÉ') : L('READY', 'PRÊT')) + ' · ' + mode;
      m2.textContent = running ? L('LIVE: 5 min running', 'LIVE : 5 min en cours') : ended ? 'FLASH · MESSAGE' : L('Ready — choose a preset then START', 'Prêt — choisissez un preset puis DÉMARRER');
    };
  };

  // PowerCue — the real Presenter mode: current slide, next slide, notes, slide counter, timer, transport
  const PCS = [['#C2185B', 'Diapo', 'Slide'], ['#0F7493', 'Diapo', 'Slide'], ['#5B3FD1', 'Diapo', 'Slide'], ['#1E8E5A', 'Diapo', 'Slide'], ['#B5651D', 'Diapo', 'Slide'], ['#2A4FBF', 'Diapo', 'Slide']];
  const mkPowerCue = (el) => {
    const L = (en, fr) => (doc.lang === 'fr' ? fr : en);
    const sp = (id, cls) => `<div class="pcx-slide ${cls}" data-s="${id}"><b></b><small></small></div>`;
    const btn = (ic, lab, cls = '') => `<div class="pcx-b ${cls}"><i>${ic}</i>${lab}</div>`;
    const root = h(`<div class="mk pcx">
      <div class="pcx-top"><span class="pcx-logo"></span><b>PowerCue</b><em>v1.0.0-beta.1</em><span>${L('File', 'Fichier')}</span><span class="pcx-sp"></span><span class="pcx-dim">${L('Output E2 · Return OFF · Standby black', 'Sortie E2 · Retour OFF · Attente noir')}</span><span class="pcx-tg"></span><span>${L('Pre-show', 'Pré-prod')}</span><span class="pcx-pill">${L('Interface', 'Interface')}</span></div>
      <div class="pcx-hd"><div><small class="pcx-live">${L('LIVE', 'EN DIRECT')}</small><b>${L('Opening — Chairman’s welcome', 'Ouverture — Mot du président')}</b></div>
        <div class="pcx-ctr"><b class="pcx-n">4 / 12</b><span class="pcx-seg">SEG 2/3 · ${L('Speaker 2', 'Intervenant 2')} · <i class="pcx-s1">1</i> / 5</span><span class="pcx-anim">ANIM <i class="pcx-a">2</i> / 8</span></div>
        <div class="pcx-clk"><span class="pcx-tod">13:17:28</span><span class="pcx-tm">10:00</span><span class="pcx-iface">✕ Interface</span></div></div>
      <div class="pcx-main"><div class="pcx-cur"><div class="pcx-lab"><b>${L('CURRENT SLIDE', 'DIAPO EN COURS')}</b><span>${L('SOUND PLAYING', 'SON EN COURS')} <i class="pcx-vu"></i></span><span class="pcx-rec">${L('OUTPUT MIRROR: ON', 'RECOPIE SORTIE : ON')}</span></div>${sp('a', 'big')}</div>
        <div class="pcx-side"><div class="pcx-lab"><b class="pcx-or">${L('NEXT', 'SUIVANTE')}</b></div>${sp('b', 'nxt')}<div class="pcx-lab"><b class="pcx-gr">NOTES</b></div><p class="pcx-notes"></p></div></div>
      <div class="pcx-tbar"><span class="pcx-dim">TIMER</span><span class="pcx-sel">Preset…</span>${['−10', '−5', '−1', '+1', '+5', '+10'].map((m) => `<span class="pcx-k"><b>${m}</b>MIN</span>`).join('')}<span class="pcx-k">${L('START', 'DÉMARRER')}</span><span class="pcx-k">${L('RESET', 'RAZ')}</span></div>
      <div class="pcx-trans">${btn('‹', L('PREV SLIDE', 'DIAPO PRÉC.'))}${btn('›', L('NEXT SLIDE', 'DIAPO SUIV.'), 'g2 pcx-next')}<span class="pcx-sp"></span>${btn('✎', L('NO NOTES', 'SANS NOTES'))}${btn('◐', L('BLACK', 'NOIR'))}${btn('□', L('STOP', 'ARRÊTER'))}${btn('⏮', L('PREV PRES.', 'PRÉS. PRÉC.'))}${btn('▷', 'GO', 'g1')}${btn('⏭', L('NEXT PRES.', 'PRÉS. SUIVANTE'))}</div></div>`);
    el.appendChild(root);
    const q = (s) => root.querySelector(s);
    const cur = q('.pcx-slide.big'), nxt = q('.pcx-slide.nxt'), n = q('.pcx-n'), s1 = q('.pcx-s1'), an = q('.pcx-a'), tm = q('.pcx-tm'), tod = q('.pcx-tod'), notes = q('.pcx-notes'), nb = q('.pcx-next'), vu = q('.pcx-vu');
    const NOTES = [['Welcome the audience, thank the partners.', 'Accueillir le public, remercier les partenaires.'], ['Recall the key figures. Leave 5 seconds of silence before the video.', 'Rappeler les chiffres clés. Laisser 5 secondes de silence avant la vidéo.'], ['Video plays with sound — wait for the end.', 'La vidéo part avec le son — attendre la fin.'], ['Introduce the next speaker.', 'Présenter l’intervenant suivant.'], ['Three priorities for next year.', 'Trois priorités pour l’an prochain.'], ['Thank you — hand over to the moderator.', 'Merci — rendre la parole à l’animateur.']];
    const paint = (sl, i) => { const c = PCS[i % PCS.length]; sl.style.background = c[0]; sl.querySelector('b').textContent = L(c[2], c[1]) + ' ' + (i + 3); sl.querySelector('small').textContent = L(c[2], c[1]) + ' ' + (i + 3) + ' — Laura Martin'; };
    const PER = 3.2; let last = -1;
    return (t) => {
      const i = Math.floor(t / PER) % 6, k = (t % PER) / PER;
      if (i !== last) { last = i; paint(cur, i); paint(nxt, i + 1); n.textContent = (i + 3) + ' / 12'; s1.textContent = String(1 + (i % 5)); notes.textContent = L(...NOTES[i]); }
      an.textContent = String(1 + Math.min(7, Math.floor(k * 8)));
      nb.classList.toggle('hit', k > 0.93);
      const rem = Math.max(0, 600 - Math.floor(t)); tm.textContent = pad(Math.floor(rem / 60)) + ':' + pad(rem % 60);
      const d = new Date(); tod.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
      vu.style.setProperty('--v', (0.45 + 0.4 * Math.abs(Math.sin(t * 7)) * Math.abs(Math.sin(t * 2.3))).toFixed(2));
    };
  };

  // VBS Timeline — the real Timeline view: transport, compositions & modules, tracks with markers, clips and audio, red playhead
  const mkTimeline = (el) => {
    const SPAN = 120, START = 0;     // seconds visible on the ruler
    const TR = [
      ['LED — Arena', 'Arena — LED Main', 'led', [[0, 30, 'Walk-in loop'], [30, 10, 'Countdown 10 s'], [40, 20, 'Opening — logo reveal'], [60, 25, 'Title — Horizon 2026'], [85, 35, 'IMAG + slides']]],
      ['Pixelhue P80', 'Pixelhue P80 — Plenary', 'px', [[0, 4, 'Load Preset · Walk-in'], [40, 4, 'Load Preset · Opening full LED'], [85, 4, 'Load Preset · IMAG + slides']]],
      ['Music & FX', 'Audio — Playback', 'au', [[0, 24, 'Walk-in loop'], [33, 8.5, 'Opening impact'], [78, 8, 'Stinger']]],
      ['Stage timer', 'VBS Timer — Stage', 'tm', [[30, 4, 'Quick countdown 10 s'], [85, 4, 'Preset · Keynote CEO 20 min']]],
      ['Lighting', 'grandMA3 — Lighting', 'li', [[0, 4, 'Walk-in look'], [30, 4, 'Countdown — house out'], [40, 4, 'Opening — full rig'], [85, 4, 'Speaker light']]]];
    const MK = [[0, 'WALK-IN'], [30, 'COUNTDOWN'], [40, 'OPENING'], [60, 'TITLE'], [85, 'KEYNOTE CEO']];
    const P = (s) => ((s - START) / SPAN * 100).toFixed(3) + '%';
    const wave = (seed, n) => { let r = seed * 9301 + 49297, out = ''; for (let i = 0; i < n; i++) { r = (r * 9301 + 49297) % 233280; const a = 0.25 + 0.75 * (r / 233280) * (0.6 + 0.4 * Math.abs(Math.sin(i * 0.37))); const col = a > 0.8 ? '#ff7a1a' : a > 0.6 ? '#ffd21a' : a > 0.4 ? '#b6f21a' : '#2ee66a'; out += `<rect x="${i}" y="${(1 - a) * 10}" width=".7" height="${a * 20}" fill="${col}"/>`; } return `<svg viewBox="0 0 ${n} 20" preserveAspectRatio="none">${out}</svg>`; };
    const ruler = Array.from({ length: SPAN / 5 + 1 }, (_, i) => { const s = START + i * 5; return `<span style="left:${P(s)}">10:${pad(Math.floor(s / 60))}:${pad(s % 60)}</span>`; }).join('');
    const clips = TR.map((tr, k) => `<div class="tlx-lane ${tr[2]}">${tr[3].map((c, j) => tr[2] === 'au'
      ? `<div class="tlx-clip au" data-s="${c[0]}" data-e="${c[0] + c[1]}" style="left:${P(c[0])};width:${P(c[1] + START)}"><em>${c[2]}</em>${wave(k * 7 + j, Math.round(c[1] * 6))}${wave(k * 7 + j + 3, Math.round(c[1] * 6))}</div>`
      : `<div class="tlx-clip" data-s="${c[0]}" data-e="${c[0] + c[1]}" style="left:${P(c[0])};${tr[2] === 'led' ? 'width:' + P(c[1] + START) : ''}"><i></i><em>${c[2]}</em></div>`).join('')}</div>`).join('');
    const root = h(`<div class="mk tlx">
      <div class="tlx-top"><span class="tlx-logo">☰</span><b>VBS <i>Timeline</i></b><em>2.0.89</em><span class="tlx-file">Horizon-2026-Demo.vbst</span><span class="pcx-sp"></span><span class="tlx-pill">● PILOT</span></div>
      <div class="tlx-tr"><span class="tlx-tb">⏮</span><span class="tlx-tb play">▶</span><span class="tlx-tb">■</span>
        <div class="tlx-f"><small>TIMECODE</small><b class="tlx-tc">10:00:00:00</b></div><div class="tlx-f"><small>SOURCE</small><span class="tlx-sel w">Internal ⌄</span></div><div class="tlx-f"><small>TIMEBASE</small><span class="tlx-sel">Time ⌄</span></div><div class="tlx-f"><small>FPS</small><span class="tlx-sel">25 ⌄</span></div><div class="tlx-f"><small>COMPOSITION</small><b class="tlx-comp">Plenary — Opening</b></div>
        <span class="pcx-sp"></span><span class="tlx-tg">−</span><span class="tlx-tg">FIT</span><span class="tlx-tg">+</span><span class="tlx-tg">LOOP</span><span class="tlx-tg">SNAP</span><span class="tlx-tg g">SCROLL</span><span class="tlx-tg">TC FOLLOW</span><span class="tlx-sw"><b>TIMELINE</b><span>PADS</span></span></div>
      <div class="tlx-body">
        <div class="tlx-side"><div class="tlx-h">COMPOSITIONS <span>+ ‹</span></div>
          <div class="tlx-comp on"><div><b class="on">ON</b> Plenary — Open…</div><small>10:00:00:00 → 10:04:00:00</small><i><i class="tlx-cp"></i></i></div>
          <div class="tlx-comp"><div><b>OFF</b> Awards Night …</div><small>20:00:00:00 → 20:10:00:00</small><i></i></div>
          <div class="tlx-h">MODULES <span>+</span></div>
          ${[['Arena — LED Main', 'No response from 192.168.10.10:8080', 0], ['Pixelhue P80 — Plenary', 'No response from 192.168.10.20:8088', 0], ['Audio — Playback', 'CoreAudio ·', 1], ['VBS Timer — Stage', 'No response from 192.168.10.30:439…', 0], ['grandMA3 — Lighting', 'No response from 192.168.10.40', 0]].map((m) => `<div class="tlx-mod"><i class="${m[2] ? 'ok' : ''}"></i><div><b><em>ON</em> ${m[0]}</b><small>${m[1]}</small></div></div>`).join('')}</div>
        <div class="tlx-main"><div class="tlx-heads"><div class="tlx-ch"><b>PLENARY — OPENING</b><small>MARKERS</small></div>${TR.map((tr) => `<div class="tlx-th ${tr[2]}"><em>ON</em><div><b>${tr[0]}</b><small>${tr[1]}</small></div></div>`).join('')}<div class="tlx-add">+ Add track</div></div>
          <div class="tlx-grid"><div class="tlx-ruler">${ruler}</div><div class="tlx-marks">${MK.map((m) => `<span class="tlx-mk" data-s="${m[0]}" style="left:${P(m[0])}">${m[1]}</span>`).join('')}</div>${clips}<div class="tlx-ph"></div></div></div>
      </div>
      <div class="tlx-status"><span>● LTC: no signal</span><span>Last: —</span><span class="g">Ready</span><span class="pcx-sp"></span><span>Audio: CoreAudio · MIDI: CoreMIDI</span><span>License: <b class="g">Licensed · VBS</b></span></div></div>`);
    el.appendChild(root);
    const q = (s) => root.querySelector(s);
    const ph = q('.tlx-ph'), tc = q('.tlx-tc'), cp = q('.tlx-cp'), items = [...root.querySelectorAll('[data-s]')].map((e) => ({ e, s: +e.dataset.s, en: e.dataset.e ? +e.dataset.e : null }));
    const LOOP = 112;
    return (t) => {
      const s = t % LOOP, f = Math.floor((t % LOOP) * 25) % 25;
      ph.style.left = P(s);
      tc.textContent = '10:' + pad(Math.floor(s / 60)) + ':' + pad(Math.floor(s) % 60) + ':' + pad(f);
      cp.style.width = (s / 240 * 100) + '%';
      for (const it of items) { if (it.en === null) it.e.classList.toggle('past', s >= it.s); else it.e.classList.toggle('hot', s >= it.s && s < Math.max(it.en, it.s + 1.2)); }
    };
  };

  // Pixel2Pixel — the real app: Wiring tab, screen list, composition with the data wiring drawn port by port, wiring panel
  const mkP2P = (el) => {
    const L = (en, fr) => (doc.lang === 'fr' ? fr : en);
    const tabs = [['LED screens', 'Dalles LED'], ['Projectors', 'Vidéoprojecteurs'], ['Design', 'Design'], ['Wiring', 'Câblage'], ['3D', '3D'], ['Live', 'Live'], ['Tech file', 'Dossier'], ['Export', 'Export']];
    const SCR = [['BACKWALL', '3072×1280', '#e0313f'], ['NEZ DE SCÈNE', '3840×256', '#7b5cff'], ['DJ BOOTH', '1024×384', '#e62cf0']];
    const card = (cls, lab) => `<div class="p2x-card"><b class="${cls}">0</b><span>${lab}</span></div>`;
    const tg = (lab, on, cls = '') => `<div class="p2x-row"><span>${lab}</span><i class="p2x-tg ${on ? 'on' : ''} ${cls}"></i></div>`;
    const root = h(`<div class="mk p2x">
      <div class="p2x-top"><span class="p2x-logo"></span><b>Pixel2Pixel</b><span class="p2x-pro">PRO</span><span class="p2x-dim">/</span><span>DEMO TOUR</span><span class="p2x-tabs">${tabs.map((x, j) => `<span class="${j === 3 ? 'on' : ''}">${L(...x)}</span>`).join('')}</span><span class="p2x-sel">${L('Full', 'Complet')}</span><span class="p2x-exp">${L('Export', 'Exporter')}</span></div>
      <div class="p2x-body">
        <div class="p2x-left"><div class="p2x-h"><span>${L('LED SCREENS', 'ÉCRANS LED')}</span><span class="p2x-add">+ ${L('Screen', 'Écran')}</span></div><div class="p2x-search">${L('Search a screen or a group…', 'Rechercher un écran ou un groupe…')}</div>
          ${SCR.map((s, j) => `<div class="p2x-li"><span class="p2x-n">${j + 1}</span><i style="background:${s[2]}"></i><b>${s[0]}</b><em>${s[1]}</em></div>`).join('')}
          <div class="p2x-h sm"><span>${L('People', 'Personnes')} 1</span></div><div class="p2x-li"><span class="p2x-n">1</span><i class="dot"></i><b>${L('FIGURE 1.80 M', 'SILHOUETTE 1,80 M')}</b><em>1,80 m</em></div>
          <div class="p2x-h ins"><span>${L('INSPECTOR', 'INSPECTEUR')}</span></div><p class="p2x-empty">${L('Select a screen or a slice to see its properties.', 'Sélectionnez un écran ou une slice pour afficher ses propriétés.')}</p></div>
        <div class="p2x-mid"><div class="p2x-vt"><span>Stage 3D</span><span class="on">Composition 3840×2176</span><span>Content Layout</span><span>OUTPUT1</span></div><div class="p2x-tool"><b>Composition</b><span class="p2x-sel">3840 × 2176</span></div><div class="p2x-cv"><canvas></canvas><span class="p2x-zoom">− 24 % + ⤢ ${L('Fit', 'Ajuster')}</span></div></div>
        <div class="p2x-right"><div class="p2x-h"><span>${L('WIRING', 'CÂBLAGE')}</span></div><div class="p2x-sec">${L('Wiring', 'Câblage')}</div>
          <div class="p2x-cards">${card('c-ports', 'ports')}${card('c-proc', L('processor(s)', 'processeur(s)'))}${card('c-circ', 'circuits')}${card('c-kw', 'kW')}</div>
          <div class="p2x-kv"><span>${L('Processor', 'Processeur')}</span><b>NovaStar — Armor · 60 Hz · 8 bit</b></div><div class="p2x-kv"><span>${L('Wiring', 'Câblage')}</span><b>${L('Serpentine in rows · Top left', 'Serpentin en lignes · Haut gauche')}</b></div><div class="p2x-kv"><span>${L('Backup', 'Secours')}</span><b>${L('No backup', 'Aucun secours')}</b></div>
          <div class="p2x-btns"><span class="pri">${L('Wiring assistant…', 'Assistant de câblage…')}</span><span>${L('Optimise all', 'Optimiser tout')}</span></div>
          <div class="p2x-cap">${L('DISPLAY', 'AFFICHAGE')}</div>${tg(L('Show data wiring', 'Afficher le câblage data'), 1, 't-data')}${tg(L('Show power path', 'Afficher le chemin d’alim'), 0)}${tg(L('P / C labels', 'Labels P / C'), 1)}${tg(L('Port load (%)', 'Charge des ports (%)'), 1, 't-load')}
          <div class="p2x-sec">${L('Power', 'Alimentation')}</div><div class="p2x-cards">${card('c-circ2', 'circuits')}${card('c-kw2', L('kW max', 'kW max'))}${card('c-a', 'A')}${card('c-in', L('A supply', 'A arrivée'))}</div></div>
      </div>
      <div class="p2x-status"><span>Composition 3840×2176 · 3 ${L('screens', 'écrans')}</span><span class="p2x-st2"></span><span class="p2x-ok">● ${L('No issue', 'Aucun problème')}</span></div></div>`);
    el.appendChild(root);
    const cv = root.querySelector('canvas'), ctx = cv.getContext('2d');
    const q = (s) => root.querySelector(s);
    const cards = { p: q('.c-ports'), pr: q('.c-proc'), c: q('.c-circ'), k: q('.c-kw'), c2: q('.c-circ2'), k2: q('.c-kw2'), a: q('.c-a'), i: q('.c-in') }, st2 = q('.p2x-st2'), tData = q('.t-data');
    const PC = ['#26d9ff', '#ffd400', '#ff3cf2', '#5dff6a', '#ff9b2f', '#4f7bff', '#ff4058', '#ffe14d', '#3dffb5', '#b16bff', '#ffffff', '#ff7ad9', '#26d9ff'];
    // screens in composition pixels (3840 × 2176), cabinets of 128 px
    const S = [{ n: 'BACKWALL', x: 384, y: 0, w: 3072, h: 1280, c1: '#a5141c', c2: '#5c0a10', ports: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] },
      { n: 'NEZ DE SCÈNE', x: 0, y: 1408, w: 3840, h: 256, c1: '#a5141c', c2: '#1d1d9c', ports: [10, 11] },
      { n: 'DJ BOOTH', x: 1408, y: 1792, w: 1024, h: 384, c1: '#9c0f86', c2: '#560a4c', ports: [12] }];
    const LOADS = [79, 79, 79, 79, 79, 79, 79, 79, 79, 79, 72, 72, 98];
    const PER = 11;
    return (t) => {
      fitCanvas(cv, 2);
      const W = cv.width, H = cv.height; if (W < 8) return;
      const k = Math.min(W / 3840, H / 2176) * 0.92, ox = (W - 3840 * k) / 2, oy = (H - 2176 * k) / 2;
      const X = (x) => ox + x * k, Y = (y) => oy + y * k;
      ctx.fillStyle = '#0d0f15'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#000'; ctx.fillRect(X(0), Y(0), 3840 * k, 2176 * k);
      ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 1;
      for (let x = 0; x <= 3840; x += 192) { ctx.beginPath(); ctx.moveTo(X(x), Y(0)); ctx.lineTo(X(x), Y(2176)); ctx.stroke(); }
      for (let y = 0; y <= 2176; y += 192) { ctx.beginPath(); ctx.moveTo(X(0), Y(y)); ctx.lineTo(X(3840), Y(y)); ctx.stroke(); }
      const ph = (t % PER) / PER, prog = Math.min(1, Math.max(0, (ph - 0.06) / 0.62));
      tData.classList.toggle('on', ph > 0.04);
      let ports = 0;
      const fs = Math.max(7, 64 * k);
      for (const s of S) {
        const cols = s.w / 128, rows = s.h / 128;
        for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) { ctx.fillStyle = s.n === 'NEZ DE SCÈNE' ? (r ? ((c % 2) ? '#141470' : '#1d1d9c') : ((c % 2) ? '#5c0a10' : '#a5141c')) : (c + r) % 2 ? s.c2 : s.c1; ctx.fillRect(X(s.x + c * 128), Y(s.y + r * 128), 128 * k + 0.5, 128 * k + 0.5); }
        ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(s.x), Y(s.y)); ctx.lineTo(X(s.x + s.w), Y(s.y + s.h)); ctx.moveTo(X(s.x + s.w), Y(s.y)); ctx.lineTo(X(s.x), Y(s.y + s.h)); ctx.stroke(); ctx.setLineDash([]);
        // data lines: one port per cabinet row (serpentine in rows) — DJ booth: one port snakes through 3 rows
        s.ports.forEach((p, j) => {
          const f = Math.min(1, Math.max(0, prog * 13 - p * 0.75));
          if (f <= 0) return; ports++;
          ctx.strokeStyle = PC[p]; ctx.fillStyle = PC[p]; ctx.lineWidth = Math.max(1.2, 9 * k);
          ctx.beginPath();
          if (s.n === 'DJ BOOTH') {
            const pts = []; for (let r = 0; r < rows; r++) { const y = s.y + (r + 0.5) * 128; const a = s.x + 64, b = s.x + s.w - 64; pts.push(r % 2 ? [b, y] : [a, y], r % 2 ? [a, y] : [b, y]); }
            const tot = pts.length - 1, upto = f * tot; ctx.moveTo(X(pts[0][0]), Y(pts[0][1]));
            for (let i = 1; i <= Math.floor(upto); i++) ctx.lineTo(X(pts[i][0]), Y(pts[i][1]));
            const fi = Math.floor(upto); if (fi < tot) { const g = upto - fi; ctx.lineTo(X(pts[fi][0] + (pts[fi + 1][0] - pts[fi][0]) * g), Y(pts[fi][1] + (pts[fi + 1][1] - pts[fi][1]) * g)); }
          } else {
            const y = s.y + (j + 0.5) * (s.h / s.ports.length), a = s.x + 64, b = a + (s.w - 128) * f;
            ctx.moveTo(X(a), Y(y)); ctx.lineTo(X(b), Y(y));
            for (let x = a; x <= b; x += 128) ctx.fillRect(X(x) - 7 * k, Y(y) - 7 * k, 14 * k, 14 * k);
          }
          ctx.stroke();
          // P label at the start, load at the end
          const ly = s.n === 'DJ BOOTH' ? s.y + 64 : s.y + (j + 0.5) * (s.h / s.ports.length);
          const lx = s.x + 64; ctx.beginPath(); ctx.ellipse(X(lx), Y(ly), 46 * k + 3, 26 * k + 2, 0, 0, 6.283); ctx.fill();
          ctx.fillStyle = '#000'; ctx.font = `700 ${Math.max(6, 30 * k + 2)}px Geist, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('P' + (p + 1), X(lx), Y(ly) + 0.5);
          if (f >= 1) { ctx.fillStyle = PC[p]; ctx.font = `600 ${Math.max(6, 28 * k + 2)}px Geist, sans-serif`; ctx.fillText(LOADS[p] + '%', X(s.x + s.w - 64) - 60 * k - 8, Y(ly)); }
        });
        // name tag and output label
        ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#fff';
        const big = s.n === 'BACKWALL';
        ctx.font = `800 ${big ? fs * 1.35 : fs * 0.95}px Geist, sans-serif`; ctx.shadowColor = '#000'; ctx.shadowBlur = 6;
        ctx.fillText(s.n, X(s.x + s.w / 2), Y(s.y + s.h / 2) + (big ? -4 : 0)); ctx.shadowBlur = 0;
        if (big) { const pw = 480 * k, phh = 40 * k + 4; ctx.fillStyle = '#d9dce4'; ctx.fillRect(X(s.x + s.w / 2) - pw / 2, Y(s.y + s.h / 2) + 4, pw, phh); ctx.fillStyle = '#111'; ctx.font = `700 ${Math.max(5, 26 * k + 2)}px Geist, sans-serif`; ctx.textBaseline = 'middle'; ctx.fillText('W 3072  X  H 1280', X(s.x + s.w / 2), Y(s.y + s.h / 2) + 4 + phh / 2); }
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = 'rgba(0,0,0,.55)';
        ctx.fillRect(X(s.x) + 4, Y(s.y + s.h) - fs * 0.9 - 6, fs * 3.4, fs * 0.9 + 2); ctx.fillStyle = '#fff'; ctx.font = `700 ${fs * 0.62}px Geist, sans-serif`; ctx.fillText('OUTPUT1', X(s.x) + 4 + fs * 0.2, Y(s.y + s.h) - 8);
      }
      // the panel figures follow the wiring
      const fr = ports / 13;
      cards.p.textContent = ports; cards.pr.textContent = ports ? 1 : 0; cards.c.textContent = Math.round(18 * fr); cards.k.textContent = (58.3 * fr).toFixed(1);
      cards.c2.textContent = Math.round(18 * fr); cards.k2.textContent = (58.3 * fr).toFixed(1); cards.a.textContent = Math.round(254 * fr); cards.i.textContent = ports ? 400 : 0;
      st2.textContent = ports + ' ports · ' + (ports ? 1 : 0) + ' proc. · ' + (58.3 * fr).toFixed(1) + ' kW';
    };
  };

  // VBS Player — the real window in DIRECT: transport (GO / CUT, ON AIR, STANDBY), library, running order with a cue group,
  // inspector locked during the show, PGM / STANDBY / PVW monitors and the waveform. Media pictures come from the manual's demo show.
  const PL_ASSET = ((document.currentScript && document.currentScript.src) || '').replace(/assets\/site\.js.*$/, '') + 'assets/player/';
  const mkPlayer = (el) => {
    const L = (en, fr) => (doc.lang === 'fr' ? fr : en);
    const MED = [['01_OUVERTURE_GALA_v3.mp4', 'H264 · 1080p25 · 00:45'], ['02_VT_FILM_MARQUE_MASTER.mp4', 'H264 · 1080p25 · 01:35'], ['03_VT_BILAN_2026_v2.mp4', 'H264 · 1080p25 · 02:10'], ['04_STING_NOMINES.mp4', 'H264 · 1080p25 · 00:04'], ['05_LOOP_REMISE_PRIX_HAP.mov', 'HAP · 1080p25 · 00:12'], ['06_FOND_SCENE_PARTENAIRES.png', 'PNG · ∞'], ['07_AFTERMOVIE_2025.mp4', 'H264 · 1080p25 · 00:15'], ['JINGLE_PALMARES.mp4', 'H264 · 1080p25 · 00:04'], ['BUMPER_TRANSITION.mp4', 'H264 · 1080p25 · 00:03'], ['LOOP_ATTENTE_SALLE.mp4', 'H264 · 1080p25 · 00:20'], ['TEASER_SPONSOR_UHD_HEVC.mp4', 'HEVC · ' + L('TO OPTIMISE', 'À OPTIMISER'), 1], ['PUB_PARTENAIRE_2997.mp4', 'H264 · 1080p29.97 · 00:06', 1]];
    const th = (k) => `background-image:url(${PL_ASSET}thumbs.jpg);background-position:${(k / 11 * 100).toFixed(2)}% 0`;
    const CUES = [['A01', '01_OUVERTURE_GALA_v3', 'H264', '00:45', 'Image'], ['A02', '02_VT_FILM_MARQUE_MASTER', 'H264', '01:35', 'Image'], ['A03', '03_VT_BILAN_2026_v2', 'H264', '02:10', 'Image'], ['A04', '04_STING_NOMINES', 'H264', '00:04', L('↓ Follow', '↓ Enchaîne'), 1], ['A05', '05_LOOP_REMISE_PRIX_HAP', 'HAP', '00:12', L('↻ Loop', '↻ Boucle'), 1], ['A06', '06_FOND_SCENE_PARTENAIRES', 'PNG', '∞', 'Image'], ['A07', '07_AFTERMOVIE_2025', 'H264', '00:15', 'Image']];
    const cueRow = (c, j) => `<div class="plq-cue${c[5] ? ' grp' : ''}" data-j="${j}"><span class="plq-n">${c[0]}</span><span class="plq-st"><b></b><small>${c[2] === 'PNG' ? 'PNG · IMAGE' : c[2] + ' · 1080p25'}</small></span><span class="plq-cn"><b>${c[1]}</b>${c[5] ? `<small>↳ ${L('Awards', 'Remise des prix')}</small>` : ''}</span><span class="plq-end">${c[4]}</span><span class="plq-d">${c[3]}</span><span class="plq-left"></span></div>`;
    const wave = () => { let d = ''; for (let x = 0; x < 400; x++) { const a = 2 + 7 * Math.abs(Math.sin(x * 0.7) * Math.sin(x * 0.045 + 1) * (0.5 + 0.5 * Math.sin(x * 0.013))); d += `<rect x="${x * 2}" y="${12 - a}" width="1" height="${a * 2}"/>`; } return `<svg viewBox="0 0 800 24" preserveAspectRatio="none">${d}</svg>`; };
    const root = h(`<div class="mk plq">
      <div class="plq-top"><span class="plq-logo">▶</span><b>VBS<i>.</i><span>PLAYER</span></b><span class="plq-show">Gala Lyon 2026 ▾</span><em>1080p25</em><span class="pcx-sp"></span><span class="plq-g">● TIMELINE</span><span class="plq-g">● API</span><span>▣ Direct</span><span>Zones</span><span>◑</span><span class="plq-ok">● ${L('SYSTEM OK', 'SYSTÈME OK')}</span><span>🔔</span><span>⚙</span><span>${doc.lang === 'fr' ? 'FR' : 'EN'}</span><b class="plq-clk">00:00:00</b></div>
      <div class="plq-tr">
        <div class="plq-go"><b>GO</b><small class="plq-gos"></small></div><div class="plq-cut">CUT</div>
        <div class="plq-air"><div class="plq-l1"><span class="plq-tag r">${L('ON AIR', 'ANTENNE')}</span><span class="plq-id plq-an"></span><b class="plq-at"></b></div><div class="plq-l2"><b class="plq-rem"></b><span class="plq-pos"></span><span>${L('then stop · hold', 'puis stop · image')}</span></div><i class="plq-prog"><i></i></i></div>
        <div class="plq-pp">⏸ ■</div>
        <div class="plq-sb"><div class="plq-l1"><span class="plq-tag g">STANDBY</span><span class="plq-id plq-sn"></span><b class="plq-st2"></b></div><div class="plq-l2"><b class="plq-sd"></b><span class="plq-ready">${L('Ready', 'Prête')}</span></div><small class="plq-blk"></small></div>
        <div class="plq-opts"><small>TRANSITION</small><div class="plq-seg"><span class="on">MIX</span><span>FADE</span></div><span class="plq-k">− 0,5 s +</span><small>${L('OUTPUT SAFETY', 'SÉCURITÉ SORTIE')}</small><div class="plq-btns"><span>${L('MUTE', 'MUET')}</span><span>${L('BLACK', 'NOIR')}</span><span>${L('TEST', 'MIRE')}</span><span class="g">${L('OUTPUT ON', 'SORTIE ON')}</span></div></div>
        <div class="plq-mode"><span>${L('EDIT', 'ÉDITION')}</span><span class="on">🔒 ${L('LIVE', 'DIRECT')}</span></div></div>
      <div class="plq-body">
        <div class="plq-p plq-lib"><div class="plq-tabs"><b>${L('Library', 'Librairie')}</b><span>Playlists</span></div>
          <div class="plq-row"><small class="plq-cap">${L('MEDIA', 'MÉDIAS')} 12</small><span class="plq-sp"></span><span class="plq-b">+ ${L('Slideshow', 'Diaporama')}</span><span class="plq-b">+ Composition</span></div><div class="plq-row"><span class="plq-sp"></span><span class="plq-b">+ NDI</span><span class="plq-b w">${L('Import…', 'Importer…')}</span></div>
          <div class="plq-search">${L('Search media…', 'Rechercher un média…')}</div>
          <div class="plq-f"><span class="on">${L('All', 'Tous')}</span><span>${L('Video', 'Vidéo')}</span><span>Image</span><span>${L('Virtual', 'Virtuels')}</span><span>${L('Unused', 'Inutilisés')}</span></div>
          <div class="plq-f"><span class="on">${L('All states', 'Tous états')}</span><span>${L('Ready', 'Prêt')}</span><span>${L('To optimise', 'À optimiser')}</span><span>${L('Missing', 'Manquant')}</span></div>
          <div class="plq-row"><small>12 ${L('media', 'médias')} · 05:42</small><span class="plq-sp"></span><span class="plq-f2"><b>${L('List', 'Liste')}</b><span>${L('Grid', 'Grille')}</span></span></div>
          ${MED.map((m, k) => `<div class="plq-med"><i style="${th(k)}"></i><div><b>${m[0]}</b><small${m[2] ? ' class="o"' : ''}>${m[1]}</small></div><span>+</span></div>`).join('')}</div>
        <div class="plq-p plq-run"><div class="plq-tabs"><b>${L('Running order', 'Conduite')}</b></div>
          <div class="plq-row"><small>${L('Local playlists', 'Playlists locales')} › <b>${L('Running order', 'Conduite')}</b> ▾</small><span class="plq-sp"></span><small>${L('Linear running order · 7 cues · 05:01', 'Conduite linéaire · 7 cues · 05:01')}</small></div>
          <div class="plq-row plq-pin"><small>${L('PINNED', 'ÉPINGLÉES')}</small><span class="on">${L('Running order', 'Conduite')}</span><span>Jingles</span><span>${L('Holding', 'Attente')}</span><span class="plq-sp"></span><small><i class="r">●</i> ${L('On air', 'Antenne')}</small><small>${L('Auto-follow', 'Enchaînement auto')} <i class="tg"></i></small><small>${L('Follow', 'Suivre')} <i class="tg on"></i></small></div>
          <div class="plq-th"><span>N°</span><span>${L('STATE', 'ÉTAT')}</span><span>CUE</span><span>${L('END', 'FIN')}</span><span>${L('DURATION', 'DURÉE')}</span><span>${L('LEFT', 'RESTANT')}</span></div>
          ${CUES.slice(0, 3).map(cueRow).join('')}
          <div class="plq-group"><span>⌄</span><span>●</span><b>NEXT</b><small>${L('GROUP', 'GROUPE')}</small><span>${L('Awards', 'Remise des prix')}</span><span class="plq-chip">2 cues</span><span class="plq-sp"></span><small>${L('END Auto', 'FIN Auto')} ⌄</small></div>
          ${CUES.slice(3).map((c, j) => cueRow(c, j + 3)).join('')}</div>
        <div class="plq-p plq-insp"><div class="plq-tabs"><b>${L('Inspector', 'Inspecteur')}</b><span>Presets</span><span>Graphics</span><span>${L('Schedules', 'Horaires')}</span></div>
          <div class="plq-tabs sm"><b>${L('Playback', 'Lecture')}</b><span>Audio</span><span>${L('Geometry', 'Géométrie')}</span><span>${L('Overlay', 'Habillage')}</span><span>${L('File', 'Fichier')}</span></div>
          <div class="plq-lock">● ${L('Editing locked during the show — unlock at the top to change.', 'Édition verrouillée pendant le direct — déverrouille en haut pour modifier.')}</div>
          <small class="plq-cap">${L('SELECTED CUE', 'CUE SÉLECTIONNÉE')}</small><b class="plq-sel"></b><small class="plq-mono plq-self"></small>
          <small class="plq-cap">${L('AT THE END OF THE MEDIA', 'À LA FIN DU MÉDIA')}</small><div class="plq-f dim"><span class="on">Image</span><span>${L('Black', 'Noir')}</span><span>${L('Loop', 'Boucle')}</span><span>${L('Follow', 'Enchaîne')}</span></div>
          <div class="plq-kv"><small>${L('START', 'DÉPART')}</small><span class="plq-in">${L('Media start (IN)', 'Début du média (IN)')}</span></div>
          <div class="plq-kv"><small>IN</small><span class="plq-in plq-mono">00:00.00</span></div><div class="plq-kv"><small>OUT</small><span class="plq-in plq-mono plq-out">02:10.00</span></div>
          <small class="plq-cap">NOTES</small><div class="plq-notes">${L('Free text: instructions, cue, stage contact…', 'Texte libre : consignes, top, contact plateau…')}</div><small class="plq-cap">ACTIONS</small></div>
        <div class="plq-mons">
          <div class="plq-p plq-pgm"><div class="plq-mh"><span class="plq-tag r">PGM</span><span class="plq-id plq-pn"></span><b class="plq-pt"></b></div><div class="plq-screen"><div class="plq-img a"></div><div class="plq-img b"></div><i class="plq-vu"><i></i><i></i></i></div><div class="plq-row"><small class="plq-mono plq-ppos"></small><span class="plq-sp"></span><small class="plq-pblk"></small></div><i class="plq-prog"><i class="plq-pprog"></i></i></div>
          <div class="plq-p plq-sbc"><div class="plq-mh"><span class="plq-tag g">STANDBY</span><span class="plq-id plq-sbn"></span><span class="plq-sp"></span><small>${L('Running order', 'Conduite')}</small></div><div class="plq-sbr"><div class="plq-sbi"></div><div><b class="plq-sbt"></b><small class="g">${L('Analysed · preloaded · ready', 'Analysée · préchargée · prête')}</small><small class="plq-sbd"></small></div><span class="plq-b">${L('Clear', 'Vider')}</span></div></div>
          <div class="plq-p plq-pvw"><div class="plq-mh"><span class="plq-tag w">PVW</span><b>03_VT_BILAN_2026_v2</b><span class="plq-sp"></span><b class="plq-mono">02:10</b></div><div class="plq-screen sm" style="background:url(${PL_ASSET}ocean.jpg) center/cover"></div>
            <div class="plq-ctl">${['▶', '■', '⇤IN', '-10', '-1', '+1', '+10', 'OUT⇥'].map((x) => `<span>${x}</span>`).join('')}</div><div class="plq-ctl">${['IN ← PVW', 'OUT ← PVW', 'ONCE', L('Clear', 'Vider'), L('PVW SOUND OFF', 'SON PVW COUPÉ'), L('PVW OUT', 'SORTIE PVW')].map((x) => `<span>${x}</span>`).join('')}</div></div>
        </div>
        <div class="plq-p plq-wave"><div class="plq-tabs"><b>${L('Waveform', 'Forme d’onde')}</b></div><div class="plq-wv"><span class="plq-f"><span class="on">PVW</span><span>PGM</span></span><div class="plq-wf">${wave()}<span class="plq-mk" style="left:30%">${L('Figures', 'Chiffres')}</span><span class="plq-mk" style="left:74%">Conclusion</span><i class="plq-wph"></i></div><small class="plq-mono plq-wt"></small></div></div>
      </div></div>`);
    el.appendChild(root);
    const q = (s) => root.querySelector(s);
    const rows = [...root.querySelectorAll('.plq-cue')], ia = q('.plq-img.a'), ib = q('.plq-img.b'), go = q('.plq-go');
    ia.style.backgroundImage = `url(${PL_ASSET}mountain.jpg)`; ib.style.backgroundImage = `url(${PL_ASSET}ocean.jpg)`;
    // two states: A02 on air (A03 in STANDBY), then GO → A03 on air (A04 in STANDBY)
    const ST = [{ air: 1, dur: 95, from: 60 }, { air: 2, dur: 130, from: 130 }];
    const ON = 7; let cur = -1;
    const mm = (s) => pad(Math.floor(s / 60)) + ':' + pad(s % 60);
    return (t) => {
      const si = Math.floor(t / ON) % 2, k = t % ON, s = ST[si], A = CUES[s.air], S = CUES[s.air + 1];
      if (si !== cur) {
        cur = si;
        ia.classList.toggle('on', si === 0); ib.classList.toggle('on', si === 1);
        rows.forEach((r, j) => {
          const stt = j < s.air ? ['played', L('PLAYED', 'JOUÉE')] : j === s.air ? ['air', L('ON AIR', 'ANTENNE')] : j === s.air + 1 ? ['sb', 'STANDBY'] : ['wait', L('WAITING', 'EN ATTENTE')];
          r.classList.remove('played', 'air', 'sb', 'wait'); r.classList.add(stt[0]); r.querySelector('.plq-st b').textContent = stt[1];
          r.querySelector('.plq-left').textContent = j === s.air + 1 ? L('READY', 'PRÊTE') : '';
        });
        q('.plq-an').textContent = A[0]; q('.plq-at').textContent = A[1]; q('.plq-pn').textContent = A[0]; q('.plq-pt').textContent = A[1];
        q('.plq-sn').textContent = S[0]; q('.plq-st2').textContent = S[1]; q('.plq-sd').textContent = S[3];
        q('.plq-sbn').textContent = S[0]; q('.plq-sbt').textContent = S[1]; q('.plq-sbd').textContent = S[3] + ' · ' + S[2] + ' · Stop · image';
        q('.plq-sbi').style.cssText = si === 0 ? `background:url(${PL_ASSET}ocean.jpg) center/cover` : `background-image:url(${PL_ASSET}thumbs.jpg);background-size:${12 * 100}% 100%;background-position:${3 / 11 * 100}% 0`;
        q('.plq-gos').textContent = S[0] + ' · MIX 0,5 s';
        q('.plq-sel').textContent = S[0] + ' · ' + S[1]; q('.plq-self').textContent = S[1] + '.mp4 · ' + S[2] + ' · 1080p25'; q('.plq-out').textContent = S[3] + '.00';
      }
      const rem = Math.max(0, s.from - Math.floor(k)), pos = s.dur - rem;
      q('.plq-rem').textContent = '-' + mm(rem); q('.plq-pos').textContent = mm(pos) + ' / ' + mm(s.dur);
      q('.plq-prog>i').style.width = q('.plq-pprog').style.width = (pos / s.dur * 100) + '%';
      q('.plq-blk').textContent = q('.plq-pblk').textContent = L('Block ends in ', 'Fin du bloc dans ') + mm(rem);
      q('.plq-ppos').textContent = mm(pos) + ' / ' + mm(s.dur);
      const ar = rows[s.air].querySelector('.plq-left'); ar.textContent = '-' + mm(rem);
      q('.plq-wph').style.left = (pos / s.dur * 100) + '%'; q('.plq-wt').textContent = mm(pos);
      go.classList.toggle('hit', k > ON - 0.35);
      const lv = 0.55 + 0.35 * Math.abs(Math.sin(t * 5.3)), rv = 0.5 + 0.38 * Math.abs(Math.sin(t * 4.1 + 1));
      const vu = root.querySelectorAll('.plq-vu>i'); vu[0].style.height = lv * 100 + '%'; vu[1].style.height = rv * 100 + '%';
      const d = new Date(); q('.plq-clk').textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    };
  };

  const MOCKS = { timer: mkTimer, powercue: mkPowerCue, timeline: mkTimeline, p2p: mkP2P, player: mkPlayer };
  const mounted = [];
  for (const el of document.querySelectorAll('.mock[data-mock]')) {
    const mk = MOCKS[el.dataset.mock]; if (!mk) continue;
    const m = { el, mk, tick: mk(el) }; mounted.push(m);
    const off = Math.random() * 20;
    addAnim(el, (t) => m.tick(t + off));
  }
  // the app mock-ups speak the page language: rebuild them when it changes
  relang = () => { for (const m of mounted) { m.el.textContent = ''; m.tick = m.mk(m.el); m.tick(3, 0); } };
  // home hero: one monitor cycling through the four apps
  const reel = document.querySelector('.reel');
  if (reel) {
    const its = reel.querySelectorAll('.reel-it'), tabs = reel.querySelectorAll('.reel-nav span');
    let cur = 0, timer = null;
    const show = (i) => { cur = i; its.forEach((e, j) => e.classList.toggle('on', j === i)); tabs.forEach((e, j) => e.classList.toggle('on', j === i)); };
    const auto = () => { clearInterval(timer); if (!RM) timer = setInterval(() => show((cur + 1) % its.length), 7000); };
    tabs.forEach((e, j) => e.addEventListener('click', () => { show(j); auto(); }));
    auto();
  }
  if (RM) addEventListener('resize', () => { for (const a of anims) a.tick(3, 0); });
})();
