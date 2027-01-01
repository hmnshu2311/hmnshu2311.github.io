/* The bot reads the live page: every value it writes into the notes is the text
   of an element marked data-x in index.html. Change the page and its notes change too. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = $$('.card'); cards.forEach((c, i) => c.style.setProperty('--i', i));

  /* ---- Drawings that need counting ---- */
  const NS = 'http://www.w3.org/2000/svg', dots = $('.dots svg');
  for (let i = 0; i < 500; i++) { // 1 dot = 10 people; 20 of them = 200 incidents
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', 10 + (i % 25) * 15.8); c.setAttribute('cy', 10 + ((i / 25) | 0) * 18); c.setAttribute('r', 5);
    c.setAttribute('fill', (i * 137 + 11) % 500 < 20 ? '#ffd02e' : '#a48dff'); dots.append(c);
  }
  const note = document.createElementNS(NS, 'text'); note.setAttribute('x', 5); note.setAttribute('y', 390); note.textContent = 'One dot is 10 people. Yellow dots add up to 200 incidents.'; dots.append(note);
  const grid = $('.grid'); for (let i = 0; i < 48; i++) { const s = document.createElement('i'); s.style.setProperty('--n', i); grid.append(s); }
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('in', e.isIntersecting)), { threshold: .25 }); cards.forEach((c) => io.observe(c)); }

  /* ---- Bot ---- */
  const bot = $('#bot'), say = $('#say'), frame = $('#frame'), notes = $('#notes'), state = $('#state'), live = $('#live');
  const cells = $$('#fields > div'), ask = $('#ask'), run = $('#run'), after = $('#after'), skip = $('#skiprun');
  ask.hidden = false;
  const text = (sel) => { const t = $(sel).textContent.trim().replace(/\s+/g, ' '); return t[0].toUpperCase() + t.slice(1); };
  const plans = {
    // best evidence, also relevant, tools, credentials
    engineer: ['[data-x=invoices]', '[data-x=quotes]', '[data-x=invoices-tools]', '[data-x=master]'],
    platform: ['[data-x=ai]', '[data-x=pipeline]', '[data-x=ai-tools]', '[data-x=degree]'],
    specialist: ['[data-x=pipeline]', '[data-x=orders]', '[data-x=orders-tools]', '[data-x=agentic]'],
    lead: ['[data-x=py]', '[data-x=ai]', '[data-x=py-tools]', '[data-x=master]']
  };
  const steps = (role) => ['.name', '[data-x=now]', '[data-x=years]', ...plans[role]].map((sel, i) => ({ sel, cell: cells[i], line: ['Reading the name', 'Finding the current role', 'Checking experience', 'Looking for evidence', 'Finding more evidence', 'Reading the tools', 'Checking credentials'][i] }));
  // visit in page order so the bot doesn't zigzag
  const route = (role) => steps(role).map((s) => ({ ...s, y: docTop($(s.sel)) })).sort((a, b) => a.y - b.y);

  let token = 0, at = [0, 0], busy = false;
  const wait = (ms, my) => new Promise((ok, no) => setTimeout(() => (my === token ? ok() : no('stopped')), ms));
  const tween = (ms, my, fn) => new Promise((ok, no) => { const t0 = performance.now(); const f = (n) => { if (my !== token) return no('stopped'); const t = Math.min(1, (n - t0) / ms); fn(t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); t < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
  const put = (x, y) => { at = [x, y]; bot.style.transform = `translate(${x}px,${y}px)`; bot.classList.toggle('flip', x > innerWidth - 230); };
  // Stacked cards are sticky, so work out where they sit in the page, not on screen.
  const docTop = (el) => {
    const card = el.closest('.card'); if (!card) return el.getBoundingClientRect().top + scrollY;
    let y = $('.work .big').getBoundingClientRect().bottom + scrollY + parseFloat(getComputedStyle($('.work .big')).marginBottom);
    for (const c of cards) { if (c === card) break; y += c.offsetHeight + parseFloat(getComputedStyle(c).marginBottom); }
    return y + (el === card ? 0 : el.getBoundingClientRect().top - card.getBoundingClientRect().top);
  };
  const goTo = async (el, my) => {
    const card = el.closest('.card'), sticky = card && getComputedStyle(card).position === 'sticky', from = scrollY;
    const y = sticky ? docTop(card) - parseFloat(getComputedStyle(card).top) : docTop(el) - innerHeight * .27;
    const to = Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight)), d = Math.abs(to - from);
    if (d > 4) await tween(Math.min(1050, 380 + d * .16), my, (t) => scrollTo(0, from + (to - from) * t));
  };
  // Jump straight to a card. scrollIntoView can't do it, because a stuck card already looks in place.
  const land = (card) => { const cs = getComputedStyle(card); scrollTo(0, docTop(card) - (cs.position === 'sticky' ? parseFloat(cs.top) : 80)); };
  const box = (el, word) => { // the exact words if we're given some, otherwise the element
    if (word) { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const i = w.currentNode.data.indexOf(word); if (i > -1) { const r = document.createRange(); r.setStart(w.currentNode, i); r.setEnd(w.currentNode, i + word.length); return r.getBoundingClientRect(); } } }
    const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect();
  };
  const capture = async (el, my, word) => {
    const r = box(el, word), from = at.slice(), to = [Math.min(r.right - 14, innerWidth - 60), r.bottom - 8];
    await tween(420, my, (t) => put(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - Math.sin(t * Math.PI) * 34));
    frame.style.cssText = `transform:translate(${r.left - 9}px,${r.top - 6}px);width:${r.width + 18}px;height:${r.height + 12}px`; frame.classList.add('on');
  };
  const write = async (cell, value, my) => {
    const dd = $('dd', cell); cells.forEach((c) => c.classList.toggle('now', c === cell)); dd.classList.remove('got'); void dd.offsetWidth; dd.classList.add('got');
    await tween(Math.min(620, 160 + value.length * 7), my, (t) => { dd.textContent = value.slice(0, Math.ceil(value.length * t)) || value[0]; });
  };
  const summary = () => `Screening notes: ${$(`input[value=${current}]`).parentElement.textContent.trim()}\n` + cells.map((c) => `${$('dt', c).textContent}: ${$('dd', c).textContent}`).join('\n') + '\nEmail: himanshu13103432@gmail.com\nPortfolio: https://hmnshu2311.github.io';
  const finish = (role, secs) => {
    steps(role).forEach((s) => { $('dd', s.cell).textContent = text(s.sel); });
    document.documentElement.classList.remove('running'); busy = false; frame.classList.remove('on'); skip.hidden = true; after.hidden = false; run.disabled = false;
    state.textContent = secs ? `Filled in ${secs} seconds` : 'Filled in'; live.textContent = 'Screening notes are ready. ' + summary().replace(/\n/g, '. ');
  };
  // where the finished notes are visible: the top of the page, or the panel itself on a phone
  const home = () => (innerWidth < 960 ? notes.parentElement.offsetTop + run.closest('.pitch').offsetHeight - 20 : 0);
  const pick = () => $('input[name=role]:checked').value;
  let current = 'engineer', started = 0;
  const stop = () => { if (!busy) return; token++; bot.classList.remove('on'); finish(current); };

  const start = async () => {
    const my = ++token, role = current = pick(); busy = true; started = performance.now(); run.disabled = true; after.hidden = true; $$('dd', notes).forEach((d) => { d.textContent = ''; });
    if (calm) { finish(role); return; }
    const plan = route(role); state.textContent = 'Reading the page'; skip.hidden = false; live.textContent = 'The bot is reading the page.';
    notes.parentElement.style.minHeight = notes.parentElement.offsetHeight + 'px'; document.documentElement.classList.add('running');
    const r = run.getBoundingClientRect(); put(r.right - 40, r.bottom - 26); bot.classList.remove('quiet'); bot.classList.add('on');
    try {
      for (const s of plan) {
        const el = $(s.sel); say.textContent = s.line; frame.classList.remove('on');
        if (s.sel !== '.name') await goTo(el, my);
        await capture(el, my); await wait(170, my); await write(s.cell, text(s.sel), my); await wait(520, my);
      }
      say.textContent = 'Done'; frame.classList.remove('on'); await wait(350, my);
      const y = scrollY, end = home(); await tween(900, my, (t) => scrollTo(0, y + (end - y) * t));
      finish(role, Math.round((performance.now() - started) / 1000)); rest(); $('#copy').focus({ preventScroll: true });
    } catch (e) { if (e !== 'stopped') { finish(role); throw e; } }
  };
  run.addEventListener('click', start); skip.addEventListener('click', () => { stop(); scrollTo(0, home()); $('#copy').focus({ preventScroll: true }); rest(); });
  // The visitor is always in charge: scrolling or pressing Escape stops the bot and shows the result.
  ['wheel', 'touchmove'].forEach((n) => addEventListener(n, stop, { passive: true })); addEventListener('keydown', (e) => { if (['Escape', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) stop(); });
  $('#again').addEventListener('click', () => { after.hidden = true; state.textContent = 'Waiting for the bot'; $$('dd', notes).forEach((d) => { d.textContent = ''; }); $('input[name=role]:checked').focus(); });
  $('#copy').addEventListener('click', async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(summary()); b.textContent = 'Copied'; } catch { b.textContent = 'Copying is blocked here'; } setTimeout(() => { b.textContent = 'Copy notes'; }, 2200); });

  /* ---- Skills: the bot shows where each one was used ---- */
  $('#chips').addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || busy) return; const my = ++token, word = b.textContent, card = document.getElementById(b.dataset.go), kit = $('.kit', card);
    if (calm) { land(card); return; }
    const r = b.getBoundingClientRect(); say.textContent = `Finding ${word}`; put(r.right - 24, r.bottom - 16); bot.classList.remove('quiet'); bot.classList.add('on'); frame.classList.remove('on');
    try { await goTo(kit, my); await capture(kit, my, word); say.textContent = `${word}: used here`; await wait(3200, my); frame.classList.remove('on'); bot.classList.remove('on'); } catch { frame.classList.remove('on'); }
  });
  addEventListener('scroll', () => { if (!busy && frame.classList.contains('on')) { token++; frame.classList.remove('on'); bot.classList.remove('on'); } }, { passive: true });

  const top = () => document.documentElement.classList.toggle('at-top', scrollY < $('.hero').offsetHeight - 70); top(); addEventListener('scroll', top, { passive: true });

  /* ---- Idle: waits beside the button ---- */
  const rest = () => { if (busy || calm) return; const r = run.getBoundingClientRect(), seen = r.bottom > 60 && r.top < innerHeight && scrollY < 40; if (seen) { say.textContent = after.hidden ? 'Ready when you are' : 'All yours'; innerWidth < 960 ? put(r.right - 44, r.bottom - 30) : put(r.right - 14, r.top + r.height * .42 - 6); } bot.classList.toggle('on', seen); bot.classList.toggle('quiet', seen && innerWidth < 960); };
  addEventListener('scroll', () => { if (!busy && !frame.classList.contains('on')) rest(); }, { passive: true }); addEventListener('resize', rest);
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  fonts.then(() => setTimeout(rest, 500));

  /* ---- Links such as /#ai-pipeline: line the page up again once everything has loaded ---- */
  const aim = /^#[\w-]+$/.test(location.hash) && document.getElementById(location.hash.slice(1));
  if (aim) {
    let moved = false; const mark = () => { moved = true; };
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((t) => addEventListener(t, mark, { passive: true, once: true }));
    Promise.all([fonts, new Promise((ok) => (document.readyState === 'complete' ? ok() : addEventListener('load', ok, { once: true })))]).then(() => requestAnimationFrame(() => { if (!moved && !busy) aim.matches('.card') ? land(aim) : aim.scrollIntoView(); }));
  }
})();
