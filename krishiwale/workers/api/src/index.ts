interface Env {
  SCAN_IMAGES: R2Bucket;
  SUPABASE_URL: string;
  SUPABASE_PUBLISHABLE_KEY: string;
  APP_ORIGIN: string;
}
const json = (body: unknown, status = 200, origin = "") => new Response(JSON.stringify(body), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store",
    ...(origin ? { "Access-Control-Allow-Origin": origin, "Vary": "Origin" } : {}) }
});
function cors(request: Request, env: Env) {
  const origin = request.headers.get("Origin") || "";
  if (origin && origin !== env.APP_ORIGIN) return null;
  return origin;
}
async function sb(env: Env, token: string, path: string, init: RequestInit = {}) {
  return fetch(env.SUPABASE_URL.replace(/\/$/, "") + path, {
    ...init, headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${token}`,
      ...(init.body ? { "Content-Type": "application/json" } : {}), ...init.headers }
  });
}
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = cors(request, env);
    if (origin === null) return json({ error: "Origin not allowed" }, 403);
    const headers = { "Access-Control-Allow-Origin": origin || env.APP_ORIGIN,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Access-Control-Max-Age": "86400", "Vary": "Origin" };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET")
      return new Response(JSON.stringify({ ok: true, service: "kheti-api" }), { headers: { ...headers, "Content-Type": "application/json" } });
    if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY || !env.APP_ORIGIN)
      return new Response(JSON.stringify({ error: "API is not configured" }), { status: 503, headers });
    const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
    if (!token) return new Response(JSON.stringify({ error: "Sign-in required" }), { status: 401, headers });
    const auth = await fetch(env.SUPABASE_URL.replace(/\/$/, "") + "/auth/v1/user", {
      headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${token}` }
    });
    if (!auth.ok) return new Response(JSON.stringify({ error: "Session expired or invalid" }), { status: 401, headers });
    const user = await auth.json() as { id?: string };
    if (!user.id) return new Response(JSON.stringify({ error: "Invalid user session" }), { status: 401, headers });

    if (url.pathname === "/v1/scans" && request.method === "POST") {
      const form = await request.formData();
      const cropId = String(form.get("cropId") || "");
      const part = String(form.get("plantPart") || "leaf");
      const file = form.get("image");
      if (!/^[0-9a-f-]{36}$/i.test(cropId) || !["leaf","stem","root","fruit","grain","whole_plant"].includes(part))
        return new Response(JSON.stringify({ error: "Select a valid crop and plant part" }), { status: 400, headers });
      if (!(file instanceof File) || file.size < 1 || file.size > 10 * 1024 * 1024)
        return new Response(JSON.stringify({ error: "Choose an image up to 10 MB" }), { status: 400, headers });
      const types: Record<string,string> = { "image/jpeg":"jpg", "image/png":"png", "image/webp":"webp" };
      const ext = types[file.type];
      if (!ext) return new Response(JSON.stringify({ error: "Only JPEG, PNG and WebP images are accepted" }), { status: 415, headers });
      const scanResponse = await sb(env, token, "/rest/v1/scan_records?select=id", {
        method: "POST", headers: { Prefer: "return=representation" },
        body: JSON.stringify({ farmer_id: user.id, crop_id: cropId, plant_part: part, client_ref: crypto.randomUUID() })
      });
      if (!scanResponse.ok) return new Response(JSON.stringify({ error: "Could not create scan record", detail: await scanResponse.text() }), { status: scanResponse.status, headers });
      const rows = await scanResponse.json() as { id: string }[];
      const scan = rows[0];
      if (!scan?.id) return new Response(JSON.stringify({ error: "Scan record was not created" }), { status: 502, headers });
      const key = `${user.id}/${scan.id}/${crypto.randomUUID()}.${ext}`;
      try {
        await env.SCAN_IMAGES.put(key, file.stream(), { httpMetadata: { contentType: file.type, cacheControl: "private, no-store" } });
        const imageResponse = await sb(env, token, "/rest/v1/scan_images", {
          method: "POST", headers: { Prefer: "return=minimal" },
          body: JSON.stringify({ scan_id: scan.id, storage_path: key })
        });
        if (!imageResponse.ok) {
          await env.SCAN_IMAGES.delete(key);
          await sb(env, token, `/rest/v1/scan_records?id=eq.${scan.id}`, { method: "DELETE" });
          return new Response(JSON.stringify({ error: "Could not save image record", detail: await imageResponse.text() }), { status: imageResponse.status, headers });
        }
        return new Response(JSON.stringify({ scanId: scan.id, status: "awaiting_expert" }), { status: 201, headers: { ...headers, "Content-Type": "application/json" } });
      } catch {
        await env.SCAN_IMAGES.delete(key);
        await sb(env, token, `/rest/v1/scan_records?id=eq.${scan.id}`, { method: "DELETE" });
        return new Response(JSON.stringify({ error: "Photo storage failed. Please retry." }), { status: 502, headers });
      }
    }
    return new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers });
  }
};
