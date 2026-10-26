const MAX_BODY_BYTES = 32_768;
const TO = "me@pelirax.com";
const FROM = "portfolio@pelirax.com";

function json(status: number, body: Record<string, unknown>, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

async function readBody(request: Request) {
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) throw new RangeError();
  if (!request.body) return null;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new RangeError();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const body = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.byteLength; }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true, ignoreBOM: false }).decode(body));
}

function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    if (url.pathname !== "/api/contact") return json(404, { ok: false });
    if (request.method !== "POST") return json(405, { ok: false }, { Allow: "POST" });
    if (request.headers.get("origin") !== url.origin) return json(403, { ok: false });
    if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return json(415, { ok: false });
    if (String(env.CONTACT_ENABLED) !== "true") return json(503, { ok: false, error: "Please email me@pelirax.com directly." });

    let success;
    try {
      ({ success } = await env.CONTACT_LIMITER.limit({ key: request.headers.get("CF-Connecting-IP") ?? "local" }));
    } catch {
      console.error(JSON.stringify({ event: "contact_limiter_unavailable" }));
      return json(503, { ok: false });
    }
    if (!success) return json(429, { ok: false }, { "Retry-After": "60" });

    let data;
    try { data = await readBody(request); }
    catch (error) { return json(error instanceof RangeError ? 413 : 400, { ok: false }); }
    if (!data || typeof data !== "object" || Array.isArray(data)) return json(400, { ok: false });
    if (data.website) return json(400, { ok: false });
    if (typeof data.email !== "string" || typeof data.message !== "string") return json(400, { ok: false });
    const email = data.email.trim();
    const message = data.message.trim();
    if (email.length > 254 || !/^[^\s@<>\x00-\x1f]+@[^\s@<>\x00-\x1f]+\.[^\s@<>\x00-\x1f]+$/.test(email)
      || message.length < 10 || message.length > 5000 || message.includes("\0")) return json(400, { ok: false });

    try {
      await env.EMAIL.send({
        from: FROM,
        to: TO,
        replyTo: email,
        subject: "New message from pelirax.com",
        text: `Reply to: ${email}\n\n${message}`,
        html: `<p>Reply to: ${escapeHtml(email)}</p><div style="white-space:pre-wrap">${escapeHtml(message)}</div>`,
      });
      return json(200, { ok: true });
    } catch {
      // Deliberately omit message contents, addresses, and provider error text.
      console.error(JSON.stringify({ event: "contact_delivery_failed" }));
      return json(502, { ok: false, error: "Please email me@pelirax.com directly." });
    }
  },
} satisfies ExportedHandler<Env>;
