/* ===== CatalogView — filter sidebar + grid/list + sort + pagination =====
   Shared by produtos.html, categoria.html, busca.html. Mirrors the React
   CatalogView + FilterSidebar + SortDropdown components. */
(function (global) {
  const PER_PAGE = 9;

  const SORT_OPTIONS = [
    { key: 'relevance', label: 'catalog.sort.relevance' },
    { key: 'price-asc', label: 'catalog.sort.priceAsc' },
    { key: 'price-desc', label: 'catalog.sort.priceDesc' },
    { key: 'newest', label: 'catalog.sort.newest' },
    { key: 'rating', label: 'catalog.sort.rating' },
  ];

  function curLang() {
    return global.I18n ? global.I18n.getLang() : 'pt-BR';
  }
  function fmtPriceShort(v) {
    const lang = curLang();
    return new Intl.NumberFormat(lang === 'pt-BR' ? 'pt-BR' : lang, {
      style: 'currency',
      currency: lang === 'en' ? 'USD' : lang === 'es' ? 'EUR' : 'BRL',
      maximumFractionDigits: 0,
    }).format(v);
  }

  // Mount a catalog into `container`. opts: { fixedCategory, query, initialSort }
  function renderCatalog(container, opts) {
    opts = opts || {};
    const t = UI.t;
    const fixedCategory = opts.fixedCategory || null;
    const query = opts.query || '';

    const state = {
      category: fixedCategory || '',
      brands: [],
      maxPrice: Data.priceBounds.max,
      minRating: 0,
      sort: opts.initialSort || 'relevance',
      page: 1,
      view: 'grid',
      mobileFilters: false,
      sortOpen: false,
    };

    function compute() {
      const list = Query.filterProducts(Data.products, {
        query: query || undefined,
        category: fixedCategory || (state.category || undefined),
        brands: state.brands,
        maxPrice: state.maxPrice,
        minRating: state.minRating || undefined,
      });
      return Query.sortProducts(list, state.sort);
    }

    function filterSidebar() {
      const catBlock = fixedCategory
        ? ''
        : '<div><h3 class="mb-3 text-sm font-semibold text-heading">' + t('catalog.category') + '</h3><div class="space-y-1">' +
          '<button type="button" data-cat="" class="block w-full rounded-lg px-3 py-1.5 text-left text-sm transition ' + (state.category === '' ? 'bg-brand-50 font-medium text-brand-600 dark:bg-brand-500/15' : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800') + '">' + t('catalog.allCategories') + '</button>' +
          Data.categories.map((c) =>
            '<button type="button" data-cat="' + c.slug + '" class="block w-full rounded-lg px-3 py-1.5 text-left text-sm transition ' + (state.category === c.slug ? 'bg-brand-50 font-medium text-brand-600 dark:bg-brand-500/15' : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800') + '">' + t('categories.' + c.slug + '.name') + '</button>'
          ).join('') +
          '</div></div>';

      const brandsBlock = Data.brands.map((b) =>
        '<label class="flex cursor-pointer items-center gap-2.5 text-sm text-body"><input type="checkbox" data-brand="' + b + '" ' + (state.brands.includes(b) ? 'checked' : '') + ' class="h-4 w-4 rounded border-themed accent-brand-500"/>' + b + '</label>'
      ).join('');

      const ratingBlock = [4, 3, 2].map((r) =>
        '<button type="button" data-rating="' + r + '" class="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-sm transition ' + (state.minRating === r ? 'bg-brand-50 dark:bg-brand-500/15' : 'hover:bg-gray-50 dark:hover:bg-gray-800') + '">' + UI.ratingStars(r, { size: 14 }) + '<span class="text-muted">' + t('catalog.ratingUp', { count: r }) + '</span></button>'
      ).join('');

      return '<div class="space-y-7"><div class="flex items-center justify-between"><h2 class="font-semibold text-heading">' + t('catalog.filters') + '</h2><button type="button" data-clear-filters class="text-sm font-medium text-brand-600 hover:text-brand-700">' + t('catalog.clearFilters') + '</button></div>' +
        catBlock +
        '<div><h3 class="mb-3 text-sm font-semibold text-heading">' + t('catalog.price') + '</h3><input type="range" data-price min="' + Data.priceBounds.min + '" max="' + Data.priceBounds.max + '" step="10" value="' + state.maxPrice + '" class="w-full"/><div class="mt-2 flex justify-between text-sm text-muted"><span>' + fmtPriceShort(Data.priceBounds.min) + '</span><span class="font-medium text-heading">' + fmtPriceShort(state.maxPrice) + '</span></div></div>' +
        '<div><h3 class="mb-3 text-sm font-semibold text-heading">' + t('catalog.brand') + '</h3><div class="max-h-56 space-y-2 overflow-y-auto pr-1">' + brandsBlock + '</div></div>' +
        '<div><h3 class="mb-3 text-sm font-semibold text-heading">' + t('catalog.rating') + '</h3><div class="space-y-1">' + ratingBlock + '</div></div></div>';
    }

    function render() {
      const filtered = compute();
      const totalPages = Math.ceil(filtered.length / PER_PAGE);
      const current = Math.min(state.page, Math.max(1, totalPages));
      const pageItems = Query.paginate(filtered, current, PER_PAGE);

      const currentSort = SORT_OPTIONS.find((o) => o.key === state.sort) || SORT_OPTIONS[0];
      const sortMenu = SORT_OPTIONS.map((o) =>
        '<button type="button" data-sort="' + o.key + '" class="flex w-full items-center justify-between px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 ' + (o.key === state.sort ? 'font-medium text-brand-600' : 'text-body') + '">' + t(o.label) + (o.key === state.sort ? icon('check', { size: 14 }) : '') + '</button>'
      ).join('');

      let grid;
      if (pageItems.length === 0) {
        grid = UI.emptyState({ icon: 'search', title: t('catalog.noResults'), description: t('catalog.noResultsDesc') });
      } else if (state.view === 'grid') {
        grid = '<div class="grid grid-cols-2 gap-4 sm:grid-cols-3">' + pageItems.map((p) => UI.productCard(p)).join('') + '</div>';
      } else {
        grid = '<div class="space-y-4">' + pageItems.map((p) => UI.productCard(p, 'list')).join('') + '</div>';
      }

      container.innerHTML =
        '<div class="grid gap-8 lg:grid-cols-[260px_1fr]">' +
          '<aside class="hidden lg:block"><div class="surface-card sticky top-32 rounded-2xl border p-5" data-sidebar>' + filterSidebar() + '</div></aside>' +
          '<div>' +
            '<div class="mb-5 flex flex-wrap items-center justify-between gap-3"><p class="text-sm text-muted">' + t('catalog.showingResults', { shown: pageItems.length, total: filtered.length }) + '</p>' +
              '<div class="flex items-center gap-2">' +
                '<button type="button" data-open-mobile-filters class="flex h-10 items-center gap-2 rounded-lg border border-themed px-3.5 text-sm font-medium text-body lg:hidden">' + icon('sliders', { size: 16 }) + t('catalog.filters') + '</button>' +
                '<div class="hidden items-center rounded-lg border border-themed sm:flex"><button type="button" data-view="grid" aria-label="' + t('catalog.gridView') + '" class="flex h-10 w-10 items-center justify-center rounded-l-lg ' + (state.view === 'grid' ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15' : 'text-muted') + '">' + icon('grid', { size: 18 }) + '</button><button type="button" data-view="list" aria-label="' + t('catalog.listView') + '" class="flex h-10 w-10 items-center justify-center rounded-r-lg ' + (state.view === 'list' ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15' : 'text-muted') + '">' + icon('list', { size: 18 }) + '</button></div>' +
                '<div class="relative" data-sort-dropdown><button type="button" data-toggle-sort class="flex h-10 items-center gap-2 rounded-lg border border-themed px-3.5 text-sm font-medium text-body transition hover:text-heading"><span class="text-muted">' + t('catalog.sortBy') + ':</span><span class="text-heading">' + t(currentSort.label) + '</span>' + icon('chevron-down', { size: 16, className: 'text-muted' }) + '</button>' + (state.sortOpen ? '<div class="surface-card absolute right-0 z-20 mt-2 w-52 rounded-xl border py-1 shadow-theme-lg">' + sortMenu + '</div>' : '') + '</div>' +
              '</div>' +
            '</div>' +
            grid +
            (totalPages > 1 ? '<div class="mt-10" data-pagination>' + UI.pagination(current, totalPages) + '</div>' : '') +
          '</div>' +
        '</div>' +
        (state.mobileFilters
          ? '<div class="fixed inset-0 z-[60] lg:hidden"><div class="absolute inset-0 bg-gray-900/40" data-close-mobile-filters></div><div class="surface-card absolute left-0 top-0 h-full w-80 max-w-[85%] overflow-y-auto border-r p-5 shadow-theme-xl" data-sidebar><div class="mb-4 flex items-center justify-between"><h2 class="font-semibold text-heading">' + t('catalog.filters') + '</h2><button type="button" data-close-mobile-filters class="text-muted hover:text-heading">' + icon('x', { size: 20 }) + '</button></div>' + filterSidebar() + '</div></div>'
          : '');
    }

    function onClick(e) {
      const within = (sel) => e.target.closest(sel);
      let dirty = false;

      const catBtn = within('[data-cat]');
      if (catBtn && container.contains(catBtn)) { state.category = catBtn.getAttribute('data-cat'); state.page = 1; dirty = true; }

      const ratingBtn = within('[data-rating]');
      if (ratingBtn && container.contains(ratingBtn)) { const r = Number(ratingBtn.getAttribute('data-rating')); state.minRating = state.minRating === r ? 0 : r; state.page = 1; dirty = true; }

      const clearBtn = within('[data-clear-filters]');
      if (clearBtn && container.contains(clearBtn)) { state.category = fixedCategory || ''; state.brands = []; state.maxPrice = Data.priceBounds.max; state.minRating = 0; state.page = 1; dirty = true; }

      const viewBtn = within('[data-view]');
      if (viewBtn && container.contains(viewBtn)) { state.view = viewBtn.getAttribute('data-view'); dirty = true; }

      const toggleSort = within('[data-toggle-sort]');
      if (toggleSort && container.contains(toggleSort)) { e.stopPropagation(); state.sortOpen = !state.sortOpen; dirty = true; }
      else {
        const sortDd = within('[data-sort-dropdown]');
        if (!sortDd && state.sortOpen) { state.sortOpen = false; dirty = true; }
      }

      const sortBtn = within('[data-sort]');
      if (sortBtn && container.contains(sortBtn)) { state.sort = sortBtn.getAttribute('data-sort'); state.sortOpen = false; state.page = 1; dirty = true; }

      const pageBtn = within('[data-page]');
      if (pageBtn && container.contains(pageBtn) && !pageBtn.disabled) { state.page = Number(pageBtn.getAttribute('data-page')); dirty = true; }

      if (within('[data-open-mobile-filters]')) { state.mobileFilters = true; dirty = true; }
      if (within('[data-close-mobile-filters]')) { state.mobileFilters = false; dirty = true; }

      if (dirty) render();
    }

    function onChange(e) {
      const brand = e.target.closest('[data-brand]');
      if (brand && container.contains(brand)) {
        const b = brand.getAttribute('data-brand');
        state.brands = state.brands.includes(b) ? state.brands.filter((x) => x !== b) : [...state.brands, b];
        state.page = 1;
        render();
        return;
      }
      const price = e.target.closest('[data-price]');
      if (price && container.contains(price)) {
        state.maxPrice = Number(price.value);
        state.page = 1;
        render();
      }
    }

    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    render();
  }

  global.Catalog = { renderCatalog };
})(window);
