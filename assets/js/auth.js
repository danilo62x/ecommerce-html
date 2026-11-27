/* ===== Auth (mock) — mirrors React useAuthStore. Persist key: "shop-auth" =====
   Any non-empty email/password logs in. requireAuth() guards account/checkout. */
(function (global) {
  const STORAGE_KEY = 'shop-auth';
  const DEMO_CREDENTIALS = { email: 'admin@loja.com', password: 'demo123' };

  const DEFAULT_ADDRESS = {
    id: 1,
    label: 'Casa',
    recipient: 'Cliente Demo',
    street: 'Av. das Flores',
    number: '1000',
    complement: 'Apto 42',
    district: 'Centro',
    city: 'São Paulo',
    state: 'SP',
    zip: '01000-000',
    isDefault: true,
  };

  let addressId = 100;
  let user = null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) user = JSON.parse(raw).user || null;
  } catch (_) {}

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ user }));
    } catch (_) {}
  }

  function isAuthenticated() {
    return user !== null;
  }
  function getUser() {
    return user;
  }

  function login(email, password) {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (!email || !password) return resolve(false);
        const base = email.split('@')[0].replace(/[._-]/g, ' ') || 'Cliente';
        user = {
          id: 1,
          name: base.charAt(0).toUpperCase() + base.slice(1),
          email,
          addresses: [{ ...DEFAULT_ADDRESS }],
        };
        persist();
        resolve(true);
      }, 500);
    });
  }

  function register(name, email, password) {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (!name || !email || !password) return resolve(false);
        user = { id: 1, name, email, addresses: [] };
        persist();
        resolve(true);
      }, 500);
    });
  }

  function logout() {
    user = null;
    persist();
  }

  function addAddress(address) {
    if (!user) return;
    const id = ++addressId;
    const isFirst = user.addresses.length === 0;
    user.addresses = [...user.addresses, { ...address, id, isDefault: isFirst || !!address.isDefault }];
    persist();
  }
  function updateAddress(id, patch) {
    if (!user) return;
    user.addresses = user.addresses.map((a) => (a.id === id ? { ...a, ...patch } : a));
    persist();
  }
  function removeAddress(id) {
    if (!user) return;
    user.addresses = user.addresses.filter((a) => a.id !== id);
    persist();
  }

  // Redirect to login.html?redirect=<current page> when not authenticated.
  function requireAuth() {
    if (!isAuthenticated()) {
      const here = window.location.pathname.split('/').pop() || 'index.html';
      const search = window.location.search || '';
      const redirect = encodeURIComponent(here + search);
      window.location.href = `login.html?redirect=${redirect}`;
      return false;
    }
    return true;
  }

  global.Auth = {
    DEMO_CREDENTIALS,
    isAuthenticated,
    getUser,
    login,
    register,
    logout,
    addAddress,
    updateAddress,
    removeAddress,
    requireAuth,
  };
})(window);
