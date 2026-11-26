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
  /** v32: the middle of the open mouth (the `mouthFile` layer), if the manifest has one. */
  readonly mouthCenter?: readonly [number, number];
  /** v32: the open-mouth layer file, drawn over the main file at the same size and place. */
  readonly mouthFile?: string;
  /** v32: the hands' pivots at the cuffs, left then right, and their layer files in two poses. */
  readonly wrists?: readonly [readonly [number, number], readonly [number, number]];
  readonly handFiles?: { readonly left: HandFiles; readonly right: HandFiles };
  /** v32: the arms' joints (left, right) and the front layer (hair over the shoulders, flowers). */
  readonly shoulders?: readonly [readonly [number, number], readonly [number, number]];
  readonly elbows?: readonly [readonly [number, number], readonly [number, number]];
  readonly frontFile?: string;
  /** v34 (toyol): the legs' joints, left then right, and the static waist rag layer. */
  readonly hips?: readonly [readonly [number, number], readonly [number, number]];
  readonly knees?: readonly [readonly [number, number], readonly [number, number]];
  readonly ragFile?: string;
}
export interface HandFiles {
  readonly open: string;
  readonly claw: string;
}
function isHandFiles(v: unknown): v is HandFiles {
  const h = v as { open?: unknown; claw?: unknown } | null;
  return !!h && typeof h.open === 'string' && typeof h.claw === 'string';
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
  const mouth = isPair(e.mouthCenter) && typeof e.mouthFile === 'string' ? { mouthCenter: e.mouthCenter, mouthFile: e.mouthFile } : {};
  const w = e.wrists;
  const hf = e.handFiles as { left?: unknown; right?: unknown } | undefined;
  const hands =
    Array.isArray(w) && w.length === 2 && isPair(w[0]) && isPair(w[1]) && hf && isHandFiles(hf.left) && isHandFiles(hf.right)
      ? { wrists: [w[0], w[1]] as const, handFiles: { left: hf.left, right: hf.right } }
      : {};
  const pairs = (v: unknown) => (Array.isArray(v) && v.length === 2 && isPair(v[0]) && isPair(v[1]) ? ([v[0], v[1]] as const) : null);
  const sh = pairs(e.shoulders);
  const el = pairs(e.elbows);
  const arms = sh && el && typeof e.frontFile === 'string' ? { shoulders: sh, elbows: el, frontFile: e.frontFile } : {};
  const hp = pairs(e.hips);
  const kn = pairs(e.knees);
  // v36: the rag is optional (the orang minyak has none).
  const legs = hp && kn ? { hips: hp, knees: kn, ...(typeof e.ragFile === 'string' ? { ragFile: e.ragFile } : {}) } : {};
  return { viewBox, eyeCenter, feet, worldHeightMeters, ...mouth, ...hands, ...arms, ...legs };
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
/** v32: where a point of the picture (viewBox units) sits in metres from the eye centre (x right, y up). */
export function anchorOffset(a: SpriteAnchors, point: readonly [number, number]): { x: number; y: number } {
  const l = layoutFromAnchors(a);
  return { x: ((point[0] - a.eyeCenter[0]) / a.viewBox[0]) * l.width, y: -((point[1] - a.eyeCenter[1]) / a.viewBox[1]) * l.height };
}
