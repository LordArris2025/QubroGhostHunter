import { CylinderGeometry, Group, Mesh, MeshStandardMaterial, SphereGeometry } from 'three';
import type { Vec3 } from '../game/pontianak';
/**
 * v34: the handful of sweets set down for the toyol (G): a few twist-wrapped sweets on the boards,
 * in faded paper colours, seen only in the flashlight. They vanish once the toyol has eaten them.
 */
export interface SweetsView {
  readonly group: Group;
  update(at: Vec3 | null): void;
}
const WRAPS = [0xb8463a, 0xd8b04a, 0x5a8a9a, 0xc0c4b0, 0x8a4a7a];
export function createSweets(): SweetsView {
  const group = new Group();
  group.visible = false;
  const candy = new SphereGeometry(0.03, 10, 8);
  const twist = new CylinderGeometry(0.004, 0.02, 0.03, 6);
  for (let i = 0; i < 7; i++) {
    const mat = new MeshStandardMaterial({ color: WRAPS[i % WRAPS.length], roughness: 0.35, metalness: 0.1 });
    const s = new Group();
    const body = new Mesh(candy, mat);
    body.scale.set(1.4, 1, 1);
    s.add(body);
    for (const side of [-1, 1]) {
      const t = new Mesh(twist, mat);
      t.rotation.z = (side * Math.PI) / 2;
      t.position.x = side * 0.055;
      s.add(t);
    }
    const a = i * 2.4;
    const r = i === 0 ? 0 : 0.06 + 0.02 * (i % 3);
    s.position.set(Math.cos(a) * r, 0.03 + (i === 0 ? 0.03 : 0), Math.sin(a) * r);
    s.rotation.y = a * 1.7;
    group.add(s);
  }
  return {
    group,
    update(at) {
      group.visible = !!at;
      if (at) group.position.set(at.x, 0, at.z);
    },
  };
}
