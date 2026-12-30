# Mavuno Highlands

A digital operating system for Mavuno Highlands — customer shopping, inventory, sales and distribution.

## Public website

The customer storefront remains at the repository root in `index.html` and is published at https://jeysonstack.github.io/mavuno-os/ by GitHub Pages.

## Repository layout

- Root-level storefront files (`index.html`, `style.css`, `script.js`, `manifest.webmanifest`, `sw.js`) are intentionally kept in place to preserve existing public URLs, asset paths and service-worker scope.
- Root-level management entry files (`admin.html`, `admin.css`, `admin.js`, `settings.js`) are also retained for compatibility with the existing management URL.
- `dashboard/management-system/` documents the dashboard area; source files remain at the root until a coordinated URL/deployment migration is tested.
- `assets/` contains the existing brand assets and styles used by the storefront.
- `scripts/` is reserved for future standalone support scripts. Scripts currently loaded by public pages remain at the root to avoid changing their URLs.
- `supabase/` contains Edge Functions and database schema/patch files.
- `documentation/` contains project decisions, remaining work and setup guides.
- `.github/workflows/` contains validation and GitHub Pages deployment workflows.

## Deploying

Push to `main`. The Pages workflow in `.github/workflows/deploy-pages.yml` assembles the published site. When changing deployed files or paths, update and test the workflow's file list and path filters together.

## Local preview

```bash
python3 -m http.server 8000
# open http://localhost:8000/
```

The catalogue loads live from Supabase (`mh_products`, `mh_packs`). If Supabase is unreachable, the storefront uses its configured fallback behaviour.

## Project documentation

- [Project decisions](documentation/project-decisions.md)
- [Remaining tasks](documentation/remaining-tasks.md)
- [Management guide](documentation/README-ADMIN.md)
- [Supabase setup](documentation/SUPABASE-SETUP.md)

## Important implementation notes

- The existing public and management URLs are being preserved during this structural cleanup.
- Supabase is the backend; do not move its functions into the static website folders.
- Do not run fake orders against production when testing checkout.
