/* JamboCampus signup modal — self-contained. Include after jambo.js:
   <script src="assets/signup.js"></script>
   Exposes: openModal(event, tier), closeModal(), selectTier(tier). */
(function () {
  const TIERS = [
    { id: "starter", name: "Starter", price: "UGX 10,000/mo" },
    { id: "explorer", name: "Explorer ⭐", price: "UGX 35,000/mo" },
    { id: "voyager", name: "Voyager", price: "UGX 75,000/mo" },
    { id: "elite", name: "Elite", price: "UGX 180,000/mo" },
  ];

  const css = `
  .jsu-overlay{display:none;position:fixed;inset:0;background:rgba(13,26,15,0.8);backdrop-filter:blur(8px);
    z-index:9999;align-items:center;justify-content:center;padding:16px}
  .jsu-overlay.open{display:flex}
  .jsu-modal{background:#fff;border-radius:28px;padding:32px;max-width:480px;width:100%;position:relative;
    max-height:92vh;overflow-y:auto;animation:jsuIn .3s cubic-bezier(0.34,1.56,0.64,1);font-family:'DM Sans',sans-serif}
  @keyframes jsuIn{from{opacity:0;transform:scale(.92) translateY(16px)}to{opacity:1;transform:none}}
  .jsu-close{position:absolute;top:16px;right:16px;background:#e8f0e9;border:none;width:34px;height:34px;
    border-radius:50%;cursor:pointer;font-size:15px;color:#6b7a6d}
  .jsu-logo{font-family:'Syne',sans-serif;font-size:17px;font-weight:800;color:#0a3d1f;margin-bottom:6px}
  .jsu-logo b{color:#1a7a40}
  .jsu-modal h3{font-family:'Syne',sans-serif;font-size:24px;font-weight:800;color:#0a3d1f;margin-bottom:6px;line-height:1.2}
  .jsu-sub{font-size:14px;color:#6b7a6d;margin-bottom:22px}
  .jsu-picker{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:18px}
  .jsu-opt{border:1.5px solid rgba(10,61,31,0.12);border-radius:12px;padding:11px;cursor:pointer;text-align:center;transition:all .2s}
  .jsu-opt.sel{border-color:#1a7a40;background:rgba(26,122,64,0.06)}
  .jsu-opt .n{font-family:'Syne',sans-serif;font-weight:700;font-size:13px;color:#0a3d1f}
  .jsu-opt .p{font-size:11px;color:#6b7a6d;margin-top:2px}
  .jsu-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .jsu-field{margin-bottom:14px}
  .jsu-field label{font-size:12px;font-weight:600;color:#0a3d1f;margin-bottom:5px;display:block}
  .jsu-field input,.jsu-field select{width:100%;padding:12px 14px;border:1.5px solid rgba(10,61,31,0.12);
    border-radius:11px;font-family:'DM Sans',sans-serif;font-size:14px;background:#faf8f2;outline:none}
  .jsu-field input:focus,.jsu-field select:focus{border-color:#1a7a40}
  .jsu-hint{background:rgba(111,201,63,0.08);border:1px solid rgba(111,201,63,0.2);border-radius:10px;
    padding:9px 13px;font-size:12px;color:#1a7a40;margin-bottom:16px;display:none}
  .jsu-hint.show{display:block}
  .jsu-cta{width:100%;padding:14px;background:#0a3d1f;color:#f5c842;border:none;border-radius:100px;
    font-family:'Syne',sans-serif;font-weight:800;font-size:15px;cursor:pointer;margin-bottom:10px}
  .jsu-cta:disabled{opacity:.6}
  .jsu-terms{font-size:11px;color:#6b7a6d;text-align:center;line-height:1.5}
  .jsu-terms a{color:#1a7a40}
  .jsu-success{text-align:center;padding:12px 0;display:none}
  .jsu-success .ic{font-size:56px;margin-bottom:12px}
  .jsu-success h3{font-size:24px;margin-bottom:8px}
  .jsu-codebox{background:#e8f0e9;border:1px dashed #1a7a40;border-radius:12px;padding:14px;margin:16px 0;font-size:14px;color:#0a3d1f}
  .jsu-codebox b{font-family:'Syne',sans-serif;font-size:17px;color:#1a7a40;letter-spacing:.04em}
  .jsu-link{font-size:11px;color:#6b7a6d;margin-top:6px;word-break:break-all;font-family:monospace}
  .jsu-share{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
  .jsu-sbtn{padding:10px 18px;border-radius:100px;border:1.5px solid rgba(10,61,31,0.12);background:#fff;
    font-size:13px;font-weight:600;cursor:pointer;color:#0a3d1f;font-family:'DM Sans',sans-serif}
  .jsu-sbtn.wa{background:#25D366;color:#fff;border-color:#25D366}
  `;

  let selectedTier = "explorer";
  let myCode = null;

  function inject() {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    const uniList = ["Makerere University","Kyambogo University","MUBS","Uganda Christian University",
      "Nkumba University","Busitema University","Gulu University","Other","Not a student (working)"];

    const el = document.createElement("div");
    el.className = "jsu-overlay";
    el.id = "jsu-overlay";
    el.innerHTML = `
      <div class="jsu-modal" onclick="event.stopPropagation()">
        <button class="jsu-close" onclick="closeModal()">✕</button>
        <div id="jsu-form">
          <div class="jsu-logo">Jambo<b>Campus</b></div>
          <h3>Start your travel journey</h3>
          <p class="jsu-sub">Pick a plan and join in 2 minutes. Pay via MTN or Airtel Money.</p>
          <div class="jsu-picker">
            ${TIERS.map(t => `<div class="jsu-opt${t.id==='explorer'?' sel':''}" id="jsu-opt-${t.id}" onclick="selectTier('${t.id}')"><div class="n">${t.name}</div><div class="p">${t.price}</div></div>`).join("")}
          </div>
          <div class="jsu-row">
            <div class="jsu-field"><label>First name</label><input id="jsu-fname" placeholder="Amina"></div>
            <div class="jsu-field"><label>Last name</label><input id="jsu-lname" placeholder="Kato"></div>
          </div>
          <div class="jsu-field"><label>Phone (MTN / Airtel)</label><input id="jsu-phone" type="tel" placeholder="+256 700 000 000"></div>
          <div class="jsu-field"><label>Email (optional — for your receipt)</label><input id="jsu-email" type="email" placeholder="you@email.com"></div>
          <div class="jsu-field"><label>University / workplace</label>
            <select id="jsu-uni"><option value="">Select your institution</option>${uniList.map(u=>`<option>${u}</option>`).join("")}</select>
          </div>
          <div class="jsu-field"><label>Referral code (optional)</label><input id="jsu-ref" placeholder="e.g. AMINA2026" oninput="jsuCheckRef()"></div>
          <div class="jsu-hint" id="jsu-hint">🎉 Great! You and your referrer both earn bonus credits.</div>
          <button class="jsu-cta" onclick="jsuSubmit()">Start my subscription →</button>
          <p class="jsu-terms">By joining you agree to our <a href="legal.html#terms" target="_blank">Terms</a> and <a href="legal.html#credits" target="_blank">Credits Policy</a>. Min 3-month commitment.</p>
        </div>
        <div class="jsu-success" id="jsu-success">
          <div class="ic">🎉</div>
          <h3 id="jsu-success-name">Welcome!</h3>
          <p class="jsu-sub">We'll WhatsApp you within 2 hours to confirm and send your payment link.</p>
          <div class="jsu-codebox" id="jsu-codebox"></div>
          <div class="jsu-share">
            <button class="jsu-sbtn wa" onclick="jsuShareWA()">💬 Share on WhatsApp</button>
            <button class="jsu-sbtn" onclick="jsuCopy()">🔗 Copy link</button>
          </div>
        </div>
      </div>`;
    el.addEventListener("click", () => closeModal());
    document.body.appendChild(el);

    const pre = (typeof jamboRefFromUrl === "function") ? jamboRefFromUrl() : "";
    if (pre) { const r = document.getElementById("jsu-ref"); if (r) { r.value = pre; jsuCheckRef(); } }
  }

  window.openModal = function (e, tier) {
    if (e && e.preventDefault) e.preventDefault();
    if (tier) selectTier(tier);
    document.getElementById("jsu-overlay").classList.add("open");
    document.body.style.overflow = "hidden";
  };
  window.closeModal = function () {
    document.getElementById("jsu-overlay").classList.remove("open");
    document.body.style.overflow = "";
  };
  window.selectTier = function (tier) {
    selectedTier = tier;
    document.querySelectorAll(".jsu-opt").forEach((o) => o.classList.remove("sel"));
    const o = document.getElementById("jsu-opt-" + tier);
    if (o) o.classList.add("sel");
  };
  window.jsuCheckRef = function () {
    const v = document.getElementById("jsu-ref").value.trim();
    document.getElementById("jsu-hint").classList.toggle("show", v.length >= 4);
  };
  window.jsuSubmit = async function () {
    const fname = document.getElementById("jsu-fname").value.trim();
    const lname = document.getElementById("jsu-lname").value.trim();
    const phone = document.getElementById("jsu-phone").value.trim();
    const email = document.getElementById("jsu-email").value.trim();
    const uni = document.getElementById("jsu-uni").value;
    const ref = document.getElementById("jsu-ref").value.trim();
    const btn = document.querySelector(".jsu-cta");
    if (!fname || !phone || !uni) { alert("Please fill in your name, phone and institution."); return; }
    btn.disabled = true; const old = btn.innerHTML; btn.innerHTML = "Creating your account…";
    try {
      const r = await jamboRpc("jambo_signup", {
        p_first_name: fname, p_last_name: lname, p_phone: phone,
        p_email: email || null, p_university: uni, p_tier: selectedTier, p_ref_code: ref || null,
      });
      myCode = r.referral_code;
      if (typeof jamboSetCode === "function") jamboSetCode(myCode); // stay signed in
      if (email && typeof jamboNotify === "function") {
        jamboNotify({ type: "welcome", email, name: fname, code: myCode, tier: selectedTier });
      }
      document.getElementById("jsu-form").style.display = "none";
      document.getElementById("jsu-success").style.display = "block";
      document.getElementById("jsu-success-name").textContent =
        (r.status === "existing" ? "Welcome back, " : "Welcome, ") + fname + "! 🎉";
      document.getElementById("jsu-codebox").innerHTML =
        "Your referral code: <b>" + myCode + "</b><div class='jsu-link'>" + jamboRefLink(myCode) + "</div>";
    } catch (err) {
      alert("Something went wrong: " + err.message + "\n\nPlease try again or WhatsApp us.");
    } finally { btn.disabled = false; btn.innerHTML = old; }
  };
  window.jsuShareWA = function () {
    const link = jamboRefLink(myCode || "");
    const msg = "Join me on JamboCampus and explore the world from UGX 10,000/month! Use my link so we both earn bonus travel credits: " + link;
    window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank");
  };
  window.jsuCopy = function () {
    navigator.clipboard.writeText(jamboRefLink(myCode || "")).then(() => alert("Referral link copied!"));
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", inject);
  else inject();
})();
