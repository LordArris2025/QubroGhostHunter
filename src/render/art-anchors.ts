/**
 * v31: reads the anchor points of a sprite from `public/art/manifest.json` (structure.md: art is
 * placed by the manifest's anchors, not by guessed numbers). Plain maths, no Three.js, so it is tested.
 */
export interface SpriteAnchors {
  readonly viewBox: readonly [number, number];
  readonly eyeCenter: readonly [number, number];
  readonly feet: readonly [number, number];
  /** Height in metres from the top of the picture to the feet anchor. */
  readonly worldHeightMeters: number;
}
/** Size of the picture in metres, and where its centre sits relative to the eye centre. */
export interface SpriteLayout {
  readonly width: number;
  readonly height: number;
  /** Offset of the picture's centre from the eye centre, in metres (x right, y up). */
  readonly offsetX: number;
  readonly offsetY: number;
}
function isPair(v: unknown): v is [number, number] {
  return Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === 'number' && Number.isFinite(n));
}
/** Finds the entry for `file` in a parsed manifest and checks its anchors. Returns null if missing or broken. */
export function findAnchors(manifest: unknown, file: string): SpriteAnchors | null {
  const assets = (manifest as { assets?: unknown } | null)?.assets;
  if (!Array.isArray(assets)) return null;
  const e = assets.find((a) => (a as { file?: unknown })?.file === file) as Record<string, unknown> | undefined;
  if (!e) return null;
  const { viewBox, eyeCenter, feet, worldHeightMeters } = e;
  if (!isPair(viewBox) || !isPair(eyeCenter) || !isPair(feet)) return null;
  if (typeof worldHeightMeters !== 'number' || !(worldHeightMeters > 0)) return null;
  if (viewBox[0] <= 0 || viewBox[1] <= 0 || feet[1] <= 0) return null;
  return { viewBox, eyeCenter, feet, worldHeightMeters };
}
export function layoutFromAnchors(a: SpriteAnchors): SpriteLayout {
  const [vw, vh] = a.viewBox;
  const height = (a.worldHeightMeters * vh) / a.feet[1];
  const width = (height * vw) / vh;
  return {
    width,
    height,
    offsetX: -(a.eyeCenter[0] / vw - 0.5) * width,
    offsetY: -(0.5 - a.eyeCenter[1] / vh) * height,
  };
}
