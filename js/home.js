import * as d from './data.js';
import { t, getLang } from './i18n.js';
import { BRAND, TRIAL_DAYS } from './config.js';
import { $, esc, toast, actions, langSwitch, link, fmtDate, qrSvg } from './ui.js';

export function loginForm(root, title) {
  root.innerHTML = `<main class="page narrow"><header class="top"><div><h1>${esc(title || BRAND)}</h1></div>${langSwitch()}</header>
    ${title ? '' : `<section class="pitch"><h2>${t('pitch')}</h2><p>${t('pitch2')}</p></section>`}
    <form class="card stack" id="lf"><label>${t('email')}<input name="email" type="email" autocomplete="email" required></label>
    <label>${t('password')}<input name="password" type="password" autocomplete="current-password" minlength="6" required></label>
    <button class="btn" value="in">${t('sign_in')}</button><button class="btn ghost" value="up">${t('sign_up')}</button>
    <button type="button" class="btn ghost" data-act="google">${t('google')}</button><button type="button" class="linkish" data-act="reset">${t('forgot')}</button></form></main>`;
  const f = $('#lf');
  f.addEventListener('submit', async e => {
    e.preventDefault();
    try { await (e.submitter?.value === 'up' ? d.signUp : d.signIn)(f.email.value.trim(), f.password.value); location.reload(); }
    catch { toast(t('auth_err'), true); }
  });
  actions(root, {
    google: async () => { await d.signInGoogle(); location.reload(); },
    reset: async () => { if (!f.email.reportValidity()) return; await d.resetPassword(f.email.value.trim()); toast(t('reset_sent')); },
  });
}

export async function homeScreen(root) {
  const [mine, admin, used] = await Promise.all([d.get(`userVenues/${d.uid()}`), d.isServiceAdmin(), d.get(`trialUsed/${d.uid()}`)]);
  const vids = Object.keys(mine || {});
  const list = (await Promise.all(vids.map(async v => [v, await d.get(`venues/${v}`), await d.get(`access/${v}`)]))).filter(x => x[1]);
  root.innerHTML = `<main class="page narrow"><header class="top"><h1>${t('my_venues')}</h1>${langSwitch()}</header>
    ${list.length ? `<ul class="queue plain">${list.map(([v, x, a]) => `<li><a class="q-main" href="${esc(link(v, { screen: 'admin' }))}"><b>${esc(x.name)}</b><span class="muted">${a ? t('until', { d: fmtDate(a.until) }) : t('pending')}</span></a></li>`).join('')}</ul>` : ''}
    <form class="card stack" id="cf"><h2>${t('new_venue')}</h2>${used ? '' : `<p class="muted">${t('trial_note', { n: TRIAL_DAYS })}</p>`}
    <label>${t('f_name')}<input name="name" maxlength="60" required></label><label>${t('f_id')}<input name="vid" maxlength="30" autocapitalize="none" spellcheck="false" required></label>
    <button class="btn">${t('create')}</button></form>
    <p>${admin ? `<a href="?screen=service${location.search.includes('emu') ? '&emu' : ''}">${t('service')}</a> · ` : ''}<button class="linkish" data-act="out">${t('sign_out')}</button></p></main>`;
  actions(root, { out: async () => { await d.signOut(); location.reload(); } });
  $('#cf').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, b = $('.btn', f), vid = f.vid.value.trim().toLowerCase();
    if (!d.VID_RE.test(vid)) return toast(t('id_bad'), true);
    b.disabled = true;
    try {
      const r = await d.createVenue(vid, f.name.value.trim(), getLang());
      if (r === 'taken') toast(t('id_taken'), true); else location.href = link(vid, { screen: 'admin' });
    } catch (x) { console.warn(x); toast(t('err'), true); } finally { b.disabled = false; }
  });
}

export async function serviceScreen(root) {
  const draw = async () => {
    const [v, a] = await Promise.all([d.get('venues'), d.get('access')]);
    root.innerHTML = `<main class="page"><h1>${t('service')}</h1><ul class="queue plain">${Object.entries(v || {}).sort((x, y) => y[1].createdAt - x[1].createdAt).map(([id, x]) => {
      const u = a?.[id]?.until, live = u > d.serverNow();
      return `<li><div class="q-main"><b>${esc(x.name)}</b><span class="muted">${esc(id)} · ${live ? t('until', { d: fmtDate(u) }) : t('pending')}</span></div>
        <button class="linkish" data-act="plus" data-id="${esc(id)}" data-u="${live ? u : ''}">${t('plus30')}</button>${live ? `<button class="linkish" data-act="off" data-id="${esc(id)}">${t('turn_off')}</button>` : ''}</li>`;
    }).join('')}</ul></main>`;
  };
  actions(root, {
    plus: async x => { await d.setAccess(x.id, (+x.u || d.serverNow()) + 30 * d.DAY); await draw(); },
    off: async x => { await d.setAccess(x.id, d.serverNow()); await draw(); },
  });
  await draw();
}

export function printScreen(root, vid, venue) {
  root.innerHTML = `<div class="print"><button class="btn noprint" onclick="print()">${t('print_btn')}</button><div class="sheet">${'x'.repeat(4).split('').map(() => `<div class="tent"><b>${esc(venue.name)}</b>
    <div class="qr">${qrSvg(link(vid))}</div><p>Закажи песню<br>Request a song<br>შეუკვეთე სიმღერა</p></div>`).join('')}</div></div>`;
}
