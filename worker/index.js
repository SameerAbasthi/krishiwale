// KRISHIWALE edge worker.
// 1) Serves the static website (ASSETS binding).
// 2) Proxies /sb/* to Supabase so farmers on ISPs that block *.supabase.co can still log in.
const ALLOWED = ["/auth/v1/", "/rest/v1/", "/storage/v1/", "/functions/v1/"];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/sb/")) {
      const path = url.pathname.slice(3); // "/sb/auth/v1/otp" -> "/auth/v1/otp"
      if (!ALLOWED.some((p) => path.startsWith(p))) return new Response("Not found", { status: 404 });

      const target = new URL(env.SUPABASE_URL + path + url.search);
      const headers = new Headers(request.headers);
      headers.delete("host");
      headers.delete("cookie");

      const hasBody = request.method !== "GET" && request.method !== "HEAD";
      const upstream = await fetch(target.toString(), {
        method: request.method,
        headers,
        body: hasBody ? request.body : undefined,
        redirect: "manual",
      });
      const out = new Headers(upstream.headers);
      out.set("Cache-Control", "no-store");
      return new Response(upstream.body, { status: upstream.status, headers: out });
    }

    return env.ASSETS.fetch(request);
  },
};
