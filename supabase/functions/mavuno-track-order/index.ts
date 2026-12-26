import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = {"Access-Control-Allow-Origin":"https://jeysonstack.github.io","Vary":"Origin","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:cors});
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 try{
  const body=await req.json();
  const reference=typeof body.reference==="string"?body.reference.trim().toUpperCase().slice(0,40):"";
  const phone=typeof body.phone==="string"?body.phone.trim().replace(/[\s()-]/g,"").slice(0,24):"";
  const normalizePhone=(value:string)=>value.replace(/[^0-9]/g,"").replace(/^0/,"254");
  if(!/^MH-\d{8}-[A-F0-9]{6}$/.test(reference)||!/^\+?\d{7,18}$/.test(phone))return reply({error:"Enter the order reference and phone number used at checkout."},400);
  const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!key)return reply({error:"Order tracking is temporarily unavailable."},503);
  const db=createClient(url,key,{auth:{persistSession:false}});
  const forwardedIp=req.headers.get("cf-connecting-ip")||req.headers.get("x-real-ip")||req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||("phone:"+phone.replace(/\D/g,""));
  const ipDigest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("track:"+forwardedIp));
  const ipHash=Array.from(new Uint8Array(ipDigest)).map(byte=>byte.toString(16).padStart(2,"0")).join("");
  const {data:withinLimit,error:limitError}=await db.rpc("mh_consume_public_tracking_limit",{p_ip_hash:ipHash});
  if(limitError)return reply({error:"Order tracking is temporarily unavailable. Please try again shortly."},503);
  if(!withinLimit)return reply({error:"Too many tracking attempts. Please wait 10 minutes and try again."},429);
  const {data,error}=await db.from("mh_web_orders").select("order_reference,customer_phone,status,payment_status,delivery_status,requested_delivery_date,delivery_date,total_amount,delivery_fee,road_distance_km").eq("order_reference",reference).maybeSingle();
  if(error||!data||normalizePhone(data.customer_phone)!==normalizePhone(phone))return reply({error:"We couldn't find an order matching those details."},404);
  return reply({orderReference:data.order_reference,status:data.status,paymentStatus:data.payment_status,deliveryStatus:data.delivery_status,requestedDeliveryDate:data.requested_delivery_date,deliveryDate:data.delivery_date,totalAmount:data.total_amount,deliveryFee:data.delivery_fee,roadDistanceKm:data.road_distance_km});
 }catch{return reply({error:"We couldn't check that order. Please try again."},400)}
});