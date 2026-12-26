import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { calculateDeliveryFee } from "../_shared/delivery-fee.js";

const allowedOrigins = new Set(["https://jeysonstack.github.io", "http://localhost:5500", "http://127.0.0.1:5500"]);
const corsFor = (origin: string | null) => ({
  ...(origin && allowedOrigins.has(origin) ? { "Access-Control-Allow-Origin": origin, "Vary": "Origin" } : {}),
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff"
});
const reply = (body: unknown, status = 200, origin: string | null = null) =>
  new Response(JSON.stringify(body), { status, headers: corsFor(origin) });
const clean = (v: unknown, max: number) => typeof v === "string" ? v.trim().slice(0, max) : "";
const validUuid = (v: unknown) => typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (origin && !allowedOrigins.has(origin)) return reply({ error: "Origin not allowed." }, 403);
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsFor(origin) });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405, origin);
  if (!req.headers.get("content-type")?.toLowerCase().includes("application/json")) return reply({ error: "JSON requests only." }, 415, origin);
  if (Number(req.headers.get("content-length") || 0) > 16000) return reply({ error: "Request is too large." }, 413, origin);

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !serviceKey) return reply({ error: "Ordering service is not configured yet." }, 503, origin);

    const payloadText = await req.text();
    if (payloadText.length > 16000) return reply({ error: "Request is too large." }, 413, origin);
    const payload = JSON.parse(payloadText);
    const customerName = clean(payload.customerName, 120);
    const customerPhone = clean(payload.customerPhone, 24);
    const customerEmail = clean(payload.customerEmail, 180);
    const customerType = payload.customerType === "Wholesale" ? "Wholesale" : "Retail";
    const paymentMethod = "Pay on delivery";
    const latitude = payload.latitude == null ? null : Number(payload.latitude);
    const longitude = payload.longitude == null ? null : Number(payload.longitude);
    const deliveryAddress = clean(payload.deliveryAddress, 350);
    const requestedDate = clean(payload.requestedDeliveryDate, 10);
    const notes = clean(payload.notes, 1000);
    const items = Array.isArray(payload.items) ? payload.items : [];

    if (customerName.length < 2) return reply({ error: "Please enter your name or business name." }, 400, origin);
    if (!/^[+0-9()\s-]{7,24}$/.test(customerPhone)) return reply({ error: "Please enter a valid phone number." }, 400, origin);
    if (deliveryAddress.length < 5) return reply({ error: "Please enter a delivery location." }, 400, origin);
    if (customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) return reply({ error: "Please enter a valid email address." }, 400, origin);
    const parsedDeliveryDate = requestedDate ? new Date(requestedDate + "T00:00:00Z") : null;
    const kenyaToday = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    if (!requestedDate || !/^\d{4}-\d{2}-\d{2}$/.test(requestedDate) || !parsedDeliveryDate || Number.isNaN(parsedDeliveryDate.getTime()) || parsedDeliveryDate.toISOString().slice(0, 10) !== requestedDate || requestedDate < kenyaToday) return reply({ error: "Please choose a valid delivery date that is today or later." }, 400, origin);
    if ((latitude === null) !== (longitude === null) || (latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) || (longitude !== null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180))) return reply({ error: "The delivery map pin is invalid. Please share your location again." }, 400, origin);
    if (!items.length || items.length > 30) return reply({ error: "Add between 1 and 30 items to your basket." }, 400, origin);
    if (payload.website) return reply({ error: "Unable to process this request." }, 400, origin);

    const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
    const sourceIp = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    const rateDigest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("mavuno-create:" + sourceIp));
    const rateKey = Array.from(new Uint8Array(rateDigest), byte => byte.toString(16).padStart(2, "0")).join("");
    const { data: rateAllowed, error: rateError } = await supabase.rpc("consume_mh_public_api_rate_limit", { p_key: rateKey, p_limit: 10, p_window_seconds: 600 });
    if (rateError) return reply({ error: "Ordering is temporarily unavailable. Please try again shortly." }, 503, origin);
    if (!rateAllowed) return reply({ error: "Too many order attempts. Please wait a few minutes and try again." }, 429, origin);
    const { data: org, error: orgError } = await supabase.from("mh_organizations").select("id").eq("name", "Mavuno Highlands").limit(1).single();
    if (orgError || !org) return reply({ error: "Mavuno ordering is temporarily unavailable." }, 503, origin);

    const orderItems: Record<string, unknown>[] = [];
    let subtotal = 0;
    let allPriced = true;

    for (const raw of items) {
      const quantity = Number(raw?.quantity);
      if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 10000) return reply({ error: "One of the item quantities is invalid." }, 400, origin);

      if (raw?.type === "product" && validUuid(raw.id)) {
        const { data: product, error } = await supabase.from("mh_products")
          .select("id,name,unit,retail_price,wholesale_price,wholesale_min_quantity,selling_price,is_active")
          .eq("id", raw.id).eq("organization_id", org.id).eq("is_active", true).single();
        if (error || !product) return reply({ error: "One of the selected products is no longer available. Refresh the catalogue and try again." }, 400, origin);
        if (customerType === "Wholesale" && quantity < Number(product.wholesale_min_quantity || 10)) {
          return reply({ error: product.name + " has a wholesale minimum of " + Number(product.wholesale_min_quantity || 10) + " " + product.unit + "." }, 400, origin);
        }
        const priceValue = customerType === "Wholesale" ? product.wholesale_price : (product.retail_price ?? (Number(product.selling_price) > 0 ? product.selling_price : null));
        const price = priceValue === null || priceValue === undefined || !Number.isFinite(Number(priceValue)) || Number(priceValue) <= 0 ? null : Number(priceValue);
        const lineTotal = price === null ? null : Math.round(price * quantity * 100) / 100;
        if (lineTotal === null) allPriced = false; else subtotal += lineTotal;
        orderItems.push({ organization_id: org.id, product_id: product.id, pack_id: null, item_name: product.name, unit: product.unit || "unit", quantity, unit_price: price, line_total: lineTotal });
      } else if (raw?.type === "pack" && validUuid(raw.id)) {
        const { data: pack, error } = await supabase.from("mh_packs")
          .select("id,name,price,wholesale_price,wholesale_min_quantity,is_active")
          .eq("id", raw.id).eq("organization_id", org.id).eq("is_active", true).single();
        if (error || !pack) return reply({ error: "One of the selected packs is no longer available. Refresh the catalogue and try again." }, 400, origin);
        if (customerType === "Wholesale" && quantity < Number(pack.wholesale_min_quantity || 5)) {
          return reply({ error: pack.name + " has a wholesale minimum of " + Number(pack.wholesale_min_quantity || 5) + " packs." }, 400, origin);
        }
        const priceValue = customerType === "Wholesale" ? pack.wholesale_price : pack.price;
        const price = priceValue === null || priceValue === undefined ? null : Number(priceValue);
        const lineTotal = price === null ? null : Math.round(price * quantity * 100) / 100;
        if (lineTotal === null) allPriced = false; else subtotal += lineTotal;
        orderItems.push({ organization_id: org.id, product_id: null, pack_id: pack.id, item_name: pack.name, unit: "pack", quantity, unit_price: price, line_total: lineTotal });
      } else {
        return reply({ error: "Your basket contains an invalid item. Please refresh and try again." }, 400, origin);
      }
    }

    // Road-distance pricing is calculated server-side only. Without a configured route
    // provider, origin, or customer pin, keep the fee pending for a manual quote.
    let deliveryDistanceKm: number | null = null;
    let deliveryFee: number | null = null;
    let deliveryQuoteStatus = "manual_quote";
    const routeApiKey = Deno.env.get("OPENROUTESERVICE_API_KEY")?.trim();
    const originLatitudeRaw = Deno.env.get("MAVUNO_ORIGIN_LATITUDE");
    const originLongitudeRaw = Deno.env.get("MAVUNO_ORIGIN_LONGITUDE");
    const originLatitude = originLatitudeRaw?.trim() ? Number(originLatitudeRaw) : Number.NaN;
    const originLongitude = originLongitudeRaw?.trim() ? Number(originLongitudeRaw) : Number.NaN;
    if (latitude !== null && longitude !== null && routeApiKey &&
        Number.isFinite(originLatitude) && originLatitude >= -90 && originLatitude <= 90 &&
        Number.isFinite(originLongitude) && originLongitude >= -180 && originLongitude <= 180) {
      try {
        const routeResponse = await fetch("https://api.heigit.org/openrouteservice/v2/directions/driving-car", {
          method: "POST",
          headers: { "Authorization": routeApiKey, "Content-Type": "application/json" },
          body: JSON.stringify({ coordinates: [[originLongitude, originLatitude], [longitude, latitude]], instructions: false }),
          signal: AbortSignal.timeout(8000)
        });
        if (routeResponse.ok) {
          const routeData = await routeResponse.json();
          const distanceMeters = Number(routeData?.features?.[0]?.properties?.summary?.distance);
          if (Number.isFinite(distanceMeters) && distanceMeters >= 0) {
            deliveryDistanceKm = Math.round((distanceMeters / 1000) * 100) / 100;
            deliveryFee = calculateDeliveryFee(deliveryDistanceKm);
            deliveryQuoteStatus = "calculated";
          }
        }
      } catch {
        // Route provider failures must not block order requests; staff can quote manually.
      }
    }

    const orderReference = "MH-" + new Date().toISOString().slice(0,10).replaceAll("-","") + "-" + crypto.randomUUID().replaceAll("-", "").slice(0,16).toUpperCase();
    const { data: order, error: orderError } = await supabase.from("mh_web_orders").insert({
      organization_id: org.id,
      order_reference: orderReference,
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_email: customerEmail || null,
      customer_type: customerType,
      status: "Pending",
      payment_status: "Awaiting payment",
      payment_method: paymentMethod,
      delivery_address: deliveryAddress,
      delivery_latitude: latitude,
      delivery_longitude: longitude,
      requested_delivery_date: requestedDate,
      notes: notes || null,
      subtotal: allPriced ? Math.round(subtotal * 100) / 100 : null,
      delivery_distance_km: deliveryDistanceKm,
      delivery_fee: deliveryFee,
      total_amount: allPriced && deliveryFee !== null ? Math.round((subtotal + deliveryFee) * 100) / 100 : null
    }).select("id,order_reference,status").single();
    if (orderError || !order) return reply({ error: "We couldn't save your order. Please try again." }, 500, origin);

    const { error: itemsError } = await supabase.from("mh_web_order_items").insert(orderItems.map(item => ({ ...item, order_id: order.id })));
    if (itemsError) {
      await supabase.from("mh_web_orders").delete().eq("id", order.id);
      return reply({ error: "We couldn't save the items in your order. Please try again." }, 500, origin);
    }

    return reply({
      success: true,
      orderReference: order.order_reference,
      status: order.status,
      subtotal: allPriced ? Math.round(subtotal * 100) / 100 : null,
      deliveryDistanceKm,
      deliveryFee,
      deliveryQuoteStatus,
      totalAmount: allPriced && deliveryFee !== null ? Math.round((subtotal + deliveryFee) * 100) / 100 : null,
      message: deliveryQuoteStatus === "calculated" && allPriced
        ? "Your order is received. Delivery is calculated from road distance, and payment is due after delivery."
        : "Your order request is received. Mavuno will confirm any missing product prices and/or delivery fee before fulfilment."
    }, 201, origin);
  } catch (_error) {
    return reply({ error: "We couldn't process your order. Please check your details and try again." }, 400, origin);
  }
});