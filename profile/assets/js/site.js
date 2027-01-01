/* The page works without this file. It adds the menu, the hero sequence,
   links that open a case study, and the copy button. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* ---- Menu on small screens ---- */
  const nav = $('#nav');
  const menu = $('.menu-btn');
  if (nav && menu) {
    menu.hidden = false;
    const setMenu = (open) => {
      nav.classList.toggle('open', open);
      menu.setAttribute('aria-expanded', String(open));
      menu.textContent = open ? 'Close' : 'Menu';
    };
    menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
    });
  }

  /* ---- Show which section is in view ---- */
  const links = new Map($$('#nav a[href^="#"]').map((a) => [a.hash.slice(1), a]));
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        const link = links.get(target.id);
        if (!link) continue;
        if (isIntersecting) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
    }, { rootMargin: '-45% 0px -54% 0px' });
    links.forEach((_, id) => { const el = document.getElementById(id); if (el) seen.observe(el); });
  }

  /* ---- A link to a case study opens it ---- */
  const openCase = (hash) => {
    if (!/^#[\w-]+$/.test(hash)) return;
    const el = document.getElementById(hash.slice(1));
    if (!(el instanceof HTMLDetailsElement)) return;
    el.open = true;
    // Wait for the previously open case to close, then line this one up.
    const line = () => el.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
    setTimeout(line, calm ? 0 : 430);
    // Late fonts or a slow close can nudge it under the header, so check once more.
    let moved = false; const mark = () => { moved = true; };
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((t) => addEventListener(t, mark, { passive: true, once: true }));
    Promise.resolve(document.fonts && document.fonts.ready).then(() => setTimeout(() => {
      if (!moved && el.open && Math.abs(el.getBoundingClientRect().top - 68) > 4) line();
    }, 1300));
  };
  addEventListener('hashchange', () => openCase(location.hash));
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.hash === location.hash) openCase(a.hash);
  });
  openCase(location.hash);

  /* ---- Copy email ---- */
  const status = $('#copy-status');
  $$('.copy').forEach((btn) => {
    if (!navigator.clipboard) return;
    btn.hidden = false;
    const label = btn.textContent;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = 'Copied';
        status.textContent = 'Email address copied';
      } catch {
        btn.textContent = 'Select and copy';
      }
      setTimeout(() => { btn.textContent = label; status.textContent = ''; }, 2200);
    });
  });

  /* ---- Drawings that need counting ---- */
  const NS = 'http://www.w3.org/2000/svg';
  const dots = $('.dots svg');
  if (dots) { // one dot is 10 people; the 20 gold dots stand for 200 incidents
    for (let i = 0; i < 500; i++) {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', 10 + (i % 25) * 15.8); c.setAttribute('cy', 10 + Math.floor(i / 25) * 18); c.setAttribute('r', 4.6);
      c.setAttribute('fill', (i * 137 + 11) % 500 < 20 ? '#ffdc5a' : '#7fb5a1');
      dots.append(c);
    }
    const note = document.createElementNS(NS, 'text');
    note.setAttribute('x', 5); note.setAttribute('y', 390); note.textContent = 'One dot is 10 people. Gold dots add up to 200 incidents.';
    dots.append(note);
  }
  const grid = $('.grid');
  if (grid) for (let i = 0; i < 48; i++) { const s = document.createElement('i'); s.style.setProperty('--n', i); grid.append(s); }

  /* ---- Hero: the resume being read ---- */
  const reader = $('#reader');
  if (!reader) return;
  const stage = $('.reader-stage', reader);
  const svg = $('.wires', reader);
  const rows = $$('.record div', reader);
  const pairs = rows.map((row) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svg.append(path);
    return { row, path, spot: $(`.sheet mark[data-f="${row.dataset.f}"]`, reader) };
  });

  const draw = () => {
    if (getComputedStyle(svg).display === 'none') return;
    const box = stage.getBoundingClientRect();
    const paper = $('.sheet', reader).getBoundingClientRect();
    for (const { row, path, spot } of pairs) {
      const lines = spot.getClientRects();
      const from = lines[0];
      const to = row.getBoundingClientRect();
      const x1 = from.right - box.left;
      const y1 = from.bottom - 1 - box.top; // run under the words, not through them
      const edge = paper.right - box.left;
      const x2 = to.left - box.left;
      const y2 = to.top + to.height / 2 - box.top;
      const mid = edge + (x2 - edge) / 2;
      path.setAttribute('d', `M${x1} ${y1}H${edge}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`);
      const len = Math.ceil(path.getTotalLength());
      path.style.setProperty('--len', len);
      path.style.strokeDasharray = len;
    }
  };
  draw();
  if (document.fonts) document.fonts.ready.then(draw);
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe(stage);

  const trace = (field) => {
    reader.classList.toggle('is-tracing', Boolean(field));
    for (const { row, path, spot } of pairs) {
      for (const el of [row, path, spot]) el.classList.toggle('on', row.dataset.f === field);
    }
  };
  for (const { row, spot } of pairs) {
    for (const el of [row, spot]) {
      el.addEventListener('pointerenter', () => trace(row.dataset.f));
      el.addEventListener('pointerleave', () => trace(null));
    }
  }

  if (!calm && !location.hash) {
    reader.classList.add('is-reading');
    pairs.forEach(({ row, path, spot }, i) => {
      setTimeout(() => {
        spot.classList.add('read');
        setTimeout(() => path.classList.add('read'), 160);
        setTimeout(() => row.classList.add('read'), 380);
      }, 350 + i * 260);
    });
    setTimeout(() => reader.classList.remove('is-reading'), 350 + pairs.length * 260 + 900);
  }
})();
