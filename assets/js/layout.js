/* ===== Storefront layout + shared component library =====
   Injects navbar + footer + cart drawer + toast stack around #app content,
   wires global cart/wishlist/theme/lang handlers, and exposes render helpers
   (ProductCard, RatingStars, PriceTag, EmptyState, Breadcrumb, Pagination,
   QuantityStepper) used by every page. Mirrors the React StoreLayout chrome. */
(function (global) {
  const LANGS = [
    { code: 'pt-BR', label: 'Português', flag: '🇧🇷' },
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'es', label: 'Español', flag: '🇪🇸' },
  ];

  function t(key, opts) {
    return global.I18n ? global.I18n.t(key, opts) : key;
  }
  function lang() {
    return global.I18n ? global.I18n.getLang() : 'pt-BR';
  }
  function fmt(v) {
    return Data.formatPrice(v, lang());
  }

  // Load shared scripts once (pwa).
  (function loadScriptsOnce() {
    ['assets/js/pwa.js'].forEach((src) => {
      if (!document.querySelector(`script[src="${src}"]`)) {
        const sc = document.createElement('script');
        sc.src = src;
        document.head.appendChild(sc);
      }
    });
  })();

  // ============================================================
  // Shared render helpers
  // ============================================================
  function ratingStars(rating, opts) {
    opts = opts || {};
    const size = opts.size || 16;
    const pct = Math.max(0, Math.min(100, (rating / 5) * 100));
    const star = (filled) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${filled ? 0 : 1.5}"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
    const five = [0, 1, 2, 3, 4].map(() => star(false)).join('');
    const fiveFilled = [0, 1, 2, 3, 4].map(() => star(true)).join('');
    return (
      `<span class="inline-flex items-center gap-1.5 ${opts.className || ''}">` +
      `<span class="relative inline-block" style="width:${size * 5}px;height:${size}px" aria-hidden="true">` +
      `<span class="absolute inset-0 flex text-gray-300 dark:text-gray-600">${five}</span>` +
      `<span class="absolute inset-0 flex overflow-hidden text-warning-400" style="width:${pct}%">${fiveFilled}</span>` +
      `</span>` +
      (opts.showValue ? `<span class="text-sm font-medium text-heading">${rating.toFixed(1)}</span>` : '') +
      (opts.count != null ? `<span class="text-sm text-muted">(${opts.count})</span>` : '') +
      `</span>`
    );
  }

  const PRICE_SIZES = { sm: 'text-base', md: 'text-lg', lg: 'text-2xl' };
  function priceTag(price, priceOld, opts) {
    opts = opts || {};
    const size = opts.size || 'md';
    const pct = Data.discountPercent(price, priceOld);
    return (
      `<div class="flex flex-wrap items-baseline gap-2">` +
      `<span class="font-bold text-heading ${PRICE_SIZES[size]}">${fmt(price)}</span>` +
      (priceOld && priceOld > price ? `<span class="text-sm text-muted line-through">${fmt(priceOld)}</span>` : '') +
      (opts.showBadge && pct > 0
        ? `<span class="rounded-full bg-error-50 px-2 py-0.5 text-xs font-semibold text-error-600 dark:bg-error-500/15 dark:text-error-500">-${pct}%</span>`
        : '') +
      `</div>`
    );
  }

  function emptyState(opts) {
    opts = opts || {};
    return (
      `<div class="flex flex-col items-center justify-center py-16 text-center">` +
      `<span class="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon(opts.icon || 'package', { size: 28 })}</span>` +
      `<h3 class="mt-5 text-lg font-semibold text-heading">${opts.title || ''}</h3>` +
      (opts.description ? `<p class="mt-2 max-w-sm text-sm text-muted">${opts.description}</p>` : '') +
      (opts.action ? `<div class="mt-6">${opts.action}</div>` : '') +
      `</div>`
    );
  }

  function breadcrumb(items) {
    const lis = items
      .map((item, i) => {
        const last = i === items.length - 1;
        const content =
          item.to && !last
            ? `<a href="${item.to}" class="text-muted transition hover:text-brand-600 dark:hover:text-brand-400">${item.label}</a>`
            : `<span ${last ? 'aria-current="page"' : ''} class="${last ? 'font-medium text-heading' : 'text-muted'}">${item.label}</span>`;
        const sep = !last ? icon('chevron-right', { size: 14, className: 'text-gray-400' }) : '';
        return `<li class="flex items-center gap-1.5">${content}${sep}</li>`;
      })
      .join('');
    return `<nav aria-label="Breadcrumb"><ol class="flex flex-wrap items-center gap-1.5 text-sm">${lis}</ol></nav>`;
  }

  function pagination(page, totalPages) {
    if (totalPages <= 1) return '';
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) pages.push(i);
      else if (pages[pages.length - 1] !== '...') pages.push('...');
    }
    const btn = 'flex h-10 min-w-10 items-center justify-center rounded-lg border border-themed px-3 text-sm font-medium transition disabled:opacity-40';
    let html = `<nav class="flex items-center justify-center gap-2" aria-label="Pagination">`;
    html += `<button type="button" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''} class="${btn} text-muted hover:text-heading" aria-label="Previous">${icon('chevron-left', { size: 16 })}</button>`;
    pages.forEach((p) => {
      if (p === '...') html += `<span class="px-1 text-muted">…</span>`;
      else
        html += `<button type="button" data-page="${p}" class="${btn} ${p === page ? 'border-brand-500 bg-brand-500 text-white' : 'text-body hover:text-heading'}">${p}</button>`;
    });
    html += `<button type="button" data-page="${page + 1}" ${page >= totalPages ? 'disabled' : ''} class="${btn} text-muted hover:text-heading" aria-label="Next">${icon('chevron-right', { size: 16 })}</button>`;
    html += `</nav>`;
    return html;
  }

  // QuantityStepper markup. Pair with delegated handlers via data-qty-* attrs.
  function quantityStepper(value, opts) {
    opts = opts || {};
    const min = opts.min != null ? opts.min : 1;
    const max = opts.max != null ? opts.max : 99;
    const dim = opts.size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
    const minw = opts.size === 'sm' ? 'min-w-8' : 'min-w-10';
    const id = opts.id || '';
    return (
      `<div class="inline-flex items-center rounded-lg border border-themed" data-qty data-qty-id="${id}" data-qty-min="${min}" data-qty-max="${max}" data-qty-value="${value}">` +
      `<button type="button" data-qty-dec ${value <= min ? 'disabled' : ''} aria-label="-" class="${dim} flex items-center justify-center text-muted transition hover:text-heading disabled:opacity-40">${icon('minus', { size: 16 })}</button>` +
      `<span data-qty-display class="${minw} text-center text-sm font-medium text-heading">${value}</span>` +
      `<button type="button" data-qty-inc ${value >= max ? 'disabled' : ''} aria-label="+" class="${dim} flex items-center justify-center text-muted transition hover:text-heading disabled:opacity-40">${icon('plus', { size: 16 })}</button>` +
      `</div>`
    );
  }

  // ProductCard — grid (default) or list.
  function productCard(p, layoutMode) {
    layoutMode = layoutMode || 'grid';
    const image = Data.productImages(p.slug, 1)[0];
    const pct = Data.discountPercent(p.price, p.priceOld);
    const outOfStock = p.stock === 0;
    const wished = Wishlist.has(p.id);
    const href = `produto.html?slug=${p.slug}`;

    if (layoutMode === 'list') {
      return (
        `<a href="${href}" class="surface-card group flex gap-4 rounded-2xl border p-4 transition hover:shadow-theme-md">` +
        `<div class="relative h-32 w-32 shrink-0 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">` +
        `<img src="${image}" alt="${p.name}" loading="lazy" class="h-full w-full object-cover"/>` +
        (pct > 0 ? `<span class="absolute left-2 top-2 rounded-full bg-error-500 px-2 py-0.5 text-xs font-semibold text-white">-${pct}%</span>` : '') +
        `</div>` +
        `<div class="flex flex-1 flex-col">` +
        `<p class="text-xs font-medium uppercase tracking-wide text-muted">${p.brand}</p>` +
        `<h3 class="mt-0.5 font-semibold text-heading group-hover:text-brand-600">${p.name}</h3>` +
        ratingStars(p.rating, { count: p.reviewsCount, className: 'mt-1.5' }) +
        `<p class="mt-2 line-clamp-2 text-sm text-muted">${p.description}</p>` +
        `<div class="mt-auto flex items-center justify-between pt-3">` +
        priceTag(p.price, p.priceOld) +
        `<button type="button" data-add-cart="${p.id}" ${outOfStock ? 'disabled' : ''} class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50">${icon('cart', { size: 16 })}${outOfStock ? t('product.outOfStock') : t('product.addToCart')}</button>` +
        `</div></div></a>`
      );
    }

    let badges = '';
    if (pct > 0) badges += `<span class="rounded-full bg-error-500 px-2.5 py-1 text-xs font-semibold text-white">-${pct}%</span>`;
    if (p.isNew) badges += `<span class="rounded-full bg-success-500 px-2.5 py-1 text-xs font-semibold text-white">${t('common.new')}</span>`;
    if (p.bestseller && !p.isNew) badges += `<span class="rounded-full bg-brand-500 px-2.5 py-1 text-xs font-semibold text-white">${t('common.bestseller')}</span>`;

    return (
      `<a href="${href}" class="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-md">` +
      `<div class="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800">` +
      `<img src="${image}" alt="${p.name}" loading="lazy" class="h-full w-full object-cover transition duration-500 group-hover:scale-105"/>` +
      `<div class="absolute left-3 top-3 flex flex-col gap-1.5">${badges}</div>` +
      `<button type="button" data-wish="${p.id}" aria-label="${wished ? t('product.removeFromWishlist') : t('product.addToWishlist')}" class="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-gray-600 shadow-theme-sm backdrop-blur transition hover:text-error-500 dark:bg-gray-dark/90 dark:text-gray-300">${icon(wished ? 'heart-filled' : 'heart', { size: 18, className: wished ? 'text-error-500' : '' })}</button>` +
      (outOfStock
        ? `<div class="absolute inset-0 flex items-center justify-center bg-white/60 dark:bg-gray-900/60"><span class="rounded-full bg-gray-900/80 px-3 py-1 text-xs font-semibold text-white">${t('product.outOfStock')}</span></div>`
        : `<button type="button" data-add-cart="${p.id}" class="absolute inset-x-3 bottom-3 flex h-10 translate-y-2 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white opacity-0 shadow-theme-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">${icon('cart', { size: 16 })}${t('product.addToCart')}</button>`) +
      `</div>` +
      `<div class="flex flex-1 flex-col p-4">` +
      `<p class="text-xs font-medium uppercase tracking-wide text-muted">${p.brand}</p>` +
      `<h3 class="mt-1 line-clamp-2 text-sm font-semibold text-heading group-hover:text-brand-600">${p.name}</h3>` +
      ratingStars(p.rating, { size: 14, count: p.reviewsCount, className: 'mt-2' }) +
      `<div class="mt-3">${priceTag(p.price, p.priceOld, { size: 'sm' })}</div>` +
      `</div></a>`
    );
  }

  // ============================================================
  // Chrome: navbar / footer / cart drawer / toasts
  // ============================================================
  function renderNavbar() {
    const cartCount = Cart.count();
    const wishCount = Wishlist.count();
    const isAuth = Auth.isAuthenticated();
    const dark = UIState.get().darkMode;
    const cats = Data.categories;

    const catMenu = cats
      .map(
        (c) =>
          `<a href="categoria.html?slug=${c.slug}" class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-body transition hover:bg-gray-50 hover:text-brand-600 dark:hover:bg-gray-800">${icon(c.icon, { size: 18, className: 'text-brand-500' })}${t('categories.' + c.slug + '.name')}</a>`
      )
      .join('');

    const desktopCats = cats
      .slice(0, 4)
      .map((c) => `<a href="categoria.html?slug=${c.slug}" class="rounded-lg px-3 py-2 text-sm font-medium text-body transition hover:text-heading">${t('categories.' + c.slug + '.name')}</a>`)
      .join('');

    const mobileCats = cats
      .map(
        (c) =>
          `<a href="categoria.html?slug=${c.slug}" class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${icon(c.icon, { size: 18, className: 'text-brand-500' })}${t('categories.' + c.slug + '.name')}</a>`
      )
      .join('');

    const langMenu = LANGS.map(
      (l) =>
        `<button type="button" class="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 ${l.code === lang() ? 'font-medium text-brand-600' : 'text-body'}" data-action="set-lang" data-lang="${l.code}"><span>${l.flag}</span> ${l.label}${l.code === lang() ? icon('check', { size: 14, className: 'ml-auto' }) : ''}</button>`
    ).join('');

    return (
      `<div class="border-b border-themed bg-brand-500 text-white">` +
      `<div class="mx-auto flex h-9 max-w-7xl items-center justify-center px-4 text-xs font-medium sm:px-6 lg:px-8">${icon('truck', { size: 14, className: 'mr-1.5' })}${t('home.benefits.shippingDesc')}</div>` +
      `</div>` +
      `<div class="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:gap-6 lg:px-8">` +
      `<button type="button" data-action="toggle-mobile-menu" class="flex h-10 w-10 items-center justify-center rounded-lg text-body lg:hidden" aria-label="Menu">${icon('menu', { size: 22 })}</button>` +
      `<a href="index.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-lg font-bold text-white shadow-theme-md">L</span><span class="hidden text-lg font-bold text-heading sm:block">${t('brand')}</span></a>` +
      `<form data-search-form class="hidden flex-1 lg:block"><div class="relative mx-auto max-w-xl"><span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">${icon('search', { size: 18 })}</span><input type="search" data-search-input placeholder="${t('common.searchPlaceholder')}" class="h-11 w-full rounded-full border border-themed bg-gray-50 pl-11 pr-4 text-sm text-body placeholder:text-muted outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"/></div></form>` +
      `<div class="ml-auto flex items-center gap-1 sm:gap-2">` +
      `<button type="button" data-action="toggle-dark" aria-label="${t('common.theme')}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">${icon(dark ? 'sun' : 'moon', { size: 18 })}</button>` +
      `<div class="relative" id="tx-lang-dropdown"><button type="button" data-action="toggle-lang" aria-label="${t('common.language')}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-base hover:bg-gray-50 dark:hover:bg-gray-800">${LANGS.find((l) => l.code === lang()).flag}</button><div id="tx-lang-menu" class="surface-card absolute right-0 mt-3 w-44 rounded-xl border py-1 shadow-theme-lg hidden">${langMenu}</div></div>` +
      `<a href="${isAuth ? 'conta-favoritos.html' : 'login.html?redirect=conta-favoritos.html'}" aria-label="${t('common.wishlist')}" class="relative hidden h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 dark:hover:bg-gray-800 sm:flex">${icon('heart', { size: 18 })}${wishCount > 0 ? `<span class="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-error-500 px-1 text-[10px] font-bold text-white">${wishCount}</span>` : ''}</a>` +
      `<a href="${isAuth ? 'conta.html' : 'login.html'}" aria-label="${t('common.account')}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">${icon('user', { size: 18 })}</a>` +
      `<button type="button" data-action="open-cart" aria-label="${t('common.cart')}" class="relative flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-white transition hover:bg-brand-600">${icon('cart', { size: 18 })}${cartCount > 0 ? `<span data-cart-badge class="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-error-500 px-1 text-[10px] font-bold text-white">${cartCount}</span>` : ''}</button>` +
      `</div></div>` +
      `<div class="border-t border-themed"><div class="mx-auto flex h-12 max-w-7xl items-center gap-1 px-4 sm:px-6 lg:px-8">` +
      `<div class="relative" id="tx-cat-dropdown"><button type="button" data-action="toggle-cats" class="flex h-9 items-center gap-2 rounded-lg bg-brand-50 px-3 text-sm font-medium text-brand-700 transition hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-400">${icon('menu', { size: 16 })}${t('nav.allCategories')}${icon('chevron-down', { size: 14 })}</button><div id="tx-cat-menu" class="surface-card absolute left-0 z-30 mt-2 w-64 rounded-xl border p-2 shadow-theme-lg hidden">${catMenu}</div></div>` +
      `<nav class="hidden items-center gap-1 lg:flex"><a href="produtos.html" class="rounded-lg px-3 py-2 text-sm font-medium text-body transition hover:text-heading">${t('common.products')}</a>${desktopCats}<a href="sobre.html" class="rounded-lg px-3 py-2 text-sm font-medium text-body transition hover:text-heading">${t('common.about')}</a><a href="contato.html" class="rounded-lg px-3 py-2 text-sm font-medium text-body transition hover:text-heading">${t('common.contact')}</a></nav>` +
      `</div></div>` +
      `<div id="tx-mobile-menu" class="surface-card border-t border-themed lg:hidden hidden"><div class="space-y-4 px-4 py-4 sm:px-6"><form data-search-form><div class="relative"><span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">${icon('search', { size: 18 })}</span><input type="search" data-search-input placeholder="${t('common.searchPlaceholder')}" class="h-11 w-full rounded-full border border-themed bg-gray-50 pl-11 pr-4 text-sm text-body outline-none dark:bg-gray-900"/></div></form><nav class="flex flex-col gap-1"><a href="produtos.html" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t('common.products')}</a>${mobileCats}<a href="sobre.html" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t('common.about')}</a><a href="contato.html" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t('common.contact')}</a></nav></div></div>`
    );
  }

  function renderFooter() {
    const cats = Data.categories;
    const SOCIAL = ['globe', 'mail', 'users', 'star'];
    const PAYMENTS = ['credit-card', 'dollar', 'gift', 'shield-check'];
    const SUPPORT = ['footer.help', 'footer.shipping', 'footer.returns', 'footer.faq'];
    const COMPANY = ['common.about', 'footer.careers', 'footer.press', 'footer.privacy', 'footer.terms'];

    const shopLinks = cats
      .slice(0, 5)
      .map((c) => `<li><a href="categoria.html?slug=${c.slug}" class="text-sm text-muted transition hover:text-brand-600">${t('categories.' + c.slug + '.name')}</a></li>`)
      .join('');
    const supportLinks = SUPPORT.map((k) => `<li><a href="#" class="text-sm text-muted transition hover:text-brand-600">${t(k)}</a></li>`).join('');
    const companyLinks = COMPANY.map((k) =>
      k === 'common.about'
        ? `<li><a href="sobre.html" class="text-sm text-muted transition hover:text-brand-600">${t(k)}</a></li>`
        : `<li><a href="#" class="text-sm text-muted transition hover:text-brand-600">${t(k)}</a></li>`
    ).join('');
    const social = SOCIAL.map((ic) => `<a href="#" aria-label="${ic}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted transition hover:bg-gray-50 hover:text-brand-600 dark:hover:bg-gray-800">${icon(ic, { size: 18 })}</a>`).join('');
    const payments = PAYMENTS.map((ic) => `<span class="flex h-8 w-10 items-center justify-center rounded-md border border-themed text-muted">${icon(ic, { size: 16 })}</span>`).join('');

    return (
      `<div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">` +
      `<div class="grid grid-cols-2 gap-8 md:grid-cols-5">` +
      `<div class="col-span-2"><div class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-lg font-bold text-white shadow-theme-md">L</span><span class="text-lg font-bold text-heading">${t('brand')}</span></div><p class="mt-4 max-w-xs text-sm text-muted">${t('footer.tagline')}</p><div class="mt-5 flex gap-2">${social}</div></div>` +
      `<div><h3 class="text-sm font-semibold text-heading">${t('footer.shop')}</h3><ul class="mt-4 space-y-3">${shopLinks}</ul></div>` +
      `<div><h3 class="text-sm font-semibold text-heading">${t('footer.support')}</h3><ul class="mt-4 space-y-3">${supportLinks}</ul></div>` +
      `<div><h3 class="text-sm font-semibold text-heading">${t('footer.company')}</h3><ul class="mt-4 space-y-3">${companyLinks}</ul></div>` +
      `</div>` +
      `<div class="mt-12 grid gap-4 rounded-2xl border border-themed bg-gray-50 p-6 dark:bg-gray-900/40 md:grid-cols-2 md:items-center"><div><h3 class="text-base font-semibold text-heading">${t('footer.newsletterTitle')}</h3><p class="mt-1 text-sm text-muted">${t('footer.newsletterDesc')}</p></div><form data-newsletter class="flex gap-2"><input type="email" data-newsletter-input placeholder="${t('home.newsletterPlaceholder')}" class="h-11 flex-1 rounded-lg border border-themed bg-white px-4 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"/><button type="submit" class="h-11 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">${t('home.newsletterCta')}</button></form></div>` +
      `<div class="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row"><p class="text-sm text-muted">${t('footer.rights')}</p><div class="flex items-center gap-2"><span class="text-xs text-muted">${t('footer.payments')}:</span>${payments}</div></div>` +
      `</div>`
    );
  }

  function renderCartDrawer() {
    const items = Cart.items();
    const open = UIState.get().cartDrawerOpen;
    let body;
    if (items.length === 0) {
      body =
        `<div class="flex flex-1 items-center justify-center">` +
        emptyState({
          icon: 'cart',
          title: t('cart.empty'),
          description: t('cart.emptyDesc'),
          action: `<button type="button" data-action="close-cart" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">${t('cart.continueShopping')}</button>`,
        }) +
        `</div>`;
    } else {
      const rows = items
        .map(
          (item) =>
            `<div class="flex gap-3">` +
            `<a href="produto.html?slug=${item.slug}" class="shrink-0"><img src="${item.image}" alt="${item.name}" class="h-20 w-20 rounded-xl border border-themed object-cover"/></a>` +
            `<div class="flex flex-1 flex-col"><div class="flex justify-between gap-2"><a href="produto.html?slug=${item.slug}" class="line-clamp-2 text-sm font-medium text-heading hover:text-brand-600">${item.name}</a><button type="button" data-remove-item="${item.id}" class="text-gray-400 hover:text-error-500" aria-label="${t('common.remove')}">${icon('trash', { size: 16 })}</button></div>` +
            (item.color || item.size ? `<p class="mt-0.5 text-xs text-muted">${[item.size, item.color].filter(Boolean).join(' · ')}</p>` : '') +
            `<div class="mt-auto flex items-center justify-between pt-2">${quantityStepper(item.qty, { id: item.id, max: item.stock, size: 'sm' })}<span class="text-sm font-semibold text-heading">${fmt(item.price * item.qty)}</span></div>` +
            `</div></div>`
        )
        .join('');
      body =
        `<div class="flex-1 space-y-4 overflow-y-auto px-5 py-4">${rows}</div>` +
        `<div class="border-t border-themed px-5 py-4"><div class="mb-4 flex items-center justify-between"><span class="text-sm text-muted">${t('cart.subtotal')}</span><span class="text-lg font-bold text-heading">${fmt(Cart.subtotal())}</span></div><div class="flex flex-col gap-2"><a href="checkout.html" class="flex h-11 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600">${t('cart.checkout')}</a><a href="carrinho.html" class="flex h-11 items-center justify-center rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">${t('cart.viewCart')}</a></div></div>`;
    }

    return (
      `<div class="absolute inset-0 bg-gray-900/40 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}" data-action="close-cart"></div>` +
      `<aside class="surface-card absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l shadow-theme-xl transition-transform duration-300 ${open ? 'translate-x-0' : 'translate-x-full'}" role="dialog" aria-label="${t('cart.drawerTitle')}">` +
      `<div class="flex items-center justify-between border-b border-themed px-5 py-4"><h2 class="flex items-center gap-2 text-lg font-semibold text-heading">${icon('cart', { size: 20 })}${t('cart.drawerTitle')}</h2><button type="button" data-action="close-cart" class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:text-heading" aria-label="${t('common.close')}">${icon('x', { size: 20 })}</button></div>` +
      body +
      `</aside>`
    );
  }

  // ============================================================
  // DOM update helpers
  // ============================================================
  function updateNavbar() {
    const el = document.getElementById('tx-navbar');
    if (el) el.innerHTML = renderNavbar();
  }
  function updateFooter() {
    const el = document.getElementById('tx-footer');
    if (el) el.innerHTML = renderFooter();
  }
  function updateCartDrawer() {
    const el = document.getElementById('tx-cart-drawer');
    if (!el) return;
    el.classList.toggle('pointer-events-none', !UIState.get().cartDrawerOpen);
    el.innerHTML = renderCartDrawer();
  }

  // ============================================================
  // Toast system
  // ============================================================
  const TOAST_STYLES = {
    success: { border: 'border-success-200 dark:border-success-500/30', icon: 'check', color: 'text-success-500' },
    error: { border: 'border-error-200 dark:border-error-500/30', icon: 'x', color: 'text-error-500' },
    warning: { border: 'border-warning-200 dark:border-warning-500/30', icon: 'bell', color: 'text-warning-500' },
    info: { border: 'border-blue-light-200 dark:border-blue-light-500/30', icon: 'bell', color: 'text-blue-light-500' },
  };
  function notify(message, type, duration) {
    type = type || 'info';
    duration = duration || 3500;
    const s = TOAST_STYLES[type] || TOAST_STYLES.info;
    const stack = document.getElementById('tx-toast-stack');
    if (!stack) {
      console.log('[notify]', message);
      return;
    }
    const el = document.createElement('div');
    el.className = 'pointer-events-auto flex w-80 items-start gap-3 rounded-lg border bg-white p-4 shadow-theme-md dark:bg-gray-dark ' + s.border;
    el.innerHTML =
      '<span class="' + s.color + '">' + icon(s.icon, { size: 20 }) + '</span>' +
      '<div class="flex-1"><p class="text-sm font-medium text-heading">' + message + '</p></div>' +
      '<button type="button" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">' + icon('x', { size: 16 }) + '</button>';
    el.querySelector('button').addEventListener('click', () => el.remove());
    stack.appendChild(el);
    setTimeout(() => el.remove(), duration);
  }

  // ============================================================
  // Event delegation
  // ============================================================
  function doSearch(form) {
    const input = form.querySelector('[data-search-input]');
    const q = (input && input.value || '').trim();
    if (q) window.location.href = `busca.html?q=${encodeURIComponent(q)}`;
  }

  function handleClick(e) {
    const target = e.target.closest('[data-action], [data-add-cart], [data-wish], [data-remove-item]');

    // Outside-click closers
    if (!target || !target.hasAttribute('data-action')) {
      const langWrap = document.getElementById('tx-lang-dropdown');
      const langMenu = document.getElementById('tx-lang-menu');
      if (langWrap && langMenu && !langWrap.contains(e.target)) langMenu.classList.add('hidden');
      const catWrap = document.getElementById('tx-cat-dropdown');
      const catMenu = document.getElementById('tx-cat-menu');
      if (catWrap && catMenu && !catWrap.contains(e.target)) catMenu.classList.add('hidden');
    }
    if (!target) return;

    if (target.hasAttribute('data-add-cart')) {
      const id = Number(target.getAttribute('data-add-cart'));
      const p = Data.products.find((x) => x.id === id);
      if (!p || p.stock === 0) return;
      Cart.addItem(
        {
          productId: p.id,
          slug: p.slug,
          name: p.name,
          price: p.price,
          image: Data.productImages(p.slug, 1)[0],
          color: p.variants.colors[0],
          size: p.variants.sizes[0],
          stock: p.stock,
        },
        1
      );
      notify(t('product.addedToCart'), 'success');
      UIState.set({ cartDrawerOpen: true });
      return;
    }

    if (target.hasAttribute('data-wish')) {
      e.preventDefault();
      Wishlist.toggle(Number(target.getAttribute('data-wish')));
      return;
    }

    if (target.hasAttribute('data-remove-item')) {
      Cart.removeItem(target.getAttribute('data-remove-item'));
      return;
    }

    const action = target.getAttribute('data-action');
    switch (action) {
      case 'toggle-dark':
        UIState.toggleDarkMode();
        updateNavbar();
        break;
      case 'toggle-lang':
        e.stopPropagation();
        document.getElementById('tx-lang-menu')?.classList.toggle('hidden');
        break;
      case 'set-lang': {
        e.stopPropagation();
        const l = target.getAttribute('data-lang');
        if (global.I18n) global.I18n.setLang(l);
        break;
      }
      case 'toggle-cats':
        e.stopPropagation();
        document.getElementById('tx-cat-menu')?.classList.toggle('hidden');
        break;
      case 'toggle-mobile-menu':
        document.getElementById('tx-mobile-menu')?.classList.toggle('hidden');
        break;
      case 'open-cart':
        UIState.set({ cartDrawerOpen: true });
        break;
      case 'close-cart':
        UIState.set({ cartDrawerOpen: false });
        break;
    }
  }

  function handleSubmit(e) {
    const search = e.target.closest('[data-search-form]');
    if (search) {
      e.preventDefault();
      doSearch(search);
      return;
    }
    const news = e.target.closest('[data-newsletter]');
    if (news) {
      e.preventDefault();
      const input = news.querySelector('[data-newsletter-input]');
      if (input && input.value.trim()) {
        notify(t('home.newsletterSuccess'), 'success');
        input.value = '';
      }
    }
  }

  // Quantity steppers (delegated). Emits a 'qty:change' event with {id, value}.
  function handleQtyClick(e) {
    const dec = e.target.closest('[data-qty-dec]');
    const inc = e.target.closest('[data-qty-inc]');
    const btn = dec || inc;
    if (!btn) return;
    const wrap = btn.closest('[data-qty]');
    if (!wrap) return;
    const min = Number(wrap.getAttribute('data-qty-min'));
    const max = Number(wrap.getAttribute('data-qty-max'));
    let value = Number(wrap.getAttribute('data-qty-value'));
    value = dec ? Math.max(min, value - 1) : Math.min(max, value + 1);
    const id = wrap.getAttribute('data-qty-id');
    // Cart-drawer / cart-page steppers carry a cart item id.
    if (id) {
      Cart.setQty(id, value);
      return; // re-render via subscribe handles display
    }
    wrap.setAttribute('data-qty-value', value);
    const disp = wrap.querySelector('[data-qty-display]');
    if (disp) disp.textContent = value;
    wrap.querySelector('[data-qty-dec]').disabled = value <= min;
    wrap.querySelector('[data-qty-inc]').disabled = value >= max;
    document.dispatchEvent(new CustomEvent('qty:change', { detail: { wrap, value } }));
  }

  // ============================================================
  // Init
  // ============================================================
  function init() {
    const app = document.getElementById('app');
    if (!app) return;
    const innerContent = app.innerHTML;

    const layout =
      `<div class="flex min-h-screen flex-col">` +
      `<header id="tx-navbar" class="surface-header sticky top-0 z-40 border-b border-themed"></header>` +
      `<main id="tx-main" class="flex-1">${innerContent}</main>` +
      `<footer id="tx-footer" class="border-t border-themed bg-white dark:bg-gray-dark"></footer>` +
      `<div id="tx-cart-drawer" class="fixed inset-0 z-[60] pointer-events-none"></div>` +
      `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>` +
      `</div>`;
    app.outerHTML = layout;

    // Wire toast into UIState.
    global.UIToast = notify;
    UIState.notify = notify;
    UIState.notifySuccess = (m) => notify(m, 'success');
    UIState.notifyError = (m) => notify(m, 'error');
    UIState.notifyWarning = (m) => notify(m, 'warning');
    global.notify = notify;

    const renderChrome = () => {
      updateNavbar();
      updateFooter();
      updateCartDrawer();
    };
    renderChrome();

    // Re-render chrome when cart/wishlist change.
    Shop.subscribe(() => {
      updateNavbar();
      updateCartDrawer();
    });

    // Re-render chrome + notify pages when language changes.
    document.addEventListener('i18n:changed', () => {
      renderChrome();
      if (typeof global.renderPage === 'function') global.renderPage();
    });

    document.addEventListener('click', handleClick);
    document.addEventListener('click', handleQtyClick);
    document.addEventListener('submit', handleSubmit);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && UIState.get().cartDrawerOpen) UIState.set({ cartDrawerOpen: false });
    });

    // Cart drawer reacts to open/close state.
    UIState.subscribe(() => updateCartDrawer());

    // Run the page bootstrap once i18n is ready (so t() resolves on first paint).
    if (global.I18n) {
      global.I18n.whenReady(() => {
        if (typeof global.renderPage === 'function') global.renderPage();
      });
    } else if (typeof global.renderPage === 'function') {
      global.renderPage();
    }
  }

  // Expose helpers for pages.
  global.UI = {
    ratingStars,
    priceTag,
    emptyState,
    breadcrumb,
    pagination,
    quantityStepper,
    productCard,
    notify,
    t,
    lang,
    fmt,
  };
  global.Layout = { init, updateNavbar, updateFooter, updateCartDrawer };

  if (document.getElementById('app')) init();
  else document.addEventListener('DOMContentLoaded', init);
})(window);
