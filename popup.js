const DEFAULTS = {
  mode: 'on',
  from: '20:00',
  to: '08:00',
  intensity: 92,
  dimImages: false
};

// При открытии popup.html как обычного файла (вне расширения) chrome.storage
// недоступен: работаем в демо-режиме без сохранения.
const storage = globalThis.chrome?.storage?.local;

const modeInputs = [...document.querySelectorAll('input[name="mode"]')];
const schedule = document.getElementById('schedule');
const fromInput = document.getElementById('from');
const toInput = document.getElementById('to');
const intensityInput = document.getElementById('intensity');
const intensityValue = document.getElementById('intensityValue');
const dimImagesInput = document.getElementById('dimImages');

function render(settings) {
  for (const input of modeInputs) {
    input.checked = input.value === settings.mode;
  }
  schedule.hidden = settings.mode !== 'auto';
  fromInput.value = settings.from;
  toInput.value = settings.to;
  intensityInput.value = settings.intensity;
  intensityValue.textContent = `${settings.intensity}%`;
  dimImagesInput.checked = settings.dimImages;
}

function save(patch) {
  if (storage) storage.set(patch);
}

// enabled: true/false - формат настроек версии 1.0
function migrate(items) {
  const merged = { ...DEFAULTS, ...items };
  if (items.mode === undefined && typeof items.enabled === 'boolean') {
    merged.mode = items.enabled ? 'on' : 'off';
  }
  return merged;
}

function init(settings) {
  render(settings);

  for (const input of modeInputs) {
    input.addEventListener('change', () => {
      schedule.hidden = input.value !== 'auto';
      save({ mode: input.value });
    });
  }

  fromInput.addEventListener('change', () => save({ from: fromInput.value || DEFAULTS.from }));
  toInput.addEventListener('change', () => save({ to: toInput.value || DEFAULTS.to }));

  intensityInput.addEventListener('input', () => {
    const value = Number(intensityInput.value);
    intensityValue.textContent = `${value}%`;
    save({ intensity: value });
  });

  dimImagesInput.addEventListener('change', () => save({ dimImages: dimImagesInput.checked }));
}

if (storage) {
  storage.get(null, (items) => init(migrate(items)));
} else {
  init({ ...DEFAULTS });
}
