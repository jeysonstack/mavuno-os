(function(){
  const $=id=>document.getElementById(id);
  const cfg=window.MAVUNO_SUPABASE_CONFIG;
  const db=window.supabase?.createClient(cfg?.url||"",cfg?.anonKey||"");
  let org=null,role="staff",settings={};
  const canManage=()=>["owner","manager"].includes(role);
  const status=(msg,bad=false)=>{const el=$("settings-message");if(el){el.textContent=msg;el.classList.toggle("settings-error",bad)}};
  const setForm=(form,values)=>{if(!form)return;Object.entries(values).forEach(([k,v])=>{if(form.elements[k])form.elements[k].value=v??""})};
  const readForm=form=>Object.fromEntries(new FormData(form).entries());
  function lockForms(){document.querySelectorAll("#view-settings form").forEach(f=>{f.querySelectorAll("input,select,button[type=submit]").forEach(el=>el.disabled=!canManage())})}
  function render(){
    setForm($("settings-business-form"),{name:org?.name||"",location:org?.location||""});
    setForm($("settings-storefront-form"),settings.storefront||{});
    setForm($("settings-orders-form"),{minimum_order:settings.orders?.minimum_order??0,order_note:settings.orders?.order_note||"",retail_enabled:String(settings.orders?.retail_enabled??true),wholesale_enabled:String(settings.orders?.wholesale_enabled??true)});
    const team=$("settings-team-summary");
    if(team)team.innerHTML='<div><strong>'+({owner:"Workspace owner",manager:"Workspace manager",staff:"Staff member"}[role]||"Workspace member")+'</strong><p class="muted">Your current role: '+role+'. '+(canManage()?"You can update workspace settings.":"You can view settings; ask an owner or manager to make changes.")+'</p></div>';
    lockForms();
  }
  async function load(){
    if(!db)return status("Supabase configuration is unavailable.",true);
    try{
      const {data:s,error:authError}=await db.auth.getSession();if(authError)throw authError;
      const user=s.session?.user;if(!user)return status("Sign in to view workspace settings.",true);
      const {data:m,error}=await db.from("mh_memberships").select("organization_id,role,mh_organizations(id,name,location)").eq("user_id",user.id).limit(1).maybeSingle();
      if(error)throw error;if(!m?.mh_organizations)throw new Error("No Mavuno workspace is linked to this account.");
      org=m.mh_organizations;role=m.role||"staff";
      const {data:row,error:settingsError}=await db.from("mh_workspace_settings").select("settings").eq("organization_id",org.id).maybeSingle();
      if(settingsError)throw settingsError;settings=row?.settings||{};
      render();status("Settings loaded from your Mavuno workspace.");
    }catch(err){status("Could not load settings: "+err.message,true)}
  }
  async function saveSettings(section,values){
    if(!canManage())return status("Only a workspace owner or manager can change settings.",true);
    const next={...settings,[section]:values};
    const {error}=await db.from("mh_workspace_settings").upsert({organization_id:org.id,settings:next,updated_at:new Date().toISOString()});
    if(error)throw error;settings=next;status("Settings saved successfully.");
  }
  document.querySelectorAll("[data-settings-tab]").forEach(btn=>btn.addEventListener("click",()=>{
    document.querySelectorAll("[data-settings-tab]").forEach(x=>x.classList.toggle("active",x===btn));
    document.querySelectorAll("[data-settings-panel]").forEach(panel=>{const active=panel.dataset.settingsPanel===btn.dataset.settingsTab;panel.hidden=!active;panel.classList.toggle("active",active)});
  }));
  document.querySelector('[data-view="settings"]')?.addEventListener("click",load);
  $("settings-business-form")?.addEventListener("submit",async e=>{
    e.preventDefault();if(!canManage())return status("Only a workspace owner or manager can change settings.",true);
    const values=readForm(e.currentTarget);const name=values.name.trim(),location=values.location.trim();
    if(!name)return status("Enter a business name.",true);
    const button=e.submitter;if(button)button.disabled=true;
    try{const {error}=await db.from("mh_organizations").update({name,location:location||null}).eq("id",org.id);if(error)throw error;org={...org,name,location};document.getElementById("account-label").textContent=name+" · "+role;status("Business profile saved.");}
    catch(err){status("Could not save business profile: "+err.message,true)}
    finally{if(button)button.disabled=false}
  });
  $("settings-storefront-form")?.addEventListener("submit",async e=>{e.preventDefault();const button=e.submitter;if(button)button.disabled=true;try{const v=readForm(e.currentTarget);await saveSettings("storefront",{phone:v.phone.trim(),whatsapp:v.whatsapp.trim(),tagline:v.tagline.trim(),announcement:v.announcement.trim()})}catch(err){status("Could not save website details: "+err.message,true)}finally{if(button)button.disabled=false}});
  $("settings-orders-form")?.addEventListener("submit",async e=>{e.preventDefault();const button=e.submitter;if(button)button.disabled=true;try{const v=readForm(e.currentTarget);await saveSettings("orders",{minimum_order:Math.max(0,Number(v.minimum_order||0)),order_note:v.order_note.trim(),retail_enabled:v.retail_enabled==="true",wholesale_enabled:v.wholesale_enabled==="true"})}catch(err){status("Could not save order settings: "+err.message,true)}finally{if(button)button.disabled=false}});
  document.querySelector('[data-settings-tab="business"]')?.click();
  if(db)db.auth.onAuthStateChange(()=>setTimeout(load,0));
})();