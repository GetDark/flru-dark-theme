// Выполняется на document_start, до первой отрисовки страницы.
// Атрибут ставится сразу (тема включена по умолчанию), чтобы не было
// белой вспышки при загрузке; точное состояние применяется, как только
// придёт ответ из storage.
const DEFAULTS = {
  mode: 'on',        // 'on' | 'auto' | 'off'
  from: '20:00',     // начало тёмного окна в режиме 'auto'
  to: '08:00',       // конец тёмного окна
  intensity: 92,     // глубина инверсии, 85..100
  dimImages: false   // приглушать фото и видео
};

const root = document.documentElement;
let settings = { ...DEFAULTS };
let scheduleTimer = null;

root.setAttribute('data-fl-dark', 'on');

function minutesOf(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

// Окно может переходить через полночь (20:00 -> 08:00)
function inSchedule() {
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  const from = minutesOf(settings.from);
  const to = minutesOf(settings.to);
  if (from === to) return true;
  return from < to ? (cur >= from && cur < to) : (cur >= from || cur < to);
}

function apply() {
  const on = settings.mode === 'on' || (settings.mode === 'auto' && inSchedule());
  if (on) {
    root.setAttribute('data-fl-dark', 'on');
    root.style.setProperty('--fl-dark-invert', String(settings.intensity / 100));
    root.style.setProperty('--fl-dark-media', settings.dimImages ? '0.85' : '1');
  } else {
    root.removeAttribute('data-fl-dark');
  }
  // В режиме 'auto' перепроверяем расписание, пока вкладка открыта
  if (scheduleTimer) {
    clearInterval(scheduleTimer);
    scheduleTimer = null;
  }
  if (settings.mode === 'auto') {
    scheduleTimer = setInterval(apply, 30000);
  }
}

// enabled: true/false - формат настроек версии 1.0
function migrate(items) {
  const merged = { ...DEFAULTS, ...items };
  if (items.mode === undefined && typeof items.enabled === 'boolean') {
    merged.mode = items.enabled ? 'on' : 'off';
  }
  return merged;
}

chrome.storage.local.get(null, (items) => {
  settings = migrate(items);
  apply();
});

// Живое обновление во всех открытых вкладках fl.ru без перезагрузки.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  for (const [key, { newValue }] of Object.entries(changes)) {
    if (key in DEFAULTS) settings[key] = newValue;
  }
  apply();
});
