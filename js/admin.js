import * as d from './data.js';
import { t } from './i18n.js';
import { $, esc, toast, actions, langSwitch, link, nowCard, fmtDate, setAccent } from './ui.js';
import { songForm } from './song.js';

export async function adminScreen(root, vid, venue, role) {
  let tab = 'queue', queue = [], state = { seq: 0, phase: 'idle' }, history = [], blocked = {}, access = null, members = {}, formMode = null, invite = '';
  root.innerHTML = `<main class="page"><header class="top"><div><h1 id="vn"></h1><p class="muted" id="acc"></p></div>${langSwitch()}</header>
    <nav class="tabs">${['queue', 'tonight', ...(role === 'owner' ? ['settings'] : [])].map(x => `<button data-act="tab" data-tab="${x}">${t(x)}</button>`).join('')}</nav>
    <div data-pane="queue"><div id="now"></div><div class="row wrap"><button class="btn" data-act="next" id="nextb">${t('next')}</button>
      <button class="btn ghost" data-act="finish" id="finb">${t('finish')}</button><button class="btn ghost" data-act="open" id="openb"></button></div>
      <div id="list"></div><section class="card"><h2>${t('add_song')}</h2><div class="stack"><input id="who" maxlength="30" placeholder="${t('singer')}" aria-label="${t('singer')}"><div id="form"></div></div></section></div>
    <div data-pane="tonight"><div id="hist"></div></div>
    ${role === 'owner' ? `<div data-pane="settings"><div class="cols"><form class="card stack" id="sf"></form><div><section class="card" id="links"></section><section class="card" id="team"></section></div></div></div>` : ''}</main>`;

  const showTab = () => {
    root.querySelectorAll('[data-pane]').forEach(p => { p.hidden = p.dataset.pane !== tab; });
    root.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  };
  function drawHead() {
    $('#vn').textContent = venue.name;
    const live = access && access.until > d.serverNow();
    $('#acc').textContent = live ? t('until', { d: fmtDate(access.until) }) : t(access ? 'expired' : 'pending');
    $('#acc').classList.toggle('warn-text', !live);
  }
  function drawQueue() {
    $('#now').innerHTML = nowCard(state);
    $('#nextb').disabled = !queue.length; $('#finb').disabled = !state.item;
    $('#openb').textContent = t(venue.open ? 'accepting' : 'not_accepting');
    $('#openb').classList.toggle('off', !venue.open);
    $('#list').innerHTML = queue.length ? `<ol class="queue">${queue.map((q, i) => `<li><div class="q-main"><b>${esc(q.name)}</b><span class="muted">${esc(q.title)}</span></div>
      <button class="icon" data-act="up" data-i="${i}" ${i ? '' : 'disabled'} aria-label="↑">↑</button><button class="icon" data-act="down" data-i="${i}" ${i < queue.length - 1 ? '' : 'disabled'} aria-label="↓">↓</button>
      <button class="icon" data-act="del" data-key="${esc(q.key)}" aria-label="${t('remove')}">✕</button></li>`).join('')}</ol>` : `<p class="empty">${t('stage_free')}</p>`;
    if (formMode !== venue.mode) {
      formMode = venue.mode;
      songForm($('#form'), venue.mode, async song => { await d.addStaffSong(vid, song, $('#who').value.trim() || t('bar')); $('#who').value = ''; toast(t('added')); return true; });
    }
  }
  function drawHist() {
    const seen = new Set();
    const canBlock = h => { const ok = !members[h.uid] && !blocked[h.uid] && !seen.has(h.uid); seen.add(h.uid); return ok; };
    const list = [...queue.map(q => ({ ...q, wait: true })), ...history];
    $('#hist').innerHTML = `<h2>${t('sung', { n: history.length })}</h2>` + (list.length ? `<ul class="queue plain">${list.map(h => `<li><div class="q-main"><b>${esc(h.name)}</b><span class="muted">${esc(h.title)}${h.wait ? ' · ' + t('queue') : ''}</span></div>
      ${canBlock(h) ? `<button class="linkish" data-act="block" data-uid="${esc(h.uid)}" data-name="${esc(h.name)}">${t('block')}</button>` : ''}</li>`).join('')}</ul>` : `<p class="empty">${t('nothing_yet')}</p>`)
      + (Object.keys(blocked).length ? `<h2>${t('blocked_list')}</h2><ul class="queue plain">${Object.entries(blocked).map(([u, n]) => `<li><div class="q-main"><b>${esc(n)}</b></div><button class="linkish" data-act="unblock" data-uid="${esc(u)}">${t('unblock')}</button></li>`).join('')}</ul>` : '');
  }
  function drawSettings() {
    if (role !== 'owner') return;
    const f = $('#sf');
    if (!f.contains(document.activeElement)) {
      const inp = (k, l, max) => `<label>${t(l)}<input name="${k}" maxlength="${max}" value="${esc(venue[k])}"></label>`;
      const sel = (k, l, o) => `<label>${t(l)}<select name="${k}">${o.map(([v, n]) => `<option value="${v}" ${String(venue[k]) === String(v) ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
      f.innerHTML = inp('name', 'f_name', 60) + inp('tagline', 'f_tagline', 80) + inp('address', 'f_address', 120) + inp('mapUrl', 'f_map', 300)
        + sel('mode', 'f_mode', [['host', t('m_host')], ['youtube', t('m_yt')]]) + sel('songsPerGuest', 'f_limit', [[1, 1], [2, 2], [3, 3]])
        + sel('lang', 'f_lang', [['ru', 'Русский'], ['en', 'English'], ['ka', 'ქართული']]) + `<label>${t('f_accent')}<input type="color" name="accent" value="${esc(venue.accent)}"></label><button class="btn">${t('save')}</button>`;
    }
    $('#links').innerHTML = `<h2>${t('links')}</h2><ul class="links">${[['l_tv', { screen: 'tv' }], ['l_print', { screen: 'print' }], ['l_guest', {}]].map(([k, q]) => `<li><a href="${esc(link(vid, q))}" target="_blank" rel="noopener">${t(k)}</a></li>`).join('')}</ul>`;
    $('#team').innerHTML = `<h2>${t('team')}</h2><ul class="queue plain">${Object.entries(members).map(([u, m]) => `<li><div class="q-main"><b>${esc(m.name)}</b><span class="muted">${t(m.role)}</span></div>
      ${m.role === 'staff' ? `<button class="linkish" data-act="kick" data-uid="${esc(u)}">${t('remove')}</button>` : ''}</li>`).join('')}</ul><button class="btn ghost" data-act="invite">${t('make_invite')}</button>
      ${invite ? `<p class="muted small">${t('invite_hint')}</p><input readonly value="${esc(invite)}" onfocus="this.select()">` : ''}`;
  }
  const move = (i, dir) => {
    // Встаём между соседями; остальные записи не трогаем, чтобы не мешать новым заказам
    const a = queue[i + dir], b = queue[i + dir * 2];
    if (!a) return;
    return d.setOrder(vid, queue[i].key, b ? (a.order + b.order) / 2 : a.order + dir * 1000);
  };
  actions(root, {
    tab: x => { tab = x.tab; showTab(); },
    next: () => d.advance(vid, state, queue, venue.mode),
    finish: () => d.finish(vid, state),
    open: () => d.setOpen(vid, !venue.open),
    up: x => move(+x.i, -1), down: x => move(+x.i, 1),
    del: x => d.removeSong(vid, x.key),
    block: x => d.blockGuest(vid, x.uid, x.name), unblock: x => d.unblockGuest(vid, x.uid),
    invite: async () => { invite = link(vid, { join: await d.newInvite(vid) }); drawSettings(); },
    kick: x => d.removeMember(vid, x.uid),
  });
  $('#sf')?.addEventListener('submit', async e => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.target));
    v.songsPerGuest = +v.songsPerGuest; v.name = v.name.trim() || venue.name; v.mapUrl = v.mapUrl.trim();
    if (v.mapUrl && !v.mapUrl.startsWith('https://')) v.mapUrl = 'https://' + v.mapUrl.replace(/^http:\/\//, '');
    document.activeElement?.blur();
    try { await d.saveVenue(vid, v); toast(t('saved')); } catch { toast(t('err'), true); }
  });
  showTab(); drawHead();
  d.watchVenue(vid, v => { if (v) { venue = v; setAccent(v.accent); drawHead(); drawQueue(); drawSettings(); } });
  d.watchQueue(vid, q => { queue = q; drawQueue(); drawHist(); });
  d.watchState(vid, s => { state = s; drawQueue(); });
  d.watch(`blocked/${vid}`, b => { blocked = b || {}; drawHist(); });
  d.watch(`access/${vid}`, a => { access = a; drawHead(); });
  d.watch(`members/${vid}`, m => { members = m || {}; drawSettings(); drawHist(); });
  d.watchHistory(vid, 12, h => { history = h; drawHist(); });
  d.trimHistory(vid);
}
