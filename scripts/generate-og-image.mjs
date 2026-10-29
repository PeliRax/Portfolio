// Renders app/opengraph-image.png, the card shown when pelirax.com is shared
// (LinkedIn, Slack, iMessage). Next picks the file up and writes the og:image
// tags. Rerun after changing the copy: node scripts/generate-og-image.mjs
import { writeFile } from "node:fs/promises";
import { createElement as h } from "react";
import { ImageResponse } from "next/og.js";

const card = h(
  "div",
  {
    style: {
      width: "100%",
      height: "100%",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      padding: "72px 80px",
      background: "#040305",
      backgroundImage: "radial-gradient(circle at 85% 15%, rgba(99, 102, 241, 0.35), transparent 55%)",
      color: "#ffffff",
      fontFamily: "sans-serif",
    },
  },
  h(
    "div",
    { style: { display: "flex", flexDirection: "column" } },
    h("div", { style: { fontSize: 96, fontWeight: 700, letterSpacing: -2 } }, "Peli Rax"),
    h("div", { style: { fontSize: 44, color: "#e5e5e5", marginTop: 12 } }, "Full-stack software engineer"),
    h(
      "div",
      { style: { fontSize: 32, color: "#a5a6f6", marginTop: 28 } },
      "React · TypeScript · Node.js · C#/.NET · PostgreSQL",
    ),
  ),
  h(
    "div",
    { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: 30 } },
    h("div", { style: { color: "#a1a1aa" } }, "Wisegames · ToyBox Studio"),
    h("div", { style: { fontWeight: 700 } }, "pelirax.com"),
  ),
);

const image = new ImageResponse(card, { width: 1200, height: 630 });
await writeFile(new URL("../app/opengraph-image.png", import.meta.url), Buffer.from(await image.arrayBuffer()));
console.log("Wrote app/opengraph-image.png");
