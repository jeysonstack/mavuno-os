# Mavuno website Edge Function configuration

The checkout function calculates the delivery fee only from a road route. It never uses straight-line distance.

To enable automatic quotes, configure these server-side Supabase Edge Function secrets:

- `OPENROUTESERVICE_API_KEY`: an HeiGIT/OpenRouteService API key.
- `MAVUNO_ORIGIN_LATITUDE`: the dispatch point latitude.
- `MAVUNO_ORIGIN_LONGITUDE`: the dispatch point longitude.

The directions endpoint is `https://api.heigit.org/openrouteservice/v2/directions/driving-car`. Use a server-side API key from the HeiGIT account; never put it in website JavaScript or GitHub. The fee rule is KSh 0 for the first 6 road kilometres, then KSh 30 for each additional road kilometre. The shared calculator rounds the resulting fee to two decimal places.

If the route service, origin coordinates, or customer map pin is unavailable, checkout still accepts the order request and stores the delivery fee as pending for a manual quote. It does not substitute straight-line distance.

Product and pack prices are read from the database at checkout. Missing prices are not guessed; the order remains a request for Mavuno to confirm the price before fulfilment.

The public checkout and tracking functions intentionally keep JWT verification disabled because customers do not need accounts. They therefore use strict server-side validation, 64-bit random order references, origin allow-lists, request-size limits, and database-backed per-IP rate limits. The rate-limit table and RPC are private to the service role. Never return or expose the service-role key.
