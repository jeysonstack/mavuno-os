(() => {
  const cfg=window.MAVUNO_SUPABASE_CONFIG;
  const client=window.supabase?.createClient(cfg?.url||"",cfg?.anonKey||"");
  const orgId="d2a444e4-4695-4d5b-b077-ecf243bb2786";
  const $=id=>document.getElementById(id);
  const stars=n=>"★".repeat(n)+"☆".repeat(5-n);
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  async function load(){
    const list=$("review-list"),summary=$("review-summary"),dist=$("review-distribution");
    if(!client){list.textContent="Reviews are temporarily unavailable.";return}
    const {data,error}=await client.from("mh_customer_reviews").select("customer_name,rating,review_text,verified_order,created_at").eq("organization_id",orgId).eq("status","Approved").order("created_at",{ascending:false}).limit(100);
    if(error){list.textContent="We couldn't load reviews right now.";return}
    const rows=data||[],avg=rows.length?rows.reduce((a,r)=>a+Number(r.rating),0)/rows.length:0;
    summary.innerHTML=rows.length?'<strong>'+avg.toFixed(1)+'</strong><span class="review-big-stars">'+stars(Math.round(avg))+'</span><small>'+rows.length+' customer review'+(rows.length===1?"":"s")+'</small>':'<strong>Be the first to review</strong><small>Share your Mavuno experience.</small>';
    dist.innerHTML=[5,4,3,2,1].map(n=>{const count=rows.filter(r=>Number(r.rating)===n).length,pct=rows.length?count/rows.length*100:0;return '<div class="review-bar-row"><span>'+n+' ★</span><span class="review-bar"><i style="width:'+pct+'%"></i></span><small>'+count+'</small></div>'}).join("");
    list.innerHTML=rows.length?rows.map(r=>'<article class="review-card"><div class="review-card-top"><strong>'+esc(r.customer_name)+'</strong><span>'+new Date(r.created_at).toLocaleDateString("en-KE",{day:"numeric",month:"short",year:"numeric"})+'</span></div><div class="review-stars" aria-label="'+Number(r.rating)+' out of 5 stars">'+stars(Number(r.rating))+'</div>'+(r.verified_order?'<small class="verified-review">✓ Verified order</small>':'')+'<p>'+esc(r.review_text)+'</p></article>').join(""):'<div class="review-empty">No published reviews yet. Your feedback can help other customers discover Mavuno.</div>';
  }
  $("review-form")?.addEventListener("submit",async e=>{
    e.preventDefault();const form=e.currentTarget,button=$("review-submit"),msg=$("review-form-message");
    const name=$("review-name").value.trim(),rating=Number(form.elements.rating.value),review=$("review-text").value.trim();
    if(name.length<2||review.length<10||rating<1||rating>5){msg.textContent="Please enter your name, choose a star rating and write at least 10 characters.";return}
    button.disabled=true;button.textContent="Submitting…";msg.textContent="";
    try{const {error}=await client.from("mh_customer_reviews").insert({organization_id:orgId,customer_name:name,rating,review_text:review});
      if(error)throw error;form.reset();msg.textContent="Thank you! Your review has been sent for approval and will appear once published.";
    }catch(err){msg.textContent="We couldn't submit your review. Please try again later."}
    finally{button.disabled=false;button.textContent="Submit review"}
  });
  load();
})();