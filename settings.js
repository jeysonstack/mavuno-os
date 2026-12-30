(function(){
  const $=id=>document.getElementById(id);
  const cfg=window.MAVUNO_SUPABASE_CONFIG;
  const db=window.supabase?.createClient(cfg?.url||"",cfg?.anonKey||"");
  let org=null,role="staff",settings={},loading=false,loadVersion=0;
  const canManage=()=>["owner","manager"].includes(String(role).toLowerCase());
  const status=(msg,bad=false)=>{
    const el=$("settings-message");
    if(el){el.textContent=msg;el.classList.toggle("settings-error",bad);el.setAttribute("role",bad?"alert":"status")}
  };
  const setForm=(form,values)=>{
    if(!form)return;
    Object.entries(values||{}).forEach(([key,value])=>{
      const field=form.elements.namedItem(key);
      if(field)field.value=value??"";
    });
  };
  const readForm=form=>Object.fromEntries(new FormData(form).entries());
  function lockForms(){
    document.querySelectorAll("#view-settings form").forEach(form=>{
      form.querySelectorAll("input,select,button[type=submit]").forEach(el=>{el.disabled=loading||!canManage()});
    });
  }
  function render(){
    setForm($("settings-business-form"),{name:org?.name||"",location:org?.location||""});
    setForm($("settings-storefront-form"),settings.storefront||{});
    setForm($("settings-orders-form"),{
      minimum_order:settings.orders?.minimum_order??0,
      order_note:settings.orders?.order_note||"",
      retail_enabled:String(settings.orders?.retail_enabled??true),
      wholesale_enabled:String(settings.orders?.wholesale_enabled??true)
    });
    const team=$("settings-team-summary");
    if(team){
      const label=({owner:"Workspace owner",manager:"Workspace manager",staff:"Staff member"})[String(role).toLowerCase()]||"Workspace member";
      team.innerHTML="<div><strong>"+label+"</strong><p class=\"muted\">Your current role: "+String(role)+". "+(canManage()?"You can update workspace settings.":"You can view settings; ask an owner or manager to make changes.")+"</p></div>";
    }
    lockForms();
  }
  async function load(){
    if(loading)return;
    const version=++loadVersion;
    loading=true;
    const refreshButton=$("settings-refresh");if(refreshButton)refreshButton.disabled=true;
    lockForms();status("Loading your workspace settings…");
    try{
      if(!db)throw new Error("The Supabase client did not load. Refresh the page and try again.");
      const {data:sessionData,error:sessionError}=await db.auth.getSession();
      if(sessionError)throw sessionError;
      const currentUser=sessionData.session?.user;
      if(!currentUser)throw new Error("Your session has expired. Sign in again, then reopen Settings.");
      const {data:membership,error:membershipError}=await db.from("mh_memberships")
        .select("organization_id,role,mh_organizations(id,name,location)")
        .eq("user_id",currentUser.id).limit(1).maybeSingle();
      if(membershipError)throw membershipError;
      if(!membership?.mh_organizations)throw new Error("No Mavuno workspace is linked to this account.");
      org=membership.mh_organizations;role=membership.role||"staff";
      const {data:row,error:settingsError}=await db.from("mh_workspace_settings")
        .select("settings").eq("organization_id",org.id).maybeSingle();
      if(settingsError)throw settingsError;
      settings=row?.settings&&typeof row.settings==="object"?row.settings:{};
      if(version!==loadVersion)return;
      render();
      const account=$("account-label");
      if(account)account.textContent=org.name+" · "+role;
      status("Settings loaded. Changes are saved to this Mavuno workspace.");
    }catch(err){
      if(version===loadVersion)status("Could not load settings: "+(err?.message||"Unknown error"),true);
    }finally{
      if(version===loadVersion){loading=false;lockForms();const refreshButton=$("settings-refresh");if(refreshButton)refreshButton.disabled=false}
    }
  }
  async function saveSettings(section,values){
    if(!db||!org)throw new Error("Workspace details are not loaded. Refresh Settings and try again.");
    if(!canManage())throw new Error("Only a workspace owner or manager can change settings.");
    const next={...settings,[section]:values};
    const {error}=await db.from("mh_workspace_settings").upsert({
      organization_id:org.id,settings:next,updated_at:new Date().toISOString()
    },{onConflict:"organization_id"});
    if(error)throw error;
    const {data:row,error:verifyError}=await db.from("mh_workspace_settings")
      .select("settings").eq("organization_id",org.id).single();
    if(verifyError)throw verifyError;
    settings=row?.settings||next;
    status("Settings saved and verified.");
  }
  async function submit(form,work,successMessage){
    const button=form.querySelector('button[type="submit"]');
    if(button)button.disabled=true;
    try{await work();if(successMessage)status(successMessage)}
    catch(err){status("Could not save changes: "+(err?.message||"Unknown error"),true)}
    finally{if(button)button.disabled=!canManage()}
  }
  document.querySelectorAll("[data-settings-tab]").forEach(btn=>{
    btn.setAttribute("aria-pressed",String(btn.classList.contains("active")));
    btn.addEventListener("click",()=>{
      document.querySelectorAll("[data-settings-tab]").forEach(tab=>{
        const active=tab===btn;tab.classList.toggle("active",active);tab.setAttribute("aria-pressed",String(active));
      });
      document.querySelectorAll("[data-settings-panel]").forEach(panel=>{
        const active=panel.dataset.settingsPanel===btn.dataset.settingsTab;
        panel.hidden=!active;panel.classList.toggle("active",active);
      });
    });
  });
  document.querySelector('[data-view="settings"]')?.addEventListener("click",load);
  $("settings-refresh")?.addEventListener("click",load);
  $("settings-business-form")?.addEventListener("submit",e=>{
    e.preventDefault();
    const form=e.currentTarget,v=readForm(form),name=(v.name||"").trim(),location=(v.location||"").trim();
    if(!name||!location){status("Enter both a business name and location.",true);return}
    submit(form,async()=>{
      const {data:updated,error}=await db.from("mh_organizations").update({name,location})
        .eq("id",org.id).select("id,name,location").single();
      if(error)throw error;
      org=updated;
      const account=$("account-label");if(account)account.textContent=org.name+" · "+role;
    },"Business profile saved and verified.");
  });
  $("settings-storefront-form")?.addEventListener("submit",e=>{
    e.preventDefault();const v=readForm(e.currentTarget);
    submit(e.currentTarget,()=>saveSettings("storefront",{
      phone:(v.phone||"").trim(),whatsapp:(v.whatsapp||"").trim(),
      tagline:(v.tagline||"").trim(),announcement:(v.announcement||"").trim()
    }));
  });
  $("settings-orders-form")?.addEventListener("submit",e=>{
    e.preventDefault();const v=readForm(e.currentTarget),minimum=Number(v.minimum_order||0);
    if(!Number.isFinite(minimum)||minimum<0){status("Enter a valid minimum order value.",true);return}
    submit(e.currentTarget,()=>saveSettings("orders",{
      minimum_order:minimum,order_note:(v.order_note||"").trim(),
      retail_enabled:v.retail_enabled==="true",wholesale_enabled:v.wholesale_enabled==="true"
    }));
  });
  if(db)db.auth.onAuthStateChange((event)=>{
    if(event==="SIGNED_OUT"){org=null;settings={};role="staff";status("You have signed out. Sign in to view workspace settings.",true)}
    else if(event==="SIGNED_IN"||event==="TOKEN_REFRESHED")setTimeout(load,0);
  });
  lockForms();
})();