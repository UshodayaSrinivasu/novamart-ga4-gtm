# NovaMart — GA4 & GTM Practice E-Commerce Storefront

A static multi-page e-commerce & lead-generation website built for hosting on **GitHub Pages**, pre-wired with Google Analytics 4 (GA4) recommended `dataLayer` events in **INR (`INR`)**.

## Pages Included
- `index.html` — Welcome page with promo banners & featured products
- `login.html` — Mock Login & Sign Up (assigns persistent `user_id` via `localStorage`)
- `lead.html` & `lead-thank-you.html` — Multi-field Bulk/Corporate Lead Form journey
- `category-kids.html` — Kids (5 products)
- `category-electronics.html` — Electronics (5 products)
- `category-home-kitchen.html` — Home & Kitchen (5 products)
- `category-fashion.html` — Fashion (5 products)
- `product.html` — Dynamic Product Detail Page (`?id=SKU`)
- `cart.html` — Shopping Cart
- `checkout.html` — 2-Step Checkout (Shipping, Payment, Promo code `SAVE10`)
- `order-confirmation.html` — Thank-You page with transaction deduplication guard

## Quick Setup on GitHub Pages
1. Create a new public GitHub repository (e.g., `novamart-sandbox`).
2. Upload all files from this folder (keeping `css/` and `js/` folders intact).
3. Go to **Repository Settings → Pages → Source: Deploy from a branch (`main` / `/root`)**.
4. Once you create your Google Tag Manager container, find and replace `GTM-XXXXXXX` across all `.html` files with your real Container ID (e.g., `GTM-ABC1234`), commit, and wait ~1 minute for GitHub Pages to rebuild.

## Pre-Wired DataLayer Events
All e-commerce events automatically push `{ ecommerce: null }` first to prevent stale item bleed.

| Event Name | Where It Fires | Key Parameters |
| :--- | :--- | :--- |
| `view_promotion` | `index.html` load | `ecommerce.items` (hero + 4 category banners) |
| `select_promotion` | Clicking Home banners | `promotion_id`, `promotion_name`, `creative_slot` |
| `view_item_list` | Home featured & all 4 Category pages | `item_list_name`, `ecommerce.items` |
| `select_item` | Clicking any product card | `item_list_name`, `ecommerce.items` |
| `view_item` | `product.html` load | `currency: "INR"`, `value`, `ecommerce.items` |
| `add_to_cart` | Quick Add or PDP Add to Cart | `currency: "INR"`, `value`, `ecommerce.items` |
| `view_cart` | `cart.html` load | `currency: "INR"`, `value`, `ecommerce.items` |
| `remove_from_cart` | Removing an item in `cart.html` | `currency: "INR"`, `value`, `ecommerce.items` |
| `begin_checkout` | `checkout.html` load | `currency: "INR"`, `value`, `ecommerce.items` |
| `add_shipping_info` | Checkout Step 1 submit | `shipping_tier`, `value`, `ecommerce.items` |
| `add_payment_info` | Checkout Step 2 submit | `payment_type`, `coupon`, `value`, `ecommerce.items` |
| `purchase` | `order-confirmation.html` (once per TXN) | `transaction_id`, `value`, `tax`, `shipping`, `coupon`, `items` |
| `login` / `sign_up` | `login.html` submit | `method`, `user_id`, `login_status` |
| `form_start` | First interaction on `lead.html` | `form_id`, `form_name` |
| `generate_lead` | Submitting `lead.html` | `currency: "INR"`, `value`, `form_id`, `category_interest` |
