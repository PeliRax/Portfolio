// One layout drives both the physical keycaps and their printed legends.
export type Keycap = { x: number; z: number; width: number; depth: number; label: string; accent: boolean };
const U = 0.032;
export const KEYCAPS: Keycap[] = [];
const rows: [string, number][][] = [
  [["Esc", 1.5], ...Array.from({ length: 12 }, (_, i) => [`F${i + 1}`, 1] as [string, number])],
  [["~", 1], ..."1234567890-=".split("").map((s) => [s, 1] as [string, number]), ["Back", 2]],
  [["Tab", 1.5], ..."QWERTYUIOP[]".split("").map((s) => [s, 1] as [string, number]), ["\\", 1.5]],
  [["Caps", 1.75], ..."ASDFGHJKL;'".split("").map((s) => [s, 1] as [string, number]), ["Enter", 2.25]],
  [["Shift", 2.25], ..."ZXCVBNM,./".split("").map((s) => [s, 1] as [string, number]), ["Shift", 2.75]],
  [["Ctrl", 1.25], ["Win", 1.25], ["Alt", 1.25], ["", 6.25], ["Alt", 1.25], ["Fn", 1.25], ["Ctrl", 2.5]],
];
rows.forEach((row, r) => {
  let x = -0.398;
  for (const [label, width] of row) {
    KEYCAPS.push({ x: x + width * U / 2, z: -0.106 + r * 0.038, width: width * U - 0.004, depth: 0.031, label, accent: label === "Esc" || label === "Enter" });
    x += width * U;
  }
});
const navigation = [["Prt", "Scr", "Pau"], ["Ins", "Home", "Pg↑"], ["Del", "End", "Pg↓"], ["", "", ""], ["", "↑", ""], ["←", "↓", "→"]];
navigation.forEach((row, r) => row.forEach((label, c) => {
  if (label) KEYCAPS.push({ x: 0.12 + c * U, z: -0.106 + r * 0.038, width: U - 0.004, depth: 0.031, label, accent: false });
}));
const numpad = [["Num", "/", "*", "−"], ["7", "8", "9", "+"], ["4", "5", "6", ""], ["1", "2", "3", "↵"], ["0", "", ".", ""]];
numpad.forEach((row, r) => row.forEach((label, c) => {
  if (!label) return;
  const tall = label === "+" || label === "↵";
  const wide = label === "0";
  KEYCAPS.push({ x: 0.25 + c * U + (wide ? U / 2 : 0), z: -0.068 + r * 0.038 + (tall ? 0.019 : 0), width: U * (wide ? 2 : 1) - 0.004, depth: tall ? 0.069 : 0.031, label, accent: false });
}));
