// JamboCampus — email notifications via Resend (Supabase Edge Function)
// ---------------------------------------------------------------------------
// Dormant until you add secrets:
//   RESEND_API_KEY   (from resend.com)
//   RESEND_FROM      e.g. "JamboCampus <hello@yourdomain.com>" (verified domain)
//                    Until you verify a domain, Resend only delivers to your own
//                    account email using "onboarding@resend.dev".
//
// POST JSON: { type:"welcome"|"booking", email, name, code, tier?, trip? }
// ---------------------------------------------------------------------------
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

const esc = (s: string) => String(s || "").replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]!));

function template(type: string, d: any) {
  const brand = `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;border:1px solid #e8f0e9;border-radius:16px;overflow:hidden">
    <div style="background:#0a3d1f;padding:22px 24px;color:#f5c842;font-size:20px;font-weight:800">Jambo<span style="color:#6fc93f">Campus</span></div>
    <div style="padding:24px;color:#0d1a0f;font-size:15px;line-height:1.6">__BODY__
      <p style="margin-top:24px;color:#6b7a6d;font-size:13px">Travel the world, pay monthly. 🌍<br>Questions? Reply on WhatsApp anytime.</p>
    </div></div>`;
  let body: string, subject: string;
  if (type === "booking") {
    subject = `Your ${d.trip || "trip"} booking request — JamboCampus`;
    body = `<p>Hi ${esc(d.name) || "traveller"},</p>
      <p>We've received your request to book <strong>${esc(d.trip)}</strong>. Our team will confirm your seat and next steps on WhatsApp shortly.</p>
      <p>Member code: <strong>${esc(d.code)}</strong></p>`;
  } else {
    subject = "Welcome to JamboCampus 🎉";
    body = `<p>Hi ${esc(d.name) || "traveller"},</p>
      <p>Welcome aboard! Your <strong>${esc(d.tier || "membership")}</strong> account is set up. Your travel credits start building the moment your first payment is confirmed.</p>
      <p>Your referral code is <strong>${esc(d.code)}</strong> — share it and you both earn bonus credits.</p>`;
  }
  return { subject, html: brand.replace("__BODY__", body) };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  const KEY = Deno.env.get("RESEND_API_KEY");
  const FROM = Deno.env.get("RESEND_FROM") || "JamboCampus <onboarding@resend.dev>";
  if (!KEY) return json({ configured: false, message: "Email not configured. Add RESEND_API_KEY to enable receipts." });

  let b: any;
  try { b = await req.json(); } catch { return json({ error: "bad json" }, 400); }
  if (!b.email) return json({ error: "email required" }, 400);

  const { subject, html } = template(b.type || "welcome", b);
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [b.email], subject, html }),
    });
    if (!r.ok) return json({ error: "send_failed", detail: await r.text() }, 502);
    return json({ status: "sent" });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
