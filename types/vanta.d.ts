// Vanta ships no types. Only the birds effect is used (components/portfolio/vanta-birds.tsx).
declare module "vanta/dist/vanta.birds.min" {
  const BIRDS: (options: Record<string, unknown> & { el: HTMLElement }) => {
    destroy: () => void;
    renderer?: { dispose: () => void; forceContextLoss: () => void } | null;
  };
  export default BIRDS;
}

// three.js r134 under an alias, for Vanta only. The 3D room uses "three" (r186).
declare module "three-vanta";
