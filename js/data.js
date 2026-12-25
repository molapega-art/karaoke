// Всё общение с Firebase. Экраны базу напрямую не трогают.
import { firebaseConfig, TRIAL_DAYS, HISTORY_DAYS } from './config.js';
const fb = window.firebase;
fb.initializeApp(firebaseConfig);
const auth = fb.auth();
const db = fb.database();
if (location.hostname === '127.0.0.1' && new URLSearchParams(location.search).has('emu')) {
  auth.useEmulator('http://127.0.0.1:9099', { disableWarnings: true });
  db.useEmulator('127.0.0.1', 9000);
}
const TS = fb.database.ServerValue.TIMESTAMP;
const DAY = 86400000;
let offset = 0;
db.ref('.info/serverTimeOffset').on('value', s => { offset = s.val() || 0; });
export const serverNow = () => Date.now() + offset;

const ready = new Promise(res => { const off = auth.onAuthStateChanged(u => { off(); res(u); }); });
export const currentUser = async () => { await ready; return auth.currentUser; };
export const isStaffUser = u => !!u && !u.isAnonymous;
export async function ensureGuest() {
  await ready;
  if (!auth.currentUser) await auth.signInAnonymously();
  return auth.currentUser;
}
export const signIn = (e, p) => auth.signInWithEmailAndPassword(e, p);
export const signUp = (e, p) => auth.createUserWithEmailAndPassword(e, p);
export const signInGoogle = () => auth.signInWithPopup(new fb.auth.GoogleAuthProvider());
export const resetPassword = e => auth.sendPasswordResetEmail(e);
export const signOut = () => auth.signOut();
export const uid = () => auth.currentUser?.uid;

// Подписка; при отказе правил отдаёт null
export function watch(path, cb) {
  const ref = db.ref(path);
  const h = ref.on('value', s => cb(s.val()), () => cb(null));
  return () => ref.off('value', h);
}
export const get = async path => { try { return (await db.ref(path).once('value')).val(); } catch { return null; } };

export const VID_RE = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/;
export const watchVenue = (vid, cb) => watch(`venues/${vid}`, cb);
export const watchState = (vid, cb) => watch(`state/${vid}`, v => cb(v || { seq: 0, phase: 'idle' }));
export function watchQueue(vid, cb) {
  return watch(`queue/${vid}`, v => cb(Object.entries(v || {})
    .map(([key, x]) => ({ key, ...x }))
    .sort((a, b) => a.order - b.order || (a.key < b.key ? -1 : 1))));
}

// ── Гость ──
export async function addGuestSong(vid, song, name, limit, queue) {
  const me = uid();
  const used = new Set(queue.map(q => q.key));
  for (let i = 0; i < limit; i++) {
    const key = `${me}_${i}`;
    if (used.has(key)) continue;
    await db.ref(`queue/${vid}/${key}`).set({ ...song, uid: me, name, order: TS, at: TS });
    return true;
  }
  return false;
}
export const removeSong = (vid, key) => db.ref(`queue/${vid}/${key}`).remove();

// ── Бар ──
export const addStaffSong = (vid, song, name) =>
  db.ref(`queue/${vid}`).push({ ...song, uid: uid(), name, order: TS, at: TS });
export const setOrder = (vid, key, order) => db.ref(`queue/${vid}/${key}/order`).set(order);

// Следующая песня. seq в правилах растёт строго на 1, поэтому второй такой же вызов
// (конец видео и кнопка одновременно) база отклонит, и песня не проскочит.
export async function advance(vid, state, queue, mode) {
  const n = queue[0];
  const up = {};
  const item = n ? { uid: n.uid, name: n.name, title: n.title, ...(n.videoId ? { videoId: n.videoId } : {}) } : null;
  up[`state/${vid}`] = { seq: (state.seq || 0) + 1, phase: !n ? 'idle' : (mode === 'youtube' ? 'intro' : 'playing'), at: TS, item };
  if (n) {
    up[`queue/${vid}/${n.key}`] = null;
    up[`history/${vid}/${db.ref().push().key}`] = { uid: n.uid, name: n.name, title: n.title, at: TS };
  }
  try { await db.ref().update(up); return true; } catch { return false; }
}
export async function startPlaying(vid, state) {
  try {
    await db.ref(`state/${vid}`).set({ seq: state.seq + 1, phase: 'playing', at: TS, item: state.item });
    return true;
  } catch { return false; }
}
export const finish = (vid, state) => advance(vid, state, [], 'host');
export const setOpen = (vid, v) => db.ref(`venues/${vid}/open`).set(v);
export const blockGuest = (vid, u, name) => db.ref(`blocked/${vid}/${u}`).set(name || '?');
export const unblockGuest = (vid, u) => db.ref(`blocked/${vid}/${u}`).remove();
export const watchHistory = (vid, hours, cb) => {
  const ref = db.ref(`history/${vid}`).orderByChild('at').startAt(serverNow() - hours * 3600000);
  const h = ref.on('value', s => { const a = []; s.forEach(c => { a.push(c.val()); }); cb(a.reverse()); }, () => cb([]));
  return () => ref.off('value', h);
};
// Имена гостей дольше месяца не храним
export async function trimHistory(vid) {
  try {
    const s = await db.ref(`history/${vid}`).orderByChild('at').endAt(serverNow() - HISTORY_DAYS * DAY).limitToFirst(500).once('value');
    const up = {}; s.forEach(c => { up[c.key] = null; });
    if (Object.keys(up).length) await db.ref(`history/${vid}`).update(up);
  } catch { /* не мешает работе */ }
}
export const saveVenue = (vid, patch) => db.ref(`venues/${vid}`).update(patch);

// ── Владелец ──
export async function createVenue(vid, name, lang) {
  const me = uid();
  if (await get(`venues/${vid}`)) return 'taken';
  const trial = !(await get(`trialUsed/${me}`));
  const up = {
    [`venues/${vid}`]: { name, tagline: 'Karaoke Night', address: '', mapUrl: '', accent: '#d63aff', lang, mode: 'host', songsPerGuest: 2, open: true, createdAt: TS },
    [`members/${vid}/${me}`]: { role: 'owner', name: auth.currentUser.email || auth.currentUser.displayName || 'owner' },
    [`userVenues/${me}/${vid}`]: true,
  };
  if (trial) {
    up[`trialUsed/${me}`] = vid;
    // Минута запаса на разницу часов
    up[`access/${vid}`] = { plan: 'trial', until: serverNow() + TRIAL_DAYS * DAY - 60000 };
  }
  await db.ref().update(up);
  return 'ok';
}
export async function newInvite(vid) {
  const b = crypto.getRandomValues(new Uint8Array(12));
  const code = [...b].map(x => (x % 36).toString(36)).join('') + Date.now().toString(36).slice(-4);
  await db.ref(`invites/${vid}`).set(code);
  return code;
}
export async function joinVenue(vid, code) {
  const me = uid();
  if (await get(`members/${vid}/${me}`)) return true;
  try {
    await db.ref().update({
      [`members/${vid}/${me}`]: { role: 'staff', name: auth.currentUser.email || auth.currentUser.displayName || 'staff', code },
      [`userVenues/${me}/${vid}`]: true,
    });
    return true;
  } catch { return false; }
}
export const removeMember = (vid, u) => db.ref(`members/${vid}/${u}`).remove();

// ── Хозяин сервиса ──
export const isServiceAdmin = async () => (await get(`admins/${uid()}`)) === true;
export const setAccess = (vid, until) => db.ref(`access/${vid}`).set({ plan: 'paid', until });
export { DAY };
