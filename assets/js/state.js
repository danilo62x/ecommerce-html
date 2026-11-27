/* ===== Global UI state (theme + cart drawer) — backed by localStorage ===== */
/* Mirrors the React storefront's useUiStore. Persist key: "shop-ui" (darkMode only). */
(function (global) {
  const STORAGE_KEY = 'shop-ui';

  const DEFAULTS = {
    darkMode: false,
    cartDrawerOpen: false,
  };

  let state = { ...DEFAULTS };
  const listeners = new Set();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        state = { ...DEFAULTS, darkMode: !!parsed.darkMode };
      }
    } catch (_) {}
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ darkMode: state.darkMode }));
    } catch (_) {}
  }

  function set(patch) {
    state = { ...state, ...patch };
    persist();
    listeners.forEach((cb) => cb(state));
  }

  function get() {
    return state;
  }

  function subscribe(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }

  function applyTheme() {
    const root = document.documentElement;
    if (state.darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
  }

  function toggleDarkMode() {
    set({ darkMode: !state.darkMode });
    applyTheme();
  }

  // notify() is wired to the toast system in layout.js once the chrome is mounted.
  function notify(message, type, duration) {
    if (global.UIToast) global.UIToast(message, type, duration);
    else console.log('[notify]', message);
  }

  load();
  applyTheme();

  global.UIState = {
    get,
    set,
    subscribe,
    applyTheme,
    toggleDarkMode,
    notify,
    notifySuccess: (m) => notify(m, 'success'),
    notifyError: (m) => notify(m, 'error'),
    notifyWarning: (m) => notify(m, 'warning'),
  };
})(window);
