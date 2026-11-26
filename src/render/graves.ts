import {
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  type Texture,
} from 'three';
/**
 * v43 (owner): the graveyard reads as a Malay kampung graveyard, not a field of boxes. Our own
 * procedural shapes, guided by the owner's reference photo for the mood only (nothing copied):
 *   - each grave has a pair of batu nisan (a taller one at the head, a lower one at the feet), thick and
 *     upright with notched shoulders and a pointed top, worn blank (no writing, no symbols: respect rules);
 *   - a low mossy stone kerb (kepuk) round each grave, dry leaves inside;
 *   - an old wooden sign by the lane, "TANAH PERKUBURAN" (plain words, the name of the place);
 *   - one empty grave: a dark hole, earth thrown to one side, its head nisan fallen. No body, no shroud;
 *   - the bones of a cat and of a dog by the fence, half in the leaves. No human remains, no gore.
 * Everything stays outside the walkable lane (|x| <= 2), so the walk and the collision are unchanged.
 */
type Rand = (min: number, max: number) => number;

/** A batu nisan in profile: square base, notched shoulders, a pointed top (metres; extruded 0.12 m thick). */
function nisanGeometry(): ExtrudeGeometry {
  const s = new Shape();
  const pts: Array<[number, number]> = [
    [0.17, 0],
    [0.17, 0.48],
    [0.12, 0.54],
    [0.15, 0.6],
    [0.1, 0.7],
    [0.04, 0.78],
    [0, 0.86],
  ];
  s.moveTo(-0.17, 0);
  for (const [x, y] of pts) s.lineTo(x, y);
  for (const [x, y] of [...pts].reverse().slice(1)) s.lineTo(-x, y);
  s.lineTo(-0.17, 0);
  const g = new ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 1 });
  g.translate(0, 0, -0.06);
  return g;
}

/** Weathered grey stone with green moss and black streaks, drawn once. */
function mossTexture(rand: Rand): Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (!g) throw new Error('no 2d context');
  g.fillStyle = '#6d726c';
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 260; i++) {
    const v = Math.floor(rand(70, 130));
    g.fillStyle = `rgba(${v},${v + 4},${v},${rand(0.15, 0.4)})`;
    g.fillRect(rand(0, 128), rand(0, 128), rand(1, 4), rand(1, 4));
  }
  for (let i = 0; i < 22; i++) {
    g.fillStyle = `rgba(${Math.floor(rand(40, 70))},${Math.floor(rand(80, 110))},${Math.floor(rand(35, 55))},${rand(0.35, 0.7)})`;
    g.beginPath();
    g.ellipse(rand(0, 128), rand(64, 128), rand(6, 22), rand(4, 12), 0, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 10; i++) {
    g.fillStyle = `rgba(10,10,10,${rand(0.15, 0.35)})`;
    g.fillRect(rand(0, 128), 0, rand(1, 3), rand(30, 110));
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

function signTexture(): Texture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const g = c.getContext('2d');
  if (!g) throw new Error('no 2d context');
  g.fillStyle = '#3a2c1e';
  g.fillRect(0, 0, 512, 128);
  for (let y = 0; y < 128; y += 3) {
    g.fillStyle = `rgba(0,0,0,${0.1 + ((y * 7) % 11) / 60})`;
    g.fillRect(0, y, 512, 1);
  }
  g.fillStyle = 'rgba(214,205,180,0.78)';
  g.font = 'bold 52px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('TANAH PERKUBURAN', 256, 66);
  // Flaking paint: bits of the letters are gone.
  g.fillStyle = '#3a2c1e';
  for (let i = 0; i < 70; i++) g.fillRect((i * 97) % 512, 30 + ((i * 53) % 70), 3 + (i % 5), 2 + (i % 3));
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Bones: a skull, a spine, ribs and legs, lying on its side in the leaves. `size` 1 is a cat, about 1.6 a dog. */
function skeleton(size: number, bone: MeshStandardMaterial): Group {
  const s = new Group();
  const skull = new Mesh(new SphereGeometry(0.055 * size, 8, 6), bone);
  skull.scale.set(1.3, 0.8, 0.9);
  skull.position.set(0.2 * size, 0.035 * size, 0);
  s.add(skull);
  // Dark eye sockets, so the skull reads as a skull in the beam.
  const hollow = new MeshBasicMaterial({ color: 0x050505 });
  for (const z of [-0.022, 0.022]) {
    const eye = new Mesh(new SphereGeometry(0.016 * size, 6, 4), hollow);
    eye.position.set(0.245 * size, 0.05 * size, z * size);
    s.add(eye);
  }
  const jaw = new Mesh(new BoxGeometry(0.07 * size, 0.012 * size, 0.04 * size), bone);
  jaw.position.set(0.27 * size, 0.012 * size, 0);
  s.add(jaw);
  for (let i = 0; i < 9; i++) {
    const v = new Mesh(new SphereGeometry(0.016 * size, 5, 4), bone);
    v.position.set((0.13 - i * 0.04) * size, 0.016 * size, Math.sin(i * 0.7) * 0.01 * size);
    s.add(v);
  }
  for (let i = 0; i < 6; i++) {
    const rib = new Mesh(new TorusGeometry(0.05 * size, 0.008 * size, 4, 10, Math.PI * 0.9), bone);
    rib.position.set((0.09 - i * 0.03) * size, 0.01 * size, 0);
    rib.rotation.set(Math.PI / 2, 0, Math.PI / 2 + 0.2);
    s.add(rib);
  }
  for (const [x, a] of [
    [0.06, 0.5],
    [0.02, -0.4],
    [-0.2, 0.7],
    [-0.24, -0.3],
  ] as const) {
    const leg = new Mesh(new CylinderGeometry(0.006 * size, 0.006 * size, 0.14 * size, 4), bone);
    leg.position.set(x * size + Math.sin(a) * 0.05 * size, 0.006 * size, 0.05 * size * Math.sign(a));
    leg.rotation.set(Math.PI / 2, 0, a);
    s.add(leg);
  }
  const tail = new Mesh(new CylinderGeometry(0.004 * size, 0.003 * size, 0.18 * size, 4), bone);
  tail.position.set(-0.32 * size, 0.005 * size, 0.03 * size);
  tail.rotation.set(0, 0.4, Math.PI / 2);
  s.add(tail);
  return s;
}

/** Adds the graves, the sign, the empty grave and the bones to `group`. `rand` is the scene's seeded generator. */
export function addGraves(group: Group, rand: Rand): void {
  const stone = new MeshStandardMaterial({ color: 0xb4b8b0, roughness: 1, map: mossTexture(rand) });
  const kerbMat = new MeshStandardMaterial({ color: 0x8e968a, roughness: 1, map: stone.map });
  const leafMat = new MeshStandardMaterial({ color: 0x3a2a18, roughness: 1, side: DoubleSide });
  const dummy = new Object3D();
  const graves: Array<{ x: number; z: number; yaw: number; tilt: number; h: number }> = [];
  // Rows on both sides of the lane from the gate to the start, the head towards the lane's far side.
  for (let i = 0; i < 44; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = 4.5 + (i / 44) * 39 + rand(-0.5, 0.5);
    const x = side * (3.0 + rand(0, 11));
    graves.push({ x, z, yaw: rand(-0.12, 0.12), tilt: rand(-0.1, 0.1), h: rand(1.15, 1.55) });
  }
  const nisan = new InstancedMesh(nisanGeometry(), stone, graves.length * 2);
  const kerb = new InstancedMesh(new BoxGeometry(1, 1, 1), kerbMat, graves.length * 4);
  const leaves = new InstancedMesh(new PlaneGeometry(0.09, 0.05), leafMat, graves.length * 10);
  const LEN = 1.9;
  const WID = 0.75;
  graves.forEach((g, i) => {
    const out = Math.sign(g.x); // the grave lies across the slope, head away from the lane
    const along = (d: number) => ({ x: g.x + out * Math.cos(g.yaw) * d, z: g.z + Math.sin(g.yaw) * d });
    // Head nisan (taller) and foot nisan (lower), facing the lane.
    for (const [k, d, scale] of [
      [0, LEN / 2 - 0.12, g.h],
      [1, -(LEN / 2 - 0.12), g.h * 0.72],
    ] as const) {
      const p = along(d);
      dummy.position.set(p.x, -0.02, p.z);
      dummy.rotation.set(g.tilt * (k === 0 ? 1 : 0.6), Math.PI / 2 + g.yaw, rand(-0.08, 0.08));
      dummy.scale.set(1, scale, 1);
      dummy.updateMatrix();
      nisan.setMatrixAt(i * 2 + k, dummy.matrix);
    }
    // The kerb: four low bars round the grave.
    const bars: Array<[number, number, number, number]> = [
      [0, WID / 2, LEN, 0.08],
      [0, -WID / 2, LEN, 0.08],
      [LEN / 2, 0, 0.08, WID],
      [-LEN / 2, 0, 0.08, WID],
    ];
    bars.forEach(([a, b, l, w], k) => {
      const p = along(a);
      dummy.position.set(p.x - Math.sin(g.yaw) * b * out, 0.06, p.z + Math.cos(g.yaw) * b);
      dummy.rotation.set(0, -g.yaw * out, rand(-0.03, 0.03));
      dummy.scale.set(l, 0.14 + rand(-0.03, 0.03), w);
      dummy.updateMatrix();
      kerb.setMatrixAt(i * 4 + k, dummy.matrix);
    });
    for (let k = 0; k < 10; k++) {
      const p = along(rand(-LEN / 2 + 0.1, LEN / 2 - 0.1));
      dummy.position.set(p.x + rand(-WID / 2.4, WID / 2.4), 0.02, p.z + rand(-WID / 2.4, WID / 2.4));
      dummy.rotation.set(-Math.PI / 2, 0, rand(0, Math.PI));
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      leaves.setMatrixAt(i * 10 + k, dummy.matrix);
    }
  });
  for (const m of [nisan, kerb, leaves]) {
    m.instanceMatrix.needsUpdate = true;
    group.add(m);
  }
  // Fallen kemboja flowers on some graves.
  const petal = new MeshBasicMaterial({ color: new Color(0xeef0f6).multiplyScalar(0.55), side: DoubleSide });
  const flowers = new InstancedMesh(new PlaneGeometry(0.06, 0.06), petal, 40);
  for (let k = 0; k < 40; k++) {
    const g = graves[k % graves.length];
    if (!g) continue;
    dummy.position.set(g.x + rand(-0.6, 0.6), 0.025, g.z + rand(-0.25, 0.25));
    dummy.rotation.set(-Math.PI / 2, 0, rand(0, Math.PI));
    dummy.updateMatrix();
    flowers.setMatrixAt(k, dummy.matrix);
  }
  group.add(flowers);

  // ----- the sign by the start of the lane, leaning, behind the right fence -----
  const sign = new Group();
  const wood = new MeshStandardMaterial({ color: 0x2c2218, roughness: 1 });
  for (const px of [-0.7, 0.7]) {
    const post = new Mesh(new BoxGeometry(0.08, 1.6, 0.08), wood);
    post.position.set(px, 0.8, 0);
    sign.add(post);
  }
  const board = new Mesh(new BoxGeometry(1.7, 0.42, 0.04), [wood, wood, wood, wood, new MeshStandardMaterial({ map: signTexture(), roughness: 1 }), wood]);
  board.position.set(0, 1.35, 0.03);
  board.rotation.z = -0.05;
  sign.add(board);
  sign.position.set(2.7, 0, 40.5);
  sign.rotation.set(0, -0.55, 0.06);
  group.add(sign);

  // ----- one empty grave: a dark hole, earth thrown aside, its head nisan fallen -----
  const hole = new Group();
  const pit = new Mesh(new PlaneGeometry(0.75, 1.75), new MeshBasicMaterial({ color: 0x020202 }));
  pit.rotation.x = -Math.PI / 2;
  pit.position.y = 0.03;
  hole.add(pit);
  const rim = new MeshStandardMaterial({ color: 0x2a2018, roughness: 1 });
  for (const [x, z, w, d] of [
    [0, 0.92, 0.95, 0.12],
    [0, -0.92, 0.95, 0.12],
    [0.42, 0, 0.1, 1.9],
    [-0.42, 0, 0.1, 1.9],
  ] as const) {
    const lip = new Mesh(new BoxGeometry(w, 0.06, d), rim);
    lip.position.set(x, 0.03, z);
    hole.add(lip);
  }
  const heap = new Mesh(new SphereGeometry(0.6, 9, 6), rim);
  heap.scale.set(0.8, 0.35, 1.5);
  heap.position.set(-0.95, 0.05, 0.1);
  hole.add(heap);
  const fallen = new Mesh(nisanGeometry(), stone);
  fallen.rotation.set(-Math.PI / 2 + 0.15, 0, 0.4);
  fallen.position.set(0.5, 0.08, 1.15);
  hole.add(fallen);
  const foot = new Mesh(nisanGeometry(), stone);
  foot.scale.set(1, 0.72, 1);
  foot.rotation.set(0.25, 0, -0.1);
  foot.position.set(0, 0, -0.95);
  hole.add(foot);
  hole.position.set(-4.3, 0, 19.5);
  hole.rotation.y = 0.2;
  group.add(hole);

  // ----- bones by the fence: a cat near the start, a dog further on -----
  const bone = new MeshStandardMaterial({ color: 0x6e695d, roughness: 1 });
  const cat = skeleton(1.5, bone);
  cat.position.set(1.65, 0, 33);
  cat.rotation.y = 0.8;
  group.add(cat);
  const dog = skeleton(2.3, bone);
  dog.position.set(-1.6, 0, 14.5);
  dog.rotation.y = -2.2;
  group.add(dog);
}
