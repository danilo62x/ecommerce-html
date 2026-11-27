/* ===== Lightweight i18n — loads JSON locale, t() with interpolation + plurals ===== */
(function (global) {
  const LANGUAGES = [
    { code: 'pt-BR', label: 'Português', flag: '🇧🇷' },
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'es', label: 'Español', flag: '🇪🇸' },
  ];

  let dict = {};
  let current = (() => {
    try {
      return localStorage.getItem('lang') || 'pt-BR';
    } catch (_) {
      return 'pt-BR';
    }
  })();

  const readyCallbacks = [];
  let isReady = false;

  function lookup(key) {
    return key.split('.').reduce((o, k) => (o && o[k] != null ? o[k] : undefined), dict);
  }

  // t(key, opts?) — opts may carry { count, ... } for {{var}} interpolation.
  // i18next-style plural: when `count` is present and != 1, prefer `<key>_other`.
  function t(key, opts) {
    opts = opts || {};
    let v;
    if (opts.count != null && opts.count !== 1) {
      v = lookup(key + '_other');
    }
    if (typeof v !== 'string') v = lookup(key);
    if (typeof v !== 'string') return key;
    return v.replace(/\{\{(\w+)\}\}/g, (m, name) => (opts[name] != null ? String(opts[name]) : m));
  }

  function apply(root) {
    (root || document).querySelectorAll('[data-i18n]').forEach((el) => {
      const v = lookup(el.getAttribute('data-i18n'));
      if (typeof v === 'string') el.textContent = v;
    });
    (root || document).querySelectorAll('[data-i18n-ph]').forEach((el) => {
      const v = lookup(el.getAttribute('data-i18n-ph'));
      if (typeof v === 'string') el.setAttribute('placeholder', v);
    });
  }

  async function load(lang) {
    try {
      const res = await fetch(`assets/i18n/${lang}.json`);
      dict = await res.json();
    } catch (_) {
      dict = {};
    }
    document.documentElement.lang = lang;
    apply(document);
    isReady = true;
    document.dispatchEvent(new CustomEvent('i18n:changed', { detail: { lang } }));
    while (readyCallbacks.length) readyCallbacks.shift()();
  }

  async function setLang(lang) {
    current = lang;
    try {
      localStorage.setItem('lang', lang);
    } catch (_) {}
    await load(lang);
  }

  // Run cb once the active locale dictionary is loaded (immediately if ready).
  function whenReady(cb) {
    if (isReady) cb();
    else readyCallbacks.push(cb);
  }

  global.I18n = {
    LANGUAGES,
    t,
    apply,
    setLang,
    whenReady,
    getLang: () => current,
    isReady: () => isReady,
    init: () => load(current),
  };

  // Kick off the initial load right away.
  global.I18n.init();
})(window);
