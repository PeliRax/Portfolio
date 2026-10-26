import * as THREE from "three";

// Screens, posters and stickers are painted on a 2D canvas at load time, so
// the scene needs no image files.

type Painter = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

/** A canvas texture you can repaint later (call `texture.needsUpdate = true`). */
export function canvasTexture(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return { ctx: canvas.getContext("2d")!, texture };
}

function paint(w: number, h: number, draw: Painter) {
  const { ctx, texture } = canvasTexture(w, h);
  draw(ctx, w, h);
  return texture;
}

/** Seeded random numbers, so everything looks the same on every load. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const HAND = '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive';
const MONO = 'ui-monospace, "Cascadia Code", Consolas, monospace';
const SANS = 'system-ui, "Segoe UI", sans-serif';
const PURPLE = "#a78bfa";

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function codeEditorTexture() {
  return paint(1280, 720, (ctx, w, h) => {
    ctx.fillStyle = "#11121c"; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1b1b28"; ctx.fillRect(0, 0, w, 37);
    ["#f27b87", "#d9bf79", "#80bca4"].forEach((color, i) => {
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(20 + i * 21, 19, 5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = "#a39aae"; ctx.font = `15px ${MONO}`; ctx.textAlign = "center";
    ctx.fillText("peli-rax / portfolio", w / 2, 25); ctx.textAlign = "left";
    ctx.fillStyle = "#161722"; ctx.fillRect(0, 37, 213, h - 37);
    ctx.fillStyle = "#8b849e"; ctx.font = `13px ${MONO}`; ctx.fillText("EXPLORER", 24, 73);
    const files = ["⌄ PORTFOLIO", "  ⌄ app", "      page.tsx", "  ⌄ components", "    ⌄ desk", "      scene.tsx", "      content.ts", "      duck.ts", "      room.tsx", "  ⌄ public", "  package.json"];
    files.forEach((file, i) => {
      if (i === 6) { ctx.fillStyle = "#302840"; ctx.fillRect(9, 97 + i * 28, 204, 26); }
      ctx.fillStyle = i === 6 ? "#d5baf7" : "#89849d"; ctx.font = `14px ${MONO}`; ctx.fillText(file, 16, 116 + i * 28);
    });
    ctx.fillStyle = "#22202e"; ctx.fillRect(213, 37, 205, 39);
    ctx.fillStyle = "#ad8bd2"; ctx.fillRect(213, 37, 205, 2);
    ctx.fillStyle = "#d0c2e0"; ctx.font = `15px ${MONO}`; ctx.fillText("TS  content.ts   ×", 231, 62);
    ctx.fillStyle = "#6d687e"; ctx.font = `13px ${MONO}`; ctx.fillText("components  /  desk  /  content.ts", 238, 101);
    const lines = [
      "// A little room. A lot of interests.",
      "export const profile = {",
      '  name: "Peli Rax",',
      '  title: "Software engineer",',
      '  location: "Texas",',
      '  availableFor: "Full-time roles",',
      "};",
      "",
      "export const interests = [",
      '  "Building things for the web",',
      '  "Synths & sound design",',
      '  "Lifting & stretching",',
      '  "Books, math & astrophysics",',
      '  "A growing collection of ducks",',
      "];",
      "",
      "// Look around. There is more to find.",
      'export const timezone = "America/Chicago";',
    ];
    ctx.font = `19px ${MONO}`;
    lines.forEach((line, i) => {
      const y = 145 + i * 27;
      ctx.fillStyle = "#555168"; ctx.fillText(String(i + 1).padStart(2, " "), 231, y);
      let x = 283;
      const tokens = line.split(/("[^"]*"|\bexport\b|\bconst\b|\/\/.*)/g).filter(Boolean);
      tokens.forEach((token) => {
        ctx.fillStyle = token.startsWith("//") ? "#77788f" : token.startsWith('"') ? "#a6cfb7" : ["export", "const"].includes(token) ? "#be98e5" : "#c2c9dc";
        ctx.fillText(token, x, y); x += ctx.measureText(token).width;
      });
    });
    ctx.fillStyle = "#8d72be"; ctx.fillRect(284, 620, 2, 23);
    ctx.fillStyle = "#272035"; ctx.fillRect(0, h - 28, w, 28);
    ctx.fillStyle = "#c8b3de"; ctx.font = `13px ${MONO}`;
    ctx.fillText("main   ✓  TypeScript", 18, h - 10);
    ctx.textAlign = "right"; ctx.fillText("UTF-8   LF   TypeScript   ◇", w - 20, h - 10);
  });
}
/** The laptop on the stand: a browser showing project cards. */
export function projectsScreenTexture() {
  return paint(800, 520, (ctx, w, h) => {
    ctx.fillStyle = "#0d0d14";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#17171f";
    ctx.fillRect(0, 0, w, 44);
    ctx.fillStyle = "#24242f";
    roundRect(ctx, 120, 10, w - 240, 24, 12);
    ctx.fillStyle = "#8b8ba3";
    ctx.font = `15px ${SANS}`;
    ctx.textBaseline = "middle";
    ctx.fillText("github.com/PeliRax", 140, 23);

    ctx.fillStyle = "#ffffff";
    ctx.font = `bold 38px ${SANS}`;
    ctx.textBaseline = "alphabetic";
    ctx.fillText("Projects", 40, 104);

    for (let i = 0; i < 3; i++) {
      const x = 40 + i * 245;
      ctx.fillStyle = "#171725";
      roundRect(ctx, x, 136, 225, 340, 14);
      const header = ctx.createLinearGradient(x, 136, x + 225, 236);
      header.addColorStop(0, "#7c3aed");
      header.addColorStop(1, "#312e81");
      ctx.fillStyle = header;
      roundRect(ctx, x, 136, 225, 120, 14);
      ctx.fillStyle = "#e4e4f0";
      roundRect(ctx, x + 18, 280, 140, 16, 6);
      ctx.fillStyle = "#3a3a4d";
      for (let line = 0; line < 4; line++) roundRect(ctx, x + 18, 316 + line * 26, 190 - line * 22, 10, 5);
      ctx.fillStyle = PURPLE;
      roundRect(ctx, x + 18, 432, 70, 22, 11);
    }
  });
}

/** The side-desk laptop: a synth with a glowing wavetable. */
export function synthScreenTexture() {
  return paint(800, 520, (ctx, w, h) => {
    ctx.fillStyle = "#0e0e15";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#181822";
    ctx.fillRect(0, 0, w, 40);
    ctx.fillStyle = PURPLE;
    ctx.font = `bold 16px ${MONO}`;
    ctx.textBaseline = "middle";
    ctx.fillText("OSC A  ·  WT: BASIC SHAPES", 20, 20);

    // Wave display
    ctx.fillStyle = "#12121c";
    roundRect(ctx, 30, 64, 470, 250, 10);
    ctx.strokeStyle = "#232336";
    ctx.lineWidth = 1;
    for (let x = 30; x <= 500; x += 47) {
      ctx.beginPath();
      ctx.moveTo(x, 64);
      ctx.lineTo(x, 314);
      ctx.stroke();
    }
    for (let layer = 5; layer >= 0; layer--) {
      ctx.strokeStyle = layer === 0 ? "#c4b5fd" : `rgba(139, 92, 246, ${0.12 + 0.05 * (5 - layer)})`;
      ctx.lineWidth = layer === 0 ? 4 : 2;
      ctx.beginPath();
      for (let i = 0; i <= 200; i++) {
        const t = (i / 200) * Math.PI * 2;
        const morph = layer / 5;
        const y = Math.sin(t) * (1 - morph) + (Math.sin(t) + Math.sin(3 * t) / 3 + Math.sin(5 * t) / 5) * morph;
        const px = 50 + (i / 200) * 430 + layer * 6;
        const py = 189 - y * 85 - layer * 6;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Knobs
    for (let i = 0; i < 6; i++) {
      const cx = 560 + (i % 2) * 110;
      const cy = 110 + Math.floor(i / 2) * 90;
      ctx.fillStyle = "#1c1c28";
      ctx.beginPath();
      ctx.arc(cx, cy, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PURPLE;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, 30, Math.PI * 0.75, Math.PI * (0.9 + i * 0.22));
      ctx.stroke();
    }

    // Pattern blocks along the bottom
    const rand = seeded(3);
    for (let row = 0; row < 4; row++) {
      for (let step = 0; step < 16; step++) {
        ctx.fillStyle = rand() < 0.35 ? (row % 2 ? "#7c3aed" : "#4cc9f0") : "#1a1a26";
        roundRect(ctx, 30 + step * 46, 345 + row * 40, 40, 32, 4);
      }
    }
  });
}

/** The Switch: the duck runner's title screen. */
export function consoleScreenTexture() {
  return paint(512, 288, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#1e1046");
    sky.addColorStop(1, "#4c1d95");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#0f0a24";
    ctx.fillRect(0, h - 50, w, 50);

    // Pixel duck
    const px = 10;
    const duck = ["..##....", ".####.oo", ".####...", "########", "#######.", ".#####..", "..#..#.."];
    duck.forEach((row, y) =>
      [...row].forEach((cell, x) => {
        if (cell === ".") return;
        ctx.fillStyle = cell === "o" ? "#ff8a1f" : "#ffd23f";
        ctx.fillRect(60 + x * px, h - 50 - duck.length * px + y * px, px, px);
      }),
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = `bold 44px ${MONO}`;
    ctx.textAlign = "center";
    ctx.fillText("DUCK RUNNER", w / 2 + 40, 110);
    ctx.fillStyle = "#c4b5fd";
    ctx.font = `20px ${MONO}`;
    ctx.fillText("click to play", w / 2 + 40, 150);
  });
}

export function stickyTexture(text: string, color: string) {
  return paint(256, 256, (ctx, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    const shade = ctx.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, "rgba(255,255,255,0.15)");
    shade.addColorStop(1, "rgba(0,0,0,0.12)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#2a2a2a";
    ctx.font = `bold 52px ${HAND}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, w / 2, h / 2 + 6);
  });
}

/** A framed astronomy print, with Saturn's rings drawn behind and in front. */
export function posterTexture() {
  return paint(840, 1200, (ctx, w, h) => {
    const rand = seeded(9);
    ctx.fillStyle = "#0b101e";
    ctx.fillRect(0, 0, w, h);
    const haze = ctx.createRadialGradient(420, 510, 20, 420, 510, 490);
    haze.addColorStop(0, "#24243d");
    haze.addColorStop(1, "#0b101e");
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 230; i++) {
      ctx.fillStyle = `rgba(223,229,247,${0.15 + rand() * 0.5})`;
      const size = rand() < 0.1 ? 2 : 1;
      ctx.fillRect(36 + rand() * (w - 72), 150 + rand() * 630, size, size);
    }
    ctx.strokeStyle = "#4c4b62";
    ctx.lineWidth = 1;
    ctx.strokeRect(30, 30, w - 60, h - 60);
    ctx.textAlign = "left";
    ctx.fillStyle = "#b5abce";
    ctx.font = `18px ${MONO}`;
    ctx.fillText("THE OUTER PLANETS", 65, 91);
    ctx.textAlign = "right";
    ctx.fillText("NO. 06", w - 65, 91);

    ctx.save();
    ctx.translate(w / 2, 510);
    ctx.rotate(-0.32);
    const rings = (front: boolean) => {
      const start = front ? 0 : Math.PI;
      const end = front ? Math.PI : Math.PI * 2;
      // Fine concentric bands, including a distinct dark gap between rings.
      for (let r = 203; r < 350; r += 1.5) {
        if (r > 291 && r < 305) continue;
        const brightness = 0.64 + Math.sin(r * 1.7) * 0.09 + Math.sin(r * 0.18) * 0.12;
        ctx.strokeStyle = r < 233
          ? `rgba(150,145,137,${front ? 0.4 : 0.3})`
          : `rgba(221,207,174,${brightness * (front ? 1 : 0.65)})`;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.ellipse(0, 0, r, r * 0.34, 0, start, end);
        ctx.stroke();
      }
    };
    rings(false);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 166, 151, 0, 0, Math.PI * 2);
    ctx.clip();
    const body = ctx.createLinearGradient(0, -151, 0, 151);
    ["#b3a48a", "#e4d3ae", "#bfae91", "#eee0bd", "#bfaa89", "#a68f71"].forEach((color, i) => body.addColorStop(i / 5, color));
    ctx.fillStyle = body;
    ctx.fillRect(-170, -155, 340, 310);
    for (let y = -150; y < 155; y += 7) {
      ctx.fillStyle = y % 3 ? "rgba(102,81,63,0.12)" : "rgba(255,240,199,0.15)";
      ctx.beginPath();
      ctx.ellipse(0, y, 195, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const shade = ctx.createRadialGradient(-72, -60, 20, -30, -20, 210);
    shade.addColorStop(0, "rgba(255,246,222,0.25)");
    shade.addColorStop(0.5, "rgba(28,25,30,0)");
    shade.addColorStop(0.84, "rgba(14,16,26,0.55)");
    shade.addColorStop(1, "rgba(10,13,23,0.98)");
    ctx.fillStyle = shade;
    ctx.fillRect(-170, -155, 340, 310);
    ctx.strokeStyle = "rgba(23,20,30,0.4)";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.ellipse(0, 6, 223, 76, 0, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
    rings(true);
    ctx.restore();

    ctx.textAlign = "center";
    ctx.fillStyle = "#d0c5df";
    ctx.font = `16px ${MONO}`;
    ctx.fillText("A STUDY IN GRAVITY & ICE", w / 2, 844);
    ctx.fillStyle = "#eee9e2";
    ctx.font = `300 92px ${SANS}`;
    ctx.fillText("S A T U R N", w / 2, 960);
    ctx.strokeStyle = "#565068";
    ctx.beginPath();
    ctx.moveTo(65, 1012);
    ctx.lineTo(w - 65, 1012);
    ctx.stroke();
    ctx.fillStyle = "#a9a3bb";
    ctx.font = `17px ${MONO}`;
    ctx.fillText("GAS GIANT   /   RINGED WORLD", w / 2, 1060);
    ctx.font = `14px ${MONO}`;
    ctx.fillText("S O L A R   S Y S T E M   S E R I E S", w / 2, 1130);
  });
}
/** A soft radial glow, used for the LED light washing the wall. */
export function glowTexture(color: string) {
  return paint(256, 256, (ctx, w, h) => {
    const glow = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    glow.addColorStop(0, color);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  });
}

// Sky colours over a day in Texas: [hour, top, bottom, stars]. Kept cool on
// purpose: dawn and dusk go purple instead of orange.
const SKY: [number, string, string, number][] = [
  [0, "#05061a", "#1a1238", 1],
  [5, "#05061a", "#1a1238", 1],
  [6.5, "#1b2350", "#6a4a9c", 0.35],
  [8, "#3d7fd6", "#a7d0f5", 0],
  [17.5, "#3d7fd6", "#a7d0f5", 0],
  [19.3, "#23286a", "#8a4fa8", 0.25],
  [21, "#05061a", "#1a1238", 1],
  [24, "#05061a", "#1a1238", 1],
];

const mixA = new THREE.Color();
const mixB = new THREE.Color();
function mix(a: string, b: string, t: number) {
  return `#${mixA.set(a).lerp(mixB.set(b), t).getHexString()}`;
}

// Cache the architecture; only the sky, clouds and traffic redraw during animation.
let cityCache: { key: string; layers: HTMLCanvasElement[] } | null = null;

function cityLayers(w: number, h: number, daylight: number) {
  const key = `${w}:${h}:${Math.round(daylight * 20)}`;
  if (cityCache?.key === key) return cityCache.layers;
  const layers = [0, 1, 2].map((layer) => {
    const canvas = document.createElement("canvas");
    canvas.width = w + 80;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    const rand = seeded(41 + layer * 13);
    const base = h * (0.82 + layer * 0.065);
    const colors = [mix("#252743", "#72879f", daylight), mix("#151c32", "#455c76", daylight), mix("#0b1223", "#293d55", daylight)];
    let x = 0;
    while (x < w + 80) {
      const bw = 25 + rand() * (layer === 2 ? 90 : 50);
      const bh = 24 + rand() * (layer === 1 ? 150 : 83);
      const y = base - bh;
      ctx.fillStyle = colors[layer];
      ctx.fillRect(x, y, bw, h - y);
      // Recessed roofline and a sunlit or moonlit edge.
      ctx.fillStyle = mix("#42405f", "#8c9aaa", daylight);
      ctx.globalAlpha = 0.5;
      ctx.fillRect(x, y, bw, 2);
      ctx.fillRect(x, y, 2, bh);
      ctx.globalAlpha = 1;
      ctx.fillStyle = colors[layer];
      if (rand() > 0.6) {
        ctx.fillRect(x + bw * 0.25, y - 7, bw * 0.4, 7);
        ctx.fillRect(x + bw * 0.5, y - 23, 2, 17);
      }
      for (let wy = y + 9; wy < base - 5; wy += 11) {
        for (let wx = x + 7; wx < x + bw - 6; wx += 9) {
          const lit = rand();
          ctx.fillStyle = lit < 0.32 * (1 - daylight)
            ? (lit < 0.12 ? "#b0becf" : "#ac9aca")
            : mix("#1c2338", "#5d748b", daylight);
          ctx.globalAlpha = layer === 0 ? 0.42 : 0.75;
          ctx.fillRect(wx, wy, layer === 2 ? 4 : 3, 5);
        }
      }
      ctx.globalAlpha = 1;
      x += bw + 4 + rand() * 9;
    }
    return canvas;
  });
  cityCache = { key, layers };
  return layers;
}

/** An imagined Texas city view following Central Time, not live weather. */
export function paintSky(ctx: CanvasRenderingContext2D, w: number, h: number, hours: number, seconds = 0, parallax = 0) {
  hours = ((hours % 24) + 24) % 24;
  let i = 0;
  while (i < SKY.length - 2 && SKY[i + 1][0] <= hours) i++;
  const [h0, top0, bottom0, stars0] = SKY[i];
  const [h1, top1, bottom1, stars1] = SKY[i + 1];
  const t = (hours - h0) / (h1 - h0);
  const stars = stars0 + (stars1 - stars0) * t;
  const daylight = 1 - stars;
  ctx.clearRect(0, 0, w, h);
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, mix(top0, top1, t));
  sky.addColorStop(0.72, mix(bottom0, bottom1, t));
  sky.addColorStop(1, mix("#5a4475", "#d3d9e6", daylight));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const rand = seeded(21);
  for (let s = 0; s < 100; s++) {
    const x = rand() * w;
    const y = rand() * h * 0.7;
    const radius = rand() < 0.1 ? 1.5 : 0.8;
    const alpha = stars * (0.3 + rand() * 0.5) * (0.8 + Math.sin(seconds * 0.7 + s) * 0.2);
    ctx.fillStyle = `rgba(226,229,255,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Moon glow and a few crater markings, fading out through dawn.
  if (stars > 0.15) {
    const mx = w * 0.75;
    const my = h * 0.23;
    const radius = w * 0.037;
    ctx.globalAlpha = Math.min(1, stars * 1.5);
    const halo = ctx.createRadialGradient(mx, my, radius * 0.4, mx, my, radius * 3);
    halo.addColorStop(0, "rgba(189,196,241,0.26)");
    halo.addColorStop(1, "rgba(189,196,241,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(mx - radius * 3, my - radius * 3, radius * 6, radius * 6);
    ctx.fillStyle = "#dddff0";
    ctx.beginPath();
    ctx.arc(mx, my, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(133,143,180,0.3)";
    [[-0.35, -0.2, 0.24], [0.25, 0.35, 0.17], [-0.15, 0.5, 0.12]].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(mx + radius * x, my + radius * y, radius * r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  // Long, soft clouds drift at different speeds, crossing the moon and stars.
  for (let c = 0; c < 5; c++) {
    const cx = ((c * w * 0.31 + seconds * (1.2 + c * 0.2)) % (w * 1.6)) - w * 0.3;
    const cy = h * (0.16 + c * 0.085);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, 0.16);
    const cloud = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.29);
    cloud.addColorStop(0, `rgba(${daylight > 0.5 ? "228,236,250" : "119,124,172"},${0.16 + daylight * 0.2})`);
    cloud.addColorStop(1, "rgba(155,167,196,0)");
    ctx.fillStyle = cloud;
    ctx.fillRect(-w * 0.3, -w * 0.3, w * 0.6, w * 0.6);
    ctx.restore();
  }

  // A distant aircraft at night, a small flock of birds during the day.
  const flightX = ((seconds * 7 + w * 0.18) % (w + 100)) - 50;
  if (daylight < 0.6) {
    ctx.fillStyle = seconds % 1.6 < 0.16 ? "#ffb6bc" : "#bfcbe3";
    ctx.fillRect(flightX, h * 0.37, 2.5, 1.5);
    ctx.fillStyle = "rgba(158,170,211,0.12)";
    ctx.fillRect(flightX - 18, h * 0.37, 16, 1);
  } else {
    ctx.strokeStyle = "rgba(36,55,81,0.7)";
    ctx.lineWidth = 1.6;
    for (let b = 0; b < 4; b++) {
      const bx = flightX + b * 15;
      const by = h * 0.35 + Math.abs(b - 1.5) * 9;
      const flap = Math.sin(seconds * 3 + b) * 3;
      ctx.beginPath();
      ctx.moveTo(bx - 5, by - flap);
      ctx.quadraticCurveTo(bx - 2, by - 3, bx, by);
      ctx.quadraticCurveTo(bx + 2, by - 3, bx + 5, by - flap);
      ctx.stroke();
    }
  }

  // A brief meteor every so often, only visible in the night sky.
  const meteor = (seconds + 8) % 37;
  if (stars > 0.6 && meteor < 1.1) {
    const x = w * (0.18 + meteor * 0.3);
    const y = h * (0.13 + meteor * 0.18);
    const trail = ctx.createLinearGradient(x - 65, y - 29, x, y);
    trail.addColorStop(0, "rgba(206,217,255,0)");
    trail.addColorStop(1, `rgba(225,235,255,${Math.sin(meteor / 1.1 * Math.PI) * stars})`);
    ctx.strokeStyle = trail;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - 65, y - 29);
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  const layers = cityLayers(w, h, daylight);
  layers.forEach((layer, index) => ctx.drawImage(layer, -40 + parallax * (index + 1) * 5, 0));

  // Rooftop warning light and a quiet road below the buildings.
  ctx.fillStyle = `rgba(217,117,157,${stars * (0.35 + Math.sin(seconds * 2) * 0.25)})`;
  ctx.fillRect(w * 0.57 + parallax * 10, h * 0.6, 2, 2);
  ctx.fillStyle = mix("#101728", "#37495e", daylight);
  ctx.fillRect(0, h * 0.953, w, h * 0.047);
  ctx.fillStyle = "#63718a";
  ctx.globalAlpha = 0.4;
  for (let x = 0; x < w; x += 34) ctx.fillRect(x, h * 0.977, 17, 1);
  ctx.globalAlpha = 1;
  for (let c = 0; c < 7; c++) {
    const direction = c % 2 ? 1 : -1;
    const travel = seconds * (12 + c * 3) * direction + c * 137;
    const x = ((travel % (w + 40)) + w + 40) % (w + 40) - 20;
    const y = h * (direction > 0 ? 0.965 : 0.987);
    ctx.fillStyle = "#536077";
    ctx.fillRect(x, y - 2, 10, 4);
    ctx.fillStyle = direction > 0 ? "#d6e4ff" : "#df8eab";
    ctx.fillRect(x + (direction > 0 ? 8 : 0), y - 1, 3, 2);
    ctx.globalAlpha = stars * 0.16;
    ctx.fillRect(x + (direction > 0 ? 10 : -12), y - 1, 12, 3);
    ctx.globalAlpha = 1;
  }
  return daylight;
}
