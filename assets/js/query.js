/* ===== Catalog query helpers — search / filter / sort / paginate =====
   Ports the React reference src/data/query.ts verbatim. */
(function (global) {
  function searchProducts(list, query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  function filterProducts(list, f) {
    f = f || {};
    let out = list;
    if (f.query) out = searchProducts(out, f.query);
    if (f.category) out = out.filter((p) => p.category === f.category);
    if (f.brands && f.brands.length) out = out.filter((p) => f.brands.includes(p.brand));
    if (f.minPrice != null) out = out.filter((p) => p.price >= f.minPrice);
    if (f.maxPrice != null) out = out.filter((p) => p.price <= f.maxPrice);
    if (f.minRating != null) out = out.filter((p) => p.rating >= f.minRating);
    return out;
  }

  function sortProducts(list, sort) {
    const out = [...list];
    switch (sort) {
      case 'price-asc':
        return out.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return out.sort((a, b) => b.price - a.price);
      case 'newest':
        return out.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
      case 'rating':
        return out.sort((a, b) => b.rating - a.rating);
      case 'relevance':
      default:
        return out.sort((a, b) => Number(b.bestseller) - Number(a.bestseller) || b.rating - a.rating);
    }
  }

  function paginate(list, page, perPage) {
    const start = (page - 1) * perPage;
    return list.slice(start, start + perPage);
  }

  global.Query = { searchProducts, filterProducts, sortProducts, paginate };
})(window);
