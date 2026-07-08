const BADGES = { on: '', auto: 'AUTO', off: 'OFF' };
const TITLES = {
  on: 'FL.ru Dark Theme: включена',
  auto: 'FL.ru Dark Theme: по расписанию',
  off: 'FL.ru Dark Theme: выключена'
};

function updateAction(mode) {
  chrome.action.setTitle({ title: TITLES[mode] || TITLES.on });
  chrome.action.setBadgeText({ text: BADGES[mode] || '' });
  chrome.action.setBadgeBackgroundColor({ color: mode === 'auto' ? '#4d7a1f' : '#5f6368' });
}

// enabled: true/false - формат настроек версии 1.0
async function getMode() {
  const items = await chrome.storage.local.get(['mode', 'enabled']);
  if (items.mode) return items.mode;
  if (typeof items.enabled === 'boolean') {
    const mode = items.enabled ? 'on' : 'off';
    await chrome.storage.local.set({ mode });
    await chrome.storage.local.remove('enabled');
    return mode;
  }
  return 'on';
}

chrome.runtime.onInstalled.addListener(async () => {
  updateAction(await getMode());
});

chrome.runtime.onStartup.addListener(async () => {
  updateAction(await getMode());
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.mode) {
    updateAction(changes.mode.newValue);
  }
});
