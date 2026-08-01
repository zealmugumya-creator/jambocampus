/* ============================================================
   JamboCampus — shared frontend config + Supabase helpers
   ------------------------------------------------------------
   THE ONLY THINGS YOU NORMALLY NEED TO EDIT ARE IN CONFIG BELOW.
   ============================================================ */

const JAMBO = {
  // ⬇️  CHANGE THIS to your real WhatsApp number (international format, no +, no spaces)
  WHATSAPP_NUMBER: "256782806631",

  // Public site URL (used to build shareable referral links). Update after you deploy.
  SITE_URL: "https://jambocampus.pages.dev",

  // Supabase (publishable key — safe to expose in the browser)
  SUPABASE_URL: "https://vyrctsiyaihsysgpozdm.supabase.co",
  SUPABASE_KEY: "sb_publishable_gIo704Cn8Kf7IAK3CReEGg_ZD_LJq6k",
};

/* ---------- Supabase REST helpers (no external library needed) ---------- */

async function jamboRpc(fn, params) {
  const res = await fetch(`${JAMBO.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: {
      apikey: JAMBO.SUPABASE_KEY,
      Authorization: `Bearer ${JAMBO.SUPABASE_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(params || {}),
  });
  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) throw new Error(typeof data === "string" ? data : (data && data.message) || "Request failed");
  return data;
}

async function jamboSelect(pathAndQuery) {
  const res = await fetch(`${JAMBO.SUPABASE_URL}/rest/v1/${pathAndQuery}`, {
    headers: {
      apikey: JAMBO.SUPABASE_KEY,
      Authorization: `Bearer ${JAMBO.SUPABASE_KEY}`,
    },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

/* ---------- Small utilities ---------- */

function jamboWaLink(text) {
  const base = `https://wa.me/${JAMBO.WHATSAPP_NUMBER}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

function jamboRefLink(code) {
  return `${JAMBO.SITE_URL}/?ref=${code}`;
}

function jamboFmt(n) {
  return Number(n || 0).toLocaleString("en-US");
}

/* ---------- Session (persistent login by referral code) ---------- */
function jamboGetCode() { try { return localStorage.getItem("jambo_code") || ""; } catch (e) { return ""; } }
function jamboSetCode(c) { try { if (c) localStorage.setItem("jambo_code", String(c).toUpperCase()); } catch (e) {} }
function jamboLogout() { try { localStorage.removeItem("jambo_code"); } catch (e) {} location.href = "index.html"; }
async function jamboCurrentMember() {
  const code = jamboGetCode();
  if (!code) return null;
  try {
    const m = await jamboRpc("jambo_get_member", { p_code: code });
    return m && !m.error ? m : null;
  } catch (e) { return null; }
}

/* Fire-and-forget email notification (dormant until RESEND_API_KEY is set) */
async function jamboNotify(payload) {
  try {
    await fetch(`${JAMBO.SUPABASE_URL}/functions/v1/jambo-notify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: JAMBO.SUPABASE_KEY, Authorization: `Bearer ${JAMBO.SUPABASE_KEY}` },
      body: JSON.stringify(payload || {}),
    });
  } catch (e) {}
}

// Rewrite every wa.me/256700000000 placeholder link on the page to the configured number
function jamboApplyWhatsappLinks() {
  document.querySelectorAll('a[href*="wa.me/256700000000"]').forEach((a) => {
    const url = new URL(a.getAttribute("href"), location.href);
    const text = url.searchParams.get("text");
    a.setAttribute("href", jamboWaLink(text ? decodeURIComponent(text) : ""));
  });
}

// Read ?ref= from the URL so shared links pre-fill the referral field
function jamboRefFromUrl() {
  const u = new URLSearchParams(location.search);
  return (u.get("ref") || u.get("code") || "").trim().toUpperCase();
}

document.addEventListener("DOMContentLoaded", jamboApplyWhatsappLinks);

/* ---------- PWA: service worker + install prompt ---------- */

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

let jamboDeferredPrompt = null;

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  jamboDeferredPrompt = e;
  document.querySelectorAll("[data-install]").forEach((b) => (b.style.display = ""));
});

window.addEventListener("appinstalled", () => {
  jamboDeferredPrompt = null;
  document.querySelectorAll("[data-install]").forEach((b) => (b.style.display = "none"));
});

async function jamboInstall() {
  if (jamboDeferredPrompt) {
    jamboDeferredPrompt.prompt();
    await jamboDeferredPrompt.userChoice;
    jamboDeferredPrompt = null;
    return;
  }
  // iOS Safari / browsers without the prompt: guide the user
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  alert(
    isIos
      ? "To install JamboCampus: tap the Share button, then “Add to Home Screen”."
      : "To install: open your browser menu (⋮) and tap “Install app” or “Add to Home screen”."
  );
}
