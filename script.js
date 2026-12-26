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
  beetroot: "https://images.unsplash.com/photo-1593105544559-ecb03bf76f4a?auto=format&fit=crop&w=900&q=85",
  eggplant: "https://images.unsplash.com/photo-1659261200841-bc1c4b2c2e4d?auto=format&fit=crop&w=900&q=85",
  lettuce: "https://images.unsplash.com/photo-1556801712-76c8eb07bbc9?auto=format&fit=crop&w=900&q=85"
};
const FALLBACK_PRODUCTS = [
  {id:"potatoes",name:"Potatoes",unit:"kg",price:null},
  {id:"cabbages",name:"Cabbages",unit:"kg",price:null},
  {id:"carrots",name:"Carrots",unit:"kg",price:null},
  {id:"peas",name:"Green peas",unit:"kg",price:null},
  {id:"avocados",name:"Avocados",unit:"piece",price:null}
];
const cart = new Map();
let activeProducts = [];
let activePacks = [];
let activeCategory = "All";
let priceMode = "Retail";
let customerPin = null;
const $ = id => document.getElementById(id);
const safe = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const slug = value => String(value || "").toLowerCase().replace(/[^a-z]/g,"");
const whatsappUrl = message => {
  const text = encodeURIComponent(message);
  return /^254\d{9}$/.test(WHATSAPP_NUMBER) ? `https://wa.me/${WHATSAPP_NUMBER}?text=${text}` : `https://wa.me/?text=${text}`;
};
function renderProducts(products) {
  activeProducts = products;
  const grid = $("product-grid");
  const visibleProducts = activeCategory === "All" ? products : products.filter(p => String(p.category || "").toLowerCase() === activeCategory.toLowerCase());
  if (!visibleProducts.length) { grid.innerHTML = '<div class="loading-card">No produce is listed in this category yet. Please check another category.</div>'; return; }
  grid.innerHTML = visibleProducts.map((p, index) => {
    const key = String(p.id);
    const productName = slug(p.name);
    const aliases = { avocado:"avocados", greenpeas:"peas", pea:"peas", potato:"potatoes", cabbage:"cabbages", carrot:"carrots", tomato:"tomatoes", onion:"onions", banana:"bananas", mango:"mangoes", orange:"oranges", lemon:"lemons", pineapple:"pineapples", watermelon:"watermelons", cucumber:"cucumbers", broccoli:"broccoli", cauliflower:"cauliflower", pepper:"capsicum", greenpepper:"capsicum", bellpepper:"capsicum", sweetpotato:"sweetpotatoes", pawpaw:"pawpaw", papaya:"pawpaw", passionfruits:"passionfruit", aubergine:"eggplant", brinjal:"eggplant", lettuce:"lettuce", spinach:"spinach", sukumawiki:"kale" };
    const imageKey = PRODUCT_IMAGES[productName] ? productName : (aliases[productName] || Object.keys(PRODUCT_IMAGES).find(key => productName.includes(key)) || (productName.includes("pea") ? "peas" : productName.includes("avocado") ? "avocados" : null));
    const image = p.image_url || PRODUCT_IMAGES[imageKey] || "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=85";
    const descriptions = ["Carefully selected produce for everyday meals and business kitchens.","Freshly sourced and selected with quality in mind.","A versatile kitchen staple, brought to you with care.","A fresh highland favourite for homes and businesses.","Selected produce for your table and kitchen."];
    const chosenPrice = priceMode === "Wholesale" ? p.wholesale_price : (p.retail_price ?? p.selling_price);
    const price = chosenPrice == null || Number(chosenPrice) <= 0 ? "Price on enquiry" : `KES ${Number(chosenPrice).toLocaleString("en-KE")}/${safe(p.unit || "unit")}`;
    return `<article class="product-card">
      <div class="product-image-wrap"><img src="${image}" alt="${safe(p.name)}" loading="lazy"><span class="product-tag">MAVUNO SELECTION</span></div>
      <div class="product-info"><h3>${safe(p.name)}</h3><p>${descriptions[index % descriptions.length]}</p>
      <div class="product-meta"><span>${price}</span><button class="add-button" data-add="${safe(key)}">Add to basket +</button></div></div>
    </article>`;
  }).join("");
  grid.querySelectorAll("[data-add]").forEach(button => button.addEventListener("click", () => {
    const product = products.find(p => String(p.id) === button.dataset.add);
    if (!product) return;
    const current = cart.get("product:" + String(product.id));
    cart.set("product:" + String(product.id), {type:"product", item:product, quantity:(current?.quantity || 0)+1});
    renderCart(); openCart();
  }));
}
function renderCart() {
  const entries = [...cart.entries()];
  const count = entries.reduce((sum, entry) => sum + entry[1].quantity, 0);
  $("cart-count").textContent = count;
  $("cart-total").textContent = count;
  $("cart-items").innerHTML = entries.length ? entries.map(([key, entry]) => {
    const item = entry.item;
    const unit = entry.type === "pack" ? "pack" : (item.unit || "unit");
    const selectedPrice = priceMode === "Wholesale" ? item.wholesale_price : (entry.type === "pack" ? item.price : (item.retail_price ?? item.selling_price));
    const priceText = selectedPrice == null || Number(selectedPrice) <= 0 ? "Price confirmed on enquiry" : "KES " + Number(selectedPrice).toLocaleString("en-KE") + " / " + unit;
    return '<div class="cart-row"><div><strong>' + safe(item.name) + '</strong><small>' + safe(priceText) + '</small></div>' +
      '<div class="quantity-controls"><button data-minus="' + safe(key) + '" aria-label="Remove one">−</button><span>' + entry.quantity + '</span><button data-plus="' + safe(key) + '" aria-label="Add one">+</button></div>' +
      '<button class="remove-item" data-remove="' + safe(key) + '" aria-label="Remove item">×</button></div>';
  }).join("") : '<p class="cart-empty">Your basket is waiting for something fresh.</p>';
  $("cart-items").querySelectorAll("[data-minus]").forEach(b=>b.onclick=()=>changeQty(b.dataset.minus,-1));
  $("cart-items").querySelectorAll("[data-plus]").forEach(b=>b.onclick=()=>changeQty(b.dataset.plus,1));
  $("cart-items").querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{cart.delete(b.dataset.remove);renderCart()});
  $("checkout").disabled = !entries.length;
  $("checkout").style.opacity = entries.length ? "1" : ".5";
}
function changeQty(key,delta){const entry=cart.get(key);if(!entry)return;entry.quantity+=delta;if(entry.quantity<1)cart.delete(key);renderCart()}
function openCart(){$("cart-panel").classList.add("open");$("cart-panel").setAttribute("aria-hidden","false");$("cart-overlay").hidden=false;document.body.classList.add("cart-open")}
function closeCart(){$("cart-panel").classList.remove("open");$("cart-panel").setAttribute("aria-hidden","true");$("cart-overlay").hidden=true;document.body.classList.remove("cart-open")}
$("cart-open").addEventListener("click",openCart);$("cart-close").addEventListener("click",closeCart);$("cart-overlay").addEventListener("click",closeCart);
$("checkout").addEventListener("click",async()=>{
  const entries=[...cart.values()]; if(!entries.length)return;
  const orderType=$("order-type").value, name=$("customer-name").value.trim(), phone=$("customer-phone").value.trim(), location=$("customer-location").value.trim(), date=$("delivery-date").value, paymentMethod="Pay on delivery";
  if(!name||!phone||!location||!date){alert("Please enter your name, phone number, delivery location and preferred delivery date.");return}
  const config=window.MAVUNO_SUPABASE_CONFIG;
  if(!config?.url||!config?.anonKey){alert("Ordering is temporarily unavailable. Please contact Mavuno.");return}
  const button=$("checkout");button.disabled=true;button.textContent="Submitting order…";
  try{
    const response=await fetch(config.url+"/functions/v1/mavuno-create-order",{method:"POST",headers:{"Content-Type":"application/json","apikey":config.anonKey},body:JSON.stringify({customerName:name,customerPhone:phone,customerType:orderType,deliveryAddress:location,requestedDeliveryDate:date,paymentMethod,latitude:customerPin?.latitude ?? null,longitude:customerPin?.longitude ?? null,items:entries.map(([key,entry])=>({type:entry.type,id:String(entry.item.id),quantity:entry.quantity}))})});
    const result=await response.json();if(!response.ok||!result.success)throw new Error(result.error||"We couldn't submit your order.");
    alert("Thank you! Your order "+result.orderReference+" has been received. "+result.message);
    cart.clear();renderCart();closeCart();$("customer-name").value="";$("customer-phone").value="";$("customer-location").value="";
  }catch(error){alert(error.message||"We couldn't submit your order. Please try again.")}
  finally{button.disabled=false;button.innerHTML='Place order <span>→</span>'}
});
$("contact-whatsapp").href=whatsappUrl("Hello Mavuno Highlands, I'd like to make an enquiry.");
const deliveryDateInput=$("delivery-date");
const kenyaToday=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Nairobi",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
if(deliveryDateInput)deliveryDateInput.min=kenyaToday();
$("customer-location")?.addEventListener("input",()=>{customerPin=null;});
$("use-location")?.addEventListener("click",()=>{
  const status=$("location-status");
  if(!navigator.geolocation){status.textContent="Location sharing is not available in this browser. Please type your address.";return}
  status.textContent="Requesting your location permission…";
  navigator.geolocation.getCurrentPosition(position=>{
    customerPin={latitude:Number(position.coords.latitude.toFixed(6)),longitude:Number(position.coords.longitude.toFixed(6))};
    status.textContent="Map pin captured. Please enter or confirm the delivery address too.";
  },()=>{status.textContent="Could not get your location. Please enter your delivery address manually."},{enableHighAccuracy:true,timeout:10000,maximumAge:60000});
});
$("track-form")?.addEventListener("submit",async event=>{
  event.preventDefault();
  const reference=$("track-reference").value.trim().toUpperCase(),phone=$("track-phone").value.trim(),config=window.MAVUNO_SUPABASE_CONFIG,button=$("track-submit"),resultBox=$("track-result");
  if(!config?.url||!config?.anonKey){resultBox.textContent="Order tracking is temporarily unavailable. Please contact Mavuno.";return}
  button.disabled=true;button.textContent="Checking…";resultBox.textContent="";
  try{
    const response=await fetch(config.url+"/functions/v1/mavuno-track-order",{method:"POST",headers:{"Content-Type":"application/json","apikey":config.anonKey},body:JSON.stringify({reference,phone})});
    const result=await response.json();if(!response.ok)throw new Error(result.error||"We couldn't find that order.");
    resultBox.innerHTML='<div class="track-card"><strong>'+safe(result.orderReference)+'</strong><span>Order status: '+safe(result.status)+'</span><span>Payment: '+safe(result.paymentStatus||"Awaiting confirmation")+'</span><span>Delivery: '+safe(result.deliveryStatus||"Pending")+'</span><span>Requested date: '+safe(result.requestedDeliveryDate||"To be confirmed")+'</span><span>Road distance: '+(result.deliveryDistanceKm==null?"To be confirmed":safe(Number(result.deliveryDistanceKm).toFixed(2)+" km"))+'</span><span>Delivery fee: '+(result.deliveryFee==null?"Pending manual quote":"KES "+safe(Number(result.deliveryFee).toLocaleString("en-KE")))+'</span></div>';
  }catch(error){resultBox.textContent=error.message||"Unable to check this order right now."}
  finally{button.disabled=false;button.textContent="Check order status →"}
});
$("year").textContent=new Date().getFullYear();
$("menu-toggle").addEventListener("click",()=>{const nav=$("main-nav"),open=nav.classList.toggle("open");$("menu-toggle").setAttribute("aria-expanded",String(open));$("menu-toggle").textContent=open?"×":"☰"});
$("main-nav").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{$("main-nav").classList.remove("open");$("menu-toggle").setAttribute("aria-expanded","false");$("menu-toggle").textContent="☰"}));
async function loadProducts(){
  const config=window.MAVUNO_SUPABASE_CONFIG;
  if(window.supabase?.createClient && config?.url && config?.anonKey){
    try{
      const client=window.supabase.createClient(config.url,config.anonKey);
      const {data,error}=await client.from("mh_products").select("id,name,category,unit,selling_price,retail_price,wholesale_price,wholesale_min_quantity,image_url,description").eq("is_active",true).order("name");
      if(error)throw error;
      renderProducts(data||[]);
      return;
    }catch(error){console.warn("Live product catalogue unavailable; showing the verified starter selection.",error.message)}
  }
  renderProducts(FALLBACK_PRODUCTS);
}
$("packs-grid")?.addEventListener("click",event=>{
  const button=event.target.closest("[data-pack]");
  if(!button)return;
  const pack=activePacks.find(item=>item.name.replace(" Pack","")===button.dataset.pack);
  if(!pack)return;
  const key="pack:"+String(pack.id), current=cart.get(key);
  cart.set(key,{type:"pack",item:pack,quantity:(current?.quantity||0)+1});
  renderCart();openCart();
});
async function loadPacks(){
  const config=window.MAVUNO_SUPABASE_CONFIG;
  if(!window.supabase?.createClient||!config?.url||!config?.anonKey)return;
  try{
    const client=window.supabase.createClient(config.url,config.anonKey);
    const {data,error}=await client.from("mh_packs").select("id,name,description,price,wholesale_price,wholesale_min_quantity,is_active,sort_order").eq("is_active",true).order("sort_order");
    if(error)throw error;
    activePacks=data||[];
    $("packs-grid").innerHTML=(data||[]).map((pack,index)=>{
      const chosen=priceMode==="Wholesale"?pack.wholesale_price:pack.price;
      const price=chosen==null?"Price on enquiry":"KES "+Number(chosen).toLocaleString("en-KE");
      return '<article class="pack-card '+(index===3?"featured":"")+'"><span class="pack-number">0'+(index+1)+'</span><h3>'+safe(pack.name.replace(" Pack",""))+'</h3><p>'+safe(pack.description||"A fresh Mavuno produce selection.")+'</p><strong class="pack-price">'+price+'</strong><button class="add-button" data-pack="'+safe(pack.name.replace(" Pack",""))+'">Enquire about this pack ↗</button></article>';
    }).join("");
  }catch(error){console.warn("Mavuno Packs could not be loaded.",error.message)}
}
$("category-pages")?.querySelectorAll("[data-category]").forEach(button => button.addEventListener("click", () => {
  activeCategory = button.dataset.category;
  $("category-pages").querySelectorAll("[data-category]").forEach(item => item.classList.toggle("active", item === button));
  renderProducts(activeProducts);
}));
$("price-mode")?.addEventListener("change", event => {
  priceMode = event.target.value;
  $("order-type").value = priceMode;
  renderProducts(activeProducts);
  loadPacks();
});
renderCart();loadProducts();loadPacks();
