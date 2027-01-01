const WHATSAPP_NUMBER = "254181992382"; // Mavuno Highlands customer enquiries.
const PRODUCT_IMAGES = {
  potatoes: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=900&q=85",
  cabbages: "https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?auto=format&fit=crop&w=900&q=85",
  carrots: "https://images.unsplash.com/photo-1445282768818-728615cc910a?auto=format&fit=crop&w=900&q=85",
  peas: "https://images.unsplash.com/photo-1587735243615-c03f25aaff15?auto=format&fit=crop&w=900&q=85",
  avocados: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=900&q=85",
  tomatoes: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=900&q=85",
  onions: "https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&w=900&q=85",
  spinach: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=900&q=85",
  kale: "https://images.unsplash.com/photo-1515543904379-3d757b3a2d6a?auto=format&fit=crop&w=900&q=85",
  bananas: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=900&q=85",
  mangoes: "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=900&q=85",
  oranges: "https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=900&q=85",
  lemons: "https://images.unsplash.com/photo-1590502593747-42a996133562?auto=format&fit=crop&w=900&q=85",
  pineapples: "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=900&q=85",
  watermelons: "https://images.unsplash.com/photo-1563114773-84221bd62daa?auto=format&fit=crop&w=900&q=85",
  pawpaw: "https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?auto=format&fit=crop&w=900&q=85",
  passionfruit: "https://images.unsplash.com/photo-1604495772376-9657f0035eb5?auto=format&fit=crop&w=900&q=85",
  cucumbers: "https://images.unsplash.com/photo-1604977042946-1eecc30f269e?auto=format&fit=crop&w=900&q=85",
  broccoli: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&w=900&q=85",
  cauliflower: "https://images.unsplash.com/photo-1568584711271-6c929fb49b60?auto=format&fit=crop&w=900&q=85",
  capsicum: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=900&q=85",
  garlic: "https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=900&q=85",
  ginger: "https://images.unsplash.com/photo-1615485500704-8e990f9900f3?auto=format&fit=crop&w=900&q=85",
  sweetpotatoes: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=900&q=85",
  beetroot: "https://images.unsplash.com/photo-1533231040102-5ec7a63e6d0a?auto=format&fit=crop&w=900&q=85",
  eggplant: "https://images.unsplash.com/photo-1659261200841-bc1c4b2c2e4d?auto=format&fit=crop&w=900&q=85",
  lettuce: "https://images.unsplash.com/photo-1556801712-76c8eb07bbc9?auto=format&fit=crop&w=900&q=85"
};
const FALLBACK_PRODUCTS = [
  {id:"potatoes",name:"Potatoes",unit:"kg",category:"Vegetables",price:null},
  {id:"cabbages",name:"Cabbages",unit:"kg",category:"Vegetables",price:null},
  {id:"carrots",name:"Carrots",unit:"kg",category:"Vegetables",price:null},
  {id:"peas",name:"Green peas",unit:"kg",category:"Vegetables",price:null},
  {id:"avocados",name:"Avocados",unit:"piece",category:"Fruits",price:null},
  {id:"bananas",name:"Bananas",unit:"kg",category:"Fruits",price:null},
  {id:"mangoes",name:"Mangoes",unit:"kg",category:"Fruits",price:null},
  {id:"oranges",name:"Oranges",unit:"kg",category:"Fruits",price:null}
];
const cart = new Map();
const MAVUNO_PERSONAL_KEY = "mavuno-personal-collection-v1";
function readPersonalCollection(){try{return JSON.parse(localStorage.getItem(MAVUNO_PERSONAL_KEY)||"null")}catch{return null}}
function savePersonalCollection(entries,orderType){
  const packs=entries.filter(item=>item.type==="pack").map(item=>({id:String(item.product.id),name:String(item.product.name)}));
  const products=entries.filter(item=>item.type!=="pack").map(item=>({id:String(item.product.id),name:String(item.product.name)}));
  try{localStorage.setItem(MAVUNO_PERSONAL_KEY,JSON.stringify({packs,products,orderType,updatedAt:new Date().toISOString()}))}catch{}
  renderPersonalCollection();
}
function addPersonalPack(pack){
  if(!pack)return;
  const key="pack:"+pack.id,current=cart.get(key);
  cart.set(key,{product:{...pack,unit:"pack"},quantity:(current?.quantity||0)+1,type:"pack"});
  renderCart();openCart();
}
function renderPersonalCollection(){
  const section=$("personal-collection"),content=$("personal-collection-content");
  if(!section||!content)return;
  const history=readPersonalCollection();
  if(!history||(!history.packs?.length&&!history.products?.length)){section.hidden=true;return}
  const packs=window.MAVUNO_ACTIVE_PACKS||[],prior=history.packs?.[0]||null;
  const current=prior&&packs.find(p=>String(p.id)===prior.id);
  const levels=["Basic","Standard","Family","Signature"];
  const priorMatch=prior?.name?.match(/^(Fruit|Vegetable|Mixed)\s+(Basic|Standard|Family|Signature)(?:\s+Pack)?$/i);
  const priorCategory=priorMatch?.[1]||"";
  const priorLevel=priorMatch?.[2]||"";
  const nextName=levels[levels.indexOf(priorLevel)+1];
  const upgrade=nextName&&packs.find(p=>new RegExp("^"+priorCategory+"\\s+"+nextName+"(?:\\s+Pack)?$","i").test(p.name));
  const recentProducts=(history.products||[]).map(item=>item.name).filter(Boolean);
  const price=pack=>{const value=history.orderType==="Wholesale"?pack.wholesale_price:pack.price;return value==null||Number(value)<=0?"Price on enquiry":"KSh "+Number(value).toLocaleString("en-KE")};
  let cards="";
  if(prior){
    cards+='<article class="personal-pick"><span class="personal-tag">YOUR PREVIOUS PICK</span><h3>'+safe(prior.name)+'</h3><p>Would you like to enjoy your previous choice again?</p><strong>'+(current?price(current):"Check current availability")+'</strong><button type="button" class="button button-outline" data-personal-repeat>'+(current?"Order this pack again":"View Mavuno Packs")+'</button></article>';
    if(upgrade)cards+='<article class="personal-pick personal-upgrade"><span class="personal-tag">A LITTLE MORE TO EXPLORE</span><h3>'+safe(upgrade.name)+' Pack</h3><p>Ready to try the next pack size? Explore an upgrade from your previous choice.</p><strong>'+price(upgrade)+'</strong><button type="button" class="button button-dark" data-personal-upgrade>Explore '+safe(upgrade.name)+' →</button></article>';
  }
  if(recentProducts.length)cards+='<article class="personal-recent"><span class="personal-tag">RECENTLY ORDERED</span><p>'+recentProducts.slice(0,5).map(safe).join(" · ")+'</p><small>We have brought your recent picks forward in Recommended for you.</small></article>';
  content.innerHTML=cards;section.hidden=!cards;
  const repeat=content.querySelector("[data-personal-repeat]");
  if(repeat)repeat.onclick=()=>current?addPersonalPack(current):(location.hash="#packs");
  const up=content.querySelector("[data-personal-upgrade]");
  if(up)up.onclick=()=>addPersonalPack(upgrade);
}
let activeProducts = [];
let cataloguePriceType = "Retail";
const categoryFilter = new URLSearchParams(window.location.search).get("category") || "All";
document.body.dataset.category = "All";
const $ = id => document.getElementById(id);
const safe = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const slug = value => String(value || "").toLowerCase().replace(/[^a-z]/g,"");
const whatsappUrl = message => {
  const text = encodeURIComponent(message);
  return /^254\d{9}$/.test(WHATSAPP_NUMBER) ? `https://wa.me/${WHATSAPP_NUMBER}?text=${text}` : `https://wa.me/?text=${text}`;
};
let marketCategory = ["Fruits","Vegetables","Herbs","Other"].includes(categoryFilter) ? categoryFilter : "All";
let marketSearch = "";
let marketPriceRanges = [];
let showAllProducts = false;
function productCategoryMatches(product, category) {
  const value = String(product.category || "").toLowerCase();
  const name = String(product.name || "").toLowerCase();
  if (category === "All") return true;
  if (category === "Other") return !productCategoryMatches(product, "Fruits") && !productCategoryMatches(product, "Vegetables") && !productCategoryMatches(product, "Herbs");
  if (category === "Fruits") return /fruit/.test(value) || /(apple|banana|mango|orange|lemon|pineapple|watermelon|pawpaw|papaya|passion|avocado|berry|peach|grape)/.test(name);
  if (category === "Vegetables") return /vegetable/.test(value) || /(potato|cabbage|carrot|pea|tomato|onion|spinach|kale|cucumber|broccoli|cauliflower|capsicum|garlic|ginger|beetroot|eggplant|lettuce)/.test(name);
  return value === category.toLowerCase() || value === category.toLowerCase().replace(/s$/,"") || (category === "Herbs" && /herb/.test(value));
}
function renderProducts(products) {
  activeProducts = products || [];
  window.MAVUNO_ACTIVE_PRODUCTS = activeProducts;
  window.MAVUNO_PRICE_TYPE = cataloguePriceType;
  const mainGrid = $("product-grid"), fruitGrid = $("fruit-grid"), vegetableGrid = $("vegetable-grid");
  if (!mainGrid) return;
  let visibleProducts = activeProducts.filter(p => productCategoryMatches(p, marketCategory));
  const personalHistory=readPersonalCollection();
  if(personalHistory?.products?.length&&marketCategory==="All"&&!marketSearch&&!marketPriceRanges.length){
    const preferred=new Set(personalHistory.products.map(item=>String(item.id)));
    visibleProducts.sort((a,b)=>Number(preferred.has(String(b.id)))-Number(preferred.has(String(a.id))));
  }
  if (marketSearch) visibleProducts = visibleProducts.filter(p => String(p.name || "").toLowerCase().includes(marketSearch));
  if (marketPriceRanges.length) visibleProducts = visibleProducts.filter(p => {
    const rawPrice = cataloguePriceType === "Wholesale" ? p.wholesalePrice : p.price;
    if (rawPrice == null || rawPrice === "") return false;
    const price = Number(rawPrice);
    if (!Number.isFinite(price) || price <= 0) return false;
    return marketPriceRanges.some(range => range === "501+" ? price >= 501 : price >= Number(range.split("-")[0]) && price <= Number(range.split("-")[1]));
  });
  const fruitProducts = visibleProducts.filter(p => productCategoryMatches(p, "Fruits"));
  const vegetableProducts = visibleProducts.filter(p => productCategoryMatches(p, "Vegetables"));
  const descriptions = ["Fresh and locally sourced","Sweet and fresh","Rich in nutrients","Crisp and fresh","Antioxidant rich","Naturally sweet"];
  const aliases = {avocado:"avocados",greenpeas:"peas",pea:"peas",potato:"potatoes",cabbage:"cabbages",carrot:"carrots",tomato:"tomatoes",onion:"onions",banana:"bananas",mango:"mangoes",orange:"oranges",lemon:"lemons",pineapple:"pineapples",watermelon:"watermelons",cucumber:"cucumbers",broccoli:"broccoli",cauliflower:"cauliflower",pepper:"capsicum",greenpepper:"capsicum",bellpepper:"capsicum",sweetpotato:"sweetpotatoes",pawpaw:"pawpaw",papaya:"pawpaw",passionfruits:"passionfruit",aubergine:"eggplant",brinjal:"eggplant",lettuce:"lettuce",spinach:"spinach",sukumawiki:"kale"};
  const productImageFor = product => {
    for(const candidate of [slug(product?.id),slug(product?.name)]){
      const exact=PRODUCT_IMAGES[candidate]?candidate:aliases[candidate];
      if(exact&&PRODUCT_IMAGES[exact])return PRODUCT_IMAGES[exact];
    }
    return product?.imageUrl||"";
  };
  const card = (p,index) => {
    const key=String(p.id);
    const image=productImageFor(p);
    const amount=cataloguePriceType==="Wholesale"?p.wholesalePrice:p.price;
    const price=amount==null||Number(amount)<=0?"Price on enquiry":"KSh "+Number(amount).toLocaleString("en-KE");
    const organic=p.is_organic||p.organic;
    return `<article class="product-card"><div class="product-image-wrap"><img src="${image}" alt="${safe(p.name)}" width="900" height="600" loading="lazy" decoding="async"></div><div class="product-info"><div class="product-name-price"><h3>${safe(p.name)}</h3><strong>${price}</strong></div><p>${safe(p.description||descriptions[index%descriptions.length])}</p><div class="product-meta"><span class="product-review">${safe(p.unit||"unit")}</span><span class="product-organic">${organic?"Organic":"Fresh"}</span><button type="button" class="add-button" data-add="${safe(key)}" aria-label="Add ${safe(p.name)} to basket">+</button></div></div></article>`;
  };
  const renderGrid=(grid,list,empty)=>{
    if(!grid)return;
    grid.classList.toggle("is-expanded",grid===mainGrid&&showAllProducts);
    grid.innerHTML=list.length?list.map(card).join(""):`<div class="loading-card">${empty}</div>`;
    grid.querySelectorAll("[data-add]").forEach(button=>button.addEventListener("click",()=>{
      const product=list.find(p=>String(p.id)===button.dataset.add);if(!product)return;
      const current=cart.get(String(product.id));cart.set(String(product.id),{product,quantity:(current?.quantity||0)+1,type:"product"});
      renderCart();showBasketToast(product.name+" added to your basket");button.textContent="✓ Added";button.classList.add("is-added");button.setAttribute("aria-label",product.name+" added to basket");button.disabled=true;setTimeout(()=>{button.textContent="+";button.classList.remove("is-added");button.setAttribute("aria-label","Add "+product.name+" to basket");button.disabled=false},1400);
    }));
  };
  const catalogueHeading = document.querySelector(".catalogue-section-heading:not(.fruit-section-heading):not(.vegetable-section-heading) h2");
  if (catalogueHeading) catalogueHeading.textContent = showAllProducts ? (marketCategory === "All" ? "All produce" : "All " + marketCategory.toLowerCase()) : "Recommended for you";
  const showSections = !showAllProducts;
  [fruitGrid, vegetableGrid].forEach(grid => { if (grid) grid.hidden = !showSections; });
  document.querySelectorAll(".fruit-section-heading,.vegetable-section-heading").forEach(heading => { heading.hidden = !showSections; });
  renderGrid(mainGrid,showAllProducts ? visibleProducts : visibleProducts.slice(0,8),showAllProducts ? "No products match your filters." : "No recommended produce matches your filters.");
  if (showSections) {
    renderGrid(fruitGrid,fruitProducts.slice(0,8),"No fruits currently match your filters.");
    renderGrid(vegetableGrid,vegetableProducts.slice(0,8),"No vegetables currently match your filters.");
  }
  document.querySelectorAll("[data-show-all]").forEach(link=>{link.textContent=showAllProducts?"Back to featured":"See all";link.setAttribute("aria-label",showAllProducts?"Return to featured produce":"See all "+(link.dataset.showAll==="fruits"?"fruits":link.dataset.showAll==="vegetables"?"vegetables":"produce"));});
  const count=$("catalogue-count");if(count)count.textContent=visibleProducts.length+" products";
}
function cartItemPrice(product,type,orderType) {
  const value = type==="pack"
    ? (orderType==="Wholesale" ? product.wholesale_price : product.price)
    : (orderType==="Wholesale" ? product.wholesalePrice : product.price);
  return value == null || Number(value)<=0 ? null : Number(value);
}
let basketToastTimer=null;
function showBasketToast(message){
  let toast=$("basket-toast");
  if(!toast){toast=document.createElement("div");toast.id="basket-toast";toast.className="basket-toast";toast.setAttribute("role","status");toast.setAttribute("aria-live","polite");document.body.appendChild(toast)}
  toast.textContent="✓ "+message;toast.classList.add("visible");
  clearTimeout(basketToastTimer);basketToastTimer=setTimeout(()=>toast.classList.remove("visible"),1900);
}
function renderCart() {
  const entries = [...cart.values()];
  const count = entries.reduce((sum,item)=>sum+item.quantity,0);
  const orderType = $("order-type").value;
  const priced = entries.map(item=>({...item,unitPrice:cartItemPrice(item.product,item.type,orderType)}));
  const signatureQuantity = orderType==="Retail" ? entries.filter(item=>item.type==="pack" && String(item.product.name||"").trim().toLowerCase()==="signature pack").reduce((sum,item)=>sum+item.quantity,0) : 0;
  const surprisePackQuantity = Math.floor(signatureQuantity/2);
  const total = priced.reduce((sum,item)=>sum+(item.unitPrice||0)*item.quantity,0);
  const allPriced = priced.every(item=>item.unitPrice!=null);
  $("cart-count").textContent=count;
  const mobileCount=$("mobile-cart-count"); if(mobileCount) mobileCount.textContent=count;
  const mobileBasket=$("cart-open-mobile"); if(mobileBasket) mobileBasket.setAttribute("aria-label","Open basket, "+count+" item"+(count===1?"":"s"));
  $("cart-total").textContent=count+" item"+(count===1?"":"s");
  const live=$("cart-live"); if(live) live.textContent=count?count+" item"+(count===1?"":"s")+" in your basket":"Your basket is empty";
  $("cart-items").innerHTML = priced.length ? priced.map(({product,quantity,type,unitPrice}) => `
    <div class="cart-row">
      <img class="cart-item-image" src="${productImageFor(product)||"assets/badge.webp"}" alt="${safe(product.name)}" loading="lazy">
      <div class="cart-item-info"><strong>${safe(product.name)}</strong><small>${type==="pack"?"Mavuno Pack":"Produce"} · ${safe(product.unit||"unit")}</small><small class="cart-line-price">${unitPrice==null?"Price to be confirmed":"KSh "+unitPrice.toLocaleString("en-KE")+" each · KSh "+(unitPrice*quantity).toLocaleString("en-KE")}</small></div>
      <div class="quantity-controls"><button data-minus="${safe(product.id)}" data-type="${type||"product"}" aria-label="Remove one ${safe(product.name)}">−</button><span>${quantity}</span><button data-plus="${safe(product.id)}" data-type="${type||"product"}" aria-label="Add one ${safe(product.name)}">+</button></div>
      <button class="remove-item" data-remove="${safe(product.id)}" data-type="${type||"product"}" aria-label="Remove ${safe(product.name)}">Remove</button>
    </div>`).join("") + (surprisePackQuantity ? '<div class="cart-promotion"><strong>'+surprisePackQuantity+' Surprise Pack'+(surprisePackQuantity===1?'':'s')+' free</strong>Buy 2 Signature Packs, get 1 Surprise Pack free. Mavuno will choose the surprise from available produce.</div>' : "") : '<div class="cart-empty"><p>Your basket is empty.</p><p>Add fruit, vegetables or a Mavuno Pack to get started.</p></div>';
  $("cart-items").querySelectorAll("[data-minus]").forEach(b=>b.onclick=()=>changeQty((b.dataset.type==="pack"?"pack:":"")+b.dataset.minus,-1));
  $("cart-items").querySelectorAll("[data-plus]").forEach(b=>b.onclick=()=>changeQty((b.dataset.type==="pack"?"pack:":"")+b.dataset.plus,1));
  $("cart-items").querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{cart.delete((b.dataset.type==="pack"?"pack:":"")+b.dataset.remove);renderCart()});
  $("cart-total").textContent=count+" item"+(count===1?"":"s");
  $("checkout").disabled=!entries.length;
  $("checkout").style.opacity=entries.length?"1":".5";
  const totalEl=$("basket-value");
  if(totalEl) totalEl.textContent=allPriced?"KSh "+total.toLocaleString("en-KE"):"Price confirmed before dispatch";
  const subtotal=$("basket-subtotal");
  if(subtotal) subtotal.textContent=(allPriced?"KSh "+total.toLocaleString("en-KE"):"Pending price confirmation")+(surprisePackQuantity?" · "+surprisePackQuantity+" free surprise pack"+(surprisePackQuantity===1?"":"s"):"");
}
function changeQty(id,delta){const item=cart.get(id);if(!item)return;item.quantity+=delta;if(item.quantity<1)cart.delete(id);renderCart()}
let cartReturnFocus=null;
function openCart(){cartReturnFocus=document.activeElement;$("cart-panel").classList.add("open");$("cart-panel").setAttribute("aria-hidden","false");$("cart-overlay").hidden=false;document.body.classList.add("cart-open");const first=$("cart-close");if(first)first.focus()}
function closeCart(){$("cart-panel").classList.remove("open");$("cart-panel").setAttribute("aria-hidden","true");$("cart-overlay").hidden=true;document.body.classList.remove("cart-open");if(cartReturnFocus&&cartReturnFocus.focus)cartReturnFocus.focus()}
document.addEventListener("keydown",e=>{
  const panel=$("cart-panel");
  if(!panel||!panel.classList.contains("open"))return;
  if(e.key==="Escape"){e.preventDefault();closeCart();return}
  if(e.key!=="Tab")return;
  const focusable=[...panel.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(el=>el.offsetParent!==null);
  if(!focusable.length)return;
  const first=focusable[0],last=focusable[focusable.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
});
$("cart-open").addEventListener("click",openCart);const mobileBasketButton=$("cart-open-mobile");if(mobileBasketButton)mobileBasketButton.addEventListener("click",openCart);$("cart-close").addEventListener("click",closeCart);$("cart-overlay").addEventListener("click",closeCart);
$("checkout").addEventListener("click",async()=>{
  const entries=[...cart.values()]; if(!entries.length)return;
  const orderType=$("order-type").value;
  const pricedEntries=entries.map(({product,quantity,type})=>({product,quantity,type,unitPrice:cartItemPrice(product,type,orderType)}));
  const unavailable=pricedEntries.some(item=>item.unitPrice==null);
  const name=$("customer-name").value.trim(), phone=$("customer-phone").value.trim(), location=$("customer-location").value.trim(), date=$("delivery-date").value, paymentMethod=$("payment-method").value, deliveryInstructions=$("delivery-instructions").value.trim(), orderNotes=$("order-notes")?.value.trim()||"", lat=window.MAVUNO_DELIVERY_PIN?.lat??null, lng=window.MAVUNO_DELIVERY_PIN?.lng??null;
  const digits=phone.replace(/\D/g,"");
  if(digits.length<9||digits.length>15){if(formError){formError.textContent="Please enter a valid phone number, including the country code if needed.";formError.hidden=false}$("customer-phone").focus();return}
  if(date&&date<new Date().toISOString().slice(0,10)){if(formError){formError.textContent="Please choose today or a future preferred delivery date.";formError.hidden=false}$("delivery-date").focus();return}
  const combinedInstructions=[deliveryInstructions,orderNotes?"Order preferences: "+orderNotes:""].filter(Boolean).join(" | ");
  const formError=$("checkout-error");
  if(!name||!phone||!location){if(formError){formError.textContent="Please enter your name, phone number and delivery location.";formError.hidden=false}const missing=!name?$("customer-name"):!phone?$("customer-phone"):$("customer-location");if(missing)missing.focus();return}
  if(formError)formError.hidden=true;
  const signatureQuantity = orderType==="Retail" ? pricedEntries.filter(item=>item.type==="pack" && String(item.product.name||"").trim().toLowerCase()==="signature pack").reduce((sum,item)=>sum+item.quantity,0) : 0;
  const surprisePackQuantity = Math.floor(signatureQuantity/2);
  const itemLines=pricedEntries.map(item=>"- "+item.product.name+" × "+item.quantity+(item.unitPrice==null?" (price to confirm)":" — KSh "+(item.unitPrice*item.quantity).toLocaleString("en-KE"))).concat(surprisePackQuantity?["- Mavuno Surprise Pack × "+surprisePackQuantity+" (FREE — selected by Mavuno)"]:[]).join("\n");
  const total=pricedEntries.every(item=>item.unitPrice!=null)?pricedEntries.reduce((sum,item)=>sum+item.unitPrice*item.quantity,0):null;
  const orderMessage=["Hello Mavuno Highlands, I'd like to place this order:","", "Order type: "+orderType,itemLines,"","Subtotal: "+(total==null?"Please confirm prices":"KSh "+total.toLocaleString("en-KE")),"Customer: "+name,"Phone: "+phone,"Delivery location: "+location,date?"Preferred delivery date: "+date:"",deliveryInstructions?"Delivery instructions: "+deliveryInstructions:"",orderNotes?"Order preferences: "+orderNotes:"",lat!=null&&lng!=null?"Map pin: https://maps.google.com/?q="+lat+","+lng:"","Payment: "+paymentMethod,"Delivery fee: " + (window.MAVUNO_DELIVERY_ESTIMATE ? "Estimated KSh "+window.MAVUNO_DELIVERY_ESTIMATE.deliveryFee+" ("+window.MAVUNO_DELIVERY_ESTIMATE.roadDistanceKm+" road km)" : "Please confirm using the agreed road-distance rate.") + ""].filter(Boolean).join("\n");
  const config=window.MAVUNO_SUPABASE_CONFIG;
  if(!config?.url||!config?.anonKey){if(formError){formError.textContent="Ordering is temporarily unavailable. Please contact Mavuno on WhatsApp.";formError.hidden=false}return}
  const button=$("checkout");button.disabled=true;button.textContent="Submitting order…";
  try{
    const response=await fetch(config.url+"/functions/v1/mavuno-create-order",{method:"POST",headers:{"Content-Type":"application/json","apikey":config.anonKey},body:JSON.stringify({customerName:name,customerPhone:phone,customerType:orderType,deliveryAddress:location,deliveryInstructions:combinedInstructions,deliveryLatitude:lat,deliveryLongitude:lng,requestedDeliveryDate:date,paymentMethod,items:entries.map(({product,quantity,type})=>({type:type||"product",id:String(product.id),quantity}))})});
    const result=await response.json();if(!response.ok||!result.success)throw new Error(result.error||"We couldn't submit your order.");
    const summaryItems=pricedEntries.slice(0,4).map(item=>String(item.product.name)+" × "+item.quantity);if(pricedEntries.length>4)summaryItems.push("+"+(pricedEntries.length-4)+" more");const submittedMessage=["NEW MAVUNO ORDER","Order: "+result.orderReference,"Customer: "+name,"Items: "+summaryItems.join(", "),"Delivery: "+location,"Payment: "+paymentMethod,"Status: Pending confirmation"].join("\n");
    savePersonalCollection(entries,orderType);
    cart.clear();renderCart();window.MAVUNO_DELIVERY_PIN=null;window.MAVUNO_DELIVERY_ESTIMATE=null;
    const confirmation=$("order-confirmation");
    $("cart-items").hidden=true;
    $("cart-panel").querySelector(".cart-bottom").hidden=true;
    confirmation.hidden=false;
    confirmation.innerHTML='<p class="eyebrow">ORDER RECEIVED</p><h2>Thank you, '+safe(name)+'.</h2><p>Your order has been recorded successfully.</p>'+(result.roadDistanceKm!=null?'<p>Estimated road distance: <strong>'+Number(result.roadDistanceKm).toFixed(1)+' km</strong> · Delivery: <strong>'+(result.deliveryFee===0?'FREE':'KSh '+Number(result.deliveryFee).toLocaleString("en-KE"))+'</strong></p>':'<p>Delivery fee will be confirmed by Mavuno.</p>')+'<div class="order-reference-card"><span>YOUR ORDER REFERENCE</span><strong>'+safe(result.orderReference)+'</strong><span class="order-status-pending">Pending confirmation</span></div><p>Our team will review your items, confirm availability, pricing and delivery details, then update your order.</p><p class="cart-disclaimer">Payment is due after delivery. Keep your order reference and phone number to track progress.</p><a class="button button-dark confirmation-whatsapp" href="'+whatsappUrl(submittedMessage)+'" target="_blank" rel="noopener">Send order summary on WhatsApp ↗</a><a class="button button-outline" href="#track-order">Track your order</a><button type="button" class="button button-outline" id="confirmation-done">Continue shopping</button>';
    $("confirmation-done").addEventListener("click",()=>{confirmation.hidden=true;$("cart-items").hidden=false;$("cart-panel").querySelector(".cart-bottom").hidden=false;closeCart()});
  }catch(error){if(formError){formError.textContent=error.message||"We couldn't submit your order. Please try again.";formError.hidden=false}else{alert(error.message||"We couldn't submit your order. Please try again.")}}
  finally{button.disabled=false;button.innerHTML='Submit order <span>→</span>'}
});
$("contact-whatsapp").href=whatsappUrl("Hello Mavuno Highlands, I'd like to make an enquiry.");
$("year").textContent=new Date().getFullYear();
const deliveryDateInput=$("delivery-date");
if(deliveryDateInput){const today=new Date();const localToday=[today.getFullYear(),String(today.getMonth()+1).padStart(2,"0"),String(today.getDate()).padStart(2,"0")].join("-");deliveryDateInput.min=localToday;}
// The marketplace header may intentionally omit the expandable navigation.
const menuToggle=$("menu-toggle"),mainNav=$("main-nav");
if(menuToggle&&mainNav){
  menuToggle.addEventListener("click",()=>{
    const open=mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded",String(open));
    menuToggle.textContent=open?"×":"☰";
  });
  mainNav.querySelectorAll("a[href^='#']").forEach(a=>a.addEventListener("click",()=>{
    const target=document.querySelector(a.getAttribute("href"));
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded","false");
    menuToggle.textContent="☰";
    if(target)document.body.removeAttribute("data-category");
  }));
}
document.querySelectorAll("[data-home-category]").forEach(link=>link.addEventListener("click",()=>{marketCategory=link.dataset.homeCategory||"All";syncActiveCategoryUI(marketCategory);renderProducts(activeProducts);document.querySelectorAll("[data-home-category]").forEach(item=>item.classList.toggle("active",item.dataset.homeCategory===marketCategory));}));
$("home-ask-mavuno")?.addEventListener("click",()=>$("ask-mavuno-open")?.click());
async function estimateMavunoDelivery(lat,lng,note){
  const baseLng=36.658775,baseLat=-1.215241;
  try{
    const response=await fetch("https://router.project-osrm.org/route/v1/driving/"+baseLng+","+baseLat+";"+lng+","+lat+"?overview=false",{signal:AbortSignal.timeout(7000)});
    if(!response.ok)throw new Error("Routing service unavailable");
    const data=await response.json();
    if(data.code!=="Ok"||!data.routes?.[0])throw new Error("No driving route found");
    const km=data.routes[0].distance/1000;
    const fee=km<=6?0:Math.ceil(km-6)*30;
    note.textContent="Estimated road distance: "+km.toFixed(1)+" km · Estimated delivery: "+(fee===0?"FREE":"KSh "+fee.toLocaleString("en-KE"))+". Final route and fee are confirmed by Mavuno.";
    window.MAVUNO_DELIVERY_ESTIMATE={roadDistanceKm:Number(km.toFixed(2)),deliveryFee:fee};
  }catch{
    note.textContent="Map pin saved. We couldn't calculate a route right now; Mavuno will confirm the road distance and fee.";
    window.MAVUNO_DELIVERY_ESTIMATE=null;
  }
}
window.MAVUNO_DELIVERY_PIN=null;
$("get-location")?.addEventListener("click",()=>{
  const note=$("delivery-coordinates");
  if(!navigator.geolocation){note.textContent="Location sharing is not supported by this browser.";return}
  note.textContent="Getting your location…";
  navigator.geolocation.getCurrentPosition(pos=>{
    window.MAVUNO_DELIVERY_PIN={lat:pos.coords.latitude,lng:pos.coords.longitude};
    $("customer-location").value="Pinned GPS location: "+pos.coords.latitude.toFixed(6)+", "+pos.coords.longitude.toFixed(6);
    note.textContent="Location pin added. Calculating driving distance…";
    estimateMavunoDelivery(pos.coords.latitude,pos.coords.longitude,note);
  },()=>{note.textContent="Could not get your location. Please enter your delivery address manually."},{enableHighAccuracy:true,timeout:12000,maximumAge:60000});
});
$("tracking-form")?.addEventListener("submit",async e=>{
  e.preventDefault();const btn=$("track-submit"),out=$("tracking-result");
  btn.disabled=true;out.textContent="Checking your order…";
  try{
    const config=window.MAVUNO_SUPABASE_CONFIG;
    if(!config?.url||!config?.anonKey)throw new Error("Order tracking is temporarily unavailable. Please contact Mavuno on WhatsApp.");
    const response=await fetch(config.url+"/functions/v1/mavuno-track-order",{method:"POST",headers:{"Content-Type":"application/json","apikey":config.anonKey},body:JSON.stringify({reference:$("tracking-reference").value.trim(),phone:$("tracking-phone").value.trim()})});
    const result=await response.json();if(!response.ok||result.success===false)throw new Error(result.error||"We couldn't find an order matching those details.");
    out.textContent="Order "+result.orderReference+" · "+result.status+" · Delivery: "+(result.deliveryStatus||"Pending")+(result.roadDistanceKm!=null?" · Road distance: "+Number(result.roadDistanceKm).toFixed(1)+" km":"")+" · Payment: "+(result.paymentStatus||"Awaiting confirmation")+(result.deliveryFee!=null?" · Delivery fee: KES "+Number(result.deliveryFee).toLocaleString("en-KE"):" · Delivery fee to be confirmed")+(result.totalAmount!=null?" · Total: KES "+Number(result.totalAmount).toLocaleString("en-KE"):"");
  }catch(err){out.textContent=err.message||"Unable to check order."}finally{btn.disabled=false}
});
async function loadProducts(){
  renderProducts([]);
  const config=window.MAVUNO_SUPABASE_CONFIG;
  if(window.supabase?.createClient && config?.url && config?.anonKey){
    try{
      const client=window.supabase.createClient(config.url,config.anonKey);
      const results=await Promise.all([
        client.from("mh_products").select("id,name,unit,category,selling_price,retail_price,wholesale_price,stock_quantity,image_url,description").eq("is_active",true).order("name"),
        client.from("mh_packs").select("id,name,description,price,wholesale_price,wholesale_min_quantity").eq("is_active",true).order("sort_order")
      ]);
      if(results[0].error)throw results[0].error;
      if(results[1].error)throw results[1].error;
      const products=results[0].data||[],packs=results[1].data||[];
      window.MAVUNO_ACTIVE_PACKS=packs;
      const updatePackPrices=()=>document.querySelectorAll("[data-pack-price]").forEach(el=>{const pack=packs.find(p=>p.name.toLowerCase().replace(/\\s*pack$/,"")===el.dataset.packPrice.toLowerCase());const amount=cataloguePriceType==="Wholesale"?pack?.wholesale_price:pack?.price;el.textContent=amount==null?"Price on enquiry":"KES "+Number(amount).toLocaleString("en-KE")});
      const priceToggle=$("catalogue-price-type");
      if(priceToggle){priceToggle.value=cataloguePriceType;priceToggle.onchange=()=>{cataloguePriceType=priceToggle.value;document.querySelectorAll('input[name="market-order-type"]').forEach(input=>input.checked=input.value===cataloguePriceType);renderProducts(activeProducts);updatePackPrices()}}
      $("order-type").onchange=()=>{cataloguePriceType=$("order-type").value;if(priceToggle)priceToggle.value=cataloguePriceType;renderProducts(activeProducts);updatePackPrices();renderCart()};
      renderProducts(products.map(p=>({id:p.id,name:p.name,unit:p.unit||"kg",category:p.category,price:p.retail_price??p.selling_price,wholesalePrice:p.wholesale_price,stockQuantity:Number(p.stock_quantity||0),imageUrl:p.image_url||null,description:p.description||""})));
      updatePackPrices();
      renderPersonalCollection();
      document.querySelectorAll("[data-pack]").forEach(button=>button.addEventListener("click",()=>{
        const pack=packs.find(p=>p.name.toLowerCase().replace(/\\s*pack$/,"")===button.dataset.pack.toLowerCase());
        const selectedPack=pack||{id:"enquiry-"+slug(button.dataset.pack),name:button.dataset.pack+" Pack",unit:"pack",price:null,wholesale_price:null};
        const key="pack:"+selectedPack.id,current=cart.get(key);
        cart.set(key,{product:{...selectedPack,unit:"pack"},quantity:(current?.quantity||0)+1,type:"pack"});
        renderCart();
        button.textContent="Added ✓";button.disabled=true;
        setTimeout(()=>{button.textContent="Add to basket +";button.disabled=false;},900);
      }));
      return;
    }catch(error){console.warn("Live Mavuno catalogue unavailable.",error.message)}
  }
  const message="The live Mavuno catalogue is temporarily unavailable. Please try again shortly or contact our team.";
  ["product-grid","fruit-grid","vegetable-grid"].forEach(id=>{const grid=$(id);if(grid)grid.innerHTML='<div class="loading-card">'+message+'</div>'});
  const count=$("catalogue-count");if(count)count.textContent="Catalogue unavailable";
  document.querySelectorAll("[data-pack]").forEach(button=>{button.disabled=true;button.setAttribute("aria-label","Pack ordering temporarily unavailable")});
}
// Marketplace catalogue controls
$("filter-toggle")?.addEventListener("click", () => {const sidebar=$("catalogue-sidebar");const open=sidebar?.classList.toggle("filters-open");$("filter-toggle")?.setAttribute("aria-expanded",String(Boolean(open)))});
document.querySelectorAll("[data-show-all]").forEach(link=>link.addEventListener("click",e=>{e.preventDefault();if(showAllProducts){showAllProducts=false;marketCategory="All";marketSearch="";if(searchBox)searchBox.value="";marketPriceRanges=[];document.querySelectorAll("[data-price-filter]").forEach(input=>input.checked=false);}else{showAllProducts=true;marketCategory=link.dataset.showAll==="fruits"?"Fruits":link.dataset.showAll==="vegetables"?"Vegetables":"All";}syncActiveCategoryUI(marketCategory);renderProducts(activeProducts);document.getElementById("produce")?.scrollIntoView({behavior:"smooth",block:"start"})}));
const searchBox = $("product-search");
searchBox?.addEventListener("input", () => { marketSearch = searchBox.value.trim().toLowerCase(); renderProducts(activeProducts); });
function syncActiveCategoryUI(category) {
  document.querySelectorAll("[data-market-category]").forEach(item => {
    const matches = item.dataset.marketCategory === category;
    item.classList.toggle("active", item.classList.contains("feature-pill") && matches);
    item.classList.toggle("selected", item.classList.contains("category-tab") && matches);
  });
}
document.querySelectorAll("[data-market-category]").forEach(button => button.addEventListener("click", () => {
  showAllProducts = false;
  marketCategory = button.dataset.marketCategory || "All";
  document.querySelectorAll("[data-category-filter]").forEach(input => { input.checked = false; });
  syncActiveCategoryUI(marketCategory);
  renderProducts(activeProducts);
}));
document.querySelectorAll("[data-category-filter]").forEach(input => input.addEventListener("change", () => {
  if (input.checked) {
    document.querySelectorAll("[data-category-filter]").forEach(other => {
      if (other !== input) other.checked = false;
    });
    marketCategory = input.dataset.categoryFilter || "All";
  } else {
    marketCategory = "All";
  }
  syncActiveCategoryUI(marketCategory);
  renderProducts(activeProducts);
}));
document.querySelectorAll("[data-price-filter]").forEach(input => input.addEventListener("change", () => {
  marketPriceRanges = [...document.querySelectorAll("[data-price-filter]:checked")].map(item => item.dataset.priceFilter);
  renderProducts(activeProducts);
}));
document.querySelectorAll('input[name="market-order-type"]').forEach(input => input.addEventListener("change", () => {
  cataloguePriceType = input.value;
  const select = $("catalogue-price-type"); if (select) select.value = cataloguePriceType;
  const orderType = $("order-type"); if (orderType) orderType.value = cataloguePriceType;
  renderProducts(activeProducts); renderCart();
}));
syncActiveCategoryUI(marketCategory);
renderCart();
loadProducts();


/* Mavuno storefront page navigation: show one destination at a time. */
(function initMavunoPages(){
  const pageForHash = hash => ({
    "#home":"home", "#story":"home", "#promise":"home",
    "#produce":"shop", "#packs":"packs", "#track-order":"orders",
    "#contact":"contact"
  }[hash] || "home");
  const setPage = (page, updateHash=false) => {
    const allowed=["home","shop","packs","orders","contact"];
    const next=allowed.includes(page)?page:"home";
    document.body.dataset.mavunoPage=next;
    document.querySelectorAll("[data-page-link]").forEach(link=>{
      const active=link.dataset.pageLink===next;
      link.classList.toggle("current",active);
      if(active)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current");
    });
    document.querySelectorAll(".mobile-bottom-nav a").forEach(link=>{
      const active=pageForHash(link.getAttribute("href"))===next;
      link.classList.toggle("current",active);
      if(active)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current");
    });
    if(updateHash){
      const hash={home:"#home",shop:"#produce",packs:"#packs",orders:"#track-order",contact:"#contact"}[next];
      if(location.hash!==hash)history.pushState(null,"",hash);
    }
    window.scrollTo({top:0,behavior:"auto"});
  };
  document.addEventListener("click",event=>{
    const link=event.target.closest('a[href^="#"]');
    if(!link)return;
    const hash=link.getAttribute("href");
    if(!["#home","#story","#promise","#produce","#packs","#track-order","#contact"].includes(hash))return;
    event.preventDefault();
    setPage(pageForHash(hash),true);
  });
  window.addEventListener("popstate",()=>setPage(pageForHash(location.hash)));
  window.addEventListener("hashchange",()=>setPage(pageForHash(location.hash)));
  const params=new URLSearchParams(location.search);
  const requested=params.get("category");
  if(requested==="Fruits"||requested==="Vegetables"){
    const category=requested;
    document.querySelectorAll("[data-market-category]").forEach(button=>{
      if(button.dataset.marketCategory===category)button.click();
    });
  }
  setPage(pageForHash(location.hash));
})();


/* Bundled Ask Mavuno response-guide fallback. */
if (!window.MAVUNO_RESPONSE_LIBRARY || typeof window.MAVUNO_RESPONSE_LIBRARY.reply !== "function") {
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
}

/* Ask Mavuno: catalogue-aware customer help with verified store policies. */
(function initAskMavuno(){
  const open=$("ask-mavuno-open"),panel=$("ask-mavuno-panel"),close=$("ask-mavuno-close"),form=$("ask-mavuno-form"),input=$("ask-mavuno-input"),messages=$("ask-mavuno-messages");
  if(!open||!panel||!form||!input||!messages)return;
  const addMessage=(text,who="assistant")=>{const node=document.createElement("div");node.className="ask-message "+who;node.textContent=text;messages.appendChild(node);messages.scrollTop=messages.scrollHeight};
  const money=value=>value==null||!Number.isFinite(Number(value))||Number(value)<=0?"Price on enquiry":"KSh "+Number(value).toLocaleString("en-KE");
  const reply=question=>{
    const library=window.MAVUNO_RESPONSE_LIBRARY;
    return library&&typeof library.reply==="function"
      ? library.reply(question)
      : "I'm having trouble loading my response guide right now. Please contact the Mavuno team on WhatsApp.";
  };
  const show=()=>{panel.hidden=false;panel.setAttribute("aria-hidden","false");panel.classList.add("open");document.body.classList.add("ask-mavuno-opened");input.focus()};
  const hide=()=>{panel.classList.remove("open");panel.setAttribute("aria-hidden","true");panel.hidden=true;document.body.classList.remove("ask-mavuno-opened");open.focus()};
  open.addEventListener("click",show);close?.addEventListener("click",hide);
  document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!panel.hidden)hide()});
  const ask=q=>{const clean=q.trim();if(!clean)return;addMessage(clean,"customer");addMessage(reply(clean),"assistant")};
  form.addEventListener("submit",event=>{event.preventDefault();ask(input.value);input.value=""});
  panel.querySelectorAll("[data-ask-prompt]").forEach(button=>button.addEventListener("click",()=>ask(button.dataset.askPrompt||"")));
})();
