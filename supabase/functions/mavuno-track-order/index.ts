import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { isValidMavunoOrderReference, normalizeKenyanPhone } from "../_shared/order-reference.js";
const allowedOrigins = new Set(["https://jeysonstack.github.io", "http://localhost:5500", "http://127.0.0.1:5500"]);
const headersFor=(origin:string|null)=>({
 ...(origin&&allowedOrigins.has(origin)?{"Access-Control-Allow-Origin":origin,"Vary":"Origin"}:{}),
 "Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type",
 "Access-Control-Allow-Methods":"POST, OPTIONS",
 "Content-Type":"application/json",
 "Cache-Control":"no-store",
 "X-Content-Type-Options":"nosniff"
});
const reply=(body:unknown,status=200,origin:string|null=null)=>new Response(JSON.stringify(body),{status,headers:headersFor(origin)});
Deno.serve(async(req)=>{
 const origin=req.headers.get("origin");
 if(origin&&!allowedOrigins.has(origin))return reply({error:"Origin not allowed."},403);
 if(req.method==="OPTIONS")return new Response("ok",{headers:headersFor(origin)});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405,origin);
 if(!req.headers.get("content-type")?.toLowerCase().includes("application/json"))return reply({error:"JSON requests only."},415,origin);
 if(Number(req.headers.get("content-length")||0)>4000)return reply({error:"Request is too large."},413,origin);
 try{
  const raw=await req.text();if(raw.length>4000)return reply({error:"Request is too large."},413,origin);
  const body=JSON.parse(raw);
  const reference=typeof body.reference==="string"?body.reference.trim().toUpperCase().slice(0,40):"";
  const phone=typeof body.phone==="string"?body.phone.trim().slice(0,24):"";
  const normalizePhone=(value:string)=>{let digits=value.replace(/\D/g,"");if(digits.startsWith("0"))digits="254"+digits.slice(1);else if((digits.startsWith("7")||digits.startsWith("1"))&&digits.length===9)digits="254"+digits;return digits;};
  if(!/^MH-\d{8}-[A-F0-9]{16}$/.test(reference)||!/^[+0-9()\s-]{7,24}$/.test(phone)||normalizeKenyanPhone(phone).length<9)return reply({error:"Enter the order reference and phone number used at checkout."},400,origin);
  const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!key)return reply({error:"Order tracking is temporarily unavailable."},503,origin);
  const db=createClient(url,key,{auth:{persistSession:false}});
  const sourceIp=req.headers.get("cf-connecting-ip")||req.headers.get("x-forwarded-for")?.split(",")[0].trim()||"unknown";
  const rateDigest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("mavuno-track:"+sourceIp));
  const rateKey=Array.from(new Uint8Array(rateDigest),byte=>byte.toString(16).padStart(2,"0")).join("");
  const {data:rateAllowed,error:rateError}=await db.rpc("consume_mh_public_api_rate_limit",{p_key:rateKey,p_limit:25,p_window_seconds:600});
  if(rateError)return reply({error:"Order tracking is temporarily unavailable."},503,origin);
  if(!rateAllowed)return reply({error:"Too many tracking attempts. Please wait a few minutes and try again."},429,origin);
  const {data,error}=await db.from("mh_web_orders").select("order_reference,customer_phone,status,payment_status,delivery_status,requested_delivery_date,delivery_date,total_amount,delivery_fee,delivery_distance_km").eq("order_reference",reference).maybeSingle();
  if(error||!data||normalizeKenyanPhone(data.customer_phone)!==normalizePhone(phone))return reply({error:"No matching order was found."},404,origin);
  return reply({orderReference:data.order_reference,status:data.status,paymentStatus:data.payment_status,deliveryStatus:data.delivery_status,requestedDeliveryDate:data.requested_delivery_date,deliveryDate:data.delivery_date,totalAmount:data.total_amount,deliveryFee:data.delivery_fee,deliveryDistanceKm:data.delivery_distance_km,deliveryQuoteStatus:data.delivery_fee==null?"manual_quote":"calculated"},200,origin);
 }catch{return reply({error:"We couldn't check that order. Please try again."},400,origin)}
});