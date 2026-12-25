// Правила базы. Запуск: npm test (нужны Java и Node 20+)
import { test, before, after, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
let env; const TS = { '.sv': 'timestamp' }, DAY = 864e5;
const ctx = (uid, p) => env.authenticatedContext(uid, { firebase: { sign_in_provider: p } }).database();
const guest = u => ctx(u, 'anonymous'), staff = u => ctx(u, 'password');
const venue = o => ({ name: 'Fix', tagline: '', address: '', mapUrl: '', accent: '#d63aff', lang: 'ru', mode: 'host', songsPerGuest: 2, open: true, createdAt: TS, ...o });
const song = (u, o) => ({ uid: u, name: 'Аня', title: 'Песня', order: TS, at: TS, ...o });
const create = (u, v, extra) => ({ [`venues/${v}`]: venue(), [`members/${v}/${u}`]: { role: 'owner', name: 'o' }, [`userVenues/${u}/${v}`]: true, ...extra });
const trial = (u, v, days = 13) => ({ [`trialUsed/${u}`]: v, [`access/${v}`]: { plan: 'trial', until: Date.now() + days * DAY } });
before(async () => { env = await initializeTestEnvironment({ projectId: 'karaoke-fix', database: { host: '127.0.0.1', port: 9000, rules: readFileSync('database.rules.json', 'utf8') } }); });
after(() => env.cleanup());
beforeEach(async () => {
  await env.clearDatabase();
  await env.withSecurityRulesDisabled(c => c.database().ref().set({
    admins: { boss: true },
    venues: { fix: venue(), other: venue() }, access: { fix: { plan: 'paid', until: Date.now() + DAY }, other: { plan: 'paid', until: Date.now() + DAY } },
    members: { fix: { own: { role: 'owner', name: 'o' }, st: { role: 'staff', name: 's' } }, other: { own2: { role: 'owner', name: 'o' } } },
    invites: { fix: 'abcdefabcdef1234' }, state: { fix: { seq: 5, phase: 'playing', at: 1, item: { uid: 'x', name: 'n', title: 't' } } },
  }));
});

test('старые открытые пути закрыты', async () => {
  await assertFails(guest('g').ref('karaoke').set({ a: 1 })); await assertFails(guest('g').ref('karaoke').once('value'));
  await assertFails(env.unauthenticatedContext().database().ref('queue/fix').once('value')); await assertFails(guest('g').ref().once('value'));
});
test('гость: свои песни и не больше лимита', async () => {
  const g = guest('g');
  await assertSucceeds(g.ref('queue/fix/g_0').set(song('g'))); await assertSucceeds(g.ref('queue/fix/g_1').set(song('g')));
  await assertFails(g.ref('queue/fix/g_2').set(song('g'))); await assertFails(g.ref('queue/fix/zzz').set(song('g')));
  await assertFails(g.ref('queue/fix/h_0').set(song('h'))); await assertFails(guest('h').ref('queue/fix/g_0').remove());
  await assertFails(g.ref('queue/fix/g_0/order').set(1)); await assertSucceeds(g.ref('queue/fix/g_0').remove());
});
test('гость не пролезет вперёд и не запишет лишнего', async () => {
  const g = guest('g');
  await assertFails(g.ref('queue/fix/g_0').set(song('g', { order: 1 }))); await assertFails(g.ref('queue/fix/g_0').set(song('g', { title: 'x'.repeat(201) })));
  await assertFails(g.ref('queue/fix/g_0').set(song('g', { junk: 1 }))); await assertFails(g.ref('queue/fix/g_0').set(song('g', { videoId: '"><script>' })));
  await assertFails(g.ref('state/fix').set({ seq: 6, phase: 'idle', at: TS })); await assertFails(g.ref('history/fix').once('value'));
});
test('закрытый приём, блокировка и конец доступа', async () => {
  const s = staff('st'), g = guest('g');
  await assertSucceeds(s.ref('venues/fix/open').set(false)); await assertFails(g.ref('queue/fix/g_0').set(song('g')));
  await assertSucceeds(s.ref('venues/fix/open').set(true)); await assertSucceeds(s.ref('blocked/fix/g').set('Аня')); await assertFails(g.ref('queue/fix/g_0').set(song('g')));
  await assertFails(g.ref('blocked/fix/g').remove()); await assertSucceeds(s.ref('blocked/fix/g').remove()); await assertSucceeds(g.ref('queue/fix/g_0').set(song('g')));
  await assertSucceeds(staff('boss').ref('access/fix').set({ plan: 'paid', until: Date.now() - 1000 }));
  await assertFails(guest('h').ref('queue/fix/h_0').set(song('h'))); await assertFails(s.ref('queue/fix').push(song('st')));
});
test('бары не видят и не трогают друг друга', async () => {
  const s = staff('st');
  await assertFails(s.ref('queue/other').push(song('st'))); await assertFails(s.ref('members/other').once('value')); await assertFails(s.ref('venues/other/open').set(false));
  await assertFails(s.ref('history/other').once('value')); await assertFails(s.ref('venues').once('value')); await assertFails(s.ref('access/other').once('value'));
});
test('сотрудник ведёт очередь, но не настройки', async () => {
  const s = staff('st');
  await guest('g').ref('queue/fix/g_0').set(song('g')); await assertSucceeds(s.ref('queue/fix/g_0/order').set(1));
  await assertFails(s.ref('venues/fix/name').set('Хак')); await assertFails(s.ref('invites/fix').once('value')); await assertSucceeds(staff('own').ref('venues/fix').update({ name: 'Новое' }));
});
test('песня переключается один раз при двух одновременных нажатиях', async () => {
  const st = seq => ({ seq, phase: 'playing', at: TS, item: { uid: 'x', name: 'n', title: 't' } });
  await assertSucceeds(staff('st').ref('state/fix').set(st(6))); await assertFails(staff('own').ref('state/fix').set(st(6)));
});
test('новый бар и один пробный период на вход', async () => {
  const n = staff('new');
  await assertFails(guest('a').ref().update(create('a', 'anon-bar'))); await assertFails(n.ref().update(create('new', 'fix')));
  await assertFails(n.ref().update(create('new', 'mybar', trial('new', 'mybar', 60))));
  await assertSucceeds(n.ref().update(create('new', 'mybar', trial('new', 'mybar')))); await assertSucceeds(n.ref().update(create('new', 'second')));
  await assertFails(n.ref('access/second').set({ plan: 'trial', until: Date.now() + DAY })); await assertFails(n.ref('access/mybar').set({ plan: 'paid', until: Date.now() + 900 * DAY }));
  await assertFails(n.ref('trialUsed/new').remove()); await assertFails(n.ref('admins/new').set(true));
});
test('приглашение сотрудника', async () => {
  const j = c => ({ role: 'staff', name: 'j', code: c });
  await assertFails(staff('j').ref('members/fix/j').set(j('wrong-wrong-1'))); await assertFails(staff('j').ref('members/fix/j').set({ ...j('abcdefabcdef1234'), role: 'owner' }));
  await assertFails(guest('j').ref('members/fix/j').set(j('abcdefabcdef1234'))); await assertSucceeds(staff('j').ref('members/fix/j').set(j('abcdefabcdef1234')));
  await assertFails(staff('j').ref('members/fix/j/role').set('owner')); await assertFails(staff('j').ref('members/other/j').set(j(null)));
  await assertSucceeds(staff('own').ref('members/fix/j').remove()); await assertFails(staff('own').ref('members/fix/own').remove());
});
