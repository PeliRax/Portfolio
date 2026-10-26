import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "./index.ts";

const origin = "https://pelirax.com";
function setup(overrides = {}) {
  const messages = [];
  const env = {
    CONTACT_ENABLED: "true",
    CONTACT_LIMITER: { limit: async () => ({ success: true }) },
    EMAIL: { send: async (message) => { messages.push(message); return { messageId: "local-test-only" }; } },
    ASSETS: { fetch: async () => new Response("static page") },
    ...overrides,
  };
  return { env, messages };
}
function request(body = { email: "visitor@example.com", message: "Hello from a local unit test.", website: "" }, options = {}) {
  return new Request(`${origin}/api/contact`, {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json", "CF-Connecting-IP": "192.0.2.1" },
    body: JSON.stringify(body),
    ...options,
  });
}

test("valid messages have fixed sender/recipient, reply-to and escaped HTML", async () => {
  const { env, messages } = setup();
  const response = await worker.fetch(request({ email: " visitor@example.com ", message: "Hello <script>alert('x')</script>", website: "", to: "attacker@example.com" }), env);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.equal(messages.length, 1);
  assert.equal(messages[0].to, "me@pelirax.com");
  assert.equal(messages[0].from, "portfolio@pelirax.com");
  assert.equal(messages[0].replyTo, "visitor@example.com");
  assert.match(messages[0].html, /&lt;script&gt;/);
  assert.doesNotMatch(messages[0].html, /<script>/);
  assert.match(messages[0].text, /Hello <script>/);
});

test("success waits until the provider has accepted the message", async () => {
  let accept;
  const { env } = setup({ EMAIL: { send: () => new Promise((resolve) => { accept = resolve; }) } });
  let finished = false;
  const pending = worker.fetch(request(), env).then((response) => { finished = true; return response; });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(finished, false);
  accept({ messageId: "local-test-only" });
  assert.equal((await pending).status, 200);
});

test("disabled delivery fails honestly and sends nothing", async () => {
  const { env, messages } = setup({ CONTACT_ENABLED: "false" });
  assert.equal((await worker.fetch(request(), env)).status, 503);
  assert.equal(messages.length, 0);
});

test("provider errors never return a success or leak provider details", async () => {
  const { env } = setup({ EMAIL: { send: async () => { throw new Error("private provider data"); } } });
  const response = await worker.fetch(request(), env);
  assert.equal(response.status, 502);
  assert.doesNotMatch(await response.text(), /private provider data/);
});

test("rate limits use the Cloudflare client IP and prevent mail sending", async () => {
  let key;
  const { env, messages } = setup({ CONTACT_LIMITER: { limit: async (value) => { key = value.key; return { success: false }; } } });
  const response = await worker.fetch(request(), env);
  assert.equal(response.status, 429);
  assert.equal(response.headers.get("Retry-After"), "60");
  assert.equal(key, "192.0.2.1");
  assert.equal(messages.length, 0);
});

test("rejects invalid fields, header injection, honeypot, short and long messages", async () => {
  const { env, messages } = setup();
  for (const body of [null, [], {}, { email: 23, message: "Hello there!" },
    { email: "not-email", message: "Hello there!" },
    { email: "x@example.com\r\nBcc: y@example.com", message: "Hello there!" },
    { email: "x@example.com", message: "         " },
    { email: "x@example.com", message: "x".repeat(5001) },
    { email: "x@example.com", message: "Hello there!", website: "https://spam.invalid" },
  ]) {
    assert.equal((await worker.fetch(request(body), env)).status, 400);
  }
  assert.equal(messages.length, 0);
});

test("a failed limiter returns a retriable error and does not send mail", async () => {
  const { env, messages } = setup({ CONTACT_LIMITER: { limit: async () => { throw new Error("unavailable"); } } });
  assert.equal((await worker.fetch(request(), env)).status, 503);
  assert.equal(messages.length, 0);
});

test("rejects cross-origin and non-JSON requests before sending", async () => {
  const { env, messages } = setup();
  assert.equal((await worker.fetch(request(undefined, { headers: { Origin: "https://unrelated.invalid", "Content-Type": "application/json" } }), env)).status, 403);
  assert.equal((await worker.fetch(request(undefined, { headers: { Origin: origin, "Content-Type": "text/plain" } }), env)).status, 415);
  assert.equal((await worker.fetch(request(undefined, { body: "{" }), env)).status, 400);
  assert.equal(messages.length, 0);
});

test("bounded body reading rejects both declared and streamed oversized requests", async () => {
  const { env, messages } = setup();
  assert.equal((await worker.fetch(request(undefined, { headers: { Origin: origin, "Content-Type": "application/json", "Content-Length": "40000" } }), env)).status, 413);
  const body = new ReadableStream({ start(controller) { controller.enqueue(new Uint8Array(32769)); controller.close(); } });
  assert.equal((await worker.fetch(request(undefined, { body, duplex: "half" }), env)).status, 413);
  assert.equal(messages.length, 0);
});

test("page routes use static assets; API mistakes don't become HTML success responses", async () => {
  const { env } = setup();
  assert.equal(await (await worker.fetch(new Request(`${origin}/desk`), env)).text(), "static page");
  assert.equal((await worker.fetch(new Request(`${origin}/api/unknown`), env)).status, 404);
  const response = await worker.fetch(new Request(`${origin}/api/contact`), env);
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("Allow"), "POST");
});
