import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TorusGeometry,
  type Texture,
} from 'three';
/**
 * v43 (owner, from his reference photos): an abandoned 1950s saloon, rotting in the yard under a sagging
 * zinc lean-to. Our own procedural model (nothing copied): a rounded body extruded from a side profile
 * with real wheel arches, a separate cabin (pillars, roof, glass) so you can look into the dark inside,
 * faded two-tone paint eaten by rust, cracked and broken glass, flat tyres, one wheel gone and that corner
 * on bricks, a drooping bumper, a chrome grille gone brown, one headlight smashed, seats and a steering
 * wheel in the dark. Red eyes of critters blink on the back seat.
 * Local frame: x from the front bumper (0) to the back (4.32), y up, z across (the +z side faces the path).
 */
type Rand = (min: number, max: number) => number;
const LENGTH = 4.32;
const HALF = 0.81;
const FRONT_WHEEL = 0.82;
const REAR_WHEEL = 3.42;
const ARCH = 0.42;

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) throw new Error('no 2d context');
  return [c, g];
}
function tex(c: HTMLCanvasElement, rx = 1, ry = 1): Texture {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}
/** An irregular blob, for rust and peeled paint. */
function blob(g: CanvasRenderingContext2D, x: number, y: number, r: number, rand: Rand): void {
  g.beginPath();
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * rand(0.55, 1.25);
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr * 0.7;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.closePath();
}
/** One patch of rust: blistered paint at the edge, flaking brown rust, dark pitted core, specks. */
function rustPatch(g: CanvasRenderingContext2D, x: number, y: number, r: number, rand: Rand): void {
  g.fillStyle = 'rgba(62,50,36,0.4)';
  blob(g, x, y, r * 1.2, rand);
  g.fill();
  g.fillStyle = 'rgba(98,50,24,0.9)';
  blob(g, x, y, r, rand);
  g.fill();
  g.fillStyle = 'rgba(52,26,12,0.85)';
  blob(g, x + rand(-r, r) * 0.2, y + rand(-r, r) * 0.2, r * 0.55, rand);
  g.fill();
  for (let i = 0; i < r * 1.2; i++) {
    g.fillStyle = rand(0, 1) < 0.5 ? 'rgba(138,70,30,0.75)' : 'rgba(28,14,8,0.8)';
    g.fillRect(x + rand(-r, r), y + rand(-r, r) * 0.7, rand(1, 3), rand(1, 3));
  }
}
/** A soft round stain that fades out at its edge: mould, moss, faded paint, a haze of surface rust. */
function stain(g: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a: number): void {
  const grd = g.createRadialGradient(x, y, 0, x, y, r);
  grd.addColorStop(0, `rgba(${rgb},${a})`);
  grd.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grd;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}
/** A streak washed down by the rain from (x, y), fading out: black mould, or rust bleeding down. */
function streak(g: CanvasRenderingContext2D, x: number, y: number, w: number, len: number, rgb: string, a: number): void {
  const grd = g.createLinearGradient(0, y, 0, y + len);
  grd.addColorStop(0, `rgba(${rgb},${a})`);
  grd.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grd;
  g.fillRect(x, y, w, len);
}
/**
 * The side panels: dull two-tone paint (cream above the waist, teal below) faded unevenly, mud and green
 * algae low down, black mould streaks under the windows, door seams, and rust the way it really grows on
 * an old car: a ragged band eating up from the sills, rings round the wheel arches, holes rusted through,
 * brown bleeding down from the trim. 1 texture width = the car's length.
 */
function sidePaint(rand: Rand): Texture {
  const W = 1024;
  const H = 384; // covers y 0 to 1.5 m
  const [c, g] = canvas(W, H);
  const yPx = (y: number) => H - (y / 1.5) * H;
  const xPx = (x: number) => (x / LENGTH) * W;
  const SILL = 0.3;
  const RUST = 'rgba(92,46,22,0.92)';
  g.fillStyle = '#485c5b';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#857d69';
  g.fillRect(0, 0, W, yPx(0.74));
  g.fillStyle = 'rgba(58,52,42,0.9)'; // a dark waist line between the two colours
  g.fillRect(0, yPx(0.76), W, 5);
  // Uneven fading: wide soft patches, darker and lighter, so no panel is one flat colour.
  for (let i = 0; i < 46; i++) {
    const dark = rand(0, 1) < 0.6;
    stain(g, rand(0, W), rand(0, H), rand(40, 150), dark ? '26,22,16' : '196,186,156', dark ? rand(0.1, 0.3) : rand(0.04, 0.12));
  }
  for (let i = 0; i < 2600; i++) {
    const v = rand(0, 1);
    g.fillStyle = v < 0.5 ? `rgba(20,18,14,${rand(0.05, 0.2)})` : `rgba(230,222,200,${rand(0.03, 0.1)})`;
    g.fillRect(rand(0, W), rand(0, H), rand(1, 4), rand(1, 3));
  }
  // Grime and dried mud: darker towards the bottom.
  const grd = g.createLinearGradient(0, yPx(0.9), 0, H);
  grd.addColorStop(0, 'rgba(20,16,10,0)');
  grd.addColorStop(1, 'rgba(20,16,10,0.7)');
  g.fillStyle = grd;
  g.fillRect(0, 0, W, H);
  // Green algae and moss low down, where the rain splashes up.
  for (let i = 0; i < 34; i++) stain(g, rand(0, W), yPx(rand(SILL, 0.62)), rand(18, 60), '48,62,28', rand(0.25, 0.5));
  // Black mould streaks under the windows and the chrome strip.
  for (let i = 0; i < 110; i++) streak(g, rand(0, W), yPx(rand(0.78, 0.95)), rand(1.5, 5), rand(25, 150), '16,18,12', rand(0.15, 0.45));
  // Door seams, and handles that bleed rust.
  for (const x of [1.5, 2.62, 3.5]) {
    g.fillStyle = 'rgba(16,14,10,0.85)';
    g.fillRect(xPx(x), yPx(0.92), 3, yPx(0.32) - yPx(0.92));
  }
  for (const x of [2.35, 3.25]) {
    g.fillStyle = 'rgba(96,78,58,0.9)';
    g.fillRect(xPx(x), yPx(0.83), 26, 6);
    streak(g, xPx(x) + rand(3, 20), yPx(0.83) + 6, rand(2, 4), rand(30, 80), '92,46,20', 0.6);
  }
  // Rust eating up from the sills: a band whose top edge wanders along the whole car.
  g.beginPath();
  g.moveTo(0, H);
  let h = rand(0.06, 0.16);
  for (let x = 0; x <= LENGTH + 1e-6; x += 0.025) {
    h = Math.min(0.24, Math.max(0.03, h + rand(-0.03, 0.03)));
    g.lineTo(xPx(x), yPx(SILL + h));
  }
  g.lineTo(W, H);
  g.closePath();
  g.fillStyle = RUST;
  g.fill();
  // Rings of rust round the wheel arches, ragged on the outside.
  for (const wx of [FRONT_WHEEL, REAR_WHEEL]) {
    g.beginPath();
    let extra = rand(0.05, 0.12);
    for (let i = 0; i <= 36; i++) {
      const a = (i / 36) * Math.PI;
      extra = Math.min(0.17, Math.max(0.03, extra + rand(-0.03, 0.03)));
      const px = xPx(wx + Math.cos(a) * (ARCH + extra));
      const py = yPx(SILL + Math.sin(a) * (ARCH + extra));
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    for (let i = 36; i >= 0; i--) {
      const a = (i / 36) * Math.PI;
      g.lineTo(xPx(wx + Math.cos(a) * (ARCH - 0.03)), yPx(SILL + Math.sin(a) * (ARCH - 0.03)));
    }
    g.closePath();
    g.fillStyle = RUST;
    g.fill();
    for (let k = 0; k < 8; k++) {
      const a = rand(0.1, Math.PI - 0.1);
      rustPatch(g, xPx(wx + Math.cos(a) * (ARCH + 0.07)), yPx(SILL + Math.sin(a) * (ARCH + 0.07)), rand(8, 20), rand);
    }
  }
  // Pitting along the band, and holes rusted right through at the bottoms of the doors.
  for (let k = 0; k < 30; k++) rustPatch(g, rand(0, W), yPx(rand(SILL, SILL + 0.14)), rand(8, 22), rand);
  for (const [x, y, r] of [
    [1.32, 0.37, 18],
    [2.1, 0.35, 12],
    [3.0, 0.38, 22],
    [3.95, 0.42, 14],
  ] as const) {
    g.fillStyle = 'rgba(50,24,12,0.95)';
    blob(g, xPx(x), yPx(y), r * 1.35, rand);
    g.fill();
    g.fillStyle = 'rgba(6,5,4,0.98)';
    blob(g, xPx(x), yPx(y), r, rand);
    g.fill();
  }
  // Rust bleeding down from under the trim, and a few spots higher up.
  for (let i = 0; i < 30; i++) streak(g, rand(0, W), yPx(rand(0.72, 0.9)), rand(1.5, 4), rand(20, 90), '96,48,22', rand(0.3, 0.6));
  for (let k = 0; k < 7; k++) rustPatch(g, rand(0, W), yPx(rand(0.5, 1.0)), rand(5, 14), rand);
  return tex(c, 1 / LENGTH, 1 / 1.5);
}
/**
 * The tops (bonnet, boot, roof, pillars): the sun has worn the paint through to wide hazes of surface
 * rust and grey primer; black mould and green algae where leaves rot; leaf stains.
 */
function topPaint(rand: Rand): Texture {
  const [c, g] = canvas(512, 512);
  g.fillStyle = '#7f7764';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9; i++) stain(g, rand(0, 512), rand(0, 512), rand(70, 190), '104,54,24', rand(0.35, 0.6));
  for (let i = 0; i < 6; i++) stain(g, rand(0, 512), rand(0, 512), rand(40, 110), '92,90,84', rand(0.2, 0.4));
  for (let i = 0; i < 40; i++) {
    const dark = rand(0, 1) < 0.6;
    stain(g, rand(0, 512), rand(0, 512), rand(20, 90), dark ? '26,22,16' : '196,186,156', dark ? rand(0.1, 0.3) : rand(0.04, 0.1));
  }
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = rand(0, 1) < 0.6 ? `rgba(20,18,14,${rand(0.05, 0.22)})` : `rgba(235,228,205,${rand(0.03, 0.1)})`;
    g.fillRect(rand(0, 512), rand(0, 512), rand(1, 5), rand(1, 4));
  }
  for (let i = 0; i < 26; i++) stain(g, rand(0, 512), rand(0, 512), rand(10, 40), rand(0, 1) < 0.5 ? '18,20,14' : '46,60,26', rand(0.3, 0.55));
  for (let k = 0; k < 12; k++) rustPatch(g, rand(0, 512), rand(0, 512), rand(6, 26), rand);
  for (let k = 0; k < 30; k++) {
    g.fillStyle = `rgba(40,36,20,${rand(0.2, 0.5)})`;
    blob(g, rand(0, 512), rand(0, 512), rand(4, 14), rand);
    g.fill();
  }
  return tex(c, 0.45, 0.45);
}
/** Glass: grimy, cracked like a spider's web; `hole` punches a shattered hole in it. */
function glassTexture(rand: Rand, hole: boolean): Texture {
  const [c, g] = canvas(256, 256);
  g.fillStyle = 'rgba(120,138,146,0.32)';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) {
    g.fillStyle = `rgba(40,36,28,${rand(0.05, 0.25)})`;
    g.fillRect(rand(0, 256), rand(0, 256), rand(1, 6), rand(1, 6));
  }
  const cx = rand(70, 190);
  const cy = rand(70, 190);
  g.strokeStyle = 'rgba(225,235,240,0.75)';
  g.lineWidth = 1.2;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + rand(-0.15, 0.15);
    let x = cx;
    let y = cy;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 6; k++) {
      x += Math.cos(a + rand(-0.3, 0.3)) * rand(12, 30);
      y += Math.sin(a + rand(-0.3, 0.3)) * rand(12, 30);
      g.lineTo(x, y);
    }
    g.stroke();
  }
  for (let ring = 1; ring < 5; ring++) {
    g.beginPath();
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r = ring * rand(14, 22);
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.stroke();
  }
  if (hole) {
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    g.beginPath();
    for (let i = 0; i <= 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const r = rand(26, 70);
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.fill();
    g.globalCompositeOperation = 'source-over';
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}
/** Rusted zinc: grey galvanised sheet with brown streaks running down the corrugations and holes. */
export function zincTexture(rand: Rand): Texture {
  const [c, g] = canvas(256, 256);
  g.fillStyle = '#5d5c58';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) {
    const x = rand(0, 256);
    g.fillStyle = `rgba(${Math.floor(rand(90, 130))},${Math.floor(rand(40, 60))},${Math.floor(rand(18, 30))},${rand(0.25, 0.7)})`;
    g.fillRect(x, rand(-20, 200), rand(2, 10), rand(40, 200));
  }
  for (let k = 0; k < 10; k++) rustPatch(g, rand(0, 256), rand(0, 256), rand(6, 22), rand);
  for (let k = 0; k < 6; k++) {
    g.fillStyle = 'rgba(4,4,4,0.95)';
    blob(g, rand(0, 256), rand(0, 256), rand(2, 6), rand);
    g.fill();
  }
  return tex(c, 1, 1);
}
/** A corrugated sheet, `w` across the ridges and `h` along them, lying in the XY plane. */
export function corrugatedSheet(w: number, h: number): BufferGeometry {
  const geo = new PlaneGeometry(w, h, Math.max(8, Math.round(w / 0.019)), 2);
  const p = geo.attributes.position;
  if (p) {
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.018 * Math.sin((p.getX(i) / 0.076) * Math.PI * 2));
    p.needsUpdate = true;
  }
  geo.computeVertexNormals();
  return geo;
}

export interface OldCar {
  readonly group: Group;
  /** Small critter eyes on the back seat, and the larger pair that looks out once. */
  readonly critterEyes: readonly Sprite[];
  readonly bigEyes: Sprite;
}

export function createOldCar(rand: Rand, eyeTexture: Texture): OldCar {
  const car = new Group();
  const body = new Group();
  // Flat tyres and one wheel gone: the car sits low, leaning towards the missing rear wheel.
  body.rotation.set(0.035, 0, -0.025);
  car.add(body);
  const paint = new MeshStandardMaterial({ map: sidePaint(rand), roughness: 0.86, metalness: 0.1 });
  const tops = new MeshStandardMaterial({ map: topPaint(rand), roughness: 0.9, metalness: 0.08 });
  const chrome = new MeshStandardMaterial({ color: 0x5a4636, roughness: 0.55, metalness: 0.6 });
  const rubber = new MeshStandardMaterial({ color: 0x141312, roughness: 0.95 });
  const steel = new MeshStandardMaterial({ color: 0x3a2618, roughness: 0.85, metalness: 0.4 });
  const dark = new MeshBasicMaterial({ color: 0x030303 });
  const seatMat = new MeshStandardMaterial({ color: 0x2a1d16, roughness: 1 });

  // ----- the lower body: a side profile with wheel arches, extruded across the car and rounded -----
  const s = new Shape();
  s.moveTo(0, 0.34);
  s.lineTo(0, 0.58);
  s.quadraticCurveTo(0.02, 0.76, 0.22, 0.8);
  s.lineTo(1.0, 0.86);
  s.quadraticCurveTo(1.35, 0.88, 1.5, 0.92);
  s.lineTo(3.5, 0.94);
  s.quadraticCurveTo(3.66, 0.93, 3.8, 0.9);
  s.lineTo(4.1, 0.86);
  s.quadraticCurveTo(LENGTH - 0.02, 0.84, LENGTH, 0.62);
  s.lineTo(LENGTH, 0.36);
  s.lineTo(REAR_WHEEL + ARCH, 0.3);
  s.absarc(REAR_WHEEL, 0.3, ARCH, 0, Math.PI, false);
  s.lineTo(FRONT_WHEEL + ARCH, 0.3);
  s.absarc(FRONT_WHEEL, 0.3, ARCH, 0, Math.PI, false);
  s.lineTo(0, 0.34);
  const lower = new ExtrudeGeometry(s, { depth: HALF * 2, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 4, curveSegments: 14 });
  lower.translate(0, 0, -HALF);
  body.add(new Mesh(lower, [paint, tops]));
  // The dark inside, seen through the windows: floor, seats, the dashboard, the steering wheel.
  const floor = new Mesh(new PlaneGeometry(2.0, HALF * 1.8), seatMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(2.5, 0.995, 0);
  body.add(floor);
  for (const [x, lean] of [
    [2.5, 0.18],
    [3.28, 0.22],
  ] as const) {
    const back = new Mesh(new BoxGeometry(0.12, 0.36, HALF * 1.7), seatMat);
    back.position.set(x, 1.15, 0);
    back.rotation.z = -lean;
    body.add(back);
  }
  const dash = new Mesh(new BoxGeometry(0.16, 0.12, HALF * 1.75), dark);
  dash.position.set(1.62, 1.04, 0);
  body.add(dash);
  const wheel = new Mesh(new TorusGeometry(0.17, 0.016, 6, 20), rubber);
  wheel.position.set(1.86, 1.1, -0.38); // right-hand drive, as in Malaysia
  wheel.rotation.set(0, Math.PI / 2, 0.45);
  body.add(wheel);
  // A torn seat cover hanging out over the door sill.
  const rag = new Mesh(new PlaneGeometry(0.4, 0.25), new MeshStandardMaterial({ color: 0x3a2a20, roughness: 1, side: DoubleSide }));
  rag.position.set(2.9, 0.98, HALF + 0.02);
  rag.rotation.set(0.3, 0, 0.2);
  body.add(rag);

  // ----- the cabin: pillars, roof, chrome strip -----
  const beam = (x0: number, y0: number, x1: number, y1: number, z: number, t = 0.06) => {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const m = new Mesh(new BoxGeometry(len, t, t), tops);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z);
    m.rotation.z = Math.atan2(y1 - y0, x1 - x0);
    body.add(m);
  };
  const ZC = HALF - 0.06; // the cabin is a little narrower than the body
  for (const z of [-ZC, ZC]) {
    beam(1.52, 0.95, 1.98, 1.41, z); // A pillar
    beam(2.62, 0.95, 2.62, 1.43, z, 0.07); // B pillar
    const cp = new Shape();
    cp.moveTo(2.96, 1.44);
    cp.lineTo(3.14, 1.43);
    cp.lineTo(3.56, 0.95);
    cp.lineTo(3.24, 0.95);
    cp.lineTo(2.96, 1.44);
    const cpGeo = new ExtrudeGeometry(cp, { depth: 0.05, bevelEnabled: false });
    cpGeo.translate(0, 0, -0.025);
    const cMesh = new Mesh(cpGeo, tops);
    cMesh.position.z = z;
    body.add(cMesh);
    const strip = new Mesh(new BoxGeometry(2.1, 0.025, 0.02), chrome);
    strip.position.set(2.5, 0.955, z + Math.sign(z) * 0.07);
    body.add(strip);
  }
  const roofShape = new Shape();
  roofShape.moveTo(1.95, 1.39);
  roofShape.quadraticCurveTo(2.05, 1.46, 2.25, 1.47);
  roofShape.lineTo(2.9, 1.47);
  roofShape.quadraticCurveTo(3.1, 1.46, 3.16, 1.41);
  roofShape.lineTo(3.1, 1.42);
  roofShape.lineTo(2.05, 1.42);
  roofShape.lineTo(1.95, 1.39);
  const roof = new ExtrudeGeometry(roofShape, { depth: ZC * 2, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 3 });
  roof.translate(0, 0, -ZC);
  body.add(new Mesh(roof, tops));

  // ----- glass: a cracked windscreen, a shattered rear window, one side window gone -----
  const pane = (geo: BufferGeometry, t: Texture) => new Mesh(geo, new MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.15, metalness: 0.3, side: DoubleSide }));
  const slope = (x0: number, y0: number, x1: number, y1: number, t: Texture) => {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const holder = new Group();
    holder.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
    holder.rotation.z = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2;
    const m = pane(new PlaneGeometry(ZC * 2, len), t);
    m.rotation.y = Math.PI / 2;
    holder.add(m);
    body.add(holder);
  };
  slope(1.53, 0.95, 1.98, 1.4, glassTexture(rand, false));
  slope(3.55, 0.96, 3.15, 1.4, glassTexture(rand, true));
  const sideWin = (pts: Array<[number, number]>, z: number, t: Texture) => {
    const sh = new Shape();
    pts.forEach(([x, y], i) => (i === 0 ? sh.moveTo(x, y) : sh.lineTo(x, y)));
    const geo = new ShapeGeometry(sh);
    // ShapeGeometry's UVs are in metres; squeeze them into the texture.
    const uv = geo.attributes.uv;
    if (uv) {
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - 1.5) / 1.2, (uv.getY(i) - 0.9) / 0.6);
      uv.needsUpdate = true;
    }
    const m = pane(geo, t);
    m.position.z = z;
    body.add(m);
  };
  const front: Array<[number, number]> = [
    [1.58, 0.96],
    [1.97, 1.38],
    [2.59, 1.4],
    [2.59, 0.96],
  ];
  const rear: Array<[number, number]> = [
    [2.66, 0.96],
    [2.66, 1.41],
    [2.97, 1.42],
    [3.23, 0.96],
  ];
  sideWin(front, -ZC, glassTexture(rand, false));
  sideWin(rear, -ZC, glassTexture(rand, true));
  sideWin(rear, ZC, glassTexture(rand, false)); // the front window on the path side is gone

  // ----- the front: a brown chrome grille, round headlights (one smashed), a drooping bumper -----
  const grille = new Group();
  grille.position.set(-0.04, 0.5, 0);
  const frame = new Mesh(new TorusGeometry(0.24, 0.025, 6, 20), chrome);
  frame.rotation.y = Math.PI / 2;
  frame.scale.set(1, 0.6, 1.5);
  grille.add(frame);
  for (let k = -5; k <= 5; k++) {
    const bar = new Mesh(new BoxGeometry(0.02, 0.24, 0.018), chrome);
    bar.position.set(0, 0, k * 0.055);
    if (k !== 2) grille.add(bar); // one bar is missing
  }
  const behind = new Mesh(new PlaneGeometry(0.66, 0.26), dark);
  behind.rotation.y = -Math.PI / 2;
  behind.position.x = 0.015;
  grille.add(behind);
  body.add(grille);
  for (const [z, broken] of [
    [0.58, true],
    [-0.58, false],
  ] as const) {
    const bezel = new Mesh(new TorusGeometry(0.1, 0.022, 6, 18), chrome);
    bezel.position.set(0.02, 0.68, z);
    bezel.rotation.y = Math.PI / 2;
    body.add(bezel);
    const lens = new Mesh(
      new SphereGeometry(0.095, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      broken ? dark : new MeshStandardMaterial({ color: 0x40453f, roughness: 0.25, metalness: 0.4 }),
    );
    lens.position.set(0.02, 0.68, z);
    lens.rotation.z = Math.PI / 2;
    lens.scale.set(1, broken ? 0.15 : 0.5, 1);
    body.add(lens);
  }
  const bumperF = new Mesh(new CylinderGeometry(0.055, 0.055, HALF * 2.1, 10), chrome);
  bumperF.rotation.set(Math.PI / 2, 0, 0.1); // one end has dropped
  bumperF.position.set(-0.08, 0.34, 0);
  bumperF.rotation.x = Math.PI / 2 + 0.12;
  body.add(bumperF);
  const bumperR = new Mesh(new CylinderGeometry(0.05, 0.05, HALF * 2.05, 10), chrome);
  bumperR.rotation.x = Math.PI / 2;
  bumperR.position.set(LENGTH + 0.08, 0.38, 0);
  body.add(bumperR);
  for (const z of [-0.62, 0.62]) {
    const tail = new Mesh(new BoxGeometry(0.03, 0.14, 0.09), new MeshStandardMaterial({ color: 0x3a0806, roughness: 0.4 }));
    tail.position.set(LENGTH + 0.04, 0.66, z);
    body.add(tail);
  }
  const plate = new Mesh(new BoxGeometry(0.02, 0.12, 0.42), steel);
  plate.position.set(LENGTH + 0.06, 0.5, 0);
  body.add(plate);

  // ----- wheels: flat, rusted steel rims; the rear one on the path side is gone, bricks instead -----
  for (const [x, z] of [
    [FRONT_WHEEL, HALF],
    [FRONT_WHEEL, -HALF],
    [REAR_WHEEL, -HALF],
    [REAR_WHEEL, HALF],
  ] as const) {
    const missing = x === REAR_WHEEL && z > 0;
    if (missing) {
      for (let k = 0; k < 3; k++) {
        const brick = new Mesh(new BoxGeometry(0.23, 0.09, 0.11), new MeshStandardMaterial({ color: 0x5a2c1e, roughness: 1 }));
        brick.position.set(x + rand(-0.03, 0.03), 0.045 + k * 0.09, z - 0.15);
        brick.rotation.y = rand(-0.2, 0.2);
        car.add(brick);
      }
      const hub = new Mesh(new CylinderGeometry(0.08, 0.08, 0.1, 10), steel);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(x, 0.3, z - 0.02);
      body.add(hub);
      continue;
    }
    const w = new Group();
    w.position.set(x, 0.29, z);
    const tyre = new Mesh(new TorusGeometry(0.27, 0.105, 10, 26), rubber);
    tyre.scale.set(1, 0.84, 1.15); // flat
    w.add(tyre);
    const rim = new Mesh(new CylinderGeometry(0.19, 0.19, 0.14, 18), steel);
    rim.rotation.x = Math.PI / 2;
    w.add(rim);
    const cap = new Mesh(new SphereGeometry(0.08, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), chrome);
    cap.rotation.x = (z > 0 ? 1 : -1) * (Math.PI / 2);
    cap.position.z = (z > 0 ? 1 : -1) * 0.07;
    w.add(cap);
    w.rotation.set(0, rand(-0.12, 0.12), 0);
    car.add(w);
  }
  // Dead leaves on the bonnet, the roof and the boot.
  const leafMat = new MeshStandardMaterial({ color: 0x3a2a18, roughness: 1, side: DoubleSide });
  for (let i = 0; i < 26; i++) {
    const leaf = new Mesh(new PlaneGeometry(0.09, 0.05), leafMat);
    const onRoof = i % 3 === 0;
    const x = onRoof ? rand(2.1, 3.0) : rand(0, 1) < 0.6 ? rand(0.3, 1.4) : rand(3.7, 4.1);
    leaf.position.set(x, onRoof ? 1.52 : x < 2 ? 0.9 : 0.94, rand(-0.65, 0.65));
    leaf.rotation.set(-Math.PI / 2, 0, rand(0, Math.PI));
    body.add(leaf);
  }

  // ----- critters on the back seat: small red eyes; and the larger pair, once -----
  const eyeMat = () => new SpriteMaterial({ map: eyeTexture, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, fog: false });
  const critterEyes: Sprite[] = [];
  for (let i = 0; i < 5; i++) {
    const e = new Sprite(eyeMat());
    e.scale.set(0.16, 0.08, 1);
    e.position.set(rand(2.7, 3.4), rand(1.02, 1.22), rand(-0.55, 0.55));
    e.renderOrder = 5;
    body.add(e);
    critterEyes.push(e);
  }
  const bigEyes = new Sprite(eyeMat());
  bigEyes.scale.set(0.42, 0.21, 1);
  bigEyes.position.set(3.05, 1.22, 0.25);
  bigEyes.renderOrder = 5;
  body.add(bigEyes);

  // Centre the car on its group.
  for (const child of [body, ...car.children.filter((c) => c !== body)]) child.position.x -= LENGTH / 2;
  return { group: car, critterEyes, bigEyes };
}
