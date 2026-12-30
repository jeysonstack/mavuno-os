# Mavuno Highlands OS — operations dashboard

The public customer website is `index.html`. The shared operations dashboard is `admin.html`.

## Dashboard capabilities
- Secure email/password sign-in and organization-based staff roles
- Shared cloud inventory, supplier and purchase records
- Customer orders and website orders
- Retail and wholesale product pricing
- Mavuno Pack catalogue and retail/wholesale prices
- Delivery settings, dispatch origin, customer GPS pins and delivery queue
- Manual road-distance entry with the agreed fee calculation
- Order and payment status management

## Open the dashboard
`https://jeysonstack.github.io/mavuno-os/admin.html`

## Delivery rules
- Dispatch origin: QMM5+WG2, Gitaru (coordinates -1.215241, 36.658775)
- Free delivery within 6 km by road
- KSh 30 for each started kilometre beyond 6 km
- The manager must verify the driving distance in Maps and enter the road distance in the dashboard. The current build does not call a paid routing API automatically.
- Customers can enter a delivery address or share their current GPS location.

## Payments and tracking
M-Pesa STK Push is intentionally deferred. Customers may choose pay after delivery; an M-Pesa request is only arranged after Mavuno confirms the order and total. Customer order tracking requires the order reference and checkout phone number.

## Operational limitations
- Product and pack prices are managed in the dashboard. Prices that are blank are confirmed with the customer before payment.
- Reports are basic operating summaries, not audited accounts or tax calculations.
- Configure database backups, email confirmation, and staff invitations before inviting a wider team.
- Do not store card details or payment credentials in this application.
