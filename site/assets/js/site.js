/* Atlas Fliesen GmbH · site.js (vanilla, no build step) */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const smoothstep = (p, e0, e1) => { const t = clamp((p - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
  const RM = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Nav ---------- */
  const nav = $('.nav');
  const menuBtn = $('.menu-btn');
  const heroEl = $('.hero');
  function navState() {
    const threshold = heroEl && heroEl.offsetParent !== null ? heroEl.offsetHeight - innerHeight * 1.05 : innerHeight * 0.6;
    const solid = !document.body.classList.contains('page-legal') ? scrollY > threshold : true;
    nav.classList.toggle('solid', solid);
  }
  if (nav) {
    addEventListener('scroll', navState, { passive: true });
    addEventListener('resize', navState);
    navState();
    menuBtn && menuBtn.addEventListener('click', () => {
      const open = !nav.classList.contains('open');
      nav.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    $$('.nav ul a').forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('open'); menuBtn && menuBtn.setAttribute('aria-expanded', 'false');
    }));
  }

  /* ---------- Pause animations when tab hidden ---------- */
  document.addEventListener('visibilitychange', () => document.body.classList.toggle('paused', document.hidden));

  /* ---------- Reveal entrances ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      const el = e.target;
      if (e.isIntersecting) {
        if (!el.classList.contains('in')) {
          el.classList.add('in');
          setTimeout(() => el.classList.add('done'), 1400);
          if (el.dataset.count) runCounters(el);
        }
        el.classList.remove('offscreen');
      } else if (el.classList.contains('in')) {
        el.classList.add('offscreen');
      }
    });
  }, { threshold: 0.18 });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- Counter ---------- */
  function runCounters(scope) {
    $$('[data-to]', scope).forEach(el => {
      const to = Number(el.dataset.to);
      const prefix = el.dataset.prefix || '';
      if (RM.matches) { el.textContent = prefix + to; return; }
      const t0 = performance.now(), dur = 1600;
      let last = '';
      const step = now => {
        const p = clamp((now - t0) / dur, 0, 1);
        const e = 1 - Math.pow(1 - p, 3);
        const txt = prefix + Math.round(to * e);
        if (txt !== last) { el.textContent = txt; last = txt; }
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /* ---------- Fugenraster lines (services) ---------- */
  const gl = $('.grid-lines');
  if (gl) {
    const NS = 'http://www.w3.org/2000/svg';
    const add = (x1, y1, x2, y2) => {
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2);
      l.setAttribute('pathLength', '1');
      gl.appendChild(l);
    };
    for (let i = 1; i < 8; i++) add(i * 12.5, 0, i * 12.5, 100);
    for (let j = 1; j < 6; j++) add(0, j * 16.66, 100, j * 16.66);
    $$('line', gl).forEach((l, i) => { l.style.transitionDelay = (i * 0.07) + 's'; });
  }

  /* ---------- Pattern lab (interactive moment) ---------- */
  const floor = $('.floor');
  if (floor) {
    const N = 72;
    const tiles = [];
    for (let i = 0; i < N; i++) { const t = document.createElement('i'); t.className = 'tile'; floor.appendChild(t); tiles.push(t); }
    const label = $('.floor .label');
    const note = $('.lab .note');
    const notes = {
      kreuz: 'Kreuzfuge: Alle Fugen laufen durch. Ruhig und modern, verlangt aber höchste Genauigkeit, weil jede Abweichung sofort sichtbar ist.',
      halb: 'Halbverband: Jede Reihe um eine halbe Fliese versetzt. Klassisch und lebendig, ideal für Wand und Boden.',
      drittel: 'Drittelverband: Versatz um ein Drittel. Bei großformatigen Fliesen die sichere Wahl, weil sie Unebenheiten der Platten ausgleicht.',
      fisch: 'Fischgrät: Platten im 90°-Winkel zueinander. Ein Blickfang für Wohnbereich und Bad, bei dem jeder Schnitt sitzen muss.'
    };
    function layout(mode) {
      const W = floor.clientWidth, H = floor.clientHeight, g = Math.max(2, W / 260);
      if (mode === 'fisch') {
        // 2:1 herringbone: diagonal strips of H/V pairs, strips repeat by (2u,-2u)
        const u = W / 8;
        let k = 0;
        const place = (x, y, w, h) => {
          if (k >= N || x > W || y > H || x + w < 0 || y + h < 0) return;
          const t = tiles[k++];
          t.style.width = (w - g) + 'px'; t.style.height = (h - g) + 'px';
          t.style.transform = `translate(${x}px,${y}px)`; t.style.opacity = '1';
        };
        for (let s = -6; s <= 6; s++) {
          for (let i = -12; i <= 12; i++) {
            const x = (i + 2 * s) * u, y = (i - 2 * s) * u;
            place(x, y, 2 * u, u);
            place(x, y + u, u, 2 * u);
          }
        }
        while (k < N) { tiles[k].style.opacity = '0'; k++; }
      } else {
        const cols = 4, tw = W / cols, th = mode === 'kreuz' ? tw : tw / 2;
        const shift = mode === 'halb' ? 0.5 : mode === 'drittel' ? 1 / 3 : 0;
        let k = 0;
        for (let r = 0; k < N; r++) {
          const off = ((r * shift) % 1) * tw;
          for (let c = -1; c < cols && k < N; c++) {
            const t = tiles[k++];
            t.style.width = (tw - g) + 'px'; t.style.height = (th - g) + 'px';
            const y = r * th;
            t.style.transform = `translate(${c * tw + off}px,${y}px)`; t.style.opacity = y > H + th ? '0' : '1';
          }
        }
      }
      if (label) label.textContent = { kreuz: 'KREUZFUGE', halb: 'HALBVERBAND', drittel: 'DRITTELVERBAND', fisch: 'FISCHGRÄT' }[mode];
      if (note) note.textContent = notes[mode];
    }
    let current = 'drittel';
    $$('.chip-btn').forEach(b => b.addEventListener('click', () => {
      current = b.dataset.mode;
      $$('.chip-btn').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      layout(current);
    }));
    layout(current);
    new ResizeObserver(() => layout(current)).observe(floor);
  }

  /* ---------- Contact form ---------- */
  const form = $('form.inq');
  if (form) {
    const status = $('.form-status', form);
    const btn = $('button[type=submit]', form);
    const msgs = {
      name: 'Bitte geben Sie Ihren Namen an.',
      email: 'Bitte geben Sie eine gültige E-Mail-Adresse an.',
      message: 'Bitte beschreiben Sie kurz Ihr Vorhaben.',
      consent: 'Bitte stimmen Sie der Verarbeitung Ihrer Daten zu.'
    };
    function check(el) {
      const wrap = el.closest('.field, .consent');
      const ok = el.checkValidity();
      if (wrap) {
        if (ok) wrap.removeAttribute('data-invalid'); else wrap.setAttribute('data-invalid', '');
        const err = $('.err', wrap);
        if (err) err.textContent = ok ? '' : (msgs[el.name] || 'Bitte prüfen Sie dieses Feld.');
      }
      el.setAttribute('aria-invalid', String(!ok));
      return ok;
    }
    $$('input, textarea, select', form).forEach(el => {
      if (el.closest('.hp')) return;
      el.addEventListener('blur', () => { if (el.value || el.type === 'checkbox') check(el); });
      el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') check(el); });
    });
    form.addEventListener('submit', async ev => {
      ev.preventDefault();
      const fields = $$('[required]', form);
      const bad = fields.filter(el => !check(el));
      if (bad.length) { bad[0].focus(); status.className = 'form-status bad'; status.textContent = 'Bitte prüfen Sie die markierten Felder.'; return; }
      const data = new FormData(form);
      if (data.get('botcheck')) return; // honeypot hit: silently drop
      const key = form.dataset.key || '';
      const name = data.get('name'), email = data.get('email');
      const subject = `Anfrage über atlasfliesen.de von ${name}`;
      // Not connected yet: open the visitor's mail app so no request gets lost.
      if (!key || key.startsWith('TODO')) {
        const body = `Name: ${name}\nE-Mail: ${email}\nTelefon: ${data.get('phone') || '-'}\nOrt: ${data.get('place') || '-'}\nBereich: ${data.get('area') || '-'}\n\n${data.get('message')}`;
        location.href = `mailto:info@atlasfliesen.de?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        status.className = 'form-status ok';
        status.textContent = 'Ihr E-Mail-Programm öffnet sich mit Ihrer Anfrage. Bitte dort auf Senden klicken.';
        return;
      }
      btn.disabled = true; status.className = 'form-status'; status.textContent = 'Wird gesendet …';
      const payload = {
        access_key: key, subject, from_name: 'Website atlasfliesen.de', replyto: email,
        name, email, telefon: data.get('phone') || '', ort: data.get('place') || '', bereich: data.get('area') || '',
        nachricht: data.get('message'), einwilligung: 'ja', botcheck: ''
      };
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload)
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.success === false) throw new Error(json.message || res.status);
        form.innerHTML = '<div class="success" role="status" tabindex="-1"><h3>Danke für Ihre Anfrage.</h3><p>Sie ist bei uns angekommen. Wir melden uns persönlich bei Ihnen.</p></div>';
        $('.success', form).focus();
      } catch (e) {
        btn.disabled = false;
        status.className = 'form-status bad';
        status.innerHTML = 'Das hat leider nicht geklappt. Bitte schreiben Sie uns direkt an <a href="mailto:info@atlasfliesen.de">info@atlasfliesen.de</a> oder rufen Sie an: <a href="tel:+491737973342">0173 79 73 342</a>.';
      }
    });
  }

  /* ================= Scroll-scrubbed hero ================= */
  const stage = $('.stage');
  if (!stage) return;
  const video = $('video', stage);
  const ring = $('.ring', stage);
  const posterLayer = $('.poster', stage);
  // portrait screens get a portrait crop of the same footage
  const PORTRAIT = matchMedia('(orientation: portrait)').matches && !!stage.dataset.videoMobile;
  const VIDEO_URL = PORTRAIT ? stage.dataset.videoMobile : stage.dataset.video;
  const POSTER_URL = PORTRAIT ? stage.dataset.posterMobile : stage.dataset.poster;
  const VIDEO_BYTES = Number(PORTRAIT ? stage.dataset.bytesMobile : stage.dataset.bytes) || 8000000;
  const bands = $$('.band', stage).map(el => {
    const [a, b] = el.dataset.range.split(',').map(Number);
    return { el, a, b, ramp: Number(el.dataset.ramp) || 0, first: el.dataset.first === '1', last: el.dataset.last === '1', op: -1, k: -1 };
  });

  // Split text into words/chars once, with a seeded RNG
  function rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
  $$('[data-split]', stage).forEach((el, n) => {
    const r = rng(1234 + n * 77);
    const text = el.textContent.trim();
    const sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = text;
    const vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
    const words = text.split(/\s+/);
    const offset = Number(el.dataset.split) || 0;
    words.forEach((w, i) => {
      const ws = document.createElement('span'); ws.className = 'w';
      ws.style.setProperty('--th', ((offset + (i / words.length) * 0.45 + r() * 0.05) * 0.7).toFixed(3)); // scaled so every word lands by k=1
      ws.textContent = w;
      vis.appendChild(ws);
      if (i < words.length - 1) vis.appendChild(document.createTextNode(' '));
    });
    el.textContent = ''; el.append(sr, vis);
  });

  let heroOnScreen = true;
  new IntersectionObserver(es => es.forEach(e => { heroOnScreen = e.isIntersecting; if (heroOnScreen) onScroll(); })).observe(heroEl);

  function heroProgress() {
    const r = heroEl.getBoundingClientRect();
    const range = heroEl.offsetHeight - innerHeight;
    return clamp(-r.top / range, 0, 1);
  }

  // load ramp for band one
  let loadK = 0; const loadStart = performance.now();
  function loadTick(now) {
    loadK = clamp((now - loadStart - 250) / 1300, 0, 1);
    loadK = 1 - Math.pow(1 - loadK, 3);
    updateCaptions(shown);
    if (loadK < 1) requestAnimationFrame(loadTick);
  }

  function updateCaptions(p) {
    for (const b of bands) {
      const f = Math.min(0.02, (b.b - b.a) / 3);
      const inE = b.first ? 1 : smoothstep(p, b.a, b.a + f);
      const outE = b.last ? 0 : smoothstep(p, b.b - f, b.b);
      let op = inE * (1 - outE);
      let k = clamp((p - b.a) / (b.ramp || Math.min(0.025, (b.b - b.a) * 0.35)), 0, 1);
      if (b.first) { k = Math.max(k, loadK); op *= Math.min(1, loadK * 1.6); }
      if (Math.abs(op - b.op) > 0.004) { b.el.style.opacity = op.toFixed(3); b.el.style.visibility = op < 0.01 ? 'hidden' : 'visible'; b.op = op; }
      if (Math.abs(k - b.k) > 0.008 || (k === 1 && b.k !== 1)) { b.el.style.setProperty('--k', k.toFixed(3)); b.k = k; }
    }
    const past = p > 0.04;
    if (past !== lastPast) { heroEl.classList.toggle('past-start', past); lastPast = past; }
  }
  let lastPast = null;

  // seek gating
  let seekBusy = false, pendingTime = null;
  function requestSeek(t) {
    if (!video.duration || !isFinite(video.duration)) return;
    t = clamp(t, 0, video.duration - 0.04);
    if (seekBusy) { pendingTime = t; return; }
    if (Math.abs(video.currentTime - t) < 0.001) return;
    seekBusy = true; video.currentTime = t;
  }
  video.addEventListener('seeked', () => {
    seekBusy = false;
    if (pendingTime !== null) { const t = pendingTime; pendingTime = null; requestSeek(t); }
  });
  video.addEventListener('error', () => { seekBusy = false; pendingTime = null; failVideo(); });

  // lerp loop
  let target = 0, shown = 0, rafId = null, lastTick = 0;
  function tick(now) {
    const dt = Math.min(100, now - (lastTick || now)); lastTick = now;
    const k = 0.14;
    shown += (target - shown) * (1 - Math.pow(1 - k, dt / 16.667));
    if (Math.abs(target - shown) < 0.0005) { shown = target; rafId = null; lastTick = 0; }
    else rafId = requestAnimationFrame(tick);
    requestSeek(shown * (video.duration || 0));
    updateCaptions(shown);
  }
  function onScroll() {
    target = heroProgress();
    if (rafId === null && heroOnScreen && scrubOn) rafId = requestAnimationFrame(tick);
  }

  // loader
  let inited = false, started = false;
  function initHeroOnce() {
    if (inited) return; inited = true;
    posterLayer.style.backgroundImage = `url('${POSTER_URL}')`;
    const img = new Image();
    img.onload = startBlobFetch; img.onerror = startBlobFetch; img.src = POSTER_URL;
    setTimeout(startBlobFetch, 4000);
    requestAnimationFrame(loadTick);
  }
  function startBlobFetch() { if (started) return; started = true; loadHeroBlob().catch(failVideo); }
  async function loadHeroBlob() {
    if (!window.fetch || !window.ReadableStream || location.protocol === 'file:') throw new Error('no fetch');
    const ctrl = new AbortController();
    let watchdog = setTimeout(() => ctrl.abort(), 20000);
    const res = await fetch(VIDEO_URL, { priority: 'low', signal: ctrl.signal });
    if (!res.ok) throw new Error(res.status);
    const total = Number(res.headers.get('Content-Length')) || VIDEO_BYTES;
    const reader = res.body.getReader();
    const chunks = []; let got = 0, lastRing = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      clearTimeout(watchdog); watchdog = setTimeout(() => ctrl.abort(), 20000);
      chunks.push(value); got += value.length;
      const frac = Math.min(1, got / total), now = performance.now();
      if (now - lastRing > 100 || frac === 1) { lastRing = now; ring.style.setProperty('--ld', Math.round(126 * (1 - frac))); }
    }
    clearTimeout(watchdog);
    ring.style.setProperty('--ld', 0);
    video.src = URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' }));
    video.load();
    video.addEventListener('canplay', () => {
      requestSeek(heroProgress() * video.duration);
      stage.classList.add('video-ready');
    }, { once: true });
  }
  function failVideo() {
    stage.classList.add('video-failed');
    if (ring) ring.style.opacity = '0';
  }

  // static-hero gates, live (must match CSS exactly)
  const GATES = [
    '(orientation: landscape) and (pointer: coarse) and (max-height: 560px)',
    '(prefers-reduced-motion: reduce)'
  ];
  let scrubOn = false;
  function enableScrub() {
    if (scrubOn) return; scrubOn = true;
    initHeroOnce();
    addEventListener('scroll', onScroll, { passive: true });
    bands.forEach(b => { b.op = -1; b.k = -1; });
    unpinFinalStates();
    shown = target = heroProgress();
    updateCaptions(shown);
    onScroll();
  }
  function disableScrub() {
    if (!scrubOn) return; scrubOn = false;
    removeEventListener('scroll', onScroll);
    if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
  }
  function applyHeroMode() { if (GATES.some(q => matchMedia(q).matches)) disableScrub(); else enableScrub(); }
  const MQLS = GATES.map(q => matchMedia(q));
  MQLS.forEach(m => m.addEventListener('change', applyHeroMode));

  function pinToFinalStates() { document.body.classList.add('rm'); }
  function unpinFinalStates() { document.body.classList.remove('rm'); }
  RM.addEventListener('change', e => { if (e.matches) pinToFinalStates(); else applyHeroMode(); });
  if (RM.matches) pinToFinalStates();
  addEventListener('resize', () => { if (scrubOn) onScroll(); });
  applyHeroMode();
})();

/* ---------- Gallery lightbox ---------- */
(() => {
  const dlg = document.getElementById('lightbox');
  const figs = [...document.querySelectorAll('.gallery figure')];
  if (!dlg || !figs.length || typeof dlg.showModal !== 'function') return;
  const img = dlg.querySelector('img'), cap = dlg.querySelector('figcaption'), count = dlg.querySelector('.lb-count');
  let i = 0, opener = null;
  function show(n) {
    i = (n + figs.length) % figs.length;
    const src = figs[i].querySelector('img');
    img.classList.add('swap');
    const next = new Image();
    next.onload = next.onerror = () => { img.src = src.currentSrc || src.src; img.alt = src.alt; img.classList.remove('swap'); };
    next.src = src.currentSrc || src.src;
    cap.textContent = figs[i].querySelector('figcaption')?.textContent || '';
    count.textContent = `${i + 1} / ${figs.length}`;
  }
  function open(n, from) {
    opener = from; show(n); dlg.showModal();
    document.documentElement.style.overflow = 'hidden';
  }
  dlg.addEventListener('close', () => { document.documentElement.style.overflow = ''; if (opener) opener.focus({ preventScroll: true }); });
  figs.forEach((f, n) => {
    const cap = f.querySelector('figcaption')?.textContent || 'Projektfoto';
    f.tabIndex = 0; f.setAttribute('role', 'button'); f.setAttribute('aria-label', `${cap}, vergrößern`);
    f.addEventListener('click', () => open(n, f));
    f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(n, f); } });
  });
  dlg.querySelector('.lb-close').addEventListener('click', () => dlg.close());
  dlg.querySelector('.lb-prev').addEventListener('click', () => show(i - 1));
  dlg.querySelector('.lb-next').addEventListener('click', () => show(i + 1));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  document.addEventListener('keydown', e => {
    if (!dlg.open) return;
    if (e.key === 'Escape') { e.preventDefault(); dlg.close(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1); }
  });
  let sx = null, sy = 0;
  dlg.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  dlg.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(dx < 0 ? i + 1 : i - 1);
  }, { passive: true });
})();

/* ---------- Privacy notice (no cookies, no tracking; only remembers "OK" locally) ---------- */
(() => {
  const KEY = 'af-notice-ok';
  try { if (localStorage.getItem(KEY)) return; } catch (e) { /* storage blocked: show every time */ }
  const bar = document.createElement('div');
  bar.className = 'notice';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Hinweis zum Datenschutz');
  bar.innerHTML = '<p>Diese Website verwendet keine Cookies und kein Tracking. Mehr dazu in unserer <a href="datenschutz.html">Datenschutzerklärung</a>.</p><button type="button" class="btn btn-primary">OK</button>';
  bar.querySelector('button').addEventListener('click', () => {
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    bar.classList.remove('show');
    setTimeout(() => bar.remove(), 400);
  });
  document.body.appendChild(bar);
  setTimeout(() => bar.classList.add('show'), 1200);
})();
