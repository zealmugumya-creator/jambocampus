// JamboCampus — MTN MoMo Collections payment function (Supabase Edge Function)
// ---------------------------------------------------------------------------
// Deploys to: https://<project>.supabase.co/functions/v1/jambo-pay
//
// It stays safely dormant until you add these project secrets:
//   MOMO_SUBSCRIPTION_KEY   (MTN MoMo "Collections" primary key)
//   MOMO_API_USER           (the API user UUID you create)
//   MOMO_API_KEY            (the API key for that user)
//   MOMO_ENV                "sandbox" (default) or "production"
//   JAMBO_ADMIN_PASSCODE    (same value stored in jambo_settings.admin_passcode)
//   SUPABASE_URL / SUPABASE_ANON_KEY are provided automatically by Supabase.
//
// Actions (POST JSON):
//   { action:"request", code, phone, amount }        -> prompts the payer's phone
//   { action:"confirm", reference, code, mode }      -> checks status; on success
//                                                       activates / adds a payment
//   mode: "activate" (first month) | "payment" (subsequent months)
// ---------------------------------------------------------------------------

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  const SUB = Deno.env.get("MOMO_SUBSCRIPTION_KEY");
  const USER = Deno.env.get("MOMO_API_USER");
  const KEY = Deno.env.get("MOMO_API_KEY");
  const ENV = (Deno.env.get("MOMO_ENV") || "sandbox").toLowerCase();
  const HOST = ENV === "production"
    ? "https://proxy.momoapi.mtn.com"
    : "https://sandbox.momodeveloper.mtn.com";
  const CURRENCY = ENV === "production" ? "UGX" : "EUR"; // MTN sandbox only accepts EUR

  if (!SUB || !USER || !KEY) {
    return json({
      configured: false,
      message: "Payments are not yet configured. Add the MOMO_* secrets to go live. Until then, activate members manually in the admin panel.",
    });
  }

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  const action = body.action || "request";

  // Get an OAuth token from MoMo
  async function token(): Promise<string> {
    const r = await fetch(`${HOST}/collection/token/`, {
      method: "POST",
      headers: {
        "Ocp-Apim-Subscription-Key": SUB!,
        Authorization: "Basic " + btoa(`${USER}:${KEY}`),
      },
    });
    const j = await r.json();
    if (!j.access_token) throw new Error("MoMo auth failed");
    return j.access_token;
  }

  try {
    if (action === "request") {
      const { code, phone, amount } = body;
      if (!code || !phone || !amount) return json({ error: "code, phone and amount are required" }, 400);
      const t = await token();
      const reference = crypto.randomUUID();
      const r = await fetch(`${HOST}/collection/v1_0/requesttopay`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${t}`,
          "X-Reference-Id": reference,
          "X-Target-Environment": ENV,
          "Ocp-Apim-Subscription-Key": SUB!,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: String(amount),
          currency: CURRENCY,
          externalId: code,
          payer: { partyIdType: "MSISDN", partyId: String(phone).replace(/\D/g, "") },
          payerMessage: "JamboCampus subscription",
          payeeNote: `JamboCampus ${code}`,
        }),
      });
      if (r.status !== 202) return json({ error: "requestToPay failed", detail: await r.text() }, 502);
      return json({ status: "pending", reference, message: "Approve the payment prompt on your phone, then confirm." });
    }

    if (action === "confirm") {
      const { reference, code, mode } = body;
      if (!reference || !code) return json({ error: "reference and code are required" }, 400);
      const t = await token();
      const r = await fetch(`${HOST}/collection/v1_0/requesttopay/${reference}`, {
        headers: {
          Authorization: `Bearer ${t}`,
          "X-Target-Environment": ENV,
          "Ocp-Apim-Subscription-Key": SUB!,
        },
      });
      const st = await r.json();
      if (st.status !== "SUCCESSFUL") return json({ status: st.status || "UNKNOWN", detail: st });

      // Payment confirmed → record it in the database via the admin RPC
      const passcode = Deno.env.get("JAMBO_ADMIN_PASSCODE");
      const url = Deno.env.get("SUPABASE_URL");
      const anon = Deno.env.get("SUPABASE_ANON_KEY");
      if (passcode && url && anon) {
        const fn = mode === "payment" ? "jambo_admin_add_payment" : "jambo_admin_activate";
        await fetch(`${url}/rest/v1/rpc/${fn}`, {
          method: "POST",
          headers: { apikey: anon, Authorization: `Bearer ${anon}`, "Content-Type": "application/json" },
          body: JSON.stringify({ p_passcode: passcode, p_code: code }),
        });
      }
      return json({ status: "SUCCESSFUL", credited: true });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
