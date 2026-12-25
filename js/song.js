// Поле заказа песни: текстом (музыку включает ведущий) или с YouTube
import { YT_SEARCH_KEY } from './config.js';
import { t } from './i18n.js';
import { $, esc, thumb, toast } from './ui.js';

export const ytId = s => (String(s).match(/(?:[?&]v=|youtu\.be\/|\/shorts\/|\/embed\/)([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/) || [])[1] || null;
async function ytTitle(id) {
  try {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent('https://www.youtube.com/watch?v=' + id)}`);
    if (r.ok) return (await r.json()).title;
  } catch { /* без названия тоже можно */ }
  return null;
}
const decode = s => { const e = document.createElement('textarea'); e.innerHTML = s; return e.value; };
const cache = {};
async function search(q) {
  const k = q.toLowerCase();
  if (cache[k]) return cache[k];
  const r = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=10&q=${encodeURIComponent(q)}&key=${YT_SEARCH_KEY}`);
  if (!r.ok) throw new Error('search ' + r.status);
  return cache[k] = (await r.json()).items.map(v => ({ videoId: v.id.videoId, title: decode(v.snippet.title).slice(0, 200) }));
}

export function songForm(root, mode, onAdd) {
  const yt = mode === 'youtube', canSearch = yt && !!YT_SEARCH_KEY;
  root.innerHTML = `<form class="row"><input name="q" autocomplete="off" maxlength="200" enterkeyhint="${canSearch ? 'search' : 'send'}"
    aria-label="${t(yt ? (canSearch ? 'search_ph' : 'link_ph') : 'song_ph')}" placeholder="${t(yt ? (canSearch ? 'search_ph' : 'link_ph') : 'song_ph')}">
    <button class="btn">${t(canSearch ? 'search' : 'add')}</button></form><div class="results"></div>`;
  const form = $('form', root), input = form.q, btn = $('button', form), out = $('.results', root);
  const send = async song => { if (await onAdd(song)) { input.value = ''; out.innerHTML = ''; } };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q || btn.disabled) return;
    btn.disabled = true;
    try {
      if (!yt) return await send({ title: q });
      const id = ytId(q);
      if (id) return await send({ videoId: id, title: ((await ytTitle(id)) || 'YouTube').slice(0, 200) });
      if (!canSearch) return toast(t('bad_link'), true);
      const list = await search(q);
      out.innerHTML = list.length ? list.map((v, i) => `<button type="button" class="result" data-i="${i}"><img src="${thumb(v.videoId)}" alt=""><span>${esc(v.title)}</span></button>`).join('') : `<p class="muted">${t('not_found')}</p>`;
      out.onclick = ev => { const b = ev.target.closest('[data-i]'); if (b) send(list[+b.dataset.i]).catch(() => toast(t('err'), true)); };
    } catch (x) { console.warn(x); toast(t('err'), true); } finally { btn.disabled = false; }
  });
}
