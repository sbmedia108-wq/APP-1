// The Cloudflare Worker "ask-mavis" that serves askmavis.online (deployed through the Cloudflare connector).
// It serves the files of the `site` branch on GitHub, with the right content types and short caching,
// and takes waitlist sign-ups at POST /api/join: each is saved in the KV namespace "ask-mavis-waitlist"
// (binding WAITLIST) and, once email is on, emailed to the owner (send_email binding MAILER, address in
// the NOTIFY_TO variable; both set in Cloudflare, not here).
import { EmailMessage } from "cloudflare:email";
const T = { html: "text/html; charset=utf-8", css: "text/css; charset=utf-8", js: "text/javascript; charset=utf-8", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", svg: "image/svg+xml", ico: "image/x-icon", json: "application/json", txt: "text/plain; charset=utf-8", woff2: "font/woff2", mp4: "video/mp4", mp3: "audio/mpeg" };
const SRC = "https://raw.githubusercontent.com/sbmedia108-wq/app-1/site";
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.askmavis.online") { url.hostname = "askmavis.online"; return Response.redirect(url.toString(), 301); }
    if (url.pathname === "/api/join") return join(request, env);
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

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const clean = (v, n) => String(v || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, n);
async function join(request, env) {
  if (request.method !== "POST") return json({ ok: false }, 405);
  let f; try { f = await request.formData(); } catch { return json({ ok: false, error: "bad form" }, 400); }
  if (clean(f.get("company"), 10)) return json({ ok: true }); // honeypot: bots fill it, people never see it
  const name = clean(f.get("name"), 80), email = clean(f.get("email"), 160).toLowerCase();
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ ok: false, error: "check name and email" }, 400);
  const ip = request.headers.get("cf-connecting-ip") || "x", rk = "rl:" + ip;
  const n = parseInt((await env.WAITLIST.get(rk)) || "0", 10);
  if (n >= 5) return json({ ok: false, error: "too many" }, 429);
  await env.WAITLIST.put(rk, String(n + 1), { expirationTtl: 600 });
  if (await env.WAITLIST.get("e:" + email)) return json({ ok: true, already: true });
  const at = new Date().toISOString(), country = request.cf?.country || "";
  const rec = { name, email, at, country };
  await env.WAITLIST.put("e:" + email, at);
  await env.WAITLIST.put("s:" + at + ":" + crypto.randomUUID().slice(0, 8), JSON.stringify(rec));
  let mail = "off";
  if (env.MAILER && env.NOTIFY_TO) {
    try {
      const raw = [
        "From: Ask Mavis website <waitlist@askmavis.online>", "To: " + env.NOTIFY_TO,
        "Subject: New waitlist sign-up: " + name, "Date: " + new Date().toUTCString(),
        "Message-ID: <" + crypto.randomUUID() + "@askmavis.online>", "Reply-To: " + email,
        "MIME-Version: 1.0", "Content-Type: text/plain; charset=utf-8", "Content-Transfer-Encoding: 8bit", "",
        "Someone joined the Ask Mavis waitlist.", "", "Name:  " + name, "Email: " + email,
        "When:  " + at + (country ? "  (" + country + ")" : ""), "", "Reply to this email to write to them."].join("\r\n");
      await env.MAILER.send(new EmailMessage("waitlist@askmavis.online", env.NOTIFY_TO, raw));
      mail = "sent";
    } catch (e) { mail = "failed"; console.log("email failed", String(e)); await env.WAITLIST.put("log:mailerr", String(e).slice(0, 500), { expirationTtl: 86400 }); }
  }
  return json({ ok: true, mail });
}
