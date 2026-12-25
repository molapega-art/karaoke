import * as d from './data.js';
import { t } from './i18n.js';
import { $, esc, toast, actions, langSwitch, nowCard } from './ui.js';
import { songForm } from './song.js';

export async function guestScreen(root, vid, venue) {
  let name = (localStorage.getItem('kq_name') || '').slice(0, 30);
  let queue = [], state = { phase: 'idle' }, blocked = false, formMode = null;
  const head = () => `<header class="top"><div><h1>${esc(venue.name)}</h1><p class="muted">${esc(venue.tagline)}</p></div>${langSwitch()}</header>`;

  if (!name) {
    root.innerHTML = `<main class="page narrow">${head()}<form class="card stack" id="nf"><label for="nm">${t('your_name')}</label>
      <input id="nm" maxlength="30" autocomplete="nickname" placeholder="${t('name_ph')}"><button class="btn">${t('go')}</button></form></main>`;
    await new Promise(res => $('#nf').addEventListener('submit', e => {
      e.preventDefault(); name = $('#nm').value.trim(); if (name) { localStorage.setItem('kq_name', name); res(); }
    }));
  }
  await d.ensureGuest();
  root.innerHTML = `<main class="page narrow"><div id="head"></div><div id="now"></div><section class="card"><h2>${t('add_song')}</h2>
    <div id="notice"></div><div id="form"></div><p class="muted small">${esc(name)} · <button class="linkish" data-act="rename">${t('change_name')}</button></p></section>
    <section><h2>${t('up_next')}</h2><div id="list"></div></section><footer id="foot" class="muted small"></footer></main>`;

  const mine = () => queue.filter(q => q.uid === d.uid());
  function draw() {
    $('#head').innerHTML = head();
    $('#now').innerHTML = nowCard(state);
    const pos = queue.findIndex(q => q.uid === d.uid());
    const full = mine().length >= venue.songsPerGuest;
    const stop = blocked ? 'blocked' : !venue.open ? 'closed' : null;
    $('#notice').innerHTML = (pos === 0 ? `<p class="hint good">${t('you_next')}</p>` : pos > 0 ? `<p class="hint">${t('before_you', { n: pos })}</p>` : '')
      + (stop ? `<p class="hint warn">${t(stop)}</p>` : full ? `<p class="hint">${t('limit', { n: venue.songsPerGuest })}</p>` : '');
    $('#form').hidden = !!stop || full;
    if (formMode !== venue.mode) {
      formMode = venue.mode;
      songForm($('#form'), venue.mode, async song => {
        try {
          const ok = await d.addGuestSong(vid, song, name, venue.songsPerGuest, queue);
          toast(ok ? t('added') : t('limit', { n: venue.songsPerGuest }), !ok); return ok;
        } catch (e) { toast(t(e.code === 'PERMISSION_DENIED' ? 'closed' : 'err'), true); return false; }
      });
    }
    $('#list').innerHTML = queue.length ? `<ol class="queue">${queue.map(q => `<li class="${q.uid === d.uid() ? 'mine' : ''}">
      <div class="q-main"><b>${esc(q.title)}</b><span class="muted">${esc(q.name)}${q.uid === d.uid() ? ' · ' + t('mine') : ''}</span></div>
      ${q.uid === d.uid() ? `<button class="icon" data-act="del" data-key="${esc(q.key)}" aria-label="${t('remove')}">✕</button>` : ''}</li>`).join('')}</ol>` : `<p class="empty">${t('empty_q')}</p>`;
    $('#foot').innerHTML = venue.address ? (venue.mapUrl.startsWith('https://') ? `<a href="${esc(venue.mapUrl)}" target="_blank" rel="noopener">${esc(venue.address)}</a>` : esc(venue.address)) : '';
  }
  actions(root, {
    del: x => d.removeSong(vid, x.key),
    rename: () => { localStorage.removeItem('kq_name'); location.reload(); },
  });
  d.watchVenue(vid, v => { if (v) { venue = v; draw(); } });
  d.watchQueue(vid, q => { queue = q; draw(); });
  d.watchState(vid, s => { state = s; draw(); });
  d.watch(`blocked/${vid}/${d.uid()}`, b => { blocked = !!b; draw(); });
}
