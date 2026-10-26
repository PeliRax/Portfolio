import { DUCK_SIZE, DUCK_X, GROUND, RUNNER_HEIGHT, RUNNER_WIDTH, type Run } from "./duck-runner-engine";

const DUCK = [
  "....YYYY..",
  "...YYYYYY.",
  "...YYYYEYO",
  "...YYYYOOO",
  "Y.YYYYYY..",
  "YYYYWYYY..",
  ".YYWWWYY..",
  ".YYYYYYY..",
  "..YYYYY...",
  "...O.O....",
];
const COLORS: Record<string, string> = { Y: "#ffe078", W: "#eab24f", E: "#211b38", O: "#f29d58" };

export function drawRunner(ctx: CanvasRenderingContext2D, run: Run) {
  const w = RUNNER_WIDTH;
  const h = RUNNER_HEIGHT;
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
  sky.addColorStop(0, "#16132e");
  sky.addColorStop(1, "#504275");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // A quiet pixel skyline, echoing the view from the room's window.
  for (let i = 0; i < 32; i++) {
    ctx.fillStyle = i % 3 ? "#aa9bd1" : "#eee4fb";
    ctx.fillRect((i * 113 + 41) % w, 20 + (i * 37) % 145, i % 3 ? 2 : 3, 2);
  }
  ctx.fillStyle = "#eee5c6";
  ctx.beginPath(); ctx.arc(631, 66, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#d3cbb8";
  ctx.fillRect(620, 53, 9, 7); ctx.fillRect(637, 70, 6, 8);

  for (let layer = 0; layer < 2; layer++) {
    const spacing = layer === 0 ? 76 : 96;
    const travel = run.distance * (layer === 0 ? 0.1 : 0.23);
    const shift = travel % spacing;
    for (let i = -1; i < w / spacing + 1; i++) {
      const x = Math.round(i * spacing - shift);
      const building = i + Math.floor(travel / spacing) + 12;
      const height = 45 + (building * 43) % 73;
      const y = GROUND - height;
      ctx.fillStyle = layer === 0 ? "#30294c" : "#241f3e";
      ctx.fillRect(x, y, spacing - 8, height);
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 4; col++) {
          if ((row + col + building) % 3 === 0 || y + 12 + row * 17 > GROUND - 10) continue;
          ctx.fillStyle = (row + col) % 2 ? "#66556f" : "#ad8e88";
          ctx.fillRect(x + 10 + col * 15, y + 12 + row * 17, 5, 7);
        }
      }
    }
  }

  ctx.fillStyle = "#aaa0c7"; ctx.fillRect(0, GROUND, w, 4);
  ctx.fillStyle = "#4c4269"; ctx.fillRect(0, GROUND + 4, w, 17);
  ctx.fillStyle = "#2b2545"; ctx.fillRect(0, GROUND + 21, w, h - GROUND - 21);
  ctx.fillStyle = "#6e608b";
  for (let i = -1; i < 18; i++) ctx.fillRect(i * 48 - (run.distance % 48), GROUND + 5, 2, 16);
  ctx.fillStyle = "#3e3458";
  for (let i = 0; i < 12; i++) ctx.fillRect((i * 83 - run.distance * 0.65) % w, GROUND + 42 + (i % 2) * 15, 24, 2);

  for (const star of run.stars) {
    if (star.collected) continue;
    const x = Math.round(star.x);
    const y = Math.round(star.y);
    ctx.fillStyle = "#f5cb6f";
    ctx.fillRect(x - 3, y - 11, 6, 22);
    ctx.fillRect(x - 11, y - 3, 22, 6);
    ctx.fillRect(x - 6, y - 6, 12, 12);
    ctx.fillStyle = "#fff4ce"; ctx.fillRect(x - 3, y - 5, 4, 6);
  }

  for (const obstacle of run.obstacles) {
    const x = Math.round(obstacle.x);
    const y = GROUND - obstacle.height;
    const width = obstacle.width;
    ctx.fillStyle = "#396b65";
    ctx.fillRect(x + width / 2 - 3, y, 6, 23);
    ctx.fillRect(x + 4, y + 5, width / 2, 7);
    ctx.fillStyle = "#88b99b";
    ctx.fillRect(x + width / 2, y + 2, width / 2 - 3, 7);
    ctx.fillStyle = "#ce8067";
    ctx.fillRect(x, y + 18, width, 7);
    ctx.fillStyle = "#ae6359";
    ctx.fillRect(x + 3, y + 25, width - 6, obstacle.height - 25);
    ctx.fillStyle = "#e3a181";
    ctx.fillRect(x + 6, y + 25, 4, obstacle.height - 28);
  }

  ctx.fillStyle = "rgba(9, 7, 22, 0.26)";
  ctx.beginPath(); ctx.ellipse(DUCK_X + 23, GROUND + 1, 21 - run.height * 0.07, 4, 0, 0, Math.PI * 2); ctx.fill();
  const top = Math.round(GROUND - run.height - DUCK_SIZE);
  const stride = run.status === "running" && run.height === 0 ? Math.floor(run.time * 12) % 2 : 0;
  DUCK.forEach((row, y) => [...row].forEach((pixel, x) => {
    if (pixel === ".") return;
    ctx.fillStyle = COLORS[pixel];
    const foot = y === 9 ? (x === 3 ? stride : -stride) * 2 : 0;
    ctx.fillRect(DUCK_X + x * 4.8 + foot, top + y * 4.8, 5, 5);
  }));
}
