const D = {
  // гость
  your_name: ['Как тебя объявить?', 'What should we call you?', 'როგორ გამოგაცხადოთ?'],
  name_ph: ['Твоё имя', 'Your name', 'შენი სახელი'],
  go: ['Дальше', 'Continue', 'გაგრძელება'],
  change_name: ['Сменить имя', 'Change name', 'სახელის შეცვლა'],
  on_stage: ['Сейчас на сцене', 'On stage now', 'ახლა სცენაზე'],
  up_next: ['Дальше поют', 'Up next', 'შემდეგი'],
  empty_q: ['В очереди пусто. Будь первым!', 'The queue is empty. Be the first!', 'რიგი ცარიელია. იყავი პირველი!'],
  add_song: ['Заказать песню', 'Request a song', 'სიმღერის შეკვეთა'],
  song_ph: ['Исполнитель и название', 'Artist and title', 'შემსრულებელი და სათაური'],
  link_ph: ['Ссылка на YouTube', 'YouTube link', 'YouTube-ის ბმული'],
  search_ph: ['Исполнитель или название', 'Artist or title', 'შემსრულებელი ან სათაური'],
  search: ['Найти', 'Search', 'ძებნა'],
  add: ['В очередь', 'Add to queue', 'რიგში დამატება'],
  added: ['Готово, ты в очереди', 'Done, you are in the queue', 'მზადაა, რიგში ხარ'],
  mine: ['твоя', 'yours', 'შენი'],
  before_you: ['Перед тобой: {n}', 'Ahead of you: {n}', 'შენამდე: {n}'],
  you_next: ['Ты следующий, готовься!', 'You are next, get ready!', 'შენ ხარ შემდეგი, მოემზადე!'],
  limit: ['Можно держать в очереди песен: {n}. Как споёшь, добавишь ещё.', 'Songs you can have in the queue: {n}. Sing one, then add more.', 'რიგში შეგიძლია გყავდეს სიმღერა: {n}. იმღერე და მერე დაამატე.'],
  closed: ['Сейчас заявки не принимаются', 'Requests are closed right now', 'შეკვეთები ახლა არ მიიღება'],
  blocked: ['Бар закрыл тебе приём заявок. Подойди к бару.', 'The bar has paused your requests. Please talk to the bar.', 'ბარმა შეგიჩერა შეკვეთები. მიდი ბართან.'],
  err: ['Не получилось. Проверь интернет и попробуй ещё раз.', 'That did not work. Check your connection and try again.', 'ვერ მოხერხდა. შეამოწმე ინტერნეტი და სცადე თავიდან.'],
  bad_link: ['Это не похоже на ссылку YouTube', 'That does not look like a YouTube link', 'ეს YouTube-ის ბმულს არ ჰგავს'],
  not_found: ['Ничего не нашлось', 'Nothing found', 'ვერაფერი მოიძებნა'],
  no_venue: ['Такого бара у нас нет. Проверь QR-код.', 'We do not have this venue. Check the QR code.', 'ასეთი ბარი არ გვაქვს. შეამოწმე QR კოდი.'],
  bar: ['бар', 'bar', 'ბარი'],
  // экран
  scan: ['Наведи камеру и закажи песню', 'Scan to request a song', 'დაასკანერე და შეუკვეთე სიმღერა'],
  stage_free: ['Сцена свободна', 'The stage is yours', 'სცენა თავისუფალია'],
  next_song: ['Готовится к выходу', 'Coming up next', 'ემზადება გამოსასვლელად'],
  start: ['Запустить экран', 'Start the screen', 'ეკრანის გაშვება'],
  start_hint: ['Нажми один раз, чтобы браузер разрешил звук', 'Press once so the browser allows sound', 'დააჭირე ერთხელ, რომ ბრაუზერმა ხმა დაუშვას'],
  cant_play: ['Это видео не проигрывается здесь, включаем следующее', 'This video cannot play here, moving on', 'ეს ვიდეო აქ არ ირთვება, გადავდივართ შემდეგზე'],
  songs: ['в очереди: {n}', 'in queue: {n}', 'რიგში: {n}'],
  // админка
  queue: ['Очередь', 'Queue', 'რიგი'],
  tonight: ['Вечер', 'Tonight', 'საღამო'],
  settings: ['Настройки', 'Settings', 'პარამეტრები'],
  next: ['Следующий', 'Next', 'შემდეგი'],
  finish: ['Закончить', 'Finish', 'დასრულება'],
  accepting: ['Закрыть приём заявок', 'Close requests', 'შეკვეთების დახურვა'],
  not_accepting: ['Открыть приём заявок', 'Open requests', 'შეკვეთების გახსნა'],
  singer: ['Кто поёт', 'Singer', 'ვინ მღერის'],
  block: ['Заблокировать', 'Block', 'დაბლოკვა'],
  unblock: ['Вернуть доступ', 'Unblock', 'განბლოკვა'],
  blocked_list: ['Заблокированные', 'Blocked guests', 'დაბლოკილები'],
  sung: ['Спето за вечер: {n}', 'Songs tonight: {n}', 'ამ საღამოს: {n}'],
  nothing_yet: ['Пока никто не пел', 'Nobody has sung yet', 'ჯერ არავის უმღერია'],
  save: ['Сохранить', 'Save', 'შენახვა'],
  saved: ['Сохранено', 'Saved', 'შენახულია'],
  f_name: ['Название бара', 'Venue name', 'ბარის სახელი'],
  f_tagline: ['Подпись под названием', 'Tagline', 'წარწერა სახელის ქვეშ'],
  f_address: ['Адрес', 'Address', 'მისამართი'],
  f_map: ['Ссылка на карту', 'Map link', 'რუკის ბმული'],
  f_accent: ['Цвет', 'Colour', 'ფერი'],
  f_lang: ['Язык гостей по умолчанию', 'Default guest language', 'სტუმრების ენა'],
  f_limit: ['Песен в очереди на гостя', 'Songs per guest in the queue', 'სიმღერა ერთ სტუმარზე'],
  f_mode: ['Откуда музыка', 'Where the music comes from', 'საიდან არის მუსიკა'],
  m_host: ['Музыку включает ведущий, сервис ведёт очередь', 'The host plays the music, the service runs the queue', 'მუსიკას რთავს წამყვანი, სერვისი მართავს რიგს'],
  m_yt: ['Экран сам включает видео с YouTube', 'The screen plays YouTube videos itself', 'ეკრანი თვითონ რთავს YouTube-ს'],
  links: ['Экраны и QR', 'Screens and QR', 'ეკრანები და QR'],
  l_tv: ['Экран для телевизора', 'TV screen', 'ტელევიზორის ეკრანი'],
  l_print: ['QR для печати', 'QR to print', 'QR დასაბეჭდად'],
  l_guest: ['Страница гостя', 'Guest page', 'სტუმრის გვერდი'],
  team: ['Команда', 'Team', 'გუნდი'],
  make_invite: ['Создать ссылку для сотрудника', 'Create a staff link', 'თანამშრომლის ბმულის შექმნა'],
  invite_hint: ['Отправь ссылку сотруднику. Новая ссылка отключает старую.', 'Send this link to a staff member. A new link turns the old one off.', 'გაუგზავნე ბმული თანამშრომელს. ახალი ბმული ძველს თიშავს.'],
  remove: ['Убрать', 'Remove', 'წაშლა'],
  owner: ['владелец', 'owner', 'მფლობელი'],
  staff: ['сотрудник', 'staff', 'თანამშრომელი'],
  until: ['Доступ до {d}', 'Access until {d}', 'წვდომა {d}-მდე'],
  expired: ['Доступ закончился. Заявки не принимаются, пока его не продлят.', 'Access has ended. Requests are off until it is renewed.', 'წვდომა დასრულდა. შეკვეთები გამორთულია განახლებამდე.'],
  no_access: ['У этого входа нет доступа к бару', 'This login has no access to the venue', 'ამ ანგარიშს ბარზე წვდომა არ აქვს'],
  joined: ['Доступ к бару открыт', 'You now have access to the venue', 'ბარზე წვდომა გახსნილია'],
  bad_invite: ['Ссылка больше не действует. Попроси новую у владельца.', 'This link no longer works. Ask the owner for a new one.', 'ბმული აღარ მოქმედებს. სთხოვე მფლობელს ახალი.'],
  // вход
  pitch: ['Караоке-очередь для бара', 'A karaoke queue for your bar', 'კარაოკეს რიგი ბარისთვის'],
  pitch2: ['Гости заказывают песни с телефона по QR-коду, на экране видно, кто поёт и кто следующий.', 'Guests request songs from their phones with a QR code, and the screen shows who is singing and who is next.', 'სტუმრები QR კოდით უკვეთენ სიმღერებს ტელეფონიდან, ეკრანზე ჩანს ვინ მღერის და ვინ არის შემდეგი.'],
  email: ['Почта', 'Email', 'ელფოსტა'],
  password: ['Пароль', 'Password', 'პაროლი'],
  sign_in: ['Войти', 'Sign in', 'შესვლა'],
  sign_up: ['Создать вход', 'Create a login', 'ანგარიშის შექმნა'],
  google: ['Войти через Google', 'Continue with Google', 'Google-ით შესვლა'],
  forgot: ['Забыли пароль?', 'Forgot the password?', 'დაგავიწყდა პაროლი?'],
  reset_sent: ['Письмо для смены пароля отправлено', 'Password reset email sent', 'პაროლის შეცვლის წერილი გაგზავნილია'],
  sign_out: ['Выйти', 'Sign out', 'გასვლა'],
  auth_err: ['Не удалось войти. Проверь почту и пароль.', 'Could not sign in. Check the email and password.', 'შესვლა ვერ მოხერხდა. შეამოწმე ელფოსტა და პაროლი.'],
  my_venues: ['Мои бары', 'My venues', 'ჩემი ბარები'],
  new_venue: ['Добавить бар', 'Add a venue', 'ბარის დამატება'],
  f_id: ['Адрес страницы, латиницей', 'Page address, latin letters', 'გვერდის მისამართი, ლათინურად'],
  id_taken: ['Такой адрес уже занят', 'This address is taken', 'ეს მისამართი დაკავებულია'],
  id_bad: ['От 3 до 30 знаков: латинские буквы, цифры и дефис', '3 to 30 characters: latin letters, digits and hyphens', '3-დან 30 სიმბოლომდე: ლათინური ასოები, ციფრები და დეფისი'],
  create: ['Создать', 'Create', 'შექმნა'],
  trial_note: ['Первый бар работает {n} дней бесплатно', 'The first venue is free for {n} days', 'პირველი ბარი {n} დღე უფასოა'],
  pending: ['Ждёт включения', 'Waiting for activation', 'ელოდება ჩართვას'],
  service: ['Все бары', 'All venues', 'ყველა ბარი'],
  plus30: ['+30 дней', '+30 days', '+30 დღე'],
  turn_off: ['Отключить', 'Turn off', 'გამორთვა'],
  print_title: ['Закажи песню', 'Request a song', 'შეუკვეთე სიმღერა'],
  print_btn: ['Печать', 'Print', 'ბეჭდვა'],
  loading: ['Загрузка', 'Loading', 'იტვირთება'],
};
const LANGS = ['ru', 'en', 'ka'];
let lang = 'ru';
export const getLang = () => lang;
export function initLang(fallback) {
  const saved = localStorage.getItem('kq_lang');
  lang = LANGS.includes(saved) ? saved : (LANGS.includes(fallback) ? fallback : 'ru');
  document.documentElement.lang = lang;
}
export function setLang(l) {
  if (!LANGS.includes(l)) return;
  localStorage.setItem('kq_lang', l); lang = l; document.documentElement.lang = l;
}
export function t(key, vars) {
  let s = (D[key] || [key])[LANGS.indexOf(lang)] ?? key;
  if (vars) for (const k in vars) s = s.replace(`{${k}}`, vars[k]);
  return s;
}
export const DICT = D;
