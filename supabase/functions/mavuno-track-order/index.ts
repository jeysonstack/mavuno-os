import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:cors});
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 try{
  const body=await req.json();
  const reference=typeof body.reference==="string"?body.reference.trim().toUpperCase().slice(0,40):"";
  const phone=typeof body.phone==="string"?body.phone.trim().slice(0,24):"";
  const normalizePhone=(value:string)=>{let digits=value.replace(/\D/g,"");if(digits.startsWith("0"))digits="254"+digits.slice(1);else if((digits.startsWith("7")||digits.startsWith("1"))&&digits.length===9)digits="254"+digits;return digits;};
  if(!/^MH-\d{8}-[A-F0-9]{6}$/.test(reference)||!/^[+0-9()\s-]{7,24}$/.test(phone)||normalizePhone(phone).length<9)return reply({error:"Enter the order reference and phone number used at checkout."},400);
  const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!key)return reply({error:"Order tracking is temporarily unavailable."},503);
  const db=createClient(url,key,{auth:{persistSession:false}});
  const {data,error}=await db.from("mh_web_orders").select("order_reference,customer_phone,status,payment_status,delivery_status,requested_delivery_date,delivery_date,total_amount,delivery_fee,delivery_distance_km").eq("order_reference",reference).maybeSingle();
  if(error||!data||normalizePhone(data.customer_phone)!==normalizePhone(phone))return reply({error:"No matching order was found."},404);
  return reply({orderReference:data.order_reference,status:data.status,paymentStatus:data.payment_status,deliveryStatus:data.delivery_status,requestedDeliveryDate:data.requested_delivery_date,deliveryDate:data.delivery_date,totalAmount:data.total_amount,deliveryFee:data.delivery_fee,deliveryDistanceKm:data.delivery_distance_km,deliveryQuoteStatus:data.delivery_fee==null?"manual_quote":"calculated"});
 }catch{return reply({error:"We couldn't check that order. Please try again."},400)}
});