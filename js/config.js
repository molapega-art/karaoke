// Ключ веб-приложения Firebase не секрет: доступ закрывают правила базы (database.rules.json).
export const firebaseConfig = {
  apiKey: 'AIzaSyDgyWPGrTnGytmRS737nrfohj3S7ZsowJ4',
  authDomain: 'karaoke-fix.firebaseapp.com',
  databaseURL: 'https://karaoke-fix-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'karaoke-fix',
  appId: '1:475192476781:web:7f486dd377eb2ebbc62b64',
};

export const BRAND = 'KARAOK.GE';
export const TRIAL_DAYS = 14;
export const INTRO_SECONDS = 10;
export const HISTORY_DAYS = 30;

// Ключ поиска YouTube. Пусто = гость вставляет ссылку. Ключ в открытом коде должен быть
// ограничен по домену в Google Cloud; лимит Google: 100 поисков в сутки на весь проект.
export const YT_SEARCH_KEY = '';
