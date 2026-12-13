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
  const root = document.documentElement;
  root.classList.toggle('motion-off', matchMedia('(prefers-reduced-motion: reduce)').matches);
  const materials = document.getElementById('materials');
  const controls = document.getElementById('ctl');
  const library = materials.querySelector('.library');
  materials.querySelector('.x').onclick = () => materials.close();
  materials.addEventListener('click', e => {
    const box = materials.getBoundingClientRect();
    if (e.target === materials && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) materials.close();
  });
  // Share the actual exercise prompts, keeping the two versions in sync.
  for (const prompt of stage.querySelectorAll('.prompt')) {
    if (prompt.querySelector('.lab').textContent === 'A weak question') continue;
    const item = document.createElement('details'), label = document.createElement('summary');
    const page = prompt.closest('.slide');
    const copy = prompt.cloneNode(true);
    copy.className = 'prompt';
    const title = copy.querySelector('.lab');
    label.textContent = (page.dataset.nav?.split('|')[0] || 'Framing') + ' / ' +
      (title.textContent === 'Prompt' ? page.dataset.nav.split('|')[1] : title.textContent);
    title.remove();
    item.append(label, copy);
    library.append(item);
  }

  // ---------- video: V plays or pauses, leaving the slide stops it ----------
  document.querySelectorAll('.film video').forEach(v => {
    const s = v.closest('.slide');
    v.addEventListener('play', () => s.classList.add('playing')); v.addEventListener('pause', () => s.classList.remove('playing'));
    v.setAttribute('aria-label', s.dataset.nav.split('|')[1]);
    new MutationObserver(() => { if (!s.classList.contains('on')) v.pause(); }).observe(s, { attributes: true, attributeFilter: ['class'] });
  });
  document.addEventListener('keydown', e => {
    if (materials.open || document.body.classList.contains('is-black') || index.classList.contains('on') || e.key.toLowerCase() !== 'v' || e.metaKey || e.ctrlKey) return;
    const v = document.querySelector('.slide.film.on video'); if (v) v.paused ? v.play().catch(() => v.focus()) : v.pause();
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
  let previousVotes;
  function vote(i, d) {
    if (!teams[i] || (d < 0 && !votes[i])) return;
    previousVotes = votes.slice();
    voteSlide.querySelector('.vote-actions button').disabled = false;
    votes[i] = Math.max(0, votes[i] + d); drawVotes(); }
  teams.forEach((t, i) => {
    t.addEventListener('click', e => { vote(i, e.shiftKey ? -1 : 1); t.blur(); });
    t.addEventListener('contextmenu', e => { e.preventDefault(); vote(i, -1); });
  });
  if (voteSlide) {
    drawVotes();
    const actions = document.createElement('div');
    actions.className = 'vote-actions';
    actions.innerHTML = '<button type="button">Undo last vote</button><button type="button">Reset votes</button>';
    voteSlide.querySelector('.verdict').append(actions);
    actions.firstChild.disabled = true;
    actions.firstChild.onclick = () => {
      if (previousVotes) { votes = previousVotes; previousVotes = null; drawVotes(); }
      actions.firstChild.disabled = true;
    };
    actions.lastChild.onclick = () => {
      if (votes.some(Boolean) && confirm('Clear all votes for this session?')) {
        previousVotes = votes.slice(); votes.fill(0); drawVotes(); actions.firstChild.disabled = false;
      }
    };
  }

  document.querySelectorAll('.prompt').forEach(p => {
    const b = document.createElement('button'); b.className = 'copy'; b.type = 'button'; b.textContent = 'Copy'; b.setAttribute('aria-live', 'polite'); p.appendChild(b);
    b.addEventListener('click', e => {
      e.stopPropagation(); const pre = p.querySelector('pre'), txt = pre.textContent;
      const ok = () => { b.textContent = 'Copied'; b.classList.add('done'); setTimeout(() => { b.textContent = 'Copy'; b.classList.remove('done'); }, 1600); };
      const fb = () => { const r = document.createRange(); r.selectNodeContents(pre); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); try { if (document.execCommand('copy')) ok(); else b.textContent = 'Copy manually'; } catch (_) { b.textContent = 'Select and copy'; } };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fb); else fb();
      b.blur();
    });
  });

  // ---------- timers ----------
  const RING = 2 * Math.PI * 56;
  const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  function drawTimer(t) {
    t.setAttribute('aria-label', (t._run ? 'Pause' : t._left ? 'Start' : 'Reset') + ' timer, ' + fmt(t._left));
    t.querySelector('.tt').textContent = fmt(t._left);
    t.querySelector('.pg').style.strokeDashoffset = RING * (1 - t._left / t._total);
    t.classList.toggle('last', t._run && t._left <= 60 && t._left > 0); t.classList.toggle('done', t._left === 0);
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
  timers.forEach(t => {
    t._total = t._left = Math.round(parseFloat(t.dataset.min) * 60); t._run = false; t.tabIndex = 0; t.setAttribute('role', 'button'); t.setAttribute('aria-label', 'Timer, ' + t.dataset.min + ' minutes');
    t.innerHTML = '<svg viewBox="0 0 128 128" aria-hidden="true"><circle class="tr" cx="64" cy="64" r="56"/><circle class="pg" cx="64" cy="64" r="56" stroke-dasharray="' + RING + '" stroke-dashoffset="0"/></svg><div><div class="tt"></div><div class="th"></div></div>';
    if (t.dataset.discuss) {
      const split = document.createElement('p');
      split.className = 'split';
      split.textContent = t.dataset.min + ' min work + ' + t.dataset.discuss + ' min discussion';
      t.lastChild.append(split);
    }
    t.home = t.parentElement;
    drawTimer(t); t.addEventListener('click', () => { toggleTimer(t); t.blur(); });
  });
  setInterval(() => timers.forEach(t => { if (!t._run) return; t._left = Math.max(0, Math.round((t._end - Date.now()) / 1000)); if (t._left === 0) { t._run = false; beep(); } drawTimer(t); }), 250);

  // A prompt page and its instructions use one timer and the same deadline.
  slides.forEach((s, i) => {
    const slot = s.querySelector('.timer-slot');
    s.clock = (slot ? slides[i - 1] : s).querySelector('.timer');
  });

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
  const portrait = matchMedia('(max-aspect-ratio: 1/1) and (max-width: 1080px)');
  const sceneText = document.createElement('aside');
  sceneText.className = 'scene-text';
  document.body.append(sceneText);
  function sceneCaption() {
    const s = slides[cur];
    const caption = s?.querySelector('.tw-cap,.frontier-active,.film-cap,.vj-year') || s?.querySelector('.frontier-intro');
    sceneText.hidden = !(portrait.matches && caption);
    if (!sceneText.hidden) {
      sceneText.innerHTML = caption.innerHTML;
      if (s.matches('.film')) sceneText.textContent = caption.textContent.replace('Press V to play','Tap the video to play');
      if (s.matches('.viaje')) sceneText.textContent = 'Time machine / ' + caption.textContent;
      sceneText.scrollTop = 0;
    }
  }
  const captions = new MutationObserver(sceneCaption);
  stage.querySelectorAll('.frontier-caption,.tw-cap,.vj-year').forEach(el =>
    captions.observe(el, {childList:true, attributes:true, subtree:true, attributeFilter:['class']}));
  portrait.addEventListener('change', sceneCaption);
  function stepChanged(s) {
    const on = steps(s).filter(e => e.classList.contains('on'));
    steps(s).forEach(e => e.classList.remove('cur')); if (on.length) on[on.length - 1].classList.add('cur');
    if (s.classList.contains('tour')) updateTour(s);
  }
  function setSteps(s, n) { steps(s).forEach((e, i) => e.classList.toggle('on', i < n)); stepChanged(s);
    if (portrait.matches && !s.matches('.tower,.messy,.frontier-tour,.tour')) {
      const current = s.querySelector('.step.cur');
      if (current && current.getBoundingClientRect().bottom > stage.clientHeight) current.scrollIntoView({block:'nearest'});
      if (!current) stage.scrollTop = 0;
    }
  }

  // ---------- navigation ----------
  const sectionName = document.querySelector('.section-name');
  let section = 'Opening';
  slides.forEach((s, i) => {
    if (s.matches('.chapter')) section = s.dataset.nav.replace('|', ' / ');
    if (s.matches('.pause-slide')) section = 'Break';
    s.section = section;
    s.setAttribute('aria-label', 'Slide ' + (i + 1) + ' of ' + slides.length);
  });
  function go(n, fromBack) {
    n = Math.max(0, Math.min(slides.length - 1, n)); if (n === cur) return;
    const old = slides[cur];
    if (old) {
      old.classList.remove('on');
      hooks.get(old)?.leave();
      if (old.clock?._run && old.clock !== slides[n].clock) toggleTimer(old.clock);
      if (old.clock) old.clock.home.append(old.clock);
    }
    cur = n; const s = slides[cur];
    if (s.clock) s.querySelector('.timer-slot')?.append(s.clock);
    s.classList.add('on');
    sectionName.textContent = s.section;
    stage.scrollTop = 0;
    controls.querySelector('[data-a=prev]').disabled = cur === 0;
    controls.querySelector('[data-a=next]').disabled = cur === slides.length - 1;
    if (s.classList.contains('viaje')) {
      if (!hooks.has(s)) { try { hooks.set(s, window.initViaje(s)); } catch (e) { console.error(e); } }
      const h = hooks.get(s); if (h) h.enter(fromBack);
    } else setSteps(s, fromBack ? steps(s).length : 0);
    sceneCaption();
    document.body.classList.toggle('is-light', s.matches('.light,.ex'));
    document.body.classList.toggle('is-blue', s.matches('.blue'));
    bar.style.width = ((cur + 1) / slides.length * 100) + '%';
    pag.textContent = String(cur + 1).padStart(2, '0') + ' / ' + slides.length;
    try { history.replaceState(null, '', '#' + (cur + 1)); } catch (_) {}
  }
  function revealCount(s, k, direction) {
    // Each line of the closing comparison appears as a unit.
    return k + (s.querySelector('.shift') ? 3 : 1) * direction;
  }
  function next() { const s = slides[cur], h = hooks.get(s); if (h && h.handle(1)) return; const k = shown(s); if (k < steps(s).length) return setSteps(s, revealCount(s, k, 1)); go(cur + 1, false); }
  function prev() { const s = slides[cur], h = hooks.get(s); if (h && h.handle(-1)) return; const k = shown(s); if (k > 0) return setSteps(s, revealCount(s, k, -1)); go(cur - 1, true); }
  function fullscreen() { try { const d = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (d.requestFullscreen) d.requestFullscreen().catch(() => {}); } catch (_) {} }

  // ---------- index ----------
  const grid = index.querySelector('.grid');

  const search = index.querySelector('input'), filters = [...index.querySelectorAll('[data-filter]')];
  let filter = 'key', opener;
  const entries = slides.map((s, i) => {
    const [lab, title] = s.dataset.nav?.split('|') || [
      s.section.split(' / ')[0],
      s.querySelector('.kicker,.tag,h1,h2,.quote,.shift')?.textContent.trim() || 'Slide ' + (i + 1)
    ];
    const b = document.createElement('button');
    b.type = 'button';
    const detail = document.createElement('small');
    detail.textContent = String(i + 1).padStart(2, '0') + '   /   ' + lab;
    b.append(detail, title);
    b.addEventListener('click', () => { toggleIndex(false); go(i, false); });
    grid.append(b);
    return { b, key: !!s.dataset.nav, ex: s.matches('.ex'), text: (lab+' '+title+' '+s.textContent).toLowerCase() };
  });
  function filterIndex() {
    const term = search.value.trim().toLowerCase();
    let matches = 0;
    entries.forEach((entry, i) => {
      const match = term ? (/^#?\d+$/.test(term) ? Number(term.replace('#','')) === i+1 : entry.text.includes(term))
                         : filter === 'all' || entry[filter];
      entry.b.hidden = !match;
      entry.b.setAttribute('aria-current', i === cur ? 'page' : 'false');
      if (match) matches++;
    });
    index.querySelector('.empty').hidden = matches !== 0;
    filters.forEach(b => b.setAttribute('aria-pressed', String(!term && filter === b.dataset.filter)));
    grid.scrollTop = 0;
  }
  search.oninput = filterIndex;
  search.onkeydown = e => {
    if (e.key === 'Enter') { e.preventDefault(); grid.querySelector('button:not([hidden])')?.click(); }
  };
  filters.forEach(b => b.onclick = () => { filter = b.dataset.filter; search.value = ''; filterIndex(); });
  function toggleIndex(v = !index.classList.contains('on')) {
    index.classList.toggle('on', v);
    stage.inert = controls.inert = v;
    if (v) {
      opener = document.activeElement;
      filter = 'key'; search.value = ''; filterIndex();
      (matchMedia('(pointer:coarse)').matches ? index.querySelector('.x') : search).focus();
      if (entries[cur].key) entries[cur].b.scrollIntoView({block:'nearest'});
    } else if (opener?.isConnected) opener.focus({preventScroll:true});
  }
  index.addEventListener('click', e => { if (e.target === index || e.target.closest('.x')) toggleIndex(false); });
  index.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const items = index.querySelectorAll('button:not([hidden]),input');
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && e.target === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && e.target === last) { e.preventDefault(); first.focus(); }
  });

  document.getElementById('ctl').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
    if (a === 'prev') prev(); else if (a === 'next') next(); else if (a === 'index') toggleIndex(); else if (a === 'resources') materials.showModal(); else if (a === 'full') fullscreen(); if (e.detail) b.blur();
  });
  let hide; function showControls() { document.body.classList.add('show-ctl'); clearTimeout(hide); hide = setTimeout(() => document.body.classList.remove('show-ctl'), 2500); }
  document.addEventListener('mousemove', showControls); showControls();

  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || materials.open || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key, onCtl = e.target.closest && e.target.closest('button,.timer,a,video');
    if (index.classList.contains('on')) {
      if (k === 'Escape' || (e.target !== search && k.toLowerCase() === 'o')) { e.preventDefault(); toggleIndex(false); }
      return;
    }
    if (document.body.classList.contains('is-black')) {
      if (['Escape','b','B','.'].includes(k)) document.body.classList.remove('is-black');
      return;
    }
    if (!e.repeat && voteSlide && slides[cur] === voteSlide && /^Digit[1-9]$/.test(e.code)) { e.preventDefault(); vote(+e.code.slice(5) - 1, e.shiftKey ? -1 : 1); return; }

    if (onCtl && (k === ' ' || k === 'Enter')) { if (e.target.classList.contains('timer')) { e.preventDefault(); toggleTimer(e.target); } return; }
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || k === ' ' || k === 'Enter') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0, false); else if (k === 'End') go(slides.length - 1, false);
    else if (k === 'f' || k === 'F') fullscreen();
    else if (k === 'b' || k === 'B' || k === '.') document.body.classList.toggle('is-black');
    else if (k === 'o' || k === 'O' || k === 'Escape') toggleIndex();
    else if (k.toLowerCase() === 'm') {
      root.classList.toggle('motion-off');
      hooks.get(slides[cur])?.motion?.();
    }
    else if (k === 't' || k === 'T') { const t = slides[cur].clock; if (t) toggleTimer(t); }
    else if (k === 'r' || k === 'R') { const t = slides[cur].clock; if (t) resetTimer(t); }
  });
  let touch = null;
  stage.addEventListener('touchstart', e => {
    touch = e.touches.length === 1 && !e.target.closest('button, a, .timer, video, pre') ? e.touches[0] : null;
  }, {passive:true});
  stage.addEventListener('touchcancel', () => { touch = null; });
  stage.addEventListener('touchend', e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX, dy = e.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > Math.max(55, 1.8 * Math.abs(dy)) && !getSelection()?.toString()) (dx < 0 ? next : prev)();
  }, {passive:true});
  stage.addEventListener('click', e => { if (!e.target.closest('button, a, .timer, video')) showControls(); });
  document.getElementById('black').onclick = () => document.body.classList.remove('is-black');
  window.addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1), 10); if (n && n - 1 !== cur) go(n - 1, false); });

  window.addEventListener('resize', () => {
    if (slides[cur]?.matches('.tour')) updateTour(slides[cur]);
  });
  window.deck = { go: n => go(n - 1, false), next, prev, count: slides.length };
  go((parseInt(location.hash.slice(1), 10) || 1) - 1, false);
})();
