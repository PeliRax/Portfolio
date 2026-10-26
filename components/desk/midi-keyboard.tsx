"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { playNote, setSoundOn } from "./audio";
import { BeveledBox, Cable } from "./model-parts";
import { midiPanelTexture } from "./hardware-textures";

// A 25-key controller: two octaves from middle C. Playable once focused,
// by clicking the keys or with A W S E D F T G Y H U J K O L P ; on a
// computer keyboard. Playing a key is what turns the site's sound on.

const WHITE_STEPS = [0, 2, 4, 5, 7, 9, 11];
const KEY_W = 0.046;
const PITCH = 0.048;
const KEYS_LEFT = -0.24;

type Key = { semitone: number; black: boolean; x: number };

const KEYS: Key[] = [];
for (let i = 0; i < 15; i++) {
  const step = i % 7;
  const semitone = Math.floor(i / 7) * 12 + WHITE_STEPS[step];
  const x = KEYS_LEFT + i * PITCH + KEY_W / 2;
  KEYS.push({ semitone, black: false, x });
  if ([0, 1, 3, 4, 5].includes(step) && i < 14) {
    KEYS.push({ semitone: semitone + 1, black: true, x: x + PITCH / 2 });
  }
}

const LETTERS = "awsedftgyhujkolp;";
const PADS = ["#a855f7", "#4cc9f0", "#c084fc", "#22d3ee"];

export function MidiKeyboard({ active }: { active: boolean }) {
  const panel = useMemo(() => midiPanelTexture(), []);
  useEffect(() => () => panel.dispose(), [panel]);
  const [down, setDown] = useState<ReadonlySet<number>>(() => new Set());
  const [lastNote, setLastNote] = useState<number | null>(null);

  const press = useCallback((semitone: number) => {
    setSoundOn(true);
    playNote(semitone);
    setLastNote(semitone);
    setDown((prev) => new Set(prev).add(semitone));
    setTimeout(() => {
      setDown((prev) => {
        const next = new Set(prev);
        next.delete(semitone);
        return next;
      });
    }, 180);
  }, []);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement).closest("input, textarea")) return;
      const semitone = LETTERS.indexOf(e.key.toLowerCase());
      if (semitone >= 0) press(semitone);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, press]);

  const litPad = down.size > 0 && lastNote !== null ? lastNote % PADS.length : -1;

  return (
    <group>
      <BeveledBox position={[0, 0.025, 0]} size={[0.98, 0.05, 0.34]} radius={0.012} color="#31303c" />
      <BeveledBox position={[0.125, 0.051, 0.065]} size={[0.73, 0.006, 0.204]} color="#11121b" />
      <mesh position={[0, 0.051, -0.11]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.93, 0.085]} />
        <meshStandardMaterial map={panel} emissiveMap={panel} emissive="#ffffff" emissiveIntensity={active ? 0.2 : 0.08} roughness={0.65} />
      </mesh>
      {[-1, 1].map((side) => <BeveledBox key={side} position={[side * 0.489, 0.029, 0]} size={[0.016, 0.055, 0.34]} radius={0.006} color="#504158" roughness={0.7} />)}
      {PADS.map((color, i) => (
        <BeveledBox key={color} position={[-0.43 + (i % 2) * 0.09, 0.055, 0.02 + Math.floor(i / 2) * 0.09]} size={[0.075, 0.011, 0.075]} radius={0.005}>
          <meshStandardMaterial
            color="#3a3a42"
            emissive={color}
            emissiveIntensity={litPad === i ? 1.6 : 0.08}
          />
        </BeveledBox>
      ))}
      {[-0.44, -0.38, -0.32].map((x) => (
        <group key={x} position={[x, 0.069, -0.064]}>
          <mesh><cylinderGeometry args={[0.017, 0.019, 0.029, 24]} /><meshStandardMaterial color="#44404e" roughness={0.7} /></mesh>
          <mesh position-y={0.015} rotation-x={-Math.PI / 2}><torusGeometry args={[0.014, 0.0015, 6, 24]} /><meshStandardMaterial color="#9a7db7" /></mesh>
          <BeveledBox position={[0, 0.016, -0.008]} size={[0.002, 0.001, 0.01]} color="#e0d5ed" />
        </group>
      ))}
      {KEYS.map((key) => {
        const pressed = down.has(key.semitone);
        return (
          <BeveledBox
            key={key.semitone}
            size={key.black ? [0.028, 0.03, 0.12] : [KEY_W, 0.022, 0.195]}
            radius={key.black ? 0.003 : 0.002}
            position={[
              key.x,
              (key.black ? 0.07 : 0.061) - (pressed ? 0.007 : 0),
              key.black ? 0.03 : 0.0675,
            ]}
            onPointerDown={(e) => {
              if (!active) return;
              e.stopPropagation();
              press(key.semitone);
            }}
          >
            <meshStandardMaterial
              color={key.black ? "#21212b" : pressed ? "#c9b5ed" : "#e4e3eb"}
              roughness={0.35}
            />
          </BeveledBox>
        );
      })}
      <Cable points={[[0.33, 0.026, -0.17], [0.34, 0.014, -0.23], [0.12, 0.009, -0.27], [-0.08, 0.012, -0.32]]} />
    </group>
  );
}
