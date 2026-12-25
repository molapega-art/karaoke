import qrcode from '../vendor/qrcode.mjs';
import { t, getLang, setLang } from './i18n.js';
export const $ = (s, r = document) => r.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const thumb = id => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;

export function qrSvg(text) {
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
}
export function link(vid, extra = {}) {
  const u = new URL(location.pathname, location.origin);
  u.searchParams.set('v', vid);
  for (const k in extra) u.searchParams.set(k, extra[k]);
  if (new URLSearchParams(location.search).has('emu')) u.searchParams.set('emu', '');
  return u.toString();
}
export function setAccent(hex) {
  if (/^#[0-9a-f]{6}$/i.test(hex || '')) document.documentElement.style.setProperty('--accent', hex);
}
export const langSwitch = () => `<div class="langs">${['ru', 'en', 'ka'].map(l =>
  `<button data-lang="${l}" class="${l === getLang() ? 'on' : ''}">${{ ru: 'RU', en: 'EN', ka: 'ქარ' }[l]}</button>`).join('')}</div>`;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-lang]');
  if (b) { setLang(b.dataset.lang); location.reload(); }
});
let toastTimer;
export function toast(msg, bad) {
  let el = $('#toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
  el.textContent = msg; el.className = 'show' + (bad ? ' bad' : '');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.className = ''; }, 3500);
}
// Кнопки: data-act="имя"; пока действие идёт, кнопка отключена
export function actions(root, map) {
  root.addEventListener('click', async e => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled || !map[b.dataset.act]) return;
    b.disabled = true;
    try { await map[b.dataset.act](b.dataset, b); } catch (x) { console.warn(x); toast(t('err'), true); } finally { b.disabled = false; }
  });
}
export const fmtDate = ms => new Date(ms).toLocaleDateString({ ru: 'ru-RU', en: 'en-GB', ka: 'ka-GE' }[getLang()], { day: 'numeric', month: 'long' });
export const nowCard = (state) => state.item ? `
  <section class="now"><div class="label"><i class="pulse"></i>${t('on_stage')}</div>
    <div class="now-name">${esc(state.item.name)}</div><div class="now-title">${esc(state.item.title)}</div></section>` : '';
