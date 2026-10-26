import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import assert from "node:assert/strict";

// Inspect the exported HTML's eager scripts, not all chunks in the build folder.
// The room must remain available in separate chunks without being eagerly loaded.
for (const route of ["index", "desk"]) {
  const html = readFileSync(`.next-cloudflare/${route}.html`, "utf8");
  const paths = [...new Set([...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((match) => match[1]))];
  let gzipBytes = 0;
  for (const path of paths) {
    assert.ok(path.startsWith("/_next/"), `Unexpected remote script: ${path}`);
    const script = readFileSync(`.next-cloudflare${path}`);
    gzipBytes += gzipSync(script).length;
    assert.doesNotMatch(script.toString(), /THREE\.WebGLRenderer|THREE\.REVISION|react-three\/fiber|Logging on…/, `Room code eagerly loaded: ${path}`);
  }
  assert.ok(gzipBytes < 220 * 1024, `${route} exceeded the initial JS budget`);
  for (const content of ['id="work"', 'id="about"', 'id="contact"', "me@pelirax.com", "Explore the 3D room"]) {
    assert.ok(html.includes(content), `Missing server-rendered portfolio content: ${content}`);
  }
  assert.match(html, /rel="canonical" href="https:\/\/pelirax.com\/?"/);
  console.log(`${route}: ${paths.length} eager scripts, ${(gzipBytes / 1024).toFixed(1)} KiB gzip; no eager room renderer; portfolio content server-rendered.`);
}
