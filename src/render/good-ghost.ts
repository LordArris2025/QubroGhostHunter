import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  Group,
  Mesh,
  MeshStandardMaterial,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
  TextureLoader,
  Vector3,
  type PerspectiveCamera,
} from 'three';
import type { GoodGhostPath } from '../game/outside';
import { findAnchors, layoutFromAnchors, type SpriteAnchors } from './art-anchors';
import { notebookTexture } from './hall-textures';

/**
 * v53 (owner): the good ghost, the pontianak's daughter (our own invention, not folklore). She glides once
 * across the lane, slowly, always see-through, holding a small notebook, and lets it fall in front of the
 * player. A label from the phone names her: "Good ghost (hantu yang baik)". Drawn with
 * `public/art/anak-pontianak.svg`, placed by its anchors in `public/art/manifest.json` (render only; where
 * she crosses and where the notebook lands are decided in `src/game/outside.ts`).
 */
export interface GoodGhostView {
  readonly group: Group;
  /** Starts her crossing. With `holdAt` (0 to 1) she is held still at that point instead (`?good=`, screenshots). */
  start(path: GoodGhostPath, holdAt?: number): void;
  /** `dt` is game time: 0 while the game is paused. */
  update(dt: number): void;
  /** True once, on the frame the notebook touches the ground. */
  takeLanded(): boolean;
  /** Hides the notebook once the player has picked it up. */
  setBookTaken(taken: boolean): void;
  /** How much of her shows, 0 to 1 (for the tracker in the left hand). */
  readonly visibility: number;
  /** Hides everything for a new walk. */
  reset(): void;
}

const FILE = 'anak-pontianak.svg';
/** Used only if the manifest cannot be loaded; the same numbers that tools/art/anak_pontianak.py prints. */
const FALLBACK: SpriteAnchors = { viewBox: [1024, 1536], eyeCenter: [510, 518], feet: [532, 1498], worldHeightMeters: 2.12 };
const FALLBACK_HEAD_TOP: readonly [number, number] = [510, 438];
const FALLBACK_HAND: readonly [number, number] = [651, 1016];
/** Seconds for her whole crossing (owner: two to three seconds, not fast). */
export const GOOD_GHOST_SECONDS = 3;
/** She is never solid (owner: "make sure transparent"). */
const PEAK_OPACITY = 0.45;
/** The strength of her added moonlight glow. */
const GLOW_OPACITY = 0.4;
/** Her feet hang this far above the lane. */
const FLOAT = 0.12;
/** She lets the notebook go halfway across, over the middle of the lane. */
const DROP_AT = 0.5;
const FALL_SECONDS = 0.45;
const BOOK_Y = 0.02;

function isPair(v: unknown): v is [number, number] {
  return Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === 'number' && Number.isFinite(n));
}

interface Anchors {
  readonly sprite: SpriteAnchors;
  readonly headTop: readonly [number, number];
  readonly hand: readonly [number, number];
}
let anchors: Promise<Anchors | null> | null = null;
function manifestAnchors(): Promise<Anchors | null> {
  anchors ??= fetch(`${import.meta.env.BASE_URL}art/manifest.json`)
    .then((r) => (r.ok ? r.json() : null))
    .then((m: unknown) => {
      const sprite = findAnchors(m, FILE);
      if (!sprite) return null;
      const assets = (m as { assets?: unknown[] }).assets ?? [];
      const e = assets.find((a) => (a as { file?: unknown })?.file === FILE) as { headTop?: unknown; hand?: unknown } | undefined;
      const headTop = e?.headTop;
      const hand = e?.hand;
      return { sprite, headTop: isPair(headTop) ? headTop : FALLBACK_HEAD_TOP, hand: isPair(hand) ? hand : FALLBACK_HAND };
    })
    .catch(() => {
      console.warn('manifest.json could not be loaded, using the fallback anchors for the good ghost');
      return null;
    });
  return anchors;
}

/** The phone names her: a cold, clean label in the HUD's voice (rounded box, pale cyan glow). */
function labelTexture(text: string): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 104;
  const g = canvas.getContext('2d');
  if (g) {
    const r = 30;
    const box = (x: number, y: number, w: number, h: number) => {
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
    };
    g.shadowColor = 'rgba(120,210,255,0.55)';
    g.shadowBlur = 18;
    box(14, 14, 740, 76);
    g.fillStyle = 'rgba(8,20,32,0.62)';
    g.fill();
    g.shadowBlur = 0;
    g.lineWidth = 3;
    g.strokeStyle = 'rgba(159,230,255,0.7)';
    g.stroke();
    g.fillStyle = '#e4f8ff';
    g.font = '600 40px system-ui,sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 384, 54);
  }
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  return t;
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function createGoodGhost(camera: PerspectiveCamera): GoodGhostView {
  const group = new Group();
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const texture = new TextureLoader().load(`${import.meta.env.BASE_URL}art/${FILE}`, (t) => {
    t.colorSpace = SRGBColorSpace;
  });
  const material = new SpriteMaterial({ map: texture, color: 0xdfe6f2, transparent: true, opacity: 0, depthWrite: false });
  const figure = new Sprite(material);
  figure.visible = false;
  group.add(figure);
  // A second, added copy makes her gown glow like moonlight without making her solid: added light never hides
  // what is behind her, so the graves and the fence still show through.
  const glowMaterial = new SpriteMaterial({ map: texture, color: 0xcfe3ff, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false });
  const glow = new Sprite(glowMaterial);
  glow.visible = false;
  group.add(glow);

  const labelMaterial = new SpriteMaterial({ map: labelTexture('Good ghost (hantu yang baik)'), transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false });
  const label = new Sprite(labelMaterial);
  label.scale.set(2.2, 0.3, 1);
  label.renderOrder = 10;
  label.visible = false;
  group.add(label);

  // The same small notebook as the one in the hall. A faint glow, so it can be found on the dark lane.
  const pages = new MeshStandardMaterial({ color: 0xcbbd98, roughness: 0.9, emissive: 0x3a3428, emissiveIntensity: 0.6 });
  const cover = new MeshStandardMaterial({ map: notebookTexture(), roughness: 0.8, emissive: 0x2a2018, emissiveIntensity: 0.5 });
  const spine = new MeshStandardMaterial({ color: 0x2a1c12, roughness: 0.9 });
  const book = new Mesh(new BoxGeometry(0.2, 0.035, 0.27), [pages, pages, cover, spine, pages, pages]);
  book.rotation.order = 'YXZ'; // turn to face the player first, then tilt
  book.visible = false;
  group.add(book);

  // Sizes from the anchors; the fallback until the manifest arrives.
  let a: Anchors = { sprite: FALLBACK, headTop: FALLBACK_HEAD_TOP, hand: FALLBACK_HAND };
  const layout = () => layoutFromAnchors(a.sprite);
  const applyAnchors = () => {
    const l = layout();
    const [vw, vh] = a.sprite.viewBox;
    for (const s of [figure, glow]) {
      s.scale.set(l.width, l.height, 1);
      s.center.set(a.sprite.feet[0] / vw, 1 - a.sprite.feet[1] / vh); // the sprite sits on her feet
    }
  };
  applyAnchors();
  void manifestAnchors().then((m) => {
    if (m) {
      a = m;
      applyAnchors();
    }
  });

  let path: GoodGhostPath | null = null;
  let t = -1;
  let held = false;
  let fall = -1; // seconds since the notebook was let go; -1 while she holds it
  let landed = false;
  let landedPending = false;
  let taken = false;
  let shown = 0;
  const feet = new Vector3();
  const right = new Vector3();
  const hand = new Vector3();
  const release = new Vector3();
  const toCamera = new Vector3();

  /** The point of the picture `p` (viewBox units) in the world, for her feet at `feet`, facing the camera. */
  const pictureToWorld = (p: readonly [number, number], out: Vector3) => {
    const l = layout();
    const [vw, vh] = a.sprite.viewBox;
    const dx = ((p[0] - a.sprite.feet[0]) / vw) * l.width;
    const dy = ((a.sprite.feet[1] - p[1]) / vh) * l.height;
    right.setFromMatrixColumn(camera.matrixWorld, 0).setY(0).normalize();
    return out.copy(feet).addScaledVector(right, dx).setY(feet.y + dy);
  };

  return {
    group,
    get visibility() {
      return shown;
    },
    start(p, holdAt) {
      path = p;
      held = holdAt !== undefined && Number.isFinite(holdAt);
      t = held ? Math.min(1, Math.max(0, holdAt as number)) * GOOD_GHOST_SECONDS : 0;
      fall = -1;
      landed = false;
      landedPending = false;
      taken = false;
      book.visible = true;
      figure.visible = glow.visible = label.visible = true;
      if (held && t / GOOD_GHOST_SECONDS > DROP_AT) {
        // A posed screenshot after the drop: the notebook already lies on the lane.
        fall = FALL_SECONDS;
        landed = true;
        book.position.set(p.drop.x, BOOK_Y, p.drop.z);
        book.rotation.set(0, 0.4, 0);
      }
    },
    update(dt) {
      if (!path || t < 0) return;
      if (!held) t += dt;
      const k = Math.min(1, t / GOOD_GHOST_SECONDS);
      const fade = smooth(0, 0.2, k) * (1 - smooth(0.8, 1, k));
      shown = k >= 1 ? 0 : fade;
      const bob = calm ? 0 : Math.sin(t * 2.4) * 0.03;
      feet.set(path.from.x + (path.to.x - path.from.x) * k, FLOAT + bob, path.from.z + (path.to.z - path.from.z) * k);
      figure.position.copy(feet);
      glow.position.copy(feet);
      material.opacity = PEAK_OPACITY * shown;
      glowMaterial.opacity = GLOW_OPACITY * shown;
      figure.visible = glow.visible = shown > 0.001;
      pictureToWorld(a.headTop, label.position);
      label.position.y += 0.3;
      labelMaterial.opacity = shown;
      label.visible = figure.visible;
      // The notebook: in her hand until halfway, then it falls to the lane and stays there. In her hand it
      // sits a little in front of her picture, so her see-through sleeve does not veil it.
      pictureToWorld(a.hand, hand);
      toCamera.set(camera.position.x - hand.x, 0, camera.position.z - hand.z).normalize();
      hand.addScaledVector(toCamera, 0.08);
      if (fall < 0 && k >= DROP_AT) {
        fall = 0;
        release.copy(hand);
      }
      if (fall < 0) {
        book.position.copy(hand);
        book.rotation.set(1.25, Math.atan2(toCamera.x, toCamera.z), 0);
      } else if (!landed) {
        if (!held) fall += dt;
        const u = Math.min(1, fall / FALL_SECONDS);
        book.position.set(release.x + (path.drop.x - release.x) * u, release.y + (BOOK_Y - release.y) * u * u, release.z + (path.drop.z - release.z) * u);
        book.rotation.set(1.25 * (1 - u), 0.4 * u, calm ? 0 : 0.5 * Math.sin(u * Math.PI));
        if (u >= 1) {
          landed = true;
          landedPending = true;
        }
      }
      book.visible = !taken && (fall >= 0 || shown > 0.02);
    },
    takeLanded() {
      const r = landedPending;
      landedPending = false;
      return r;
    },
    setBookTaken(on) {
      taken = on;
      book.visible = !on && fall >= 0;
    },
    reset() {
      path = null;
      t = -1;
      held = false;
      fall = -1;
      landed = landedPending = taken = false;
      shown = 0;
      figure.visible = glow.visible = label.visible = book.visible = false;
      material.opacity = glowMaterial.opacity = labelMaterial.opacity = 0;
    },
  };
}
