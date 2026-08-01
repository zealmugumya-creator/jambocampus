// JamboCampus — admin image upload to Supabase Storage (bucket: jambo-trips)
// Verifies the admin passcode, then uploads using the service role key.
// POST JSON: { passcode, filename, contentType, data(base64, no prefix) }
// Returns: { url }
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  const URL_ = Deno.env.get("SUPABASE_URL")!;
  const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
  const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  let b: any;
  try { b = await req.json(); } catch { return json({ error: "bad json" }, 400); }
  if (!b.passcode || !b.data) return json({ error: "passcode and data required" }, 400);

  // verify admin passcode
  const chk = await fetch(`${URL_}/rest/v1/rpc/jambo_check_admin`, {
    method: "POST",
    headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_passcode: b.passcode }),
  });
  if ((await chk.json()) !== true) return json({ error: "unauthorized" }, 401);

  const ct = b.contentType || "image/jpeg";
  const ext = (ct.split("/")[1] || "jpg").replace("jpeg", "jpg");
  const safe = (b.filename || "trip").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40);
  const path = `${safe}-${Date.now()}.${ext}`;

  let bytes: Uint8Array;
  try { bytes = Uint8Array.from(atob(b.data), (c) => c.charCodeAt(0)); }
  catch { return json({ error: "bad base64" }, 400); }
  if (bytes.length > 5 * 1024 * 1024) return json({ error: "file too large (max 5MB)" }, 413);

  const up = await fetch(`${URL_}/storage/v1/object/jambo-trips/${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${SERVICE}`, "Content-Type": ct, "x-upsert": "true" },
    body: bytes,
  });
  if (!up.ok) return json({ error: "upload_failed", detail: await up.text() }, 502);

  return json({ url: `${URL_}/storage/v1/object/public/jambo-trips/${path}` });
});
