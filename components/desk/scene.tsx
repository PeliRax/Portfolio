"use client";

import { memo, useEffect, useRef, useState, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html, useCursor } from "@react-three/drei";
import * as THREE from "three";
import { sectionLabel, type SectionId } from "./content";
import { MAIN_DESK, PANEL_WIDTH, SEAT, SIDE_DESK, spots, views, type Vec3 } from "./layout";
import { DRAG_SLOP, look, pitchFor } from "./look";
import { MidiKeyboard } from "./midi-keyboard";
import { DuckShelf, HiddenDucks } from "./duck-hunt";
import { Bookshelf, Plant, Poster, RoomShell, WallClock, Window } from "./room";
import {
  Desk,
  Glasses,
  HeadphoneStand,
  Keyboard,
  LaptopOnStand,
  Monitor,
  Mouse,
  RubberDuck,
  StickyNotes,
  WallGlow,
  WaterGlass,
} from "./main-desk";
import { Console, Controller, SynthLaptop } from "./side-desk";
import { GymCorner } from "./gym";
import { useSceneRendering } from "./scene-activity";
import { CameraMotion, dampToRest } from "./camera-motion";
import { perfRequested } from "./perf-hud";

export const BACKGROUND = "#07070b";

type SceneProps = {
  active: SectionId | null;
  found: readonly number[];
  greeting: boolean;
  onSelect: (id: SectionId) => void;
  onBack: () => void;
  onFindDuck: (index: number) => void;
  onPlayRunner: () => void;
};

const offset = (from: Vec3, to: Vec3): Vec3 => [to[0] - from[0], to[1] - from[1], to[2] - from[2]];

// Memoised so panel-only state changes don't re-render the scene.
export const DeskScene = memo(function DeskScene({ active, found, greeting, onSelect, onBack, onFindDuck, onPlayRunner }: SceneProps) {
  const shared = { active, onSelect };
  return (
    <>
      <color attach="background" args={[BACKGROUND]} />
      <fog attach="fog" args={[BACKGROUND, 14, 30]} />
      <Lights />
      <CameraRig active={active} />

      {/* Clicking anything that isn't an object sits you back down. */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta <= DRAG_SLOP) onBack();
        }}
      >
        <RoomShell />
        <Poster />
        <Window />
        <Plant />
        <WallClock />
        <WallGlow at={[spots.monitor[0], 1.45]} size={[2.2, 1.3]} />
        <WallGlow at={[spots.duckShelf[0], 2.12]} size={[2.4, 0.8]} />
        <Desk {...MAIN_DESK} />
        <Desk {...SIDE_DESK} />
        <group position={spots.keyboard}>
          <Keyboard />
        </group>
        <group position={spots.mouse}>
          <Mouse />
        </group>
        <group position={spots.headphones}>
          <HeadphoneStand />
        </group>
        <group position={spots.glass}>
          <WaterGlass />
        </group>
        <group position={spots.glasses}>
          <Glasses />
        </group>
        <group position={spots.controller} rotation-y={Math.PI / 2}>
          <Controller />
        </group>
        <group position={spots.console} rotation-y={Math.PI / 2 + 0.2}>
          <Console onPlay={onPlayRunner} />
        </group>
      </group>

      <Clickable id="experience" position={spots.monitor} labelAt={[0, 0.92, 0]} {...shared}>
        <Monitor />
      </Clickable>
      <Clickable id="skills" position={spots.monitor} labelAt={[0.58, 0.85, 0.05]} {...shared}>
        <StickyNotes />
      </Clickable>
      <Clickable id="projects" position={spots.laptopStand} rotation={[0, -0.35, 0]} labelAt={[0, 0.66, 0]} {...shared}>
        <LaptopOnStand />
      </Clickable>
      <Clickable id="contact" position={spots.contactDuck} labelAt={[0, 0.3, 0]} {...shared}>
        <group rotation-y={-Math.atan2(SEAT[2] - spots.contactDuck[2], SEAT[0] - spots.contactDuck[0])}>
          <RubberDuck color="#f4f4f6" />
        </group>
      </Clickable>
      <DuckGreeting enabled={greeting} />
      {/* Music desk on the left wall: everything turned to face the chair */}
      <Clickable id="music" position={spots.midi} labelAt={[0, 0.5, -0.3]} playable {...shared}>
        <group rotation-y={Math.PI / 2 - 0.08}>
          <MidiKeyboard active={active === "music"} />
        </group>
        <group position={offset(spots.midi, spots.synthLaptop)} rotation-y={Math.PI / 2 - 0.25}>
          <SynthLaptop />
        </group>
      </Clickable>
      {/* Bookshelf and gym on the right wall, turned to face into the room */}
      <Clickable
        id="about"
        position={spots.bookshelf}
        rotation={[0, -Math.PI / 2, 0]}
        labelAt={[0, 1.55, 0.25]}
        hoverScale={1.02}
        {...shared}
      >
        <Bookshelf />
      </Clickable>
      <Clickable id="gym" position={spots.gym} rotation={[0, -Math.PI / 2, 0]} labelAt={[0, 0.6, 0]} hoverScale={1.03} {...shared}>
        <GymCorner />
      </Clickable>
      <Clickable id="ducks" position={spots.duckShelf} labelAt={[0, 0.55, 0.1]} hoverScale={1} {...shared}>
        <DuckShelf found={found} />
      </Clickable>

      <HiddenDucks found={found} onFind={onFindDuck} />

      <ShadowSetup />
    </>
  );
});

const DUCK_GREETING = "Have a good day";

/** One silent greeting per load, after the opening camera settles. */
function DuckGreeting({ enabled }: { enabled: boolean }) {
  const [letters, setLetters] = useState(0);
  const [phase, setPhase] = useState<"typing" | "fading" | "done">("typing");
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer: number;
    let count = 0;
    const typeLetter = () => {
      count = reducedMotion ? DUCK_GREETING.length : count + 1;
      setLetters(count);
      if (count < DUCK_GREETING.length) {
        timer = window.setTimeout(typeLetter, 75);
      } else {
        timer = window.setTimeout(() => {
          setPhase("fading");
          timer = window.setTimeout(() => setPhase("done"), reducedMotion ? 0 : 300);
        }, 1800);
      }
    };
    timer = window.setTimeout(typeLetter, 2200);
    return () => window.clearTimeout(timer);
  }, []);

  if (!enabled || letters === 0 || phase === "done") return null;

  return (
    <Html
      position={[spots.contactDuck[0] + 0.025, spots.contactDuck[1] + 0.29, spots.contactDuck[2] + 0.07]}
      center
      zIndexRange={[15, 0]}
      style={{ pointerEvents: "none" }}
    >
      <div
        role="status"
        aria-atomic="true"
        className={`relative whitespace-nowrap rounded-2xl border border-violet-200/70 bg-[#faf7ff] px-4 py-2.5 text-sm font-medium text-[#302240] shadow-lg shadow-violet-950/30 transition-opacity duration-300 motion-reduce:transition-none ${phase === "fading" ? "opacity-0" : "opacity-100"}`}
      >
        <span className="sr-only">{DUCK_GREETING}</span>
        {/* Reserve the full width so the bubble stays anchored while typing. */}
        <span aria-hidden="true" className="relative inline-block align-bottom">
          <span className="invisible">{DUCK_GREETING}</span>
          <span className="absolute inset-0 text-left">
            {DUCK_GREETING.slice(0, letters)}
            {letters < DUCK_GREETING.length && <span className="ml-0.5 inline-block h-3.5 w-px bg-violet-700 align-[-2px] motion-safe:animate-pulse" />}
          </span>
        </span>
        <span aria-hidden="true" className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-violet-200/70 bg-[#faf7ff]" />
      </div>
    </Html>
  );
}

function Lights() {
  return (
    <>
      <hemisphereLight args={["#9a9ce0", "#16141f", 1.8]} />
      <directionalLight
        position={[2.5, 5, 5]}
        intensity={1.5}
        color="#c9d0ff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.035}
      >
        <orthographicCamera attach="shadow-camera" args={[-4.5, 4.5, 4.5, -4.5, 0.5, 20]} />
      </directionalLight>
      {/* Screen glow on the desk */}
      <pointLight position={[-0.15, 1.42, -0.25]} color="#8fa6ff" intensity={0.8} distance={2} decay={1.5} />
      {/* Purple LEDs: behind the monitor, and under the duck shelf */}
      <pointLight position={[-0.15, 1.35, -0.88]} color="#a855f7" intensity={2.2} distance={2.4} decay={1.4} />
      <pointLight position={[-0.15, 1.9, -0.8]} color="#9d4edd" intensity={1.2} distance={1.8} decay={1.5} />
      {/* Fill for the bookshelf and gym corner on the right wall */}
      <pointLight position={[1.55, 2.0, 0.35]} color="#c4b5fd" intensity={2.2} distance={3.2} decay={1.4} />
    </>
  );
}

/**
 * Turns on shadows once everything has mounted, then bakes them: nothing
 * big moves, so the shadow map is drawn once instead of every frame.
 */
function ShadowSetup() {
  const scene = useThree((s) => s.scene);
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const { requestFrame } = useSceneRendering();
  useEffect(() => {
    const worldScale = new THREE.Vector3();
    scene.updateMatrixWorld(true);
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      // Thin rubber straps stay clean without oversized baked/self shadows.
      mesh.castShadow = !mesh.userData.receiveOnly && !mesh.userData.shadowless && !isTooSmallToShadow(mesh, worldScale);
      mesh.receiveShadow = !mesh.userData.shadowless;
      // Textures upload the first time they are drawn; do it now, behind the
      // loading screen, rather than on the first look toward each wall.
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        const maps = material as THREE.MeshStandardMaterial;
        if (maps.map) gl.initTexture(maps.map);
        if (maps.emissiveMap) gl.initTexture(maps.emissiveMap);
      }
    });
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    // Likewise shaders: each material's program would otherwise compile on the
    // frame it first appears, a stall of tens of milliseconds each.
    const started = performance.now();
    gl.compileAsync(scene, camera)
      .catch((error: unknown) => console.warn("Shader warm-up failed:", error))
      .finally(() => {
        if (perfRequested()) console.info(`[perf] +${(performance.now() / 1000).toFixed(1)}s warmed up shaders and textures in ${(performance.now() - started).toFixed(0)} ms`);
        requestFrame();
      });
  }, [scene, gl, camera, requestFrame]);
  return null;
}

/**
 * The shadow map covers 9 m with 2048 texels, so anything under about a
 * centimetre (screws, LEDs, button caps) only adds a draw to every bake
 * without leaving a visible shadow. Instanced meshes keep their per-instance
 * scale, so they always cast.
 */
function isTooSmallToShadow(mesh: THREE.Mesh, worldScale: THREE.Vector3) {
  if ((mesh as THREE.InstancedMesh).isInstancedMesh) return false;
  const geometry = mesh.geometry;
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  if (!geometry.boundingSphere) return false;
  mesh.getWorldScale(worldScale);
  return geometry.boundingSphere.radius * Math.max(worldScale.x, worldScale.y, worldScale.z) < 0.012;
}

type ClickableProps = {
  id: SectionId;
  active: SectionId | null;
  onSelect: (id: SectionId) => void;
  position?: Vec3;
  rotation?: Vec3;
  labelAt: Vec3;
  hoverScale?: number;
  /** Has its own click targets (keys, ducks) once focused. */
  playable?: boolean;
  children: ReactNode;
};

const scaleTarget = new THREE.Vector3();

function Clickable({
  id,
  active,
  onSelect,
  position,
  rotation,
  labelAt,
  hoverScale = 1.06,
  playable = false,
  children,
}: ClickableProps) {
  const inner = useRef<THREE.Group>(null!);
  const [hovered, setHovered] = useState(false);
  const focused = active === id || (id === "about" && active === "interests");
  const { requestFrame, continueAnimation } = useSceneRendering();
  useCursor(hovered && (!focused || playable));
  useEffect(requestFrame, [hovered, focused, requestFrame]);

  useFrame((_, delta) => {
    const s = hovered && !focused ? hoverScale : 1;
    if (Math.abs(inner.current.scale.x - s) < 0.0001) { inner.current.scale.setScalar(s); return; }
    inner.current.scale.lerp(scaleTarget.set(s, s, s), 1 - Math.exp(-14 * Math.min(delta, 0.05)));
    continueAnimation();
  });

  return (
    <group position={position} rotation={rotation}>
      <group
        ref={inner}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta <= DRAG_SLOP) onSelect(id);
        }}
      >
        {children}
      </group>
      {hovered && !focused && (
        <Html position={labelAt} center zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
          <span className="whitespace-nowrap rounded-full bg-black/75 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/15 backdrop-blur">
            {sectionLabel(id)}
          </span>
        </Html>
      )}
    </group>
  );
}

const desiredPosition = new THREE.Vector3();
const desiredTarget = new THREE.Vector3();

const FOCUS_FOV = 40;

/** Seated field of view: wide enough to take in the desk, wider on tall screens. */
function seatedFov(aspect: number) {
  const horizontal = THREE.MathUtils.degToRad(72);
  const vertical = 2 * Math.atan(Math.tan(horizontal / 2) / aspect);
  return THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(vertical), 46, 76);
}

/**
 * Seated: the camera is your head at the desk, turned by `look.yaw`.
 * Focused: it leans in to the object's view and slides the picture clear of
 * the info panel. Everything eases, so the first frames feel like pulling
 * the chair up to the desk.
 */
function CameraRig({ active }: { active: SectionId | null }) {
  const yaw = useRef(look.yaw);
  const motion = useRef(new CameraMotion());
  const { requestFrame, continueAnimation } = useSceneRendering();
  useEffect(requestFrame, [active, requestFrame]);

  useFrame((state, delta) => {
    const { size, pointer, clock } = state;
    const camera = state.camera as THREE.PerspectiveCamera;
    const dt = Math.min(delta, 0.1);
    const ease = 1 - Math.exp(-(clock.elapsedTime < 2.5 ? 2.2 : 5) * dt);

    // The panel is on the right on desktop and along the bottom on phones.
    const mobile = size.width < 768;
    const panelOnSide = active && !mobile;
    let fov: number;

    if (active) {
      const view = views[active];
      // Back the camera off when the visible area is narrow (phones, or beside the panel).
      const visibleWidth = panelOnSide ? size.width - PANEL_WIDTH : size.width;
      const fit = Math.min(2, Math.max(1, 1.1 / (visibleWidth / size.height)));
      desiredTarget.set(...view.target);
      desiredPosition.set(...view.position).sub(desiredTarget).multiplyScalar(fit).add(desiredTarget);
      desiredPosition.x += pointer.x * 0.04;
      desiredPosition.y += pointer.y * 0.02;
      // The gym spans floor equipment and wall straps above the mobile panel.
      fov = active === "gym" && mobile ? 48 : FOCUS_FOV;
    } else {
      yaw.current = dampToRest(yaw.current, look.yaw, 1 - Math.exp(-8 * dt), 0.00001);
      const aspect = size.width / size.height;
      fov = seatedFov(aspect);
      desiredPosition.set(...SEAT);
      // On tall phone screens, lean back a little to fit more in.
      if (aspect < 1) desiredPosition.z += 0.4;
      // The view drifts slightly toward the pointer, like turning your head.
      const turn = yaw.current - pointer.x * 0.08;
      const tilt = pitchFor(yaw.current) - pointer.y * 0.05;
      desiredTarget.set(
        desiredPosition.x - Math.sin(turn) * Math.cos(tilt),
        desiredPosition.y - Math.sin(tilt),
        desiredPosition.z - Math.cos(turn) * Math.cos(tilt),
      );
    }

    const targetX = panelOnSide ? PANEL_WIDTH / 2 : 0;
    const targetY = active && mobile ? size.height * 0.29 : 0;
    const moving = motion.current.update(camera, desiredPosition, desiredTarget, fov, targetX, targetY,
      size.width, size.height, ease, active ? ease : Math.max(ease, 1 - Math.exp(-9 * dt)));
    if (moving || (!active && yaw.current !== look.yaw)) continueAnimation();
  }, -10);

  return null;
}
