import * as d from './data.js';
import { initLang, t } from './i18n.js';
import { setAccent, toast } from './ui.js';
import { guestScreen } from './guest.js';
import { tvScreen } from './tv.js';
import { adminScreen } from './admin.js';
import { homeScreen, loginForm, serviceScreen, printScreen } from './home.js';

const root = document.getElementById('app');
const p = new URLSearchParams(location.search);
const vid = (p.get('v') || '').toLowerCase(), screen = p.get('screen') || '';
const msg = m => { root.innerHTML = `<main class="page narrow"><p class="empty"></p></main>`; root.querySelector('p').textContent = m; };

(async () => {
  initLang();
  const user = await d.currentUser();
  if (!vid) {
    if (!d.isStaffUser(user)) return loginForm(root);
    if (screen === 'service' && await d.isServiceAdmin()) return serviceScreen(root);
    return homeScreen(root);
  }
  const venue = d.VID_RE.test(vid) ? await d.get(`venues/${vid}`) : null;
  initLang(venue?.lang);
  if (!venue) return msg(t('no_venue'));
  setAccent(venue.accent); document.title = `${venue.name} · Karaoke`;

  if (p.get('join')) {
    if (!d.isStaffUser(user)) return loginForm(root, venue.name);
    if (!await d.joinVenue(vid, p.get('join'))) return msg(t('bad_invite'));
    p.delete('join'); p.set('screen', 'admin'); location.search = p.toString(); return;
  }
  if (screen === 'print') return printScreen(root, vid, venue);
  const member = d.isStaffUser(user) ? await d.get(`members/${vid}/${user.uid}`) : null;
  if (screen === 'tv') {
    if (venue.mode === 'youtube' && !member) return loginForm(root, venue.name);
    return tvScreen(root, vid, venue, !!member);
  }
  if (screen === 'admin') {
    if (!d.isStaffUser(user)) return loginForm(root, venue.name);
    if (!member) return msg(t('no_access'));
    return adminScreen(root, vid, venue, member.role);
  }
  return guestScreen(root, vid, venue);
})().catch(e => { console.error(e); toast(t('err'), true); });
