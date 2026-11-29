/* ANSTH Music — artist login page (Supabase Auth) */
(() => {
  const $ = (s) => document.querySelector(s);
  $("#year").textContent = new Date().getFullYear();

  const CFG = window.ANSTH_AUTH || {};
  const loginForm = $("#loginForm"), forgotForm = $("#forgotForm"), setPassForm = $("#setPassForm");
  const show = (form) => [loginForm, forgotForm, setPassForm].forEach((f) => (f.hidden = f !== form));

  if (!CFG.url || !CFG.anonKey || !window.supabase) {
    $("#previewNote").hidden = false;
    loginForm.querySelectorAll("input, button").forEach((el) => (el.disabled = true));
    return;
  }

  // invite / reset links land here with #...type=invite|recovery; read it before the client consumes the hash
  const needsPassword = /type=(invite|recovery)/.test(location.hash);
  const sb = window.supabase.createClient(CFG.url, CFG.anonKey);
  const here = location.href.split(/[?#]/)[0];
  const goDashboard = () => location.replace("dashboard.html");

  if (needsPassword) show(setPassForm);
  sb.auth.onAuthStateChange((event) => { if (event === "PASSWORD_RECOVERY") show(setPassForm); });
  sb.auth.getSession().then(({ data }) => { if (data.session && !needsPassword) goDashboard(); });

  const busy = (btn, on, label) => { btn.disabled = on; if (label) btn.textContent = label; };
  const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("#loginError"), btn = $("#loginBtn");
    const email = $("#lEmail").value.trim(), password = $("#lPass").value;
    err.textContent = "";
    if (!validEmail(email)) { err.textContent = "Enter the e-mail your account uses."; $("#lEmail").focus(); return; }
    if (!password) { err.textContent = "Enter your password."; $("#lPass").focus(); return; }
    busy(btn, true, "Logging in…");
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) {
      busy(btn, false, "Log in");
      err.textContent = /invalid/i.test(error.message) ? "That e-mail and password don't match." : error.message;
      return;
    }
    goDashboard();
  });

  $("#forgotBtn").addEventListener("click", () => {
    $("#fEmail2").value = $("#lEmail").value;
    show(forgotForm);
    $("#fEmail2").focus();
  });
  $("#backToLogin").addEventListener("click", () => { show(loginForm); $("#lEmail").focus(); });

  forgotForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("#forgotError"), btn = $("#forgotSend"), email = $("#fEmail2").value.trim();
    err.textContent = "";
    if (!validEmail(email)) { err.textContent = "Enter a valid e-mail."; return; }
    busy(btn, true, "Sending…");
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: here });
    busy(btn, false, "Send link");
    if (error) { err.textContent = error.message; return; }
    $("#forgotDone").hidden = false;
  });

  setPassForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("#setPassError"), btn = $("#setPassBtn"), password = $("#nPass").value;
    err.textContent = "";
    if (password.length < 8) { err.textContent = "Use at least 8 characters."; return; }
    busy(btn, true, "Saving…");
    const { error } = await sb.auth.updateUser({ password });
    if (error) { busy(btn, false, "Save and continue"); err.textContent = error.message; return; }
    goDashboard();
  });
})();
