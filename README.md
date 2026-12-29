# mavuno-os

A digital operating system for Mavuno Highlands — agricultural sourcing, inventory, sales and distribution.

## Public website

`index.html` is the customer storefront, published at https://jeysonstack.github.io/mavuno-os/ by the
GitHub Pages workflow in `.github/workflows/deploy-pages.yml`.

### Files

| File | Purpose |
|------|---------|
| `index.html` | Storefront markup |
| `style.css` | Storefront styles |
| `assets/overrides.css` | Accessibility, contrast and mobile fixes layered over `style.css` |
| `script.js` | Catalogue, basket, checkout, order tracking |
| `assets/` | Optimised brand badge (PNG/WebP), favicon |
| `manifest.webmanifest` | Web app manifest (name, theme colour, icons) |
| `admin.html` / `admin.js` / `admin.css` | Staff operations dashboard |
| `supabase-config.js` | Public Supabase URL + publishable key (safe for browsers) |
| `supabase/functions/` | Edge Functions: `mavuno-create-order`, `mavuno-track-order` |

### Deploying

Push to `main`. The Pages workflow downloads the files listed in its `files=(...)` array and publishes
them. **If you add a new top-level file or asset, add it to that array** (and to the `paths:` trigger
list) or it will not be published.

### Local preview

```bash
python3 -m http.server 8000
# open http://localhost:8000/
```

The catalogue loads live from Supabase (`mh_products`, `mh_packs`). If Supabase is unreachable the page
falls back to a small built-in product list with "Price on enquiry".

### Notes

- Prices are managed in the dashboard; blank prices show "Price on enquiry".
- Orders are submitted to the `mavuno-create-order` Edge Function and confirmed on WhatsApp.
- Order tracking requires the order reference and the checkout phone number.
- The brand badge is served locally from `assets/` (previously a 1.9 MB PNG fetched from
  raw.githubusercontent.com on every page load).
