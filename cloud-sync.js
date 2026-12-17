(() => {
  const config = window.PJI_SUPABASE_CONFIG || {};
  const statusEl = document.getElementById("cloud-status");
  const authBtn = document.getElementById("cloud-auth-btn");
  const authDialog = document.getElementById("cloud-dialog");
  const authForm = document.getElementById("cloud-form");
  const authMessage = document.getElementById("cloud-message");
  let client = null, user = null, channel = null, saveTimer = null, applyingRemote = false;

  function status(message, state="pending") {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.dataset.state = state;
  }
  function say(message) {
    if (authMessage) authMessage.textContent = message;
  }
  function validConfig() {
    return config.url && config.anonKey &&
      !config.url.includes("YOUR-PROJECT") &&
      !config.anonKey.includes("YOUR-SUPABASE");
  }
  async function saveNow(workspace) {
    if (!client || !user || applyingRemote) return;
    const { error } = await client.from("pji_workspaces").upsert({
      user_id: user.id, workspace, updated_at: new Date().toISOString()
    }, { onConflict: "user_id" });
    if (error) { status("Cloud save failed · "+error.message, "error"); return; }
    status("Synced · "+new Date().toLocaleTimeString(), "connected");
  }
  function queueSave(workspace) {
    if (!client || !user || applyingRemote) return;
    clearTimeout(saveTimer);
    status("Saving to cloud…", "pending");
    saveTimer = setTimeout(() => saveNow(workspace), 500);
  }
  async function loadWorkspace() {
    const { data, error } = await client.from("pji_workspaces")
      .select("workspace").eq("user_id", user.id).maybeSingle();
    if (error) throw error;
    if (data?.workspace) {
      applyingRemote = true;
      window.PJIApplyRemoteData(data.workspace);
      applyingRemote = false;
      status("Cloud workspace loaded", "connected");
    } else {
      await saveNow(window.PJIGetData());
      status("Cloud workspace created", "connected");
    }
  }
  async function loadDailyReports() {
    const { data, error } = await client.from("pji_daily_reports")
      .select("report_date,report_title,payload,summary,updated_at")
      .order("report_date", { ascending: false });
    if (error) throw error;
    window.PJIApplyDailyReports(data || []);
  }
  function subscribe() {
    if (channel) client.removeChannel(channel);
    channel = client.channel("pji-live-"+user.id)
      .on("postgres_changes", {
        event: "*", schema: "public", table: "pji_workspaces",
        filter: "user_id=eq."+user.id
      }, payload => {
        if (payload.new?.workspace) {
          applyingRemote = true;
          window.PJIApplyRemoteData(payload.new.workspace);
          applyingRemote = false;
          status("Workspace synced · "+new Date().toLocaleTimeString(), "connected");
        }
      })
      .on("postgres_changes", {
        event: "*", schema: "public", table: "pji_daily_reports"
      }, async () => {
        try {
          await loadDailyReports();
          status("New daily report received · "+new Date().toLocaleTimeString(), "connected");
        } catch (e) {
          status("Report sync failed · "+e.message, "error");
        }
      }).subscribe();
  }
  async function refreshAuth() {
    const { data } = await client.auth.getSession();
    user = data.session?.user || null;
    if (user) {
      authBtn.textContent = "Sign out";
      authBtn.onclick = signOut;
      await loadWorkspace();
      await loadDailyReports();
      subscribe();
    } else {
      authBtn.textContent = "Connect cloud";
      authBtn.onclick = () => authDialog.showModal();
      if (channel) { await client.removeChannel(channel); channel=null; }
      status("Not signed in · data stays on this device", "pending");
    }
  }
  async function signOut() {
    await client.auth.signOut();
    user = null;
    if (channel) { await client.removeChannel(channel); channel=null; }
    authBtn.textContent = "Connect cloud";
    authBtn.onclick = () => authDialog.showModal();
    status("Signed out · local copy remains on this device", "pending");
  }
  if (!validConfig() || !window.supabase?.createClient) {
    status("Cloud setup required · local mode", "pending");
    authBtn.textContent = "Cloud setup";
    authBtn.onclick = () => authDialog.showModal();
  } else {
    client = window.supabase.createClient(config.url, config.anonKey);
    client.auth.onAuthStateChange((_event, session) => {
      user = session?.user || null;
      if (user) {
        setTimeout(async () => {
          try { await loadWorkspace(); await loadDailyReports(); subscribe(); }
          catch (e) { status("Cloud error · "+e.message, "error"); }
        }, 0);
      } else {
        status("Not signed in · data stays on this device", "pending");
      }
    });
    refreshAuth().catch(e => status("Cloud error · "+e.message, "error"));
  }

  authBtn.addEventListener("click", () => {
    if (!client) authDialog.showModal();
  });
  document.getElementById("cloud-close")?.addEventListener("click", () => authDialog.close());
  document.getElementById("cloud-cancel")?.addEventListener("click", () => authDialog.close());
  document.getElementById("cloud-signup")?.addEventListener("click", async () => {
    if (!client) { say("Add your Supabase project URL and anon key to backend-config.js first."); return; }
    const email=authForm.email.value.trim(), password=authForm.password.value;
    if (!email || password.length < 8) { say("Enter your email and a password with at least 8 characters."); return; }
    const { error } = await client.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+window.location.pathname}});
    say(error ? error.message : "Account created. Check your email if confirmation is enabled, then sign in.");
  });
  authForm?.addEventListener("submit", async e => {
    e.preventDefault();
    if (!client) { say("First create a Supabase project, run supabase/schema.sql, and configure backend-config.js."); return; }
    const { error } = await client.auth.signInWithPassword({
      email: authForm.email.value.trim(), password: authForm.password.value
    });
    say(error ? error.message : "Signed in. Loading your cloud workspace…");
    if (!error) authDialog.close();
  });
  window.PJICloudSave = queueSave;
})();