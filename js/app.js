// NovaMart Core Application Logic
window.NovaApp = {
  CART_KEY: "novamart_cart",
  USER_KEY: "novamart_user",
  LAST_ORDER_KEY: "novamart_last_order",

  formatINR: function(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN");
  },

  getProductById: function(id) {
    return (window.NOVAMART_PRODUCTS || []).find(function(p) {
      return p.item_id === id;
    });
  },

  getProductsByCategory: function(category) {
    return (window.NOVAMART_PRODUCTS || []).filter(function(p) {
      return p.item_category === category;
    });
  },

  getCart: function() {
    try {
      return JSON.parse(localStorage.getItem(this.CART_KEY) || "[]");
    } catch (e) {
      return [];
    }
  },

  saveCart: function(cart) {
    localStorage.setItem(this.CART_KEY, JSON.stringify(cart));
    this.updateHeader();
  },

  getCartDetailed: function() {
    var self = this;
    return this.getCart().map(function(entry) {
      var prod = self.getProductById(entry.item_id);
      return prod ? { product: prod, quantity: entry.quantity } : null;
    }).filter(Boolean);
  },

  getCartTotals: function(couponCode, shippingCost) {
    var detailed = this.getCartDetailed();
    var subtotal = detailed.reduce(function(sum, ci) {
      return sum + ci.product.price * ci.quantity;
    }, 0);
    var discount = (couponCode && couponCode.toUpperCase() === "SAVE10") ? Math.round(subtotal * 0.10) : 0;
    var taxable = Math.max(0, subtotal - discount);
    var tax = Math.round(taxable * 0.18); // 18% GST
    var shipping = typeof shippingCost === "number" ? shippingCost : 0;
    var total = taxable + tax + shipping;
    return {
      items: detailed,
      subtotal: subtotal,
      discount: discount,
      tax: tax,
      shipping: shipping,
      total: total
    };
  },

  addToCart: function(itemId, quantity) {
    var qty = Number(quantity || 1);
    var product = this.getProductById(itemId);
    if (!product) return;

    var cart = this.getCart();
    var existing = cart.find(function(c) { return c.item_id === itemId; });
    if (existing) {
      existing.quantity += qty;
    } else {
      cart.push({ item_id: itemId, quantity: qty });
    }
    this.saveCart(cart);
    window.NovaDL.pushAddToCart(product, qty);
    this.showToast("Added " + product.item_name + " to cart");
  },

  removeFromCart: function(itemId) {
    var cart = this.getCart();
    var existing = cart.find(function(c) { return c.item_id === itemId; });
    var product = this.getProductById(itemId);
    if (existing && product) {
      window.NovaDL.pushRemoveFromCart(product, existing.quantity);
    }
    var updated = cart.filter(function(c) { return c.item_id !== itemId; });
    this.saveCart(updated);
  },

  clearCart: function() {
    localStorage.removeItem(this.CART_KEY);
    this.updateHeader();
  },

  getUser: function() {
    try {
      return JSON.parse(localStorage.getItem(this.USER_KEY) || "null");
    } catch (e) {
      return null;
    }
  },

  setUser: function(userObj) {
    localStorage.setItem(this.USER_KEY, JSON.stringify(userObj));
    this.updateHeader();
  },

  logout: function() {
    localStorage.removeItem(this.USER_KEY);
    window.dataLayer.push({ event: "logout", login_status: "guest", user_id: undefined });
    this.updateHeader();
    this.showToast("Signed out");
  },

  generateUserId: function(email) {
    var hash = 0;
    var str = (email || "guest").toLowerCase().trim();
    for (var i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return "USR_" + Math.abs(hash % 90000 + 10000);
  },

  showToast: function(message) {
    var el = document.getElementById("nm-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "nm-toast";
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(function() {
      el.classList.remove("show");
    }, 2400);
  },

  updateHeader: function() {
    var header = document.getElementById("site-header");
    if (!header) return;
    var active = document.body.getAttribute("data-active-nav") || "";
    var cartCount = this.getCart().reduce(function(s, i) { return s + i.quantity; }, 0);
    var user = this.getUser();

    var userHtml = user
      ? '<span class="user-pill">Hi, ' + user.name + ' (' + user.user_id + ') · <a href="#" id="logout-link">Logout</a></span>'
      : '<a href="login.html" class="' + (active === "login" ? "active" : "") + '">Login</a>';

    header.innerHTML =
      '<div class="nav-wrap">' +
        '<a href="index.html" class="brand">NovaMart</a>' +
        '<nav class="nav-links">' +
          '<a href="index.html" class="' + (active === "home" ? "active" : "") + '">Home</a>' +
          '<a href="category-kids.html" class="' + (active === "kids" ? "active" : "") + '">Kids</a>' +
          '<a href="category-electronics.html" class="' + (active === "electronics" ? "active" : "") + '">Electronics</a>' +
          '<a href="category-home-kitchen.html" class="' + (active === "home-kitchen" ? "active" : "") + '">Home &amp; Kitchen</a>' +
          '<a href="category-fashion.html" class="' + (active === "fashion" ? "active" : "") + '">Fashion</a>' +
          '<a href="lead.html" class="' + (active === "lead" ? "active" : "") + '">Bulk / Lead Form</a>' +
        '</nav>' +
        '<div class="nav-actions">' +
          userHtml +
          '<a href="cart.html" class="cart-pill">Cart (' + cartCount + ')</a>' +
        '</div>' +
      '</div>';

    var logoutLink = document.getElementById("logout-link");
    if (logoutLink) {
      logoutLink.addEventListener("click", function(e) {
        e.preventDefault();
        window.NovaApp.logout();
      });
    }
  },

  renderFooter: function() {
    var footer = document.getElementById("site-footer");
    if (!footer) return;
    footer.innerHTML =
      '<p><strong>NovaMart</strong> — E-commerce &amp; Lead-Gen Practice Storefront for GA4 &amp; GTM | Currency: INR (₹)</p>';
  },

  renderCategoryGrid: function(containerId, categoryName) {
    var container = document.getElementById(containerId);
    if (!container) return;
    var products = this.getProductsByCategory(categoryName);
    var listName = categoryName + " Category Listing";

    // Fire GA4 view_item_list
    window.NovaDL.pushViewItemList(listName, products);

    container.innerHTML = products.map(function(p, idx) {
      return (
        '<div class="card">' +
          '<div class="card-visual">' + p.icon + '</div>' +
          '<div class="card-body">' +
            '<span class="badge">' + p.item_brand + '</span>' +
            '<a href="product.html?id=' + encodeURIComponent(p.item_id) + '" class="card-title product-select-link" data-id="' + p.item_id + '" data-index="' + idx + '">' + p.item_name + '</a>' +
            '<div class="card-meta">' + p.item_variant + ' · SKU: ' + p.item_id + '</div>' +
            '<div class="price">' + window.NovaApp.formatINR(p.price) + '</div>' +
            '<div class="card-actions">' +
              '<a href="product.html?id=' + encodeURIComponent(p.item_id) + '" class="btn btn-outline btn-sm product-select-link" data-id="' + p.item_id + '" data-index="' + idx + '">View</a>' +
              '<button type="button" class="btn btn-primary btn-sm quick-add-btn" data-id="' + p.item_id + '">Add to Cart</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join("");

    // Bind select_item
    container.querySelectorAll(".product-select-link").forEach(function(link) {
      link.addEventListener("click", function() {
        var id = this.getAttribute("data-id");
        var idx = Number(this.getAttribute("data-index"));
        var prod = window.NovaApp.getProductById(id);
        if (prod) window.NovaDL.pushSelectItem(prod, idx, listName);
      });
    });

    // Bind add_to_cart
    container.querySelectorAll(".quick-add-btn").forEach(function(btn) {
      btn.addEventListener("click", function() {
        window.NovaApp.addToCart(this.getAttribute("data-id"), 1);
      });
    });
  }
};

document.addEventListener("DOMContentLoaded", function() {
  window.NovaApp.updateHeader();
  window.NovaApp.renderFooter();
});
