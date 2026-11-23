import {
  AdditiveBlending,
  BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Line,
  LineBasicMaterial,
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
import { TONGUE_WINDUP, type PontianakState } from '../game/pontianak';
import { findAnchors, layoutFromAnchors, type SpriteAnchors } from './art-anchors';
/**
 * v30: the pontianak in the hall, drawn with the project's own approved art (`public/art/pontianak.svg`,
 * rev2: long black hair, pale torn kebaya with kemboja flowers, a hem fading into mist) and its
 * separate glowing red-eye layer. She is a plane that always turns to face the player. Poses by
 * phase: tilted flat along the ceiling while she crawls, leaning forward while she flies, upside
 * down under the chandelier while the long tongue comes out (our own invention), leaning in while
 * she lunges.
 */
export interface PontianakView {
  readonly group: Group;
  /** Draws her from the logic state. `player` is the camera position. */
  update(dt: number, state: PontianakState, player: Vector3, calm: boolean): void;
  /** A short blue electric arc from the lens to a point (the electric button). Render-only jitter. */
  zap(from: Vector3, to: Vector3): void;
  /** World position of her head, for the beam test and the sound. */
  headPosition(target: Vector3): Vector3;
}
/**
 * The approved art `public/art/pontianak.svg` and its red-eye layer. v31: placed by the anchors that
 * are read from `public/art/manifest.json` at start (eye centre, feet, world height). Until the
 * manifest has loaded (a few milliseconds, and she sleeps for 10 s or more) she uses a fallback of
 * the same values, so nothing jumps.
 */
const FALLBACK: SpriteAnchors = { viewBox: [1024, 1536], eyeCenter: [511, 296], feet: [512, 1500], worldHeightMeters: 1.75 };
function loadArt(file: string): Texture {
  const t = new TextureLoader().load(`${import.meta.env.BASE_URL}art/${file}`);
  t.colorSpace = SRGBColorSpace;
  return t;
}
export function createPontianak(): PontianakView {
  const group = new Group();
  group.visible = false;
  /** Turns to face the player (yaw) and takes the pose (pitch). */
  const body = new Group();
  group.add(body);
  // The figure: lit by the flashlight, plus a faint cold glow of her own so she is half seen in the dark.
  const artMap = loadArt('pontianak.svg');
  const figMat = new MeshStandardMaterial({
    map: artMap,
    emissiveMap: artMap,
    emissive: 0xb8c8d8,
    emissiveIntensity: 0.12,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    roughness: 1,
  });
  // All layers are unit planes in one group; `place()` sizes and shifts them from the anchors.
  const art = new Group();
  body.add(art);
  const figure = new Mesh(new PlaneGeometry(1, 1), figMat);
  art.add(figure);
  // The halo: a bigger, faint additive copy behind her, like a figure half there.
  const haloMat = new MeshBasicMaterial({ map: artMap, transparent: true, opacity: 0.1, depthWrite: false, blending: AdditiveBlending, color: 0x9fc0d8 });
  const halo = new Mesh(new PlaneGeometry(1.18, 1.06), haloMat);
  halo.position.z = -0.03;
  art.add(halo);
  // The red eyes (their own art layer, same size and place): they glow, so they show in the dark.
  const eyeMat = new MeshBasicMaterial({ map: loadArt('pontianak-eyes.svg'), transparent: true, opacity: 1, blending: AdditiveBlending, depthWrite: false, fog: false });
  const eyes = new Mesh(new PlaneGeometry(1, 1), eyeMat);
  eyes.position.z = 0.01;
  art.add(eyes);
  const glowMat = new MeshBasicMaterial({ map: eyeMat.map, transparent: true, opacity: 0.35, blending: AdditiveBlending, depthWrite: false, fog: false });
  const glow = new Mesh(new PlaneGeometry(1.02, 1.02), glowMat);
  glow.position.z = 0.012;
  art.add(glow);
  /** The group origin is her eye centre: the picture is shifted so the eye anchor sits there. */
  function place(a: SpriteAnchors): void {
    const l = layoutFromAnchors(a);
    art.scale.set(l.width, l.height, 1);
    art.position.set(l.offsetX, l.offsetY, 0);
  }
  place(FALLBACK);
  void fetch(`${import.meta.env.BASE_URL}art/manifest.json`)
    .then((r) => (r.ok ? r.json() : null))
    .then((m: unknown) => {
      const a = findAnchors(m, 'pontianak.svg');
      if (a) place(a);
      else console.warn('manifest: no anchors for pontianak.svg, using the fallback');
    })
    .catch(() => console.warn('manifest.json could not be loaded, using the fallback anchors'));
  const head = new Object3D();
  head.position.set(0, 0, 0);
  body.add(head);
  const mouth = new Object3D();
  mouth.position.set(0, -0.09, 0.02); // just under the eyes, by the manifest's scale
  body.add(mouth);
  // The tongue: long, thin, dark red and wet, from the mouth towards the player.
  const tongueMat = new MeshStandardMaterial({ color: 0x4a0a12, roughness: 0.3, emissive: 0x160204 });
  const tongueGeo = new CylinderGeometry(0.008, 0.026, 1, 8, 6);
  tongueGeo.translate(0, 0.5, 0);
  const tongue = new Mesh(tongueGeo, tongueMat);
  tongue.visible = false;
  // The electric arc.
  const arcGeo = new BufferGeometry().setFromPoints(Array.from({ length: 12 }, () => new Vector3()));
  const arc = new Line(arcGeo, new LineBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0, blending: AdditiveBlending, fog: false }));
  arc.frustumCulled = false;
  let arcTime = 0;
  const holder = new Group();
  holder.add(group, arc, tongue);
  const tmp = new Vector3();
  const tmp2 = new Vector3();
  const up = new Vector3(0, 1, 0);
  let time = 0;
  let pitch = 0;
  let fade = 1;
  return {
    group: holder,
    update(dt, s, player, calm) {
      time += dt;
      if (s.phase === 'captured') fade = Math.max(0, fade - dt / 1.2);
      else fade = 1;
      group.visible = s.phase !== 'asleep' && fade > 0.01;
      group.position.set(s.pos.x, s.pos.y, s.pos.z);
      // She always turns her face to you.
      const fx = player.x - s.pos.x;
      const fz = player.z - s.pos.z;
      if (Math.hypot(fx, fz) > 0.05) group.rotation.y = Math.atan2(fx, fz);
      // Pose: flat against the ceiling (head towards you), leaning when she flies, upside down when the tongue comes.
      const wantPitch =
        s.phase === 'crawl' ? -1.35 : s.phase === 'fly' || s.phase === 'descend' || s.phase === 'retreat' ? -0.55 : s.phase === 'tongue' ? Math.PI : s.phase === 'lunge' ? -0.35 : 0;
      pitch += (wantPitch - pitch) * Math.min(1, dt * 3);
      body.rotation.x = pitch;
      const k = calm ? 0.2 : 1;
      // A slow drift and a sway of the hem, a twitch now and then.
      body.rotation.z = Math.sin(time * 0.9) * 0.04 * k + (Math.sin(time * 13) > 0.97 ? 0.06 * k : 0);
      body.position.y = s.phase === 'weak' ? Math.sin(time * 1.2) * 0.06 : Math.sin(time * 1.6) * 0.03 * k;
      // Half there: she flickers a little, more when weak.
      const flicker = calm ? 1 : 0.88 + 0.12 * Math.sin(time * 23) * Math.sin(time * 7.3);
      figMat.opacity = (s.phase === 'weak' ? 0.55 + 0.25 * Math.sin(time * 5) : 0.95) * flicker * fade;
      haloMat.opacity = 0.1 * fade * (s.phase === 'lunge' ? 1.6 : 1);
      eyeMat.opacity = (s.phase === 'weak' ? 0.5 : 1) * fade;
      glowMat.opacity = (s.phase === 'weak' ? 0.15 : 0.35 + 0.1 * Math.sin(time * 9)) * fade;
      group.scale.setScalar(s.phase === 'captured' ? 0.25 + 0.75 * fade : 1);
      // The tongue comes out slowly during the wind-up, then snaps out at the strike.
      if (s.phase === 'tongue') {
        group.updateMatrixWorld(true);
        mouth.getWorldPosition(tmp);
        tmp2.set(player.x, player.y - 0.25, player.z).sub(tmp);
        const full = Math.min(tmp2.length(), 4.6);
        const w = Math.min(1, s.phaseTime / TONGUE_WINDUP);
        const len = w < 0.85 ? 0.12 + w * 0.7 : full * Math.min(1, (w - 0.85) / 0.15);
        tongue.visible = true;
        tongue.position.copy(tmp);
        tongue.quaternion.setFromUnitVectors(up, tmp2.normalize());
        tongue.scale.set(1, Math.max(0.05, len), 1);
      } else {
        tongue.visible = false;
      }
      if (arcTime > 0) {
        arcTime -= dt;
        (arc.material as LineBasicMaterial).opacity = Math.max(0, arcTime / 0.35) * (calm ? 0.5 : 0.95);
      }
    },
    zap(from, to) {
      const a = arc.geometry.attributes.position;
      for (let i = 0; i < a.count; i++) {
        const t = i / (a.count - 1);
        const j = i === 0 || i === a.count - 1 ? 0 : 0.12;
        a.setXYZ(
          i,
          from.x + (to.x - from.x) * t + (Math.random() - 0.5) * j,
          from.y + (to.y - from.y) * t + (Math.random() - 0.5) * j,
          from.z + (to.z - from.z) * t + (Math.random() - 0.5) * j,
        );
      }
      a.needsUpdate = true;
      arcTime = 0.35;
    },
    headPosition(target) {
      group.updateMatrixWorld(true);
      return head.getWorldPosition(target);
    },
  };
}
