/* IEMDEV event page runtime + the unique module for each event */
(function () {
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const slug = document.body.dataset.slug;
  const EV = IEMDEV_EVENTS.find(e => e.slug === slug), F = IEMDEV_FEST;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // headline letters
  const h1 = $('.eh h1'); let ci = 0;
  h1.setAttribute('aria-label', h1.textContent.trim());
  h1.innerHTML = h1.textContent.trim().split(' ').map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<span class="ch" style="animation-delay:${(0.25 + ci++ * 0.045).toFixed(3)}s">${c}</span>`).join('')}</span>`).join(' ');

  // calendar
  function ics() {
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NEX Tech Club//IEMDEV//EN', 'BEGIN:VEVENT', `UID:iemdev-${slug}-2027@nextechclub`,
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z', `DTSTART;VALUE=DATE:${F.icsStart}`, `DTEND;VALUE=DATE:${F.icsEnd}`,
      `SUMMARY:${EV.name} · IEMDEV`, 'LOCATION:IEM Salt Lake\\, Sector V\\, Kolkata', `DESCRIPTION:${EV.tag}. Exact day and time are announced on the IEMDEV site.`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = `IEMDEV-${EV.name.replace(/\W+/g, '-')}.ics`; a.click();
  }
  $$('[data-ics]').forEach(b => b.addEventListener('click', ics));

  // scroll: nav, progress, hero art parallax
  const art = $('.eh canvas.art');
  function onScroll() {
    $('#nav').classList.toggle('solid', scrollY > 40);
    $('#prog').style.transform = `scaleX(${clamp(scrollY / (document.documentElement.scrollHeight - innerHeight)).toFixed(4)})`;
    if (!REDUCED) art.style.transform = `translateY(${(scrollY * .25).toFixed(1)}px) scale(${(1 + scrollY / 4000).toFixed(4)})`;
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // reveals
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('.rv').forEach((el, i) => { el.style.transitionDelay = ((i % 3) * .08) + 's'; io.observe(el); });

  // snow
  if (!REDUCED) (function () {
    const c = $('#snow'), g = c.getContext('2d'); let W, H, fl = []; const m = { x: -999, y: -999 };
    addEventListener('pointermove', e => { m.x = e.clientX; m.y = e.clientY; }, { passive: true });
    const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; fl = Array.from({ length: Math.min(110, Math.floor(W * H / 13000)) }, () => ({ x: Math.random() * W, y: Math.random() * H, s: [2, 3, 3, 4][Math.floor(Math.random() * 4)], v: 18 + Math.random() * 40, a: Math.random() * 6, w: .4 + Math.random(), o: .4 + Math.random() * .5 })); };
    size(); addEventListener('resize', size); let last = performance.now();
    (function f(now) { const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!document.hidden) { g.clearRect(0, 0, W, H); for (const k of fl) { k.y += k.v * dt * (k.s / 4 + .4); k.a += dt * k.w; k.x += Math.sin(k.a) * 12 * dt;
        const dx = k.x - m.x, dy = k.y - m.y, d2 = dx * dx + dy * dy; if (d2 < 9000) { const d = Math.sqrt(d2) || 1, q = (1 - d2 / 9000) * 140 * dt; k.x += dx / d * q; k.y += dy / d * q; }
        if (k.y > H + 6) { k.y = -6; k.x = Math.random() * W; } g.globalAlpha = k.o; g.fillStyle = '#f2f7ff'; g.fillRect(Math.round(k.x / 2) * 2, Math.round(k.y / 2) * 2, k.s, k.s); } }
      requestAnimationFrame(f); })(last);
  })();

  // ---------- unique modules ----------
  const M = {};

  M['nexverse'] = () => {
    const hrs = $$('.mod-hours .hr'); let i = 0;
    const step = () => { hrs.forEach((h, k) => { h.classList.toggle('on', k < i); h.querySelector('.fill').style.height = k < i ? '100%' : '0'; }); i = i >= 8 ? 0 : i + 1; };
    step(); if (!REDUCED) setInterval(step, 700); else { i = 8; step(); }
  };

  M['tech-trivia'] = () => {
    const Q = [
      { q: 'What does HTTP stand for?', o: ['HyperText Transfer Protocol', 'High Transfer Text Process', 'Hosted Text Transfer Page', 'HyperTool Transport Program'], a: 0 },
      { q: 'Which company first shipped JavaScript, back in 1995?', o: ['Microsoft', 'Sun Microsystems', 'Netscape', 'Apple'], a: 2 },
      { q: 'How many bits are in one byte?', o: ['4', '8', '16', '32'], a: 1 },
      { q: 'Which data structure works “last in, first out”?', o: ['Queue', 'Stack', 'Tree', 'Graph'], a: 1 },
      { q: 'What does “CPU” stand for?', o: ['Central Processing Unit', 'Core Program Utility', 'Computer Power Unit', 'Central Parallel Usage'], a: 0 }
    ];
    let n = 0, score = 0, locked = false;
    const qEl = $('.quiz .q'), oEl = $('.quiz .opts'), mEl = $('.quiz .meta');
    const show = () => {
      if (n >= Q.length) { qEl.textContent = score === Q.length ? 'Perfect run. See you at the real one.' : `You got ${score} of ${Q.length}. The real quiz is harder.`; oEl.innerHTML = ''; mEl.innerHTML = `<span>Warm-up done</span><button class="btn accent" type="button" id="again">Play again</button>`; $('#again').onclick = () => { n = 0; score = 0; show(); }; return; }
      const it = Q[n]; locked = false; qEl.textContent = it.q;
      oEl.innerHTML = it.o.map((t, i) => `<button class="opt" type="button" data-i="${i}"><b>${'ABCD'[i]}</b>${t}</button>`).join('');
      mEl.innerHTML = `<span>Question ${n + 1} / ${Q.length}</span><span>Score ${score}</span>`;
      oEl.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        if (locked) return; locked = true; const i = +b.dataset.i;
        if (i === it.a) { b.classList.add('right'); score++; } else { b.classList.add('wrong'); oEl.querySelector(`[data-i="${it.a}"]`).classList.add('right'); }
        setTimeout(() => { n++; show(); }, 1100);
      });
    };
    show();
  };

  M['blockchain-workshop'] = () => {
    const enc = new TextEncoder();
    const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
    const blks = $$('.blk'); const state = blks.map(b => ({ prev: '', hash: '' }));
    async function relink() {
      let prev = '0'.repeat(64);
      for (let i = 0; i < blks.length; i++) { const data = blks[i].querySelector('input').value; state[i].prev = prev; state[i].hash = await sha(i + prev + data); prev = state[i].hash; }
      render();
    }
    async function recompute() {
      for (let i = 0; i < blks.length; i++) { const data = blks[i].querySelector('input').value; state[i].hash = await sha(i + state[i].prev + data); }
      render();
    }
    function render() {
      blks.forEach((b, i) => {
        const ok = i === 0 ? state[0].prev === '0'.repeat(64) : state[i].prev === state[i - 1].hash;
        b.classList.toggle('bad', !ok);
        b.querySelector('.st').textContent = ok ? 'linked' : 'broken';
        b.querySelector('code.prev').textContent = state[i].prev.slice(0, 32) + '…';
        b.querySelector('code.hash').textContent = state[i].hash.slice(0, 32) + '…';
      });
    }
    blks.forEach(b => b.querySelector('input').addEventListener('input', recompute));
    $('#relink').addEventListener('click', relink);
    if (crypto.subtle) relink(); else $('.chain').insertAdjacentHTML('afterend', '<p style="margin-top:14px;opacity:.7">Open this page over https or localhost to run the live hashes.</p>');
  };

  M['agentic-ai-workshop'] = () => {
    const nodes = $$('.ring .node'), log = $('.log');
    const lines = [['goal', 'find a free room for the team on day one'], ['plan', 'check the venue map, then the room list'], ['act', 'call tool: venue_map()'], ['observe', 'map loaded: 6 rooms in block B'],
      ['reflect', 'too many options, filter by size'], ['act', 'call tool: rooms(min_seats=4)'], ['observe', '2 rooms match'], ['done', 'booked the room, sent the team a note']];
    const order = { goal: -1, plan: 0, act: 1, observe: 2, reflect: 3, done: -1 };
    log.innerHTML = lines.map(([k, v]) => `<div><span class="k">${k}:</span> ${v}</div>`).join('');
    const rows = [...log.children]; let i = 0;
    const step = () => {
      if (i >= rows.length) { rows.forEach(r => r.classList.remove('in')); nodes.forEach(n => n.classList.remove('on')); i = 0; return; }
      rows[i].classList.add('in'); const o = order[lines[i][0]]; nodes.forEach((n, k) => n.classList.toggle('on', k === o)); i++;
    };
    if (REDUCED) { rows.forEach(r => r.classList.add('in')); return; }
    step(); setInterval(step, 1300);
  };

  M['treasure-hunt'] = () => {
    const shift = s => s.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 + 3) % 26 + 65));
    const answer = 'MEET ME AT THE ICE', code = shift(answer);
    $('.cipher .code').textContent = code;
    $('.cipher form').addEventListener('submit', e => {
      e.preventDefault(); const v = $('.cipher input').value.trim().toUpperCase().replace(/\s+/g, ' ');
      $('.cipher .res').textContent = v === answer ? 'Cracked it. You are ready for the hunt.' : v ? 'Not quite. Every letter moved the same way.' : '';
      $('.cipher .res').style.color = v === answer ? '#0a7a3c' : '#b3261e';
    });
    $('#hintBtn').addEventListener('click', () => { $('.cipher .hint').textContent = 'Hint: shift every letter back by three. D becomes A.'; });
  };

  M['prompt-verse'] = () => {
    const sides = $$('.duel .side');
    const type = (el, txt, ms) => new Promise(res => { if (REDUCED) { el.textContent = txt; return res(); } el.textContent = ''; let i = 0; const t = setInterval(() => { el.textContent = txt.slice(0, ++i); if (i >= txt.length) { clearInterval(t); res(); } }, ms); });
    const go = async () => {
      sides.forEach(s => { s.classList.remove('win'); s.querySelector('.out').textContent = ''; });
      for (const s of sides) await type(s.querySelector('.prompt'), s.dataset.prompt, 22);
      for (const s of sides) await type(s.querySelector('.out'), s.dataset.out, 14);
    };
    sides.forEach(s => s.querySelector('.btn').addEventListener('click', () => { sides.forEach(x => x.classList.toggle('win', x === s)); $('#verdict').textContent = s === sides[1] ? 'Most judges would agree: specific prompts win.' : 'Bold pick. On the day, the judges decide.'; }));
    $('#rematch').addEventListener('click', () => { $('#verdict').textContent = ''; go(); });
    go();
  };

  M['meme-a-thon'] = () => {};

  (M[slug] || (() => {}))();

  // art canvases (hero + more cards + module canvases)
  IEMART.ready.then(() => IEMART.animateAll(document, 12));
})();
