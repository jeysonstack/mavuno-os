# Mavuno Highlands OS — dashboard

The existing public website remains at `index.html`. The business dashboard is `admin.html`.

## Included sections
- Overview of recorded stock, orders and sales
- Produce inventory and low-stock alerts
- Supplier directory
- Purchase records that increase stock
- Customer orders that reduce stock
- Delivery status overview
- Basic sales and purchase-cost summary

## Open the dashboard
After GitHub Pages publishes the latest commit, visit:

`https://jeysonstack.github.io/mavuno-os/admin.html`

## Important limitations
This is an early browser-only version. Records are stored in localStorage on the browser and device where they are entered. They are not shared between devices or staff, and there is no login, access control, server database or automatic backup. Clearing browser data can remove records. Do not enter confidential customer or payment information.

Before using this for live operations, add a secure backend, authentication, database backups, and staff permissions. Reports are basic summaries, not audited accounts or tax calculations.
