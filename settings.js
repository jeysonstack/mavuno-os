(function(){
  const $=id=>document.getElementById(id);
  const cfg=window.MAVUNO_SUPABASE_CONFIG;
  const db=window.supabase?.createClient(cfg?.url||"",cfg?.anonKey||"");
  let org=null,role="staff",settings={},loading=false,loadVersion=0,currentUser=null,avatarUrl=null;
  const canManage=()=>["owner","manager"].includes(String(role).toLowerCase());
  const status=(msg,bad=false)=>{
    const el=$("settings-message");
    if(el){el.textContent=msg;el.classList.toggle("settings-error",bad);el.setAttribute("role",bad?"alert":"status")}
  };
  const profileStatus=(msg,bad=false)=>{
    const el=$("profile-message");
    if(el){el.textContent=msg;el.classList.toggle("settings-error",bad);el.setAttribute("role",bad?"alert":"status")}
  };
  const initials=value=>(String(value||"M").trim().split(/\s+/).slice(0,2).map(x=>x[0]||"").join("").toUpperCase()||"M");
  function setAvatar(url,name,email){
    const fallback=initials(name||email);
    const preview=$("profile-preview-image"),previewFallback=$("profile-preview-fallback");
    const chip=$("profile-chip-image"),chipFallback=$("profile-chip-fallback");
    if(preview){preview.hidden=!url;if(url)preview.src=url}
    if(chip){chip.hidden=!url;if(url)chip.src=url}
    if(previewFallback){previewFallback.hidden=!!url;previewFallback.textContent=fallback}
    if(chipFallback){chipFallback.hidden=!!url;chipFallback.textContent=fallback}
    const chipName=$("profile-chip-name");if(chipName)chipName.textContent=name||email||"My profile";
  }
  function applyTheme(theme){
    const selected=theme==="dark"?"dark":"light";
    document.documentElement.dataset.theme=selected;
    document.querySelectorAll("[data-theme-choice]").forEach(btn=>btn.setAttribute("aria-pressed",String(btn.dataset.themeChoice===selected)));
  }
  async function loadProfile(user){
    currentUser=user;
    const meta=user?.user_metadata||{},name=(meta.full_name||meta.name||"").trim();
    const nameField=$("profile-full-name"),emailField=$("profile-email");
    if(nameField)nameField.value=name;
    if(emailField)emailField.value=user?.email||"";
    const theme=meta.theme==="dark"?"dark":"light";applyTheme(theme);
    avatarUrl=null;
    if(meta.avatar_path&&db){
      const {data,error}=await db.storage.from("mavuno-profile-photos").createSignedUrl(meta.avatar_path,3600);
      if(!error)avatarUrl=data?.signedUrl||null;
    }
    setAvatar(avatarUrl,name,user?.email);
  }
  const setForm=(form,values)=>{
    if(!form)return;
    Object.entries(values||{}).forEach(([key,value])=>{
      const field=form.elements.namedItem(key);
      if(field)field.value=value??"";
    });
  };
  const readForm=form=>Object.fromEntries(new FormData(form).entries());
  function lockForms(){
    document.querySelectorAll("#view-settings form:not(#settings-profile-form)").forEach(form=>{
      form.querySelectorAll("input,select,button[type=submit]").forEach(el=>{el.disabled=loading||!canManage()});
    });
    const refreshButton=$("settings-refresh");if(refreshButton)refreshButton.disabled=loading;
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
    loading=true;lockForms();status("Loading your workspace settings…");
    try{
      if(!db)throw new Error("The Supabase client did not load. Refresh the page and try again.");
      const {data:sessionData,error:sessionError}=await db.auth.getSession();
      if(sessionError)throw sessionError;
      currentUser=sessionData.session?.user;
      if(!currentUser)throw new Error("Your session has expired. Sign in again, then reopen Settings.");
      await loadProfile(currentUser);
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
      if(version===loadVersion){loading=false;lockForms()}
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
  $("settings-profile-form")?.addEventListener("submit",async e=>{
    e.preventDefault();
    if(!db||!currentUser){profileStatus("Sign in again before updating your profile.",true);return}
    const form=e.currentTarget,fullName=($("profile-full-name")?.value||"").trim(),file=$("profile-photo")?.files?.[0];
    if(!fullName){profileStatus("Enter your full name.",true);return}
    if(file&&(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>2*1024*1024)){
      profileStatus("Choose a JPG, PNG or WebP image no larger than 2 MB.",true);return;
    }
    const button=form.querySelector('button[type="submit"]');if(button)button.disabled=true;
    try{
      let avatarPath=currentUser.user_metadata?.avatar_path||null;
      if(file){
        const ext=({ "image/jpeg":"jpg","image/png":"png","image/webp":"webp" })[file.type];
        avatarPath=currentUser.id+"/avatar."+ext;
        const {error:uploadError}=await db.storage.from("mavuno-profile-photos").upload(avatarPath,file,{upsert:true,contentType:file.type,cacheControl:"3600"});
        if(uploadError)throw uploadError;
      }
      const {data,error}=await db.auth.updateUser({data:{full_name:fullName,avatar_path:avatarPath}});
      if(error)throw error;
      currentUser=data.user||currentUser;
      if(file)$("profile-photo").value="";
      await loadProfile(currentUser);
      const heading=$("welcome-heading");if(heading)heading.textContent="Welcome back, "+fullName.split(/\s+/)[0]+".";
      profileStatus("Your profile has been saved.");
    }catch(err){profileStatus("Could not save your profile: "+(err?.message||"Unknown error"),true)}
    finally{if(button)button.disabled=false}
  });
  document.querySelectorAll("[data-theme-choice]").forEach(btn=>btn.addEventListener("click",async()=>{
    if(!db||!currentUser){profileStatus("Sign in again before changing appearance.",true);return}
    const next=btn.dataset.themeChoice,previous=currentUser.user_metadata?.theme==="dark"?"dark":"light";
    applyTheme(next);
    const {data,error}=await db.auth.updateUser({data:{theme:next}});
    if(error){applyTheme(previous);profileStatus("Could not save appearance: "+error.message,true);return}
    currentUser=data.user||currentUser;profileStatus(next==="dark"?"Dark mode saved.":"Light mode saved.");
  }));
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
  if(db)db.auth.onAuthStateChange((event,session)=>{
    if(event==="SIGNED_OUT"){org=null;settings={};role="staff";currentUser=null;applyTheme("light");setAvatar(null,"","");status("You have signed out. Sign in to view workspace settings.",true)}
    else if(event==="SIGNED_IN"||event==="TOKEN_REFRESHED"||event==="INITIAL_SESSION")setTimeout(load,0);
  });
  lockForms();
})();