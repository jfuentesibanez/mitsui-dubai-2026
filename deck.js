// Deck engine: fixed 1920x1080 stage, steps, timers, copy buttons, canvas tour, index.
// Keys: arrows or space to move · T start or pause the timer · R reset it · O index · F full screen · B black screen · M motion on or off · 1 2 3 add a vote.
(function () {
  'use strict';
  const stage = document.getElementById('stage');
  const slides = [...stage.querySelectorAll('.slide')];
  const bar = document.getElementById('bar'), pag = document.querySelector('#foot .pag'), index = document.getElementById('index');
  const hooks = new Map();
  let cur = -1;

  function fit() { stage.style.setProperty('--k', Math.min(window.innerWidth / 1920, window.innerHeight / 1080)); }
  window.addEventListener('resize', fit); fit();

  // ---------- one-off builds ----------
  const BLOCKS = ['The business question', 'Who gains and how', 'The level of change', 'Sources of value', 'Digital capability and AI', 'Where human judgement stays', 'Assumptions to test', 'Risks to navigate', 'What it would take at Mitsui', 'First contribution'];
  document.querySelectorAll('.mini').forEach(m => {
    const hot = (m.dataset.hot || '').split(',').map(Number);
    m.innerHTML = BLOCKS.map((b, i) => '<div class="' + (hot.includes(i + 1) ? 'hot' : '') + '">' + b + '<i>' + (i + 1) + '</i></div>').join('');
  });
  // CRT accent: every accent word in a title gets scanlines, RGB separation and signal tears.
  document.querySelectorAll('.giant span.a, .h1 span.a, .h2 span.a, .statement span.a, .statement.a:not(.winner), .giant.a, .h1.a, .h2.a').forEach(a => {
    const words = a.textContent.trim().split(/\s+/); a.textContent = '';
    words.forEach((w, i) => { const c = document.createElement('span'); c.className = 'crt-accent'; c.dataset.text = w; c.textContent = w; if (i) a.appendChild(document.createTextNode(' ')); a.appendChild(c); });
  });

  // ---------- video: V plays or pauses, leaving the slide stops it ----------
  document.querySelectorAll('.film video').forEach(v => {
    const s = v.closest('.slide');
    v.addEventListener('play', () => s.classList.add('playing')); v.addEventListener('pause', () => s.classList.remove('playing'));
    v.addEventListener('focus', () => v.blur());
    new MutationObserver(() => { if (!s.classList.contains('on')) v.pause(); }).observe(s, { attributes: true, attributeFilter: ['class'] });
  });
  document.addEventListener('keydown', e => {
    if (e.key.toLowerCase() !== 'v' || e.metaKey || e.ctrlKey) return;
    const v = document.querySelector('.slide.film.on video'); if (v) v.paused ? v.play() : v.pause();
  });

  // ---------- final vote ----------
  const voteSlide = document.querySelector('.slide.vote'), teams = voteSlide ? [...voteSlide.querySelectorAll('.team')] : [];
  let votes = teams.map(() => 0);
  try { const v = JSON.parse(sessionStorage.getItem('mitsui-votes')); if (Array.isArray(v) && v.length === teams.length) votes = v.map(n => Math.max(0, n | 0)); } catch (_) {}
  function drawVotes() {
    const max = Math.max(...votes, 0), scale = Math.max(max, 5), total = votes.reduce((a, b) => a + b, 0);
    teams.forEach((t, i) => { t.querySelector('.count').textContent = votes[i]; t.querySelector('i').style.height = (votes[i] / scale * 100) + '%'; t.classList.toggle('lead', max > 0 && votes[i] === max); });
    voteSlide.querySelector('.vote-total b').textContent = total;
    const lead = teams.filter((t, i) => max > 0 && votes[i] === max).map(t => t.querySelector('b').textContent);
    voteSlide.querySelector('.winner').textContent = !lead.length ? 'No votes yet.' : lead.length === 1 ? 'The room backs ' + lead[0] + '.' : 'A tie: ' + lead.slice(0, -1).join(', ') + ' and ' + lead[lead.length - 1] + '.';
    try { sessionStorage.setItem('mitsui-votes', JSON.stringify(votes)); } catch (_) {}
  }
  function vote(i, d) { if (!teams[i]) return; votes[i] = Math.max(0, votes[i] + d); drawVotes(); }
  teams.forEach((t, i) => {
    t.addEventListener('click', e => { vote(i, e.shiftKey ? -1 : 1); t.blur(); });
    t.addEventListener('contextmenu', e => { e.preventDefault(); vote(i, -1); });
  });
  if (voteSlide) drawVotes();

  document.querySelectorAll('.prompt').forEach(p => {
    const b = document.createElement('button'); b.className = 'copy'; b.type = 'button'; b.textContent = 'Copy'; p.appendChild(b);
    b.addEventListener('click', e => {
      e.stopPropagation(); const pre = p.querySelector('pre'), txt = pre.textContent;
      const ok = () => { b.textContent = 'Copied'; b.classList.add('done'); setTimeout(() => { b.textContent = 'Copy'; b.classList.remove('done'); }, 1600); };
      const fb = () => { const r = document.createRange(); r.selectNodeContents(pre); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); try { document.execCommand('copy'); ok(); } catch (_) { b.textContent = 'Select and copy'; } };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fb); else fb();
      b.blur();
    });
  });

  // ---------- timers ----------
  const RING = 2 * Math.PI * 56;
  const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  function drawTimer(t) {
    t.querySelector('.tt').textContent = fmt(t._left);
    t.querySelector('.pg').style.strokeDashoffset = RING * (1 - t._left / t._total);
    t.classList.toggle('last', t._run && t._left <= 60 && t._left > 0); t.classList.toggle('done', t._left === 0);
    t.classList.toggle('idle', !t._run && t._left === t._total);
    t.querySelector('.th').dataset.ex = t.dataset.ex || '';
    t.querySelector('.th').textContent = t._left === 0 ? 'Time. Press R to reset' : t._run ? 'Running · T to pause' : t._left < t._total ? 'Paused · T to resume' : 'Click or press T to start';
  }
  function resetTimer(t) { t._run = false; t._left = t._total; drawTimer(t); }
  function toggleTimer(t) { if (t._left === 0) return resetTimer(t); t._run = !t._run; if (t._run) t._end = Date.now() + t._left * 1000; drawTimer(t); }
  function beep() {
    try {
      const A = window.AudioContext || window.webkitAudioContext, ac = new A();
      [0, .28, .56].forEach((d, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = i === 2 ? 880 : 660; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.0001, ac.currentTime + d); g.gain.exponentialRampToValueAtTime(.25, ac.currentTime + d + .02); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d + .22); o.start(ac.currentTime + d); o.stop(ac.currentTime + d + .25); });
    } catch (_) {}
  }
  const timers = [...document.querySelectorAll('.timer')];
  // Exercises 7 and 10 continue on the following prompt slide.
  // Move the original timer so its deadline and controls stay in sync.
  const promptTimers = new Map();
  slides.forEach((exercise, i) => {
    if (!/^Exercise (7|10)\|/.test(exercise.dataset.nav || '')) return;
    const timer = exercise.querySelector('.timer'), prompts = slides[i + 1];
    if (timer && prompts?.querySelector('.inner .prompt')) {
      promptTimers.set(prompts, { exercise, timer, home: timer.parentElement });
      timer.dataset.ex = (exercise.dataset.nav || '').split('|')[0];
    }
  });
  timers.forEach(t => {
    t._total = t._left = Math.round(parseFloat(t.dataset.min) * 60); t._run = false; t.tabIndex = 0; t.setAttribute('role', 'button'); t.setAttribute('aria-label', 'Timer, ' + t.dataset.min + ' minutes');
    t.innerHTML = '<svg viewBox="0 0 128 128" aria-hidden="true"><circle class="tr" cx="64" cy="64" r="56"/><circle class="pg" cx="64" cy="64" r="56" stroke-dasharray="' + RING + '" stroke-dashoffset="0"/></svg><div><div class="tt"></div><div class="th"></div></div>';
    drawTimer(t); t.addEventListener('click', () => { toggleTimer(t); t.blur(); });
  });
  setInterval(() => timers.forEach(t => { if (!t._run) return; t._left = Math.max(0, Math.round((t._end - Date.now()) / 1000)); if (t._left === 0) { t._run = false; beep(); } drawTimer(t); }), 250);

  // ---------- steps ----------
  const steps = s => [...s.querySelectorAll('.step')];
  const shown = s => steps(s).filter(e => e.classList.contains('on')).length;
  function updateTour(s) {
    const win = s.querySelector('.tour-window'), world = s.querySelector('.tour-world'), img = world.querySelector('img');
    const on = [...s.querySelectorAll('.beat')].filter(b => b.classList.contains('on')), last = on[on.length - 1];
    s.classList.toggle('has-beat', !!last);
    const IW = +img.getAttribute('width'), IH = +img.getAttribute('height'), W = win.offsetWidth || 1180, H = win.offsetHeight || 836;
    const f = last && last.dataset.focus ? last.dataset.focus.split(',').map(Number) : [0, 0, IW, IH];
    const k = Math.min(W / f[2], H / f[3]), tx = (W - f[2] * k) / 2 - f[0] * k, ty = (H - f[3] * k) / 2 - f[1] * k;
    world.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + k + ')';
    const fo = s.querySelector('.tour-focus');
    if (fo) { fo.style.opacity = last ? 1 : 0; if (last) { fo.style.left = (f[0] * k + tx) + 'px'; fo.style.top = (f[1] * k + ty) + 'px'; fo.style.width = (f[2] * k) + 'px'; fo.style.height = (f[3] * k) + 'px'; } }
    [...s.querySelectorAll('.tour-prog span')].forEach((p, i) => p.classList.toggle('passed', i < on.length));
  }
  function stepChanged(s) {
    const on = steps(s).filter(e => e.classList.contains('on'));
    steps(s).forEach(e => e.classList.remove('cur')); if (on.length) on[on.length - 1].classList.add('cur');
    if (s.classList.contains('tour')) updateTour(s);
  }
  function setSteps(s, n) { steps(s).forEach((e, i) => e.classList.toggle('on', i < n)); stepChanged(s); }

  // ---------- navigation ----------
  function go(n, fromBack) {
    n = Math.max(0, Math.min(slides.length - 1, n)); if (n === cur) return;
    const old = slides[cur], s = slides[n];
    const leaving = promptTimers.get(old), entering = promptTimers.get(s);
    if (old) {
      old.classList.remove('on');
      const h = hooks.get(old); if (h) h.leave();
      const continuing = leaving?.exercise === s || entering?.exercise === old;
      if (!continuing) old.querySelectorAll('.timer').forEach(t => { if (t._run) toggleTimer(t); });
      if (leaving) leaving.home.append(leaving.timer);
    }
    if (entering) s.querySelector('.inner').append(entering.timer);
    cur = n;
    s.classList.add('on');
    if (s.classList.contains('viaje')) {
      if (!hooks.has(s)) { try { hooks.set(s, window.initViaje(s)); } catch (e) { console.error(e); } }
      const h = hooks.get(s); if (h) h.enter();
    } else setSteps(s, fromBack ? steps(s).length : 0);
    document.body.classList.toggle('is-light', s.matches('.light,.ex'));
    document.body.classList.toggle('is-blue', s.matches('.blue'));
    bar.style.width = ((cur + 1) / slides.length * 100) + '%';
    pag.textContent = String(cur + 1).padStart(2, '0') + ' / ' + slides.length;
    try { history.replaceState(null, '', '#' + (cur + 1)); } catch (_) {}
  }
  function next() { const s = slides[cur], h = hooks.get(s); if (h && h.handle(1)) return; const k = shown(s); if (k < steps(s).length) return setSteps(s, k + 1); go(cur + 1, false); }
  function prev() { const s = slides[cur], h = hooks.get(s); if (h && h.handle(-1)) return; const k = shown(s); if (k > 0) return setSteps(s, k - 1); go(cur - 1, true); }
  function fullscreen() { try { const d = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (d.requestFullscreen) d.requestFullscreen().catch(() => {}); } catch (_) {} }

  // ---------- index ----------
  const grid = index.querySelector('.grid');
  slides.forEach((s, i) => {
    if (!s.dataset.nav) return; const [lab, title] = s.dataset.nav.split('|');
    const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<small></small>'; b.firstChild.textContent = lab.toUpperCase() + ' · ' + (i + 1); b.appendChild(document.createTextNode(title));
    b.addEventListener('click', () => { toggleIndex(false); go(i, false); }); grid.appendChild(b);
  });
  function toggleIndex(v) { index.classList.toggle('on', v); }
  index.addEventListener('click', e => { if (e.target === index || e.target.closest('.x')) toggleIndex(false); });

  document.getElementById('ctl').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
    if (a === 'prev') prev(); else if (a === 'next') next(); else if (a === 'index') toggleIndex(); else if (a === 'full') fullscreen(); b.blur();
  });
  let hide; document.addEventListener('mousemove', () => { document.body.classList.add('show-ctl'); clearTimeout(hide); hide = setTimeout(() => document.body.classList.remove('show-ctl'), 2200); });

  document.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key, onCtl = e.target.closest && e.target.closest('button,.timer');
    if (voteSlide && slides[cur] === voteSlide && /^Digit[1-9]$/.test(e.code)) { e.preventDefault(); vote(+e.code.slice(5) - 1, e.shiftKey ? -1 : 1); return; }
    if (index.classList.contains('on')) { if (k === 'Escape' || k === 'o' || k === 'O') toggleIndex(false); return; }
    if (onCtl && (k === ' ' || k === 'Enter')) { if (e.target.classList.contains('timer')) { e.preventDefault(); toggleTimer(e.target); } return; }
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || k === ' ' || k === 'Enter') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0, false); else if (k === 'End') go(slides.length - 1, false);
    else if (k === 'f' || k === 'F') fullscreen();
    else if (k === 'b' || k === 'B' || k === '.') document.body.classList.toggle('is-black');
    else if (k === 'o' || k === 'O' || k === 'Escape') toggleIndex();
    else if (k === 'm' || k === 'M') document.documentElement.classList.toggle('motion-off');
    else if (k === 't' || k === 'T') { const t = slides[cur].querySelector('.timer'); if (t) toggleTimer(t); }
    else if (k === 'r' || k === 'R') { const t = slides[cur].querySelector('.timer'); if (t) resetTimer(t); }
  });
  let tx0 = null;
  document.addEventListener('touchstart', e => { tx0 = e.touches[0].clientX; }, { passive: true });
  document.addEventListener('touchend', e => { if (tx0 === null) return; const dx = e.changedTouches[0].clientX - tx0; tx0 = null; if (Math.abs(dx) > 50) (dx < 0 ? next : prev)(); }, { passive: true });
  window.addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1), 10); if (n && n - 1 !== cur) go(n - 1, false); });

  window.deck = { go: n => go(n - 1, false), next, prev, count: slides.length };
  go((parseInt(location.hash.slice(1), 10) || 1) - 1, false);
})();
