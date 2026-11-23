import {
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
  Vector3,
  type Group,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createRng } from '../game/rng';
/**
 * v29: spiders with small red eyes. Some come down on threads from the ceiling and from the chandelier
 * and climb back up; others crawl over the walls in short, nervous runs. Two instanced meshes (body,
 * eyes) and one line set for the threads keep the cost low.
 */
export interface Spiders {
  update(dt: number, time: number, calm: boolean): void;
}

interface Hanger {
  /** Anchor in the chandelier's pivot space (chandelier) or in hall space (ceiling). */
  anchor: Vector3;
  onChandelier: boolean;
  drop: number;
  speed: number;
  phase: number;
  spin: number;
}
interface Crawler {
  /** Wall: point on it, two in-plane axes and the normal. */
  origin: Vector3;
  u: Vector3;
  v: Vector3;
  normal: Vector3;
  pu: number;
  pv: number;
  heading: number;
  pause: number;
  halfU: number;
  minV: number;
  maxV: number;
}

function spiderGeometry(): { body: BufferGeometry; eyes: BufferGeometry } {
  const parts: BufferGeometry[] = [];
  const abdomen = new SphereGeometry(0.05, 10, 8);
  abdomen.scale(1, 0.7, 1.3);
  abdomen.translate(0, 0.03, -0.05);
  parts.push(abdomen);
  const head = new SphereGeometry(0.03, 8, 6);
  head.translate(0, 0.025, 0.03);
  parts.push(head);
  // Eight bent legs: an upper segment rising to a knee, a lower one down to the wall.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const a = (-0.9 + i * 0.6) * s;
      const knee = new Vector3(Math.sin(a) * 0.035 + s * 0.06, 0.07, Math.cos(a) * 0.05 + 0.01);
      const foot = new Vector3(s * (0.12 + Math.abs(Math.cos(a)) * 0.02), 0, Math.cos(a) * 0.1 + 0.01);
      const hip = new Vector3(s * 0.015, 0.03, 0.02 - i * 0.012);
      for (const [p, q] of [[hip, knee], [knee, foot]] as const) {
        const len = p.distanceTo(q);
        const c = new CylinderGeometry(0.004, 0.003, len, 4);
        const o = new Object3D();
        o.position.copy(p).add(q).multiplyScalar(0.5);
        o.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), q.clone().sub(p).normalize());
        o.updateMatrix();
        c.applyMatrix4(o.matrix);
        parts.push(c);
      }
    }
  }
  const body = mergeGeometries(parts.map((p) => p.toNonIndexed()));
  const eyeParts: BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    const e = new SphereGeometry(0.009, 6, 4);
    e.translate(s * 0.012, 0.04, 0.055);
    eyeParts.push(e);
  }
  const eyes = mergeGeometries(eyeParts);
  return { body, eyes };
}

export function createSpiders(hall: Group, chandelier: Object3D, size: { halfWidth: number; backZ: number; height: number }): Spiders {
  const rng = createRng(2929);
  const r = (a: number, b: number) => a + rng.next() * (b - a);
  const { halfWidth: W, backZ: B, height: H } = size;
  const hangers: Hanger[] = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    // Under the chandelier's lower ring (pivot space: the ring is 2.17 m below the ceiling rose).
    hangers.push({ anchor: new Vector3(Math.cos(a) * r(0.2, 0.7), -2.2, Math.sin(a) * r(0.2, 0.7)), onChandelier: true, drop: r(0.3, 1.2), speed: r(0.15, 0.4), phase: r(0, 6), spin: r(-1, 1) });
  }
  for (let i = 0; i < 30; i++) {
    hangers.push({ anchor: new Vector3(r(-W + 0.6, W - 0.6), H, r(B + 1.5, -0.8)), onChandelier: false, drop: r(0.8, 2.8), speed: r(0.08, 0.3), phase: r(0, 6), spin: r(-1, 1) });
  }
  const walls: Array<{ origin: Vector3; u: Vector3; normal: Vector3; half: number }> = [
    { origin: new Vector3(-W + 0.01, 0, B / 2), u: new Vector3(0, 0, 1), normal: new Vector3(1, 0, 0), half: -B / 2 - 0.5 },
    { origin: new Vector3(W - 0.01, 0, B / 2), u: new Vector3(0, 0, -1), normal: new Vector3(-1, 0, 0), half: -B / 2 - 0.5 },
    { origin: new Vector3(0, 0, B + 0.01), u: new Vector3(1, 0, 0), normal: new Vector3(0, 0, 1), half: W - 0.5 },
    { origin: new Vector3(0, 0, -0.01), u: new Vector3(-1, 0, 0), normal: new Vector3(0, 0, -1), half: W - 0.5 },
  ];
  const crawlers: Crawler[] = [];
  for (let i = 0; i < 32; i++) {
    const w = walls[i % walls.length] as (typeof walls)[number];
    crawlers.push({
      origin: w.origin,
      u: w.u,
      v: new Vector3(0, 1, 0),
      normal: w.normal,
      pu: r(-w.half, w.half),
      pv: r(1.2, H - 0.3),
      heading: r(0, Math.PI * 2),
      pause: r(0, 2),
      halfU: w.half,
      minV: 1.1,
      maxV: H - 0.25,
    });
  }
  const { body, eyes } = spiderGeometry();
  const count = hangers.length + crawlers.length;
  const bodies = new InstancedMesh(body, new MeshStandardMaterial({ color: 0x15110d, roughness: 0.6 }), count);
  const eyeMesh = new InstancedMesh(eyes, new MeshBasicMaterial({ color: 0xff2a2a }), count);
  bodies.frustumCulled = false;
  eyeMesh.frustumCulled = false;
  hall.add(bodies, eyeMesh);
  const threadPos = new Float32Array(hangers.length * 6);
  const threadGeo = new BufferGeometry();
  threadGeo.setAttribute('position', new BufferAttribute(threadPos, 3));
  const threads = new LineSegments(threadGeo, new LineBasicMaterial({ color: 0x9a9a92, transparent: true, opacity: 0.35 }));
  threads.frustumCulled = false;
  hall.add(threads);
  const o = new Object3D();
  const top = new Vector3();
  const up = new Vector3(0, 1, 0);
  const scales = Array.from({ length: count }, () => r(0.7, 1.5));
  return {
    update(dt, time, calm) {
      const k = calm ? 0.35 : 1;
      chandelier.updateMatrixWorld();
      hangers.forEach((h, i) => {
        top.copy(h.anchor);
        if (h.onChandelier) top.applyMatrix4(chandelier.matrixWorld);
        // Down slowly, a pause at the bottom, then up again; the eyes turn as the thread twists.
        const s = Math.sin(time * h.speed * k + h.phase);
        const len = 0.05 + h.drop * Math.max(0, s * 0.6 + 0.4);
        o.position.copy(top).setY(top.y - len);
        o.quaternion.setFromAxisAngle(up, time * h.spin * k * 0.4);
        o.rotateX(Math.PI / 2); // head down, back to the side
        o.scale.setScalar(scales[i] ?? 1);
        o.updateMatrix();
        bodies.setMatrixAt(i, o.matrix);
        eyeMesh.setMatrixAt(i, o.matrix);
        threadPos.set([top.x, top.y, top.z, o.position.x, o.position.y + 0.03, o.position.z], i * 6);
      });
      crawlers.forEach((c, j) => {
        const i = hangers.length + j;
        if (c.pause > 0) c.pause -= dt * k;
        else {
          // A quick run, then a stop; sometimes a sharp turn.
          const sp = 0.35 * k;
          c.pu += Math.cos(c.heading) * sp * dt;
          c.pv += Math.sin(c.heading) * sp * dt;
          c.heading += (rng.next() - 0.5) * 3 * dt;
          if (rng.next() < 0.4 * dt) c.pause = r(0.4, 2.5);
          if (rng.next() < 0.15 * dt) c.heading += r(-2, 2);
          if (Math.abs(c.pu) > c.halfU || c.pv < c.minV || c.pv > c.maxV) {
            c.heading += Math.PI;
            c.pu = Math.max(-c.halfU, Math.min(c.halfU, c.pu));
            c.pv = Math.max(c.minV, Math.min(c.maxV, c.pv));
          }
        }
        o.position.copy(c.origin).addScaledVector(c.u, c.pu).setY(c.pv);
        o.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), c.normal);
        // In the wall's plane the body points where it runs.
        const face = c.u.clone().multiplyScalar(Math.cos(c.heading)).add(c.v.clone().multiplyScalar(Math.sin(c.heading)));
        const localZ = new Vector3(0, 0, 1).applyQuaternion(o.quaternion);
        const ang = Math.atan2(new Vector3().crossVectors(localZ, face).dot(c.normal), localZ.dot(face));
        o.rotateY(ang);
        o.scale.setScalar(scales[i] ?? 1);
        o.updateMatrix();
        bodies.setMatrixAt(i, o.matrix);
        eyeMesh.setMatrixAt(i, o.matrix);
      });
      bodies.instanceMatrix.needsUpdate = true;
      eyeMesh.instanceMatrix.needsUpdate = true;
      (threadGeo.attributes.position as BufferAttribute).needsUpdate = true;
    },
  };
}
