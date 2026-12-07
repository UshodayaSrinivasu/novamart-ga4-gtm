// NovaMart GA4 DataLayer Helper
// Follows Google Analytics 4 recommended e-commerce & lead-gen schema.
// Always pushes { ecommerce: null } before every e-commerce event.

window.dataLayer = window.dataLayer || [];

window.NovaDL = {
  formatItem: function(product, index, quantity, listName) {
    var item = {
      item_id: product.item_id,
      item_name: product.item_name,
      item_brand: product.item_brand,
      item_category: product.item_category,
      item_variant: product.item_variant,
      price: Number(product.price),
      quantity: Number(quantity || 1)
    };
    if (typeof index === "number") item.index = index;
    if (listName) item.item_list_name = listName;
    return item;
  },

  pushViewPromotion: function(promotions) {
    window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push({
      event: "view_promotion",
      ecommerce: {
        items: promotions
      }
    });
  },

  pushSelectPromotion: function(promo) {
    window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push({
      event: "select_promotion",
      ecommerce: {
        creative_name: promo.creative_name,
        creative_slot: promo.creative_slot,
        promotion_id: promo.promotion_id,
        promotion_name: promo.promotion_name
      }
    });
  },

  pushViewItemList: function(listName, products) {
    window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push({
      event: "view_item_list",
      ecommerce: {
        item_list_id: listName.toLowerCase().replace(/[^a-z0-9]+/g, "_"),
        item_list_name: listName,
        items: products.map(function(p, idx) {
          return window.NovaDL.formatItem(p, idx, 1, listName);
        })
      }
    });
  },

  pushSelectItem: function(product, index, listName) {
    window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push({
      event: "select_item",
      ecommerce: {
        item_list_id: listName.toLowerCase().replace(/[^a-z0-9]+/g, "_"),
        item_list_name: listName,
        items: [window.NovaDL.formatItem(product, index, 1, listName)]
      }
    });
  },

  pushViewItem: function(product) {
    window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push({
      event: "view_item",
      ecommerce: {
        currency: "INR",
        value: Number(product.price),
        items: [window.NovaDL.formatItem(product, 0, 1)]
      }
    });
  },

  pushAddToCart: function(product, quantity) {
    var qty = Number(quantity || 1);
    window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push({
      event: "add_to_cart",
      ecommerce: {
        currency: "INR",
        value: Number(product.price) * qty,
        items: [window.NovaDL.formatItem(product, 0, qty)]
      }
    });
  },

  pushRemoveFromCart: function(product, quantity) {
    var qty = Number(quantity || 1);
    window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push({
      event: "remove_from_cart",
      ecommerce: {
        currency: "INR",
        value: Number(product.price) * qty,
        items: [window.NovaDL.formatItem(product, 0, qty)]
      }
    });
  },

  pushViewCart: function(cartItems, totalValue) {
    window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push({
      event: "view_cart",
      ecommerce: {
        currency: "INR",
        value: Number(totalValue),
        items: cartItems.map(function(ci, idx) {
          return window.NovaDL.formatItem(ci.product, idx, ci.quantity);
        })
      }
    });
  },

  pushBeginCheckout: function(cartItems, totalValue, coupon) {
    window.dataLayer.push({ ecommerce: null });
    var payload = {
      currency: "INR",
      value: Number(totalValue),
      items: cartItems.map(function(ci, idx) {
        return window.NovaDL.formatItem(ci.product, idx, ci.quantity);
      })
    };
    if (coupon) payload.coupon = coupon;
    window.dataLayer.push({
      event: "begin_checkout",
      ecommerce: payload
    });
  },

  pushAddShippingInfo: function(cartItems, totalValue, shippingTier, coupon) {
    window.dataLayer.push({ ecommerce: null });
    var payload = {
      currency: "INR",
      value: Number(totalValue),
      shipping_tier: shippingTier,
      items: cartItems.map(function(ci, idx) {
        return window.NovaDL.formatItem(ci.product, idx, ci.quantity);
      })
    };
    if (coupon) payload.coupon = coupon;
    window.dataLayer.push({
      event: "add_shipping_info",
      ecommerce: payload
    });
  },

  pushAddPaymentInfo: function(cartItems, totalValue, paymentType, coupon) {
    window.dataLayer.push({ ecommerce: null });
    var payload = {
      currency: "INR",
      value: Number(totalValue),
      payment_type: paymentType,
      items: cartItems.map(function(ci, idx) {
        return window.NovaDL.formatItem(ci.product, idx, ci.quantity);
      })
    };
    if (coupon) payload.coupon = coupon;
    window.dataLayer.push({
      event: "add_payment_info",
      ecommerce: payload
    });
  },

  pushPurchase: function(order) {
    window.dataLayer.push({ ecommerce: null });
    var payload = {
      transaction_id: order.transaction_id,
      value: Number(order.total),
      tax: Number(order.tax),
      shipping: Number(order.shipping),
      currency: "INR",
      items: order.items.map(function(ci, idx) {
        return window.NovaDL.formatItem(ci.product, idx, ci.quantity);
      })
    };
    if (order.coupon) payload.coupon = order.coupon;
    window.dataLayer.push({
      event: "purchase",
      ecommerce: payload
    });
  },

  pushLogin: function(userId, method) {
    window.dataLayer.push({
      event: "login",
      method: method || "email",
      user_id: userId,
      login_status: "logged_in"
    });
  },

  pushSignUp: function(userId, method) {
    window.dataLayer.push({
      event: "sign_up",
      method: method || "email",
      user_id: userId,
      login_status: "logged_in"
    });
  },

  pushFormStart: function(formId, formName) {
    window.dataLayer.push({
      event: "form_start",
      form_id: formId,
      form_name: formName
    });
  },

  pushGenerateLead: function(leadData) {
    window.dataLayer.push({
      event: "generate_lead",
      currency: "INR",
      value: Number(leadData.estimated_value || 0),
      form_id: leadData.form_id || "bulk_order_inquiry",
      lead_type: leadData.lead_type || "bulk_inquiry",
      category_interest: leadData.category_interest || "All"
    });
  }
};
