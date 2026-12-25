// Сквозная проверка экранов в браузере на эмуляторах. YouTube подменён заглушкой.
import http from 'node:http'; import assert from 'node:assert/strict'; import { readFile, mkdir } from 'node:fs/promises'; import path from 'node:path';
import { chromium } from 'playwright-core';
const root = process.cwd(), shots = process.env.SHOTS; if (shots) await mkdir(shots, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer(async (q, r) => {
  let f = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (f === '/') f = '/index.html';
  try { const b = await readFile(path.join(root, path.normalize(f))); r.writeHead(200, { 'content-type': types[path.extname(f)] || 'text/plain' }); r.end(b); } catch { r.writeHead(404); r.end(); }
}).listen(5050, '127.0.0.1');
let executablePath = process.env.CHROME, args = [];
if (!executablePath) { const c = (await import('@sparticuz/chromium')).default; executablePath = await c.executablePath(); args = c.args.filter(a => a !== '--single-process'); }
const browser = await chromium.launch({ executablePath, args });
const FAKE_YT = `window.__yt=[];window.YT={Player:function(id,o){this.s=-1;const p=this;p.loadVideoById=v=>{p.s=1;window.__yt.push(v);setTimeout(()=>o.events.onStateChange({data:1}),20)};p.stopVideo=()=>{p.s=5};p.getPlayerState=()=>p.s;window.__end=()=>{p.s=0;o.events.onStateChange({data:0})};window.__fail=()=>o.events.onError({data:150});setTimeout(()=>o.events.onReady({target:p}),20)}};onYouTubeIframeAPIReady();`;
// Каждый прогон начинается с пустых эмуляторов
await fetch('http://127.0.0.1:9099/emulator/v1/projects/karaoke-fix/accounts', { method: 'DELETE', headers: { authorization: 'Bearer owner' } });
await fetch('http://127.0.0.1:9000/.json?ns=karaoke-fix-default-rtdb', { method: 'DELETE', headers: { authorization: 'Bearer owner' } });
const errors = [];
async function device(name, viewport, locale = 'ru') {
  const c = await browser.newContext({ viewport, locale });
  await c.route(u => u.hostname !== '127.0.0.1', async r => {
    const u = r.request().url(), m = u.match(/firebasejs\/[^/]+\/(firebase-[a-z]+-compat\.js)/);
    if (m) return r.fulfill({ contentType: 'text/javascript', body: await readFile(path.join(root, 'node_modules/firebase', m[1])) });
    if (u.includes('iframe_api')) return r.fulfill({ contentType: 'text/javascript', body: FAKE_YT });
    if (u.includes('oembed')) return r.fulfill({ contentType: 'application/json', body: '{"title":"Кино - Группа крови (караоке)"}' });
    return r.abort();
  });
  const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => errors.push(`${name}: ${e.message}`));
  p.shot = n => shots ? p.screenshot({ path: `${shots}/${n}.png` }) : null; p.go = q => p.goto(`http://127.0.0.1:5050/?${q}&emu`); return p;
}
const PHONE = { width: 390, height: 844 }, PC = { width: 1280, height: 800 }, TV = { width: 1920, height: 1080 };
const see = (p, s) => p.getByText(s).first().waitFor();
let step = '';
try {
  step = 'владелец создаёт бар';
  const own = await device('owner', PC); await own.go('x=1');
  await own.fill('[name=email]', 'owner@example.com'); await own.fill('[name=password]', 'secret123'); await own.shot('01-login'); await own.click('[value=up]');
  await own.fill('[name=name]', 'Сцена'); await own.fill('[name=vid]', 'scena'); await own.click('#cf .btn'); await see(own, 'Доступ до');

  step = 'гости заказывают песни'; const guests = [];
  for (const [n, s] of [['Аня', 'Земфира - Искала'], ['Гио', 'Queen - Don’t Stop Me Now'], [shots ? 'Лео' : '<b>Лео</b>', 'Кино - Группа крови']]) {
    const g = await device('guest ' + n, PHONE); await g.go('v=scena'); await g.fill('#nm', n); await g.click('#nf .btn');
    await g.fill('[name=q]', s); await g.click('#form .btn'); await see(g, 'Готово, ты в очереди'); guests.push(g);
  }
  await see(guests[2], 'Перед тобой: 2'); assert.equal(await guests[2].locator('#list li b b').count(), 0, 'имя гостя не должно стать разметкой');
  await guests[0].fill('[name=q]', 'Мумий Тролль - Утекай'); await guests[0].click('#form .btn'); await see(guests[0], 'Можно держать в очереди песен: 2'); assert.equal(await guests[0].locator('#form').isVisible(), false);

  step = 'экран ведущего без входа'; const tv = await device('tv', TV); await tv.go('v=scena&screen=tv'); await see(tv, 'Сцена свободна'); assert.equal(await tv.locator('.tv-next li').count(), 4);

  step = 'ведущий вызывает и двигает'; await own.click('[data-act=next]'); await tv.locator('.tv-name', { hasText: 'Аня' }).waitFor(); await see(guests[1], 'Ты следующий');
  await guests[1].shot('02-guest'); await tv.shot('03-tv-host'); await own.shot('04-admin');
  await own.locator('[data-act=up]').nth(1).click(); await own.locator('#list li').first().getByText('Лео').waitFor(); await see(guests[2], 'Ты следующий');

  step = 'приём закрыт и блокировка'; await own.click('[data-act=open]'); await see(guests[1], 'Сейчас заявки не принимаются'); await own.click('[data-act=open]'); await guests[1].locator('#form').waitFor();
  await own.click('[data-tab=tonight]'); await own.locator('[data-act=block][data-name="Гио"]').click(); await see(guests[1], 'Бар закрыл тебе приём заявок'); await own.shot('05-tonight'); await own.click('[data-act=unblock]'); await guests[1].locator('#form').waitFor();

  step = 'приглашение сотрудника'; await own.click('[data-tab=settings]'); await own.click('[data-act=invite]'); const inv = await own.inputValue('#team input'); await own.shot('06-settings');
  const st = await device('staff', PHONE); await st.goto(inv); await st.fill('[name=email]', 'staff@example.com'); await st.fill('[name=password]', 'secret123'); await st.click('[value=up]'); await st.locator('#nextb').waitFor(); assert.equal(await st.locator('[data-tab=settings]').count(), 0); await st.shot('07-staff-phone');
  const alien = await device('alien', PC); await alien.go('v=scena&screen=admin'); await alien.fill('[name=email]', 'alien@example.com'); await alien.fill('[name=password]', 'secret123'); await alien.click('[value=up]'); await see(alien, 'нет доступа');

  step = 'режим YouTube'; await own.selectOption('[name=mode]', 'youtube'); await own.click('#sf .btn'); await see(own, 'Сохранено');
  const link = guests[1].locator('[name=q]'); await guests[1].locator('[placeholder="Ссылка на YouTube"]').waitFor(); await link.fill('https://youtu.be/abcdefghijk?si=1'); await guests[1].click('#form .btn'); await see(guests[1], 'Группа крови (караоке)');
  await tv.reload(); await tv.locator('[name=email]').waitFor(); // без входа экран музыку не включает
  // Заявки без видео убираем, на сцене остаётся текстовая песня Ани
  await own.click('[data-tab=queue]'); while (await own.locator('#list li').count() > 1) { const n = await own.locator('#list li').count(); await own.locator('[data-act=del]').first().click(); await own.waitForFunction(k => document.querySelectorAll('#list li').length < k, n); }
  const ytv = await device('yt tv', TV); await ytv.go('v=scena&screen=tv'); await ytv.fill('[name=email]', 'staff@example.com'); await ytv.fill('[name=password]', 'secret123'); await ytv.click('[value=in]'); await ytv.click('#gate button');
  await see(ytv, 'Это видео не проигрывается'); await ytv.locator('#count').waitFor(); await ytv.shot('08-tv-intro');
  await ytv.waitForFunction(() => window.__yt.at(-1) === 'abcdefghijk', null, { timeout: 15000 }); assert.equal(await ytv.locator('#yt').isVisible(), true);
  await ytv.evaluate(() => { window.__end(); window.__end(); }); await see(ytv, 'Сцена свободна'); await own.locator('#nextb[disabled]').waitFor();

  step = 'языки и печать'; await guests[1].click('[data-lang=ka]'); await see(guests[1], 'სიმღერის შეკვეთა'); await guests[1].shot('09-guest-ka'); await own.go('v=scena&screen=print'); await own.locator('.tent').first().waitFor(); assert.equal(await own.locator('.tent svg').count(), 4); await own.shot('10-print');
  for (const [n, g] of [['guest', guests[1]], ['staff', st]]) assert.ok(await g.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'горизонтальная прокрутка: ' + n);
  step = 'нет такого бара'; const x = await device('x', PHONE); await x.go('v=nope-nope'); await see(x, 'Такого бара у нас нет');
  assert.deepEqual(errors, []); console.log('e2e ok');
} catch (e) { console.error('e2e FAIL на шаге:', step, '\n', e.message, errors); process.exitCode = 1; if (shots) for (const [i, c] of browser.contexts().entries()) await c.pages()[0].screenshot({ path: `${shots}/fail-${i}.png` }); }
await browser.close(); srv.close();
