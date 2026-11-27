/* ===== Account layout shell — breadcrumb + sidebar + content slot =====
   Mirrors React AccountLayout. Pages call Account.mount(activeKey) and get back
   the content element to populate. Guards auth (redirect handled by page head). */
(function (global) {
  const LINKS = [
    { href: 'conta.html', icon: 'grid', key: 'account.overview' },
    { href: 'conta-pedidos.html', icon: 'package', key: 'account.orders' },
    { href: 'conta-enderecos.html', icon: 'map-pin', key: 'account.addresses' },
    { href: 'conta-favoritos.html', icon: 'heart', key: 'account.wishlist' },
  ];

  function mount(activeKey) {
    const t = UI.t;
    const page = document.getElementById('page');
    const user = Auth.getUser();
    const initial = (user && user.name && user.name.charAt(0).toUpperCase()) || 'U';

    const nav = LINKS.map((l) => {
      const active = l.key === activeKey;
      return '<a href="' + l.href + '" class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ' + (active ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15' : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800') + '">' + icon(l.icon, { size: 18 }) + t(l.key) + '</a>';
    }).join('');

    page.innerHTML =
      UI.breadcrumb([{ label: t('breadcrumb.home'), to: 'index.html' }, { label: t('account.title') }]) +
      '<h1 class="mb-8 mt-4 text-2xl font-bold text-heading sm:text-3xl">' + t('account.title') + '</h1>' +
      '<div class="grid gap-8 lg:grid-cols-[260px_1fr]">' +
        '<aside><div class="surface-card rounded-2xl border p-5">' +
          '<div class="flex items-center gap-3 border-b border-themed pb-4"><span class="flex h-12 w-12 items-center justify-center rounded-full bg-brand-500 text-lg font-semibold text-white">' + initial + '</span><div class="min-w-0"><p class="truncate font-medium text-heading">' + (user ? user.name : '') + '</p><p class="truncate text-xs text-muted">' + (user ? user.email : '') + '</p></div></div>' +
          '<nav class="mt-4 space-y-1">' + nav +
            '<button type="button" data-account-logout class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-error-600 transition hover:bg-error-50 dark:hover:bg-error-500/10">' + icon('logout', { size: 18 }) + t('common.logout') + '</button>' +
          '</nav>' +
        '</div></aside>' +
        '<div id="account-content"></div>' +
      '</div>';

    if (!page._accountBound) {
      page._accountBound = true;
      page.addEventListener('click', (e) => {
        if (e.target.closest('[data-account-logout]')) {
          Auth.logout();
          UI.notify(t('account.logoutSuccess'), 'info');
          window.location.href = 'index.html';
        }
      });
    }

    return document.getElementById('account-content');
  }

  global.Account = { mount };
})(window);
