/* Ask Mavuno response library.
 * Replies use the live public catalogue loaded by script.js.
 * Do not invent stock, pack contents, prices, delivery promises or order details.
 */
(function(){
  const normalize = value => String(value || "").toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/[^a-z0-9\s]/g," ").replace(/\s+/g," ").trim();
  const money = value => value == null || !Number.isFinite(Number(value)) || Number(value) <= 0
    ? "price on enquiry" : "KSh " + Number(value).toLocaleString("en-KE");
  const packs = () => Array.isArray(window.MAVUNO_ACTIVE_PACKS) ? window.MAVUNO_ACTIVE_PACKS : [];
  const products = () => Array.isArray(window.MAVUNO_ACTIVE_PRODUCTS) ? window.MAVUNO_ACTIVE_PRODUCTS : [];
  let lastPack = null;
  let lastProduct = null;
  const packPrice = p => window.MAVUNO_PRICE_TYPE === "Wholesale" ? p.wholesale_price : p.price;
  const productPrice = p => window.MAVUNO_PRICE_TYPE === "Wholesale" ? p.wholesalePrice : p.price;
  const matchPack = q => packs().find(p => {
    const name = normalize(p.name).replace(/ pack$/,"");
    return name && (q.includes(name) || name.split(" ").some(word => word.length > 3 && q.includes(word)));
  });
  const matchProduct = q => {
    const list = products().filter(p => p && p.name);
    return list.find(p => q.includes(normalize(p.name))) ||
      list.find(p => normalize(p.name).split(" ").some(w => w.length > 3 && q.includes(w)));
  };
  const packList = () => {
    const list = packs();
    if (!list.length) return "I can't reach the live Mavuno Packs list right now. Please try the Packs page again shortly or ask our team on WhatsApp.";
    return "These are the Mavuno Packs currently listed: " + list.map(p => p.name + " (" + money(packPrice(p)) + ")").join(", ") +
      ". The team confirms exact contents, quantities and final price before preparation.";
  };
  const reply = question => {
    const q = normalize(question);
    if (!q) return "What would you like to know about Mavuno Highlands?";
    if (/\b(hi|hello|hey|habari|good morning|good afternoon|good evening)\b/.test(q))
      return "Hello! 👋 Welcome to Mavuno Highlands. Are you looking for fresh produce, a Mavuno Pack, delivery information or help with an order?";
    if (/\b(thank|thanks|asante)\b/.test(q))
      return "You're very welcome! Thank you for choosing Mavuno Highlands. 🌿";
    if (/\b(pack|packs|bundle|family pack|basic|standard|signature)\b/.test(q)) {
      const named = matchPack(q);
      if (named) lastPack = named;
      if (named) return named.name + " is currently listed at " + money(packPrice(named)) +
        (named.wholesale_min_quantity ? ". Wholesale minimum: " + named.wholesale_min_quantity + " packs." : ".") +
        " I don't have verified item-by-item contents here, so our team can confirm what's included and current availability.";
      if (/\b(custom|customise|customize|change|swap|choose my own|personalise|personalize)\b/.test(q))
        return "We can pass a custom-pack request to the Mavuno team. Tell us what you'd like included, and they'll confirm whether it can be arranged and the price.";
      if (/\b(contents|inside|include|contain|what s in|what is in)\b/.test(q))
        return "I can show the packs currently listed, but I don't have verified item-by-item contents for each pack. The Mavuno team can confirm the exact contents before you order. " + packList();
      if (/\b(more than one|two|three|several|multiple|quantity)\b/.test(q))
        return "Yes, you can add more than one Mavuno Pack to your basket. Choose the pack and use its add button again to increase the quantity.";
      return packList();
    }
    if (/\b(deliver|delivery|bring|drop off|shipping|fee|charge|distance|kilomet|free delivery)\b/.test(q))
      return "Yes, Mavuno offers delivery. It's free within 6 km by road from our Gitaru dispatch base, then KSh 30 per additional road kilometre. Add your delivery address or map pin at checkout; the team confirms the route and final fee before dispatch.";
    if (/\b(track|tracking|where is my order|order status|delivery status|my order)\b/.test(q))
      return "I can guide you to tracking. Open the Order Updates page and enter your order reference and the phone number used at checkout. For privacy, please enter those details in the tracking form rather than sending them in this chat.";
    if (/\b(mpesa|m pesa|payment|pay|cash|before delivery|after delivery)\b/.test(q))
      return "At the moment, checkout offers payment after delivery. Online M-Pesa payment is not available yet.";
    if (/\b(wholesale|bulk|restaurant|hotel|retailer|business supply)\b/.test(q))
      return "Mavuno supports wholesale enquiries. Select Wholesale in the basket or catalogue to see available wholesale prices. Minimum quantities may apply; the team confirms your order details.";
    if (/\b(retail)\b/.test(q))
      return "You can choose Retail in the order-type selector to view retail catalogue prices.";
    if (/\b(custom|change|edit|cancel)\b/.test(q) && /\b(order|basket)\b/.test(q))
      return "For a change or cancellation, contact the Mavuno team as soon as possible and share your order reference with them. They'll check whether the order can still be updated.";
    if (/\b(delivery time|when will|how long.*deliver|same day|tomorrow|when.*arrive)\b/.test(q))
      return "Delivery timing depends on your location and order. The Mavuno team will confirm the expected delivery time after checking your order; I don't want to promise a time without confirmation.";
    if (/\b(refund|return|damaged|spoilt|spoiled|wrong item|missing item|complaint|problem with my order)\b/.test(q))
      return "I'm sorry there's an issue with your order. Please contact the Mavuno team on WhatsApp or call +254 181 992 382 and share your order reference so they can review it and advise on the next step.";
    if (/\b(order confirmation|did my order go through|was my order received|order received|confirmation)\b/.test(q))
      return "After checkout, check the confirmation shown on the website and keep your order reference. If you didn't receive confirmation or aren't sure the order went through, contact the Mavuno team before placing it again.";
    if (/\b(minimum order|minimum quantity|bulk quantity|large order)\b/.test(q))
      return "Minimum quantities can depend on the product or pack. Select Wholesale to view the listed wholesale prices, then ask the Mavuno team to confirm the minimum quantity for your order.";
    if (/\b(contact|human|person|staff|team|whatsapp|speak to someone)\b/.test(q))
      return "Of course. You can reach the Mavuno team on WhatsApp or call +254 181 992 382.";
    if (/\b(where|location|based|address|shop|visit|collect|pickup)\b/.test(q))
      return "Mavuno Highlands dispatches from Gitaru, Kiambu. Please contact the team to confirm collection or visiting arrangements.";
    if (/\b(discount|offer|promotion|promo|sale)\b/.test(q))
      return "Any current discounts or special offers need to be confirmed by the Mavuno team. I don't want to promise an offer that may have ended.";
    const product = matchProduct(q);
    if (product) lastProduct = product;
    if (product) {
      const stock = Number(product.stockQuantity);
      const availability = stock > 0 ? "The catalogue currently lists " + stock.toLocaleString("en-KE") + " " + (product.unit || "units") + "." : "The catalogue doesn't currently show available stock; the team can confirm availability.";
      return product.name + " is listed at " + money(productPrice(product)) + ". " + availability +
        " " + (window.MAVUNO_PRICE_TYPE === "Wholesale" ? "That's the wholesale price view." : "That's the retail price view.");
    }
    if (/(how much|price|cost|wholesale|retail)/.test(q) && !matchProduct(q) && !matchPack(q)) {
      if (lastPack) return lastPack.name + " is listed at " + money(packPrice(lastPack)) + " for the " + String(window.MAVUNO_PRICE_TYPE || "Retail").toLowerCase() + " price view.";
      if (lastProduct) return lastProduct.name + " is listed at " + money(productPrice(lastProduct)) + " for the " + String(window.MAVUNO_PRICE_TYPE || "Retail").toLowerCase() + " price view.";
    }
    if (/(contents|inside|include|contain)/.test(q) && lastPack)
      return "I can help with " + lastPack.name + ", but I do not have verified item-by-item contents for it. The Mavuno team can confirm the exact contents before you order.";
    if (/\b(price|cost|how much|available|in stock|do you have|sell)\b/.test(q))
      return "I can check products listed in our live catalogue. Which product are you asking about? You can also browse the Shop page for the current selection.";
    if (/\b(order|buy|purchase|checkout|basket|cart)\b/.test(q))
      return "To order, add your chosen produce or Mavuno Packs to the basket, enter your delivery details and submit checkout. You can choose to pay after delivery.";
    if (/\b(fruit|fruits|vegetable|vegetables|produce|catalogue|catalog|products)\b/.test(q)) {
      const list = products();
      if (!list.length) return "The live product catalogue isn't available right now. Please open the Shop page again shortly or contact our team.";
      return "Our live catalogue currently lists " + list.slice(0,12).map(p => p.name).join(", ") +
        (list.length > 12 ? " and more" : "") + ". Open the Shop page to browse current prices and availability.";
    }
    if (/\b(fresh|quality|organic)\b/.test(q))
      return "Fresh produce is at the heart of Mavuno Highlands. Product descriptions and availability are shown in the live catalogue, and our team can help with a specific item.";
    return "I can help with Mavuno Packs, produce and prices, wholesale orders, delivery, payment or order tracking. Tell me a little more about what you need, or contact our team on WhatsApp if you'd prefer a person.";
  };
  window.MAVUNO_RESPONSE_LIBRARY = { reply, version: "1.0.0" };
})();