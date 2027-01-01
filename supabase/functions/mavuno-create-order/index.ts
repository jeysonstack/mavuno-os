import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "https://jeysonstack.github.io",
  "Vary": "Origin",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: cors });
const clean = (v: unknown, max: number) => typeof v === "string" ? v.trim().slice(0, max) : "";
const validUuid = (v: unknown) => typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !serviceKey) return reply({ error: "Ordering service is not configured yet." }, 503);

    const payload = await req.json();
    const customerName = clean(payload.customerName, 120);
    const customerPhone = clean(payload.customerPhone, 24);
    const customerEmail = clean(payload.customerEmail, 180);
    const customerType = payload.customerType === "Wholesale" ? "Wholesale" : "Retail";
    const paymentMethod = "Pay on delivery";
    const deliveryAddress = clean(payload.deliveryAddress, 350);
    const deliveryInstructions = clean(payload.deliveryInstructions, 350);
    const deliveryLatitude = payload.deliveryLatitude == null ? null : Number(payload.deliveryLatitude);
    const deliveryLongitude = payload.deliveryLongitude == null ? null : Number(payload.deliveryLongitude);
    const requestedDate = clean(payload.requestedDeliveryDate, 10);
    const notes = clean(payload.notes, 1000);
    const items = Array.isArray(payload.items) ? payload.items : [];

    if (customerName.length < 2) return reply({ error: "Please enter your name or business name." }, 400);
    if (!/^[+0-9()\s-]{7,24}$/.test(customerPhone)) return reply({ error: "Please enter a valid phone number." }, 400);
    if (deliveryAddress.length < 5) return reply({ error: "Please enter a delivery location." }, 400);
    if ((deliveryLatitude === null) !== (deliveryLongitude === null)) return reply({ error: "Please share both map coordinates or enter an address." }, 400);
    if (deliveryLatitude !== null && (!Number.isFinite(deliveryLatitude) || !Number.isFinite(deliveryLongitude) || Math.abs(deliveryLatitude) > 90 || Math.abs(deliveryLongitude) > 180)) return reply({ error: "The delivery map pin is invalid." }, 400);
    if (customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) return reply({ error: "Please enter a valid email address." }, 400);
    if (requestedDate && !/^\d{4}-\d{2}-\d{2}$/.test(requestedDate)) return reply({ error: "Please choose a valid delivery date." }, 400);
    if (!items.length || items.length > 30) return reply({ error: "Add between 1 and 30 items to your basket." }, 400);
    if (payload.website) return reply({ error: "Unable to process this request." }, 400);

    const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
    const forwardedIp = req.headers.get("cf-connecting-ip")
      || req.headers.get("x-real-ip")
      || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
      || ("phone:" + customerPhone.replace(/\D/g, ""));
    const ipDigest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(forwardedIp));
    const ipHash = Array.from(new Uint8Array(ipDigest)).map(byte => byte.toString(16).padStart(2, "0")).join("");
    const { data: withinLimit, error: rateLimitError } = await supabase.rpc("mh_consume_public_order_limit", { p_ip_hash: ipHash });
    if (rateLimitError) return reply({ error: "Ordering is temporarily unavailable. Please try again shortly." }, 503);
    if (!withinLimit) return reply({ error: "Too many order attempts. Please wait 10 minutes and try again." }, 429);
    const { data: org, error: orgError } = await supabase.from("mh_organizations").select("id").eq("name", "Mavuno Highlands").limit(1).single();
    if (orgError || !org) return reply({ error: "Mavuno ordering is temporarily unavailable." }, 503);

    const productIds = [...new Set(items.filter((item: any) => item?.type === "product" && validUuid(item.id)).map((item: any) => item.id))];
    const packIds = [...new Set(items.filter((item: any) => item?.type === "pack" && validUuid(item.id)).map((item: any) => item.id))];

    // Fetch all selected catalogue records in parallel instead of one request per basket item.
    const [productResult, packResult] = await Promise.all([
      productIds.length
        ? supabase.from("mh_products").select("id,name,unit,retail_price,wholesale_price,wholesale_min_quantity,selling_price,is_active").eq("organization_id", org.id).eq("is_active", true).in("id", productIds)
        : Promise.resolve({ data: [], error: null }),
      packIds.length
        ? supabase.from("mh_packs").select("id,name,price,wholesale_price,wholesale_min_quantity,is_active").eq("organization_id", org.id).eq("is_active", true).in("id", packIds)
        : Promise.resolve({ data: [], error: null })
    ]);
    if (productResult.error || packResult.error) return reply({ error: "We couldn't verify your basket right now. Please try again shortly." }, 503);

    const productsById = new Map((productResult.data || []).map((product: any) => [product.id, product]));
    const packsById = new Map((packResult.data || []).map((pack: any) => [pack.id, pack]));
    const orderItems: Record<string, unknown>[] = [];
    let subtotal = 0;
    let allPriced = true;

    for (const raw of items) {
      const quantity = Number(raw?.quantity);
      if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 10000) return reply({ error: "One of the item quantities is invalid." }, 400);

      if (raw?.type === "product" && validUuid(raw.id)) {
        const product = productsById.get(raw.id) as any;
        if (!product) return reply({ error: "One of the selected products is no longer available. Refresh the catalogue and try again." }, 400);
        if (customerType === "Wholesale" && quantity < Number(product.wholesale_min_quantity || 10)) {
          return reply({ error: product.name + " has a wholesale minimum of " + Number(product.wholesale_min_quantity || 10) + " " + product.unit + "." }, 400);
        }
        const priceValue = customerType === "Wholesale" ? product.wholesale_price : (product.retail_price ?? (Number(product.selling_price) > 0 ? product.selling_price : null));
        const price = priceValue === null || priceValue === undefined ? null : Number(priceValue);
        const lineTotal = price === null ? null : Math.round(price * quantity * 100) / 100;
        if (lineTotal === null) allPriced = false; else subtotal += lineTotal;
        orderItems.push({ organization_id: org.id, product_id: product.id, pack_id: null, item_name: product.name, unit: product.unit || "unit", quantity, unit_price: price, line_total: lineTotal });
      } else if (raw?.type === "pack" && validUuid(raw.id)) {
        const pack = packsById.get(raw.id) as any;
        if (!pack) return reply({ error: "One of the selected packs is no longer available. Refresh the catalogue and try again." }, 400);
        if (customerType === "Wholesale" && quantity < Number(pack.wholesale_min_quantity || 5)) {
          return reply({ error: pack.name + " has a wholesale minimum of " + Number(pack.wholesale_min_quantity || 5) + " packs." }, 400);
        }
        const priceValue = customerType === "Wholesale" ? pack.wholesale_price : pack.price;
        const price = priceValue === null || priceValue === undefined ? null : Number(priceValue);
        const lineTotal = price === null ? null : Math.round(price * quantity * 100) / 100;
        if (lineTotal === null) allPriced = false; else subtotal += lineTotal;
        orderItems.push({ organization_id: org.id, product_id: null, pack_id: pack.id, item_name: pack.name, unit: "pack", quantity, unit_price: price, line_total: lineTotal });
      } else {
        return reply({ error: "Your basket contains an invalid item. Please refresh and try again." }, 400);
      }
    }

    // Retail promotion: every two Signature Packs earn one complimentary surprise pack.
    // Mavuno chooses the surprise contents during fulfilment; no customer-selected SKU is trusted.
    const signatureQuantity = customerType === "Retail"
      ? orderItems.filter(item => item.pack_id && String(item.item_name).trim().toLowerCase() === "signature pack").reduce((sum, item) => sum + Number(item.quantity || 0), 0)
      : 0;
    const surprisePackQuantity = Math.floor(signatureQuantity / 2);
    if (surprisePackQuantity > 0) {
      const { data: surprisePack, error: surprisePackError } = await supabase
        .from("mh_packs")
        .select("id")
        .eq("organization_id", org.id)
        .eq("slug", "mavuno-surprise-pack")
        .eq("is_active", false)
        .limit(1)
        .maybeSingle();
      if (surprisePackError || !surprisePack) return reply({ error: "The Signature Pack promotion is temporarily unavailable. Please contact Mavuno before submitting your order." }, 503);
      orderItems.push({ organization_id: org.id, product_id: null, pack_id: surprisePack.id, item_name: "Mavuno Surprise Pack (FREE)", unit: "pack", quantity: surprisePackQuantity, unit_price: 0, line_total: 0 });
    }

    const orderReference = "MH-" + new Date().toISOString().slice(0,10).replaceAll("-","") + "-" + crypto.randomUUID().slice(0,6).toUpperCase();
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
      delivery_instructions: deliveryInstructions || null,
      delivery_latitude: deliveryLatitude,
      delivery_longitude: deliveryLongitude,
      requested_delivery_date: requestedDate || null,
      notes: [notes, surprisePackQuantity ? "Promotion: Buy 2 Signature Packs, Get 1 Surprise Pack Free (" + surprisePackQuantity + " complimentary pack(s); contents selected by Mavuno at fulfilment)." : ""].filter(Boolean).join("\n") || null,
      subtotal: allPriced ? Math.round(subtotal * 100) / 100 : null,
      delivery_fee: null,
      total_amount: null
    }).select("id,order_reference,status").single();
    if (orderError || !order) return reply({ error: "We couldn't save your order. Please try again." }, 500);

    const { error: itemsError } = await supabase.from("mh_web_order_items").insert(orderItems.map(item => ({ ...item, order_id: order.id })));
    if (itemsError) {
      await supabase.from("mh_web_orders").delete().eq("id", order.id);
      return reply({ error: "We couldn't save the items in your order. Please try again." }, 500);
    }

    return reply({
      success: true,
      orderReference: order.order_reference,
      status: order.status,
      message: "Your pay-after-delivery preference is saved. Mavuno will confirm availability, pricing and delivery details."
    }, 201);
  } catch (_error) {
    return reply({ error: "We couldn't process your order. Please check your details and try again." }, 400);
  }
});