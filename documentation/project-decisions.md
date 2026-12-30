# Mavuno Highlands — Project decisions

## Repository and deployment
- Keep the customer storefront entry point at the repository root while GitHub Pages publishes from the existing workflow.
- Keep the existing management entry point and root-relative assets/scripts in place until a separate migration can preserve old URLs and be tested.
- Keep Supabase backend functions and database changes under `supabase/`.
- Organise documentation under `documentation/`.

## Customer ordering
- Guest checkout remains available; customers must not be forced to register.
- Optional customer accounts may provide saved delivery details and order history.
- Keep pay-after-delivery available.
- Defer M-Pesa/STK Push integration; it must not block current checkout work.
- Do not create test orders in the live production system without explicit approval and a cleanup plan.

## Delivery
- Delivery is free within 6 km by road from the confirmed dispatch base.
- Beyond 6 km, charge KSh 30 for each additional kilometre, based on road distance.
- Dispatch base: Gitaru, Kenya (coordinates -1.215241, 36.658775).
- Keep the Zambezi delivery area distinct from the dispatch base.

## Catalogue and Mavuno Packs
- Customer-facing catalogue information must come from live catalogue data where available.
- Do not invent product or pack names, contents, prices, availability or customisation terms.
- If information is unavailable, direct customers to the Mavuno team.

## Reviews
- Public reviews are submitted by customers and remain pending until moderated.
- Only approved reviews are displayed publicly.
- A verified-order label is used only after an order has been checked and confirmed as completed.
- Management can moderate reviews; customer-facing management replies remain future work.

## WhatsApp
- Customer checkout may open a pre-filled WhatsApp order summary after the order has been saved.
- A pre-filled message is not an automatic staff notification; the customer still presses Send.
- Do not describe WhatsApp Cloud API notifications as active unless credentials, approved templates and a real delivery test have been completed.
