// JamboCampus — daily trip reminder emails (scheduled via pg_cron).
// Dormant until secrets are set:
//   RESEND_API_KEY, RESEND_FROM, JAMBO_ADMIN_PASSCODE (matches jambo_settings)
// Sends reminders to members whose CONFIRMED trip departs in 7, 3, or 1 days.
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const esc = (s: string) => String(s || "").replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]!));

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const KEY = Deno.env.get("RESEND_API_KEY");
  const FROM = Deno.env.get("RESEND_FROM") || "JamboCampus <onboarding@resend.dev>";
  const URL_ = Deno.env.get("SUPABASE_URL")!;
  const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
  const PASS = Deno.env.get("JAMBO_ADMIN_PASSCODE");
  if (!KEY) return json({ configured: false, message: "No RESEND_API_KEY — reminders dormant." });
  if (!PASS) return json({ error: "JAMBO_ADMIN_PASSCODE secret not set" }, 400);

  let checked = 0, sent = 0;
  for (const days of [7, 3, 1]) {
    const r = await fetch(`${URL_}/rest/v1/rpc/jambo_due_reminders`, {
      method: "POST",
      headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_passcode: PASS, p_days: days }),
    });
    const list = await r.json();
    if (!Array.isArray(list)) continue;
    for (const it of list) {
      checked++;
      if (!it.email) continue;
      const html = `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;border:1px solid #e8f0e9;border-radius:16px;overflow:hidden">
        <div style="background:#0a3d1f;padding:22px 24px;color:#f5c842;font-size:20px;font-weight:800">Jambo<span style="color:#6fc93f">Campus</span></div>
        <div style="padding:24px;color:#0d1a0f;font-size:15px;line-height:1.6">
          <p>Hi ${esc(it.name) || "traveller"},</p>
          <p>Your trip <strong>${esc(it.trip)}</strong> departs in <strong>${days} day${days === 1 ? "" : "s"}</strong> 🎉</p>
          <p>Quick checklist: passport valid 6+ months, visa (if needed), yellow-fever card, and packing. Reply on WhatsApp with any questions.</p>
          <p style="color:#6b7a6d;font-size:13px;margin-top:20px">Safe travels — the JamboCampus team 🌍</p>
        </div></div>`;
      const er = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: FROM, to: [it.email], subject: `Your ${it.trip} trip is in ${days} day${days === 1 ? "" : "s"} ✈️`, html }),
      });
      if (er.ok) sent++;
    }
  }
  return json({ status: "ok", checked, sent });
});
