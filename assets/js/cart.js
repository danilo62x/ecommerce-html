/* ===== Cart + Wishlist + Orders stores — persisted to localStorage =====
   Mirrors React stores: cart.ts (shop-cart), wishlist.ts (shop-wishlist),
   orders.ts (shop-orders). Cart item key = "productId|color|size". */
(function (global) {
  // ---------- coupons / shipping rules ----------
  const COUPONS = {
    DEMO10: { code: 'DEMO10', percent: 0.1 },
    LOJA20: { code: 'LOJA20', percent: 0.2 },
  };
  const FREE_SHIPPING_THRESHOLD = 299;
  const FLAT_SHIPPING = 24.9;

  function itemKey(productId, color, size) {
    return [productId, color || '', size || ''].join('|');
  }

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  const listeners = new Set();
  function emit() {
    listeners.forEach((cb) => cb());
  }
  function subscribe(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }

  // ---------- cart ----------
  const CART_KEY = 'shop-cart';
  let cart = read(CART_KEY, { items: [], coupon: null });
  if (!cart || typeof cart !== 'object') cart = { items: [], coupon: null };
  if (!Array.isArray(cart.items)) cart.items = [];
  if (cart.coupon === undefined) cart.coupon = null;

  function persistCart() {
    write(CART_KEY, { items: cart.items, coupon: cart.coupon });
    emit();
  }

  const Cart = {
    items() {
      return cart.items;
    },
    coupon() {
      return cart.coupon;
    },
    addItem(item, qty = 1) {
      const id = itemKey(item.productId, item.color, item.size);
      const existing = cart.items.find((i) => i.id === id);
      if (existing) {
        existing.qty = Math.min(existing.stock, existing.qty + qty);
      } else {
        cart.items.push({ ...item, id, qty: Math.min(item.stock, qty) });
      }
      persistCart();
    },
    removeItem(id) {
      cart.items = cart.items.filter((i) => i.id !== id);
      persistCart();
    },
    setQty(id, qty) {
      const i = cart.items.find((x) => x.id === id);
      if (i) i.qty = Math.max(1, Math.min(i.stock, qty));
      persistCart();
    },
    increment(id) {
      const i = cart.items.find((x) => x.id === id);
      if (i) this.setQty(id, i.qty + 1);
    },
    decrement(id) {
      const i = cart.items.find((x) => x.id === id);
      if (i) this.setQty(id, i.qty - 1);
    },
    clear() {
      cart.items = [];
      cart.coupon = null;
      persistCart();
    },
    applyCoupon(code) {
      const found = COUPONS[(code || '').trim().toUpperCase()];
      if (!found) return false;
      cart.coupon = found;
      persistCart();
      return true;
    },
    removeCoupon() {
      cart.coupon = null;
      persistCart();
    },
    count() {
      return cart.items.reduce((sum, i) => sum + i.qty, 0);
    },
    subtotal() {
      return cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
    },
    discount() {
      return cart.coupon ? this.subtotal() * cart.coupon.percent : 0;
    },
    shipping() {
      const sub = this.subtotal();
      if (sub === 0 || sub >= FREE_SHIPPING_THRESHOLD) return 0;
      return FLAT_SHIPPING;
    },
    total() {
      return Math.max(0, this.subtotal() - this.discount() + this.shipping());
    },
    FREE_SHIPPING: FREE_SHIPPING_THRESHOLD,
    COUPONS,
  };

  // ---------- wishlist ----------
  const WISH_KEY = 'shop-wishlist';
  let wish = read(WISH_KEY, { ids: [] });
  if (!wish || !Array.isArray(wish.ids)) wish = { ids: [] };

  function persistWish() {
    write(WISH_KEY, { ids: wish.ids });
    emit();
  }

  const Wishlist = {
    ids() {
      return wish.ids;
    },
    toggle(id) {
      wish.ids = wish.ids.includes(id) ? wish.ids.filter((x) => x !== id) : [...wish.ids, id];
      persistWish();
    },
    has(id) {
      return wish.ids.includes(id);
    },
    remove(id) {
      wish.ids = wish.ids.filter((x) => x !== id);
      persistWish();
    },
    clear() {
      wish.ids = [];
      persistWish();
    },
    count() {
      return wish.ids.length;
    },
  };

  // ---------- orders ----------
  const ORDERS_KEY = 'shop-orders';
  let ordersState = read(ORDERS_KEY, { orders: [], lastOrderId: null });
  if (!ordersState || !Array.isArray(ordersState.orders)) ordersState = { orders: [], lastOrderId: null };

  function persistOrders() {
    write(ORDERS_KEY, { orders: ordersState.orders, lastOrderId: ordersState.lastOrderId });
    emit();
  }
  function genOrderId() {
    const n = Math.floor(100000 + Math.random() * 900000);
    return `LJ-${n}`;
  }

  const Orders = {
    all() {
      return ordersState.orders;
    },
    lastOrderId() {
      return ordersState.lastOrderId;
    },
    placeOrder(order) {
      const id = genOrderId();
      const full = {
        ...order,
        id,
        createdAt: new Date().toISOString(),
        status: order.payment === 'card' ? 'paid' : 'placed',
      };
      ordersState.orders = [full, ...ordersState.orders];
      ordersState.lastOrderId = id;
      persistOrders();
      return id;
    },
    getOrder(id) {
      return ordersState.orders.find((o) => o.id === id);
    },
  };

  global.Cart = Cart;
  global.Wishlist = Wishlist;
  global.Orders = Orders;
  global.Shop = { subscribe, itemKey };
})(window);
