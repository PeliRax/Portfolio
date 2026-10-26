import { canvasTexture, seeded } from "./textures";
import { KEYCAPS } from "./keyboard-layout";

export function keyboardLegends() {
  const { ctx, texture } = canvasTexture(1640, 460);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "14px ui-monospace, Consolas, monospace";
  for (const key of KEYCAPS) {
    ctx.fillStyle = key.accent ? "#f0dfff" : "#bdb2d9";
    ctx.fillText(key.label, (key.x / 0.82 + 0.5) * 1640, (key.z / 0.23 + 0.5) * 460);
  }
  return texture;
}

export function laptopDeckTexture() {
  const { ctx, texture } = canvasTexture(1000, 640);
  ctx.fillStyle = "#373742";
  ctx.fillRect(0, 0, 1000, 640);
  const rows = ["1234567890-+", "QWERTYUIOP[]", "ASDFGHJKL;", "ZXCVBNM,./"];
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  rows.forEach((row, r) => {
    [...row].forEach((label, c) => {
      const x = 100 + c * 64 + r * 10;
      const y = 80 + r * 65;
      ctx.fillStyle = "#15161e";
      ctx.beginPath(); ctx.roundRect(x, y, 56, 53, 7); ctx.fill();
      ctx.fillStyle = "#beb6d1"; ctx.font = "17px monospace";
      ctx.fillText(label, x + 28, y + 27);
    });
  });
  ctx.fillStyle = "#16171f";
  ctx.beginPath(); ctx.roundRect(270, 343, 425, 45, 8); ctx.fill();
  ctx.strokeStyle = "#797482"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(315, 428, 375, 172, 12); ctx.stroke();
  ctx.fillStyle = "#14151b";
  for (let y = 75; y < 380; y += 12) for (const x of [38, 53, 68, 933, 948, 963]) ctx.fillRect(x, y, 3, 3);
  return texture;
}

export function clockFaceTexture() {
  const { ctx, texture } = canvasTexture(512, 512);
  ctx.fillStyle = "#e3e2eb";
  ctx.fillRect(0, 0, 512, 512);
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (let i = 0; i < 60; i++) {
    const angle = i / 60 * Math.PI * 2;
    const outer = 235, inner = i % 5 ? 225 : 214;
    ctx.strokeStyle = i % 5 ? "#888697" : "#32313e";
    ctx.lineWidth = i % 5 ? 2 : 5;
    ctx.beginPath(); ctx.moveTo(256 + Math.sin(angle) * inner, 256 - Math.cos(angle) * inner);
    ctx.lineTo(256 + Math.sin(angle) * outer, 256 - Math.cos(angle) * outer); ctx.stroke();
    if (i % 5 === 0) {
      ctx.fillStyle = "#383543"; ctx.font = "32px ui-monospace, Consolas, monospace";
      ctx.fillText(String(i === 0 ? 12 : i / 5), 256 + Math.sin(angle) * 186, 256 - Math.cos(angle) * 186);
    }
  }
  ctx.fillStyle = "#726482"; ctx.font = "12px ui-monospace, Consolas, monospace";
  ctx.fillText("CENTRAL TIME", 256, 339);
  return texture;
}

export function midiPanelTexture() {
  const { ctx, texture } = canvasTexture(1024, 180);
  ctx.fillStyle = "#25252f"; ctx.fillRect(0, 0, 1024, 180);
  ctx.fillStyle = "#c1b8d4"; ctx.font = "bold 24px ui-monospace, monospace";
  ctx.fillText("STUDIO / 25", 26, 46);
  ctx.fillStyle = "#8e859f"; ctx.font = "15px ui-monospace, monospace";
  ctx.fillText("USB MIDI CONTROLLER", 26, 78);
  ctx.fillStyle = "#121820"; ctx.beginPath(); ctx.roundRect(490, 32, 250, 104, 8); ctx.fill();
  ctx.fillStyle = "#b9d4ea"; ctx.font = "20px ui-monospace, monospace";
  ctx.fillText("01  /  SOFT KEYS", 513, 73);
  ctx.fillStyle = "#8d78b7"; ctx.font = "16px ui-monospace, monospace";
  ctx.fillText("OCT +0   CH 01", 513, 109);
  ctx.fillStyle = "#a798bd";
  ctx.fillText("PAD BANK A", 26, 150);
  return texture;
}

export function surfaceTexture(kind: "wood" | "rug") {
  const { ctx, texture } = canvasTexture(512, 512);
  const rand = seeded(kind === "wood" ? 51 : 52);
  ctx.fillStyle = kind === "wood" ? "#303039" : "#30293d";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < (kind === "wood" ? 950 : 16000); i++) {
    const v = kind === "wood" ? 0.003 + rand() * 0.012 : 0.02 + rand() * 0.07;
    ctx.fillStyle = `rgba(210,202,227,${v})`;
    ctx.fillRect(rand() * 512, rand() * 512, kind === "wood" ? 80 + rand() * 250 : 2, 1);
  }
  if (kind === "rug") {
    ctx.strokeStyle = "#564861"; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
    ctx.strokeRect(10, 10, 492, 492);
    ctx.strokeRect(16, 16, 480, 480);
  }
  return texture;
}
