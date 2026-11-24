import {
  AdditiveBlending,
  BufferAttribute,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  type Texture,
} from 'three';
import { specOf, type Member, type Role } from '../game/pack';
import { anchorOffset, findAnchors, layoutFromAnchors, type SpriteAnchors } from './art-anchors';
/**
 * v32: one pontianak of the pack (three hunt at once), drawn with the approved art (`public/art/pontianak.svg`, its red-eye
 * layer and the new open-mouth layer `pontianak-mouth-open.svg`), placed by the anchors in
 * `public/art/manifest.json`. She is a plane that turns to face the player; the pose depends on her
 * role and phase:
 *   - ceiling:    flat against the ceiling, face down, the head snapping round towards you; when she
 *                 drops she hangs upside down in front of you (static approved art, owner v32).
 *   - chandelier: crouched on top of the chandelier, leaning over to watch; head first for the tongue.
 *   - floor:      low over the boards, twisted and kinked, hips raised; under the sheets only her eyes.
 * The mouth layer fades in as she comes within about 3 m (`mouthOpenness` in the logic) and then
 * opens and shuts, faster when she strikes. The arms (owner, v32: like a person's, only a ghost) are
 * jointed layers: upper arm from the shoulder, forearm from the elbow, hand from the wrist (open and
 * claw poses). They sway slowly, lift and rake at you with the long sharp nails, and pull her along
 * when she crawls. The wet hair over the shoulders and the flowers (`pontianak-front.svg`) stay over
 * the arms, as in the approved art.
 */
export interface PontianakView {
  readonly role: Role;
  readonly group: Group;
  /** `player` is the camera position, `mouth` 0..1 how open her mouth is, `struggle` 0..1 a jolt while bound. */
  update(dt: number, m: Member, player: Vector3, calm: boolean, mouth: number, struggle: number): void;
  /** Where she is pulled while she is captured (the bottle), or null. */
  setSink(point: Vector3 | null): void;
  /** World position of her eyes, for the beam test and the sound. */
  headPosition(target: Vector3): Vector3;
  /** World position of the middle of her body, where the rope wraps. */
  bodyPosition(target: Vector3): Vector3;
}
/** Fallback anchors (the same values as the manifest) until it has loaded, so nothing jumps. */
const FALLBACK: SpriteAnchors = {
  viewBox: [1024, 1536],
  eyeCenter: [511, 296],
  feet: [512, 1500],
  worldHeightMeters: 1.75,
  mouthCenter: [520, 383],
  mouthFile: 'pontianak-mouth-open.svg',
  wrists: [
    [374, 954],
    [674, 954],
  ],
  handFiles: {
    left: { open: 'pontianak-hand-left-open.svg', claw: 'pontianak-hand-left-claw.svg' },
    right: { open: 'pontianak-hand-right-open.svg', claw: 'pontianak-hand-right-claw.svg' },
  },
  shoulders: [
    [413, 430],
    [613, 430],
  ],
  elbows: [
    [394, 690],
    [644, 690],
  ],
  frontFile: 'pontianak-front.svg',
};
function loadArt(file: string): Texture {
  const t = new TextureLoader().load(`${import.meta.env.BASE_URL}art/${file}`);
  t.colorSpace = SRGBColorSpace;
  return t;
}
/** The three files are loaded once and shared by the whole pack. */
interface Art {
  body: Texture;
  eyes: Texture;
  mouth: Texture;
  /** Left then right arm: upper arm, forearm, and the hand in the open and the claw pose. */
  arms: readonly ArmArt[];
  /** The hair over the shoulders and the flowers, drawn over the arms. */
  front: Texture;
}
interface ArmArt {
  upper: Texture;
  lower: Texture;
  open: Texture;
  claw: Texture;
}
let art: Art | null = null;
function sharedArt(): Art {
  art ??= {
    body: loadArt('pontianak.svg'),
    eyes: loadArt('pontianak-eyes.svg'),
    mouth: loadArt(FALLBACK.mouthFile ?? 'pontianak-mouth-open.svg'),
    arms: (['left', 'right'] as const).map((n) => ({
      upper: loadArt(`pontianak-arm-${n}-upper.svg`),
      lower: loadArt(`pontianak-arm-${n}-lower.svg`),
      open: loadArt(`pontianak-hand-${n}-open.svg`),
      claw: loadArt(`pontianak-hand-${n}-claw.svg`),
    })),
    front: loadArt('pontianak-front.svg'),
  };
  return art;
}
let anchors: Promise<SpriteAnchors | null> | null = null;
function manifestAnchors(): Promise<SpriteAnchors | null> {
  anchors ??= fetch(`${import.meta.env.BASE_URL}art/manifest.json`)
    .then((r) => (r.ok ? r.json() : null))
    .then((m: unknown) => {
      const a = findAnchors(m, 'pontianak.svg');
      if (!a) console.warn('manifest: no anchors for pontianak.svg, using the fallback');
      return a;
    })
    .catch(() => {
      console.warn('manifest.json could not be loaded, using the fallback anchors');
      return null;
    });
  return anchors;
}
export function createPontianak(role: Role): PontianakView {
  const tex = sharedArt();
  const holder = new Group();
  const group = new Group();
  group.visible = false;
  holder.add(group);
  /** Turns to face the player (yaw, on `group`) and takes the pose (pitch and roll, on `body`). */
  const body = new Group();
  group.add(body);
  const pic = new Group();
  body.add(pic);
  // The floor one's body is kinked: a plane with rows that are pushed sideways every frame.
  const figGeo = role === 'floor' ? new PlaneGeometry(1, 1, 1, 18) : new PlaneGeometry(1, 1);
  const rest = Float32Array.from((figGeo.attributes.position as BufferAttribute).array);
  const figMat = new MeshStandardMaterial({ map: tex.body, emissiveMap: tex.body, emissive: 0xb8c8d8, emissiveIntensity: 0.12, transparent: true, depthWrite: false, side: DoubleSide, roughness: 1 });
  const figure = new Mesh(figGeo, figMat);
  pic.add(figure);
  const haloMat = new MeshBasicMaterial({ map: tex.body, transparent: true, opacity: 0.1, depthWrite: false, blending: AdditiveBlending, color: 0x9fc0d8 });
  const halo = new Mesh(new PlaneGeometry(1.18, 1.06), haloMat);
  halo.position.z = -0.03;
  pic.add(halo);
  // The open mouth: its own layer, same size and place, faded in when she is close.
  const mouthMat = new MeshStandardMaterial({ map: tex.mouth, emissiveMap: tex.mouth, emissive: 0xc8b8b8, emissiveIntensity: 0.18, transparent: true, opacity: 0, depthWrite: false, side: DoubleSide, roughness: 0.8 });
  const mouthLayer = new Mesh(figGeo, mouthMat);
  mouthLayer.position.z = 0.006;
  pic.add(mouthLayer);
  const eyeMat = new MeshBasicMaterial({ map: tex.eyes, transparent: true, opacity: 1, blending: AdditiveBlending, depthWrite: false, fog: false });
  const eyes = new Mesh(new PlaneGeometry(1, 1), eyeMat);
  eyes.position.z = 0.01;
  pic.add(eyes);
  const glowMat = new MeshBasicMaterial({ map: tex.eyes, transparent: true, opacity: 0.35, blending: AdditiveBlending, depthWrite: false, fog: false });
  const glow = new Mesh(new PlaneGeometry(1.02, 1.02), glowMat);
  glow.position.z = 0.012;
  pic.add(glow);
  // The arms: per side a chain of pivots, shoulder -> elbow -> wrist, each holding its layer (a full
  // canvas plane, shifted so its picture lines up with the body). Placed from the manifest's joints.
  const layerMat = (map: Texture) => new MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xb8c8d8, emissiveIntensity: 0.12, transparent: true, opacity: 0, depthWrite: false, side: DoubleSide, roughness: 1 });
  const plane = (mat: MeshStandardMaterial, order: number) => {
    const m = new Mesh(new PlaneGeometry(1, 1), mat);
    m.renderOrder = order;
    return m;
  };
  const arms = ([-1, 1] as const).map((side, i) => {
    const t = tex.arms[i] as ArmArt;
    const shoulder = new Group();
    const elbowJ = new Group();
    const wristJ = new Group();
    const mats = [layerMat(t.upper), layerMat(t.lower), layerMat(t.open), layerMat(t.claw)] as const;
    const upper = plane(mats[0], 1);
    const lower = plane(mats[1], 2);
    const open = plane(mats[2], 3);
    const claw = plane(mats[3], 3);
    shoulder.add(upper, elbowJ);
    elbowJ.add(lower, wristJ);
    wristJ.add(open, claw);
    body.add(shoulder);
    return { side, shoulder, elbowJ, wristJ, upper, lower, open, claw, mats, s: 0, e: 0, w: 0, fwd: 0, grip: 0 };
  });
  const frontMat = layerMat(tex.front);
  const front = plane(frontMat, 4);
  front.position.z = 0.005;
  pic.add(front);
  mouthLayer.renderOrder = 5;
  eyes.renderOrder = 6;
  glow.renderOrder = 6;
  const head = new Object3D();
  body.add(head);
  const mouthPoint = new Object3D();
  body.add(mouthPoint);
  const middle = new Object3D();
  body.add(middle);
  function place(a: SpriteAnchors): void {
    const l = layoutFromAnchors(a);
    pic.scale.set(l.width, l.height, 1);
    pic.position.set(l.offsetX, l.offsetY, 0);
    const mo = anchorOffset(a, a.mouthCenter ?? [a.eyeCenter[0], a.eyeCenter[1] + 87]);
    mouthPoint.position.set(mo.x, mo.y, 0.02);
    middle.position.set(0, -0.55, 0);
    arms.forEach((arm, i) => {
      const sh = (a.shoulders ?? FALLBACK.shoulders)?.[i];
      const el = (a.elbows ?? FALLBACK.elbows)?.[i];
      const wr = (a.wrists ?? FALLBACK.wrists)?.[i];
      if (!sh || !el || !wr) return;
      const so = anchorOffset(a, sh);
      const eo = anchorOffset(a, el);
      const wo = anchorOffset(a, wr);
      // The pivots sit at the joints; every layer is shifted back by its pivot's place, so at rest
      // the picture is exactly the approved art.
      arm.shoulder.position.set(so.x, so.y, 0.004);
      arm.elbowJ.position.set(eo.x - so.x, eo.y - so.y, 0.001);
      arm.wristJ.position.set(wo.x - eo.x, wo.y - eo.y, 0.001);
      const fit = (m: Mesh, ox: number, oy: number) => {
        m.scale.set(l.width, l.height, 1);
        m.position.set(l.offsetX - ox, l.offsetY - oy, m.position.z);
      };
      fit(arm.upper, so.x, so.y);
      fit(arm.lower, eo.x, eo.y);
      fit(arm.open, wo.x, wo.y);
      fit(arm.claw, wo.x, wo.y);
    });
  }
  place(FALLBACK);
  void manifestAnchors().then((a) => {
    if (a) place(a);
  });
  // The tongue (chandelier one): long, thin, dark red, from the mouth towards the player.
  const tongueGeo = new CylinderGeometry(0.008, 0.026, 1, 8, 6);
  tongueGeo.translate(0, 0.5, 0);
  const tongue = new Mesh(tongueGeo, new MeshStandardMaterial({ color: 0x4a0a12, roughness: 0.3, emissive: 0x160204 }));
  tongue.visible = false;
  holder.add(tongue);
  const spec = specOf(role);
  const tmp = new Vector3();
  const tmp2 = new Vector3();
  const up = new Vector3(0, 1, 0);
  let sink: Vector3 | null = null;
  let time = 0;
  let pitch = 0;
  let roll = 0;
  let squat = 1;
  let twist = 0;
  let twistTarget = 0;
  let nextSnap = 0;
  let fade = 1;
  const shown = new Vector3();
  let first = true;

  return {
    role,
    group: holder,
    update(dt, m, player, calm, mouth, struggle) {
      time += dt;
      const ph = m.phase;
      fade = ph === 'captured' ? Math.max(0, fade - dt / 1.3) : 1;
      const hidden = ph === 'asleep' || ph === 'vanish' || fade <= 0.01;
      group.visible = !hidden;
      // Where she is drawn: her logic position, smoothed a little (snaps after a vanish).
      const want = tmp.set(m.pos.x, m.pos.y, m.pos.z);
      if (ph === 'hide') {
        // Only her eyes, low, at the edge of the sheet nearest you.
        tmp2.set(player.x - m.pos.x, 0, player.z - m.pos.z).normalize().multiplyScalar(0.8);
        want.add(tmp2).setY(0.24);
      }
      if (ph === 'captured' && sink) want.lerpVectors(shown, sink, Math.min(1, dt * 3.5));
      const jump = first || ph === 'loom' || ph === 'hide' || shown.distanceTo(want) > 3;
      if (jump) shown.copy(want);
      else shown.lerp(want, Math.min(1, dt * (role === 'ceiling' ? 14 : 8)));
      first = false;
      group.position.copy(shown);
      const fx = player.x - shown.x;
      const fz = player.z - shown.z;
      if (Math.hypot(fx, fz) > 0.05) group.rotation.y = Math.atan2(fx, fz);
      // ----- pose by role and phase -----
      let wantPitch = 0;
      let wantRoll = 0;
      let wantSquat = 1;
      const moving = ph === 'roam' || ph === 'approach' || ph === 'retreat';
      if (role === 'ceiling') {
        if (moving || ph === 'asleep') wantPitch = Math.PI / 2 - 0.25; // flat on the ceiling, face down, head towards you
        else if (ph === 'windup') wantRoll = Math.PI; // hanging upside down in front of you
      } else if (role === 'chandelier') {
        if (ph === 'perch' || ph === 'asleep') {
          wantPitch = 0.45; // crouched on the chandelier, leaning over to look down at you
          wantSquat = 0.55;
        } else if (ph === 'windup') wantRoll = Math.PI; // head first
        else if (moving) wantPitch = -0.55;
        else if (ph === 'attack') wantPitch = -0.35;
      } else {
        if (moving || ph === 'windup' || ph === 'asleep') {
          wantRoll = Math.PI;
          wantPitch = -1.32; // low over the boards, head towards you, hips raised behind
        } else if (ph === 'attack') {
          wantRoll = Math.PI;
          wantPitch = -0.9;
        } else if (ph === 'hide') wantSquat = 0.4;
      }
      const k = Math.min(1, dt * (role === 'ceiling' ? 9 : 4));
      pitch += (wantPitch - pitch) * k;
      roll += (wantRoll - roll) * k;
      squat += (wantSquat - squat) * k;
      // The head snaps round in jerks towards you (ceiling and floor ones); calm = no snapping.
      if (!calm && time >= nextSnap) {
        nextSnap = time + 0.35 + 0.5 * Math.abs(Math.sin(time * 3.1));
        twistTarget = (role === 'chandelier' ? 0.12 : 0.45) * Math.sin(time * 7.7);
      }
      if (calm) twistTarget = 0;
      twist += (twistTarget - twist) * Math.min(1, dt * 22);
      body.rotation.set(pitch, 0, roll + twist + Math.sin(time * 0.9) * 0.04 * (calm ? 0.2 : 1) + (calm ? 0 : struggle * 0.25 * Math.sin(time * 41)));
      body.scale.set(1, squat, 1);
      body.position.y = ph === 'weak' ? Math.sin(time * 1.2) * 0.06 : Math.sin(time * 1.6) * 0.03 * (calm ? 0.2 : 1);
      // The floor one's twisted, kinked body: rows pushed sideways in a jerky wave.
      if (role === 'floor') {
        const a = figGeo.attributes.position as BufferAttribute;
        const amp = calm ? 0.02 : 0.09;
        const jerk = calm ? time : Math.floor(time * 6) / 6;
        for (let i = 0; i < a.count; i++) {
          const y = rest[i * 3 + 1] ?? 0;
          const x = rest[i * 3] ?? 0;
          a.setX(i, x + amp * Math.sin((y + 0.5) * 9 + jerk * 3) * (0.5 - y));
        }
        a.needsUpdate = true;
      }
      // ----- light and fading -----
      const flicker = calm ? 1 : 0.88 + 0.12 * Math.sin(time * 23) * Math.sin(time * 7.3);
      const bodyShown = ph !== 'hide';
      figure.visible = halo.visible = mouthLayer.visible = bodyShown;
      figMat.opacity = (ph === 'weak' || ph === 'bound' ? 0.55 + 0.25 * Math.sin(time * 5) : 0.95) * flicker * fade;
      haloMat.opacity = 0.1 * fade * (ph === 'attack' || ph === 'loom' ? 1.6 : 1);
      // The mouth opens and shuts while she is close: slowly as she watches you, fast as she strikes.
      const striking = ph === 'windup' || ph === 'attack' || ph === 'loom';
      const chew = calm ? 1.1 : striking ? 4.2 : 2.2;
      const gape = Math.pow(0.5 + 0.5 * Math.sin(time * chew), calm ? 1 : 0.6);
      mouthMat.opacity = Math.min(1, mouth) * (calm ? 0.55 + 0.45 * gape : gape) * figMat.opacity;
      // ----- the arms: like a person's, only a ghost -----
      // Rest: hanging, a slow sway from the shoulders, the elbows a little bent. The reach (slow) and
      // the rake (fast): the arm lifts out from the shoulder and comes forward, the elbow bends, the
      // hand opens wide; then it swipes down and in with the fingers hooked. Arms take turns. When she
      // crawls, the arms pull her along. Tied, she claws at the rope. Calm: a slow small sway only.
      const close = striking || mouth > 0.3;
      const period = close ? 2.2 : 4.2;
      const crawling = moving && role !== 'chandelier';
      for (const arm of arms) {
        const sd = arm.side;
        let sh = 0.06 + (calm ? 0.02 : 0.05) * Math.sin(time * 0.6 + sd * 1.1);
        let el = 0.12 + 0.05 * Math.sin(time * 0.8 + sd);
        let wr = 0.08 * Math.sin(time * 0.9 + sd * 2);
        let fwd = 0;
        let grip = 0.15;
        if (calm) {
          // only the slow sway above
        } else if (ph === 'bound') {
          sh = 0.35 + 0.25 * struggle + 0.08 * Math.sin(time * 7 + sd);
          el = 0.9 + 0.3 * Math.sin(time * 5 + sd * 2);
          grip = 0.7 + 0.3 * struggle;
          fwd = 0.3;
        } else if (crawling) {
          const g = Math.sin(time * (role === 'ceiling' ? 6 : 4) + (sd > 0 ? Math.PI : 0));
          sh = 0.55 + 0.45 * g;
          el = 0.5 - 0.35 * g;
          grip = 0.8;
          fwd = 0.4 + 0.3 * g;
        } else if (ph !== 'weak' && ph !== 'captured' && ph !== 'hide') {
          const k = ((time + (sd > 0 ? period / 2 : 0)) / period) % 1;
          const ease = (u: number) => u * u * (3 - 2 * u);
          if (k < 0.38) {
            const u = ease(k / 0.38); // the slow reach
            sh = 0.06 + 1.15 * u;
            el = 0.12 + 0.95 * u;
            wr = -0.25 * u;
            fwd = 0.7 * u;
            grip = 0.15 - 0.15 * u;
          } else if (k < 0.5) {
            const u = ease((k - 0.38) / 0.12); // the rake: down and in, fingers hooked
            sh = 1.21 - 1.35 * u;
            el = 1.07 - 0.7 * u;
            wr = -0.25 + 0.75 * u;
            fwd = 0.7 - 0.2 * u;
            grip = u;
          } else if (k < 0.9) {
            const u = ease((k - 0.5) / 0.4); // back to rest, slowly
            sh = -0.14 + 0.2 * u;
            el = 0.37 - 0.25 * u;
            wr = 0.5 - 0.42 * u;
            fwd = 0.5 * (1 - u);
            grip = 1 - 0.85 * u;
          }
        }
        const k1 = Math.min(1, dt * (crawling ? 14 : 9));
        arm.s += (sh - arm.s) * k1;
        arm.e += (el - arm.e) * k1;
        arm.w += (wr - arm.w) * k1;
        arm.fwd += (fwd - arm.fwd) * k1;
        arm.grip += (grip - arm.grip) * Math.min(1, dt * 10);
        // Out to her side is a turn of `side` about z; forward (towards you) is a turn about x.
        arm.shoulder.rotation.set(-arm.fwd, 0, sd * arm.s);
        arm.elbowJ.rotation.set(-arm.fwd * 0.6, 0, sd * arm.e);
        arm.wristJ.rotation.set(0, 0, sd * arm.w);
        arm.shoulder.visible = bodyShown;
        const o = figMat.opacity;
        arm.mats[0].opacity = o;
        arm.mats[1].opacity = o;
        arm.mats[2].opacity = (1 - arm.grip) * o;
        arm.mats[3].opacity = arm.grip * o;
      }
      frontMat.opacity = figMat.opacity;
      front.visible = bodyShown;
      const eyeLevel = ph === 'hide' ? 0.55 + 0.25 * Math.sin(time * 0.7) : ph === 'weak' || ph === 'bound' ? 0.5 : 1;
      eyeMat.opacity = eyeLevel * fade;
      glowMat.opacity = (ph === 'weak' ? 0.15 : 0.35 + 0.1 * Math.sin(time * 9)) * fade * eyeLevel;
      group.scale.setScalar(ph === 'captured' ? 0.08 + 0.92 * fade : 1);
      // ----- the tongue (chandelier one, head first) -----
      if (role === 'chandelier' && ph === 'windup') {
        group.updateMatrixWorld(true);
        mouthPoint.getWorldPosition(tmp);
        tmp2.set(player.x, player.y - 0.25, player.z).sub(tmp);
        const full = Math.min(tmp2.length(), spec.reach + 0.4);
        const w = Math.min(1, m.phaseTime / spec.windup);
        const len = w < 0.85 ? 0.12 + w * 0.7 : full * Math.min(1, (w - 0.85) / 0.15);
        tongue.visible = true;
        tongue.position.copy(tmp);
        tongue.quaternion.setFromUnitVectors(up, tmp2.normalize());
        tongue.scale.set(1, Math.max(0.05, len), 1);
      } else tongue.visible = false;
    },
    setSink(point) {
      sink = point ? point.clone() : null;
    },
    headPosition(target) {
      group.updateMatrixWorld(true);
      return head.getWorldPosition(target);
    },
    bodyPosition(target) {
      group.updateMatrixWorld(true);
      return middle.getWorldPosition(target);
    },
  };
}
