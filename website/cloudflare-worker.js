// The Cloudflare Worker "ask-mavis" that serves askmavis.online (deployed through the Cloudflare connector).
// It serves the files of the `site` branch on GitHub, with the right content types and short caching.
const T = { html: "text/html; charset=utf-8", css: "text/css; charset=utf-8", js: "text/javascript; charset=utf-8", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", svg: "image/svg+xml", ico: "image/x-icon", json: "application/json", txt: "text/plain; charset=utf-8", woff2: "font/woff2", mp4: "video/mp4", mp3: "audio/mpeg" };
const SRC = "https://raw.githubusercontent.com/sbmedia108-wq/app-1/site";
export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.hostname === "www.askmavis.online") { url.hostname = "askmavis.online"; return Response.redirect(url.toString(), 301); }
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
    let path = decodeURIComponent(url.pathname);
    if (path.includes("..") || path.startsWith("/.") || path === "/CNAME") return notFound();
    if (path.endsWith("/")) path += "index.html";
    let ext = (path.split("/").pop().split(".")[1] || "").toLowerCase();
    if (!ext) { path += ".html"; ext = "html"; }
    if (!T[ext]) return notFound();
    const r = await fetch(SRC + path, { cf: { cacheTtl: 300, cacheEverything: true } });
    if (!r.ok) return notFound();
    return new Response(request.method === "HEAD" ? null : r.body, { headers: { "content-type": T[ext], "cache-control": ext === "html" ? "public, max-age=120" : "public, max-age=3600", "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin" } });
  }
};
function notFound() {
  return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found</title><body style="font:20px/1.5 system-ui;background:#fff8ec;color:#102a56;padding:40px"><h1>Sorry, that page isn\'t here.</h1><p><a href="/" style="color:#1f5fbf">Go to the Ask Mavis home page</a></p>', { status: 404, headers: { "content-type": "text/html; charset=utf-8" } });
}
