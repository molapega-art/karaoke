// Телевизор. Если музыку включает ведущий, экран только показывает очередь и вход не нужен.
// С YouTube экран сам ведёт очередь, поэтому открывать его надо под входом бара.
import * as d from './data.js';
import { t } from './i18n.js';
import { INTRO_SECONDS } from './config.js';
import { $, esc, qrSvg, link, setAccent } from './ui.js';

export async function tvScreen(root, vid, venue, canControl) {
  await d.ensureGuest();
  let queue = [], state = { seq: 0, phase: 'idle' }, started = false, loaded = -1, gotQueue = false, gotState = false;
  let player = null, ready = false, introTimer = null, introSeq = -1, busy = false, stuck = null;
  root.innerHTML = `<div class="tv"><div id="stage"></div><div id="yt" hidden><div id="ytp"></div></div>
    <aside><div class="tv-brand"><b id="tvn"></b><span id="tvt"></span></div><div class="tv-next" id="tvq"></div>
    <div class="tv-qr"><div class="qr">${qrSvg(link(vid))}</div><p>${t('scan')}</p></div></aside><div id="gate"></div></div>`;
  const yt = () => venue.mode === 'youtube' && canControl;

  function stage(html) { const s = $('#stage'); if (s.dataset.h !== html) { s.dataset.h = html; s.innerHTML = html; } }
  function draw() {
    $('#tvn').textContent = venue.name; $('#tvt').textContent = venue.tagline;
    $('#tvq').innerHTML = `<div class="label">${t('up_next')} · ${queue.length}</div>` + (queue.length ? `<ol>${queue.slice(0, 5).map(q => `<li><b>${esc(q.name)}</b><span>${esc(q.title)}</span></li>`).join('')}</ol>` : `<p>${t('stage_free')}</p>`);
    const it = state.item, playing = yt() && state.phase === 'playing' && started;
    $('#yt').hidden = !playing; $('#stage').hidden = playing;
    if (!it) stage(`<div class="big"><div class="tv-name">${t('stage_free')}</div><div class="tv-title">${t('scan')}</div></div>`);
    else stage(`<div class="big"><div class="label">${t(state.phase === 'intro' ? 'next_song' : 'on_stage')}</div><div class="tv-name">${esc(it.name)}</div><div class="tv-title">${esc(it.title)}</div>${state.phase === 'intro' ? '<div class="count" id="count"></div>' : ''}</div>`);
  }
  async function next() {
    if (busy) return; busy = true;
    try { await d.advance(vid, state, queue, venue.mode); } finally { busy = false; }
  }
  function tick() {
    draw();
    if (!yt() || !started || !ready || !gotQueue || !gotState) return;
    if (state.phase !== 'intro' && introTimer) { clearInterval(introTimer); introTimer = null; }
    if (state.phase === 'idle') {
      if (loaded !== -1) { player.stopVideo(); loaded = -1; }
      if (queue.length) next();
    } else if (state.phase === 'intro' && introSeq !== state.seq) {
      introSeq = state.seq; player.stopVideo(); clearInterval(introTimer);
      let n = INTRO_SECONDS; const show = () => { const c = $('#count'); if (c) c.textContent = n; }; show();
      introTimer = setInterval(() => { n--; show(); if (n <= 0) { clearInterval(introTimer); introTimer = null; d.startPlaying(vid, state); } }, 1000);
    } else if (state.phase === 'playing' && loaded !== state.seq) {
      loaded = state.seq;
      if (!state.item?.videoId) return cantPlay();
      player.loadVideoById(state.item.videoId);
      clearTimeout(stuck);
      const seq = state.seq;
      stuck = setTimeout(() => { if (state.seq === seq && ![1, 2, 3].includes(player.getPlayerState())) cantPlay(); }, 12000);
    }
  }
  function cantPlay() {
    clearTimeout(stuck);
    const seq = state.seq;
    $('#yt').hidden = true; $('#stage').hidden = false;
    stage(`<div class="big"><div class="tv-name">${esc(state.item?.title || '')}</div><div class="tv-title">${t('cant_play')}</div></div>`);
    setTimeout(() => { if (state.seq === seq) next(); }, 4000);
  }
  function gate() {
    if (!yt() || started) { $('#gate').innerHTML = ''; return; }
    $('#gate').innerHTML = `<button class="btn huge">${t('start')}</button><p>${t('start_hint')}</p>`;
    $('#gate button').onclick = () => { started = true; gate(); loadPlayer(); tick(); };
  }
  function loadPlayer() {
    if (player) return;
    const make = () => {
      player = new window.YT.Player('ytp', { width: '100%', height: '100%', playerVars: { autoplay: 1, rel: 0, playsinline: 1 }, events: {
        onReady: () => { ready = true; tick(); },
        onStateChange: e => { if (e.data === 1) clearTimeout(stuck); if (e.data === 0 && state.phase === 'playing' && loaded === state.seq) next(); },
        onError: () => { if (state.phase === 'playing' && loaded === state.seq) cantPlay(); },
      } });
    };
    if (window.YT?.Player) return make();
    window.onYouTubeIframeAPIReady = make;
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.append(s);
  }
  if ('wakeLock' in navigator) {
    const wl = () => navigator.wakeLock.request('screen').catch(() => {});
    wl(); document.addEventListener('visibilitychange', () => { if (!document.hidden) wl(); });
  }
  d.watchVenue(vid, v => { if (v) { venue = v; setAccent(v.accent); gate(); tick(); } });
  d.watchQueue(vid, q => { queue = q; gotQueue = true; tick(); });
  d.watchState(vid, s => { state = s; gotState = true; tick(); });
}
