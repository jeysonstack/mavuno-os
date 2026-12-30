# Mavuno Highlands — Remaining tasks

This list records known follow-up work. Recheck the live repository and Supabase state before marking items complete.

## Structural and deployment checks
- [ ] Confirm GitHub Pages deployment after repository documentation reorganisation.
- [ ] Verify customer website, management portal, assets, manifest and service worker on the published site.
- [ ] Keep root-level entry points until a tested migration plan exists for moving them.
- [ ] If dashboard source files are later moved, update links, script/style references, workflow file lists, path filters and service-worker behaviour together.

## Customer experience
- [ ] Audit every catalogue product image against its actual product.
- [ ] Confirm the basket feedback, thumbnails, quantity controls and removal behaviour on desktop and mobile.
- [ ] Test guest checkout and order tracking in a safe test environment.
- [ ] Implement optional customer registration/profile and customer order history without making sign-in mandatory.
- [ ] Complete customer directory/profile management in the dashboard.

## Reviews
- [ ] Test public review submission and pending moderation.
- [ ] Test approve, hide and verified-order controls with manager permissions.
- [ ] Consider management replies to customer reviews.

## Management settings and access
- [ ] Test Settings with a real signed-in owner/manager session.
- [ ] Connect saved storefront and checkout preferences to their actual public-site behaviour.
- [ ] Implement team invitations and detailed role permissions if needed.

## Orders and notifications
- [ ] Complete an end-to-end order test using staging or an explicitly approved test order with a cleanup plan.
- [ ] Keep the distinction clear between customer click-to-chat and automatic staff notifications.
- [ ] Only enable automatic WhatsApp notifications after credentials, approved templates and delivery tests are in place.
- [ ] Revisit optional M-Pesa integration when credentials and callback handling are ready.

## Release readiness
- [ ] Run the repository validation workflow and resolve failures.
- [ ] Verify the published website and dashboard after deployment.
- [ ] Do not call the system launch-ready until the customer journey and management workflows have been tested end to end.
