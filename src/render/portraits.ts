import { CanvasTexture, SRGBColorSpace, type Texture } from 'three';
import { createRng, type Rng } from '../game/rng';
/**
 * The hall's portraits (v28, owner's order: realistic, vicious, really frightening, our own art).
 * Each is painted in code on a canvas, seeded, with no image from anyone else. They are dark old oil
 * paintings of the house's ghosts, lit from the upper left like a candle-lit sitting:
 *   0 pontianak: dead-white face, long black hair, black eyes, blood at the mouth, a white robe
 *   1 jiangshi: blue-grey Qing-era corpse with a round hat, open mouth with long fangs (no talisman)
 *   2 toyol: whole body crouching in a torn rag; green, bald, pointed ears, yellow eyes, jagged teeth (v29)
 *   3 a woman's face looking through a curtain of very long hair
 *   4 the old master of the house: grey dead skin, white eyes, a grin far too wide
 */
const W = 512;
const H = 680;

interface Look {
  skin: [number, number, number];
  bg: string;
  /** Old varnish and dark corners; lower for the darker paintings so they still read under the flashlight. */
  varnish: number;
  vignette: number;
}
const LOOKS: Look[] = [
  { skin: [214, 214, 206], bg: '#1a2230', varnish: 0.22, vignette: 0.85 },
  { skin: [150, 168, 182], bg: '#141c22', varnish: 0.22, vignette: 0.85 },
  { skin: [104, 156, 78], bg: '#2a2c1c', varnish: 0.12, vignette: 0.6 },
  { skin: [226, 222, 208], bg: '#2c343c', varnish: 0.06, vignette: 0.4 },
  { skin: [206, 198, 180], bg: '#4a3a26', varnish: 0.06, vignette: 0.4 },
];

const rgb = (c: [number, number, number], k = 1, a = 1) =>
  `rgba(${Math.round(c[0] * k)},${Math.round(c[1] * k)},${Math.round(c[2] * k)},${a})`;

function grain(g: CanvasRenderingContext2D, r: Rng, n: number, alpha: number): void {
  for (let i = 0; i < n; i++) {
    const v = r.next() < 0.5 ? 0 : 255;
    g.fillStyle = `rgba(${v},${v},${v},${(r.next() * alpha).toFixed(3)})`;
    g.fillRect(r.next() * W, r.next() * H, 1 + r.next() * 1.5, 1 + r.next() * 1.5);
  }
}

/** Skin: the shape filled, then pores, blotches, light from the upper left and shadow on the right. */
function skin(g: CanvasRenderingContext2D, r: Rng, path: () => void, c: [number, number, number], cx: number, cy: number, rad: number): void {
  g.save();
  path();
  g.clip();
  const base = g.createRadialGradient(cx - rad * 0.35, cy - rad * 0.4, rad * 0.1, cx, cy, rad * 1.25);
  base.addColorStop(0, rgb(c, 1.12));
  base.addColorStop(0.55, rgb(c, 0.85));
  base.addColorStop(1, rgb(c, 0.28));
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) {
    const x = cx + (r.next() - 0.5) * rad * 2;
    const y = cy + (r.next() - 0.5) * rad * 2.4;
    const s = 8 + r.next() * 30;
    const b = g.createRadialGradient(x, y, 0, x, y, s);
    b.addColorStop(0, rgb(c, r.next() < 0.5 ? 0.7 : 1.15, 0.18));
    b.addColorStop(1, rgb(c, 1, 0));
    g.fillStyle = b;
    g.fillRect(x - s, y - s, s * 2, s * 2);
  }
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = `rgba(0,0,0,${(r.next() * 0.12).toFixed(3)})`;
    g.fillRect(cx + (r.next() - 0.5) * rad * 2.4, cy + (r.next() - 0.5) * rad * 2.8, 1, 1);
  }
  const side = g.createLinearGradient(cx - rad, 0, cx + rad, 0);
  side.addColorStop(0, 'rgba(0,0,0,0)');
  side.addColorStop(0.6, 'rgba(0,0,0,0.15)');
  side.addColorStop(1, 'rgba(0,0,0,0.75)');
  g.fillStyle = side;
  g.fillRect(0, 0, W, H);
  g.restore();
}

/** Thin branching veins under the skin. */
function veins(g: CanvasRenderingContext2D, r: Rng, x: number, y: number, n: number, colour: string): void {
  g.strokeStyle = colour;
  for (let i = 0; i < n; i++) {
    let px = x + (r.next() - 0.5) * 40;
    let py = y + (r.next() - 0.5) * 40;
    let a = r.next() * Math.PI * 2;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(px, py);
    for (let k = 0; k < 9; k++) {
      a += (r.next() - 0.5) * 0.9;
      px += Math.cos(a) * 9;
      py += Math.sin(a) * 9;
      g.lineTo(px, py);
      g.lineWidth = Math.max(0.4, g.lineWidth * 0.85);
    }
    g.stroke();
  }
}

/** Sunken sockets with an eye in each; `iris` null means all black, 'white' means a dead white eye. */
function eyes(g: CanvasRenderingContext2D, r: Rng, cx: number, y: number, gap: number, size: number, iris: string | null | 'white', angry: boolean): void {
  for (const s of [-1, 1]) {
    const x = cx + s * gap;
    const sock = g.createRadialGradient(x, y, size * 0.3, x, y, size * 2.1);
    sock.addColorStop(0, 'rgba(10,4,4,0.95)');
    sock.addColorStop(0.5, 'rgba(25,12,14,0.6)');
    sock.addColorStop(1, 'rgba(25,12,14,0)');
    g.fillStyle = sock;
    g.beginPath();
    g.ellipse(x, y, size * 2.1, size * 1.6, 0, 0, Math.PI * 2);
    g.fill();
    if (iris === null) {
      g.fillStyle = '#000';
      g.beginPath();
      g.ellipse(x, y, size, size * 0.8, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.5)';
      g.fillRect(x - size * 0.35, y - size * 0.35, 2, 2);
      continue;
    }
    g.save();
    g.beginPath();
    g.ellipse(x, y, size, size * 0.62, s * (angry ? -0.25 : 0), 0, Math.PI * 2);
    g.clip();
    const ball = g.createRadialGradient(x - size * 0.3, y - size * 0.2, 1, x, y, size);
    ball.addColorStop(0, iris === 'white' ? '#f0eee4' : '#efe6c8');
    ball.addColorStop(1, iris === 'white' ? '#9a968a' : '#a86a52');
    g.fillStyle = ball;
    g.fillRect(x - size, y - size, size * 2, size * 2);
    g.strokeStyle = 'rgba(170,20,20,0.75)';
    for (let i = 0; i < 9; i++) {
      g.lineWidth = 0.8;
      g.beginPath();
      const a = r.next() * Math.PI * 2;
      g.moveTo(x + Math.cos(a) * size, y + Math.sin(a) * size);
      g.quadraticCurveTo(x + Math.cos(a + 0.4) * size * 0.6, y + Math.sin(a + 0.4) * size * 0.6, x + Math.cos(a) * size * 0.35, y + Math.sin(a) * size * 0.35);
      g.stroke();
    }
    if (iris !== 'white') {
      const ir = g.createRadialGradient(x, y, 0, x, y, size * 0.48);
      ir.addColorStop(0, '#000');
      ir.addColorStop(0.35, iris);
      ir.addColorStop(1, 'rgba(0,0,0,0.9)');
      g.fillStyle = ir;
      g.beginPath();
      g.arc(x + s * size * 0.08, y, size * 0.48, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.beginPath();
    g.arc(x - size * 0.25, y - size * 0.18, size * 0.09, 0, Math.PI * 2);
    g.fill();
    g.restore();
    // Heavy lid shadow; a brow pressed down when angry.
    g.fillStyle = 'rgba(0,0,0,0.5)';
    g.beginPath();
    g.ellipse(x, y - size * 0.55, size * 1.15, size * 0.35, s * (angry ? -0.35 : 0), 0, Math.PI * 2);
    g.fill();
  }
}

/** An open mouth with teeth. `fangs` makes two long canines; `jagged` makes every tooth a sharp shard. */
function mouth(g: CanvasRenderingContext2D, r: Rng, x: number, y: number, w: number, h: number, fangs: boolean, jagged: boolean, lip: string): void {
  g.fillStyle = lip;
  g.beginPath();
  g.ellipse(x, y, w * 1.12, h * 1.18, 0, 0, Math.PI * 2);
  g.fill();
  const inside = g.createRadialGradient(x, y + h * 0.2, 1, x, y, w);
  inside.addColorStop(0, '#000');
  inside.addColorStop(1, '#3a0a0c');
  g.fillStyle = inside;
  g.beginPath();
  g.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  g.fill();
  g.save();
  g.beginPath();
  g.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  g.clip();
  g.fillStyle = '#7a2228'; // gums
  g.fillRect(x - w, y - h, w * 2, h * 0.32);
  g.fillRect(x - w, y + h * 0.68, w * 2, h * 0.32);
  const n = jagged ? 11 : 8;
  for (const top of [true, false]) {
    for (let i = 0; i < n; i++) {
      const tx = x - w + ((i + 0.5) / n) * w * 2;
      const edge = Math.sqrt(Math.max(0, 1 - ((tx - x) / w) ** 2));
      const gy = top ? y - h * edge * 0.75 : y + h * edge * 0.75;
      const canine = fangs && (i === 1 || i === n - 2);
      let len = (jagged ? 0.35 + r.next() * 0.4 : 0.28) * h * (canine ? 2.6 : 1);
      if (!top && canine) len *= 0.7;
      const tw = (w * 2) / n * (jagged ? 0.5 : 0.46);
      const tooth = g.createLinearGradient(tx, gy, tx, gy + (top ? len : -len));
      tooth.addColorStop(0, '#8a7a5a');
      tooth.addColorStop(0.5, '#e2d8b8');
      tooth.addColorStop(1, '#f4ecd4');
      g.fillStyle = tooth;
      g.beginPath();
      g.moveTo(tx - tw, gy);
      if (jagged || canine) g.lineTo(tx + (r.next() - 0.5) * tw * 0.6, gy + (top ? len : -len));
      else {
        g.lineTo(tx - tw * 0.8, gy + (top ? len : -len));
        g.lineTo(tx + tw * 0.8, gy + (top ? len : -len));
      }
      g.lineTo(tx + tw, gy);
      g.closePath();
      g.fill();
    }
  }
  g.restore();
  // Spit strands across the mouth.
  g.strokeStyle = 'rgba(220,210,190,0.35)';
  g.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const sx = x - w * 0.6 + r.next() * w * 1.2;
    g.beginPath();
    g.moveTo(sx, y - h * 0.6);
    g.quadraticCurveTo(sx + 4, y, sx - 2, y + h * 0.6);
    g.stroke();
  }
}

/** Long hair as many strands: thick black curtains with a few pale highlights. */
function hair(g: CanvasRenderingContext2D, r: Rng, x0: number, x1: number, top: number, bottom: number, n: number, sway: number): void {
  for (let i = 0; i < n; i++) {
    const x = x0 + r.next() * (x1 - x0);
    const len = bottom - top - r.next() * 80;
    const light = r.next() < 0.08;
    g.strokeStyle = light ? 'rgba(90,96,104,0.45)' : `rgba(${4 + r.next() * 10},${4 + r.next() * 8},${6 + r.next() * 8},${0.5 + r.next() * 0.5})`;
    g.lineWidth = 0.6 + r.next() * 1.8;
    g.beginPath();
    g.moveTo(x, top + r.next() * 20);
    g.bezierCurveTo(x + sway * (r.next() - 0.3) * 30, top + len * 0.3, x - sway * r.next() * 30, top + len * 0.7, x + (r.next() - 0.5) * 30, top + len);
    g.stroke();
  }
}

function blood(g: CanvasRenderingContext2D, r: Rng, x: number, y: number, len: number): void {
  for (let i = 0; i < 3; i++) {
    const bx = x + (r.next() - 0.5) * 14;
    const l = len * (0.4 + r.next() * 0.6);
    const d = g.createLinearGradient(0, y, 0, y + l);
    d.addColorStop(0, 'rgba(110,8,10,0.95)');
    d.addColorStop(1, 'rgba(60,4,6,0.6)');
    g.fillStyle = d;
    g.beginPath();
    g.moveTo(bx - 3, y);
    g.lineTo(bx + 3, y);
    g.lineTo(bx + 2, y + l);
    g.arc(bx, y + l, 3.5, 0, Math.PI);
    g.closePath();
    g.fill();
  }
}

function headPath(g: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, chin = 1): () => void {
  return () => {
    g.beginPath();
    g.moveTo(cx, cy - ry);
    g.bezierCurveTo(cx + rx * 1.1, cy - ry, cx + rx * 1.05, cy + ry * 0.4, cx + rx * 0.45 * chin, cy + ry);
    g.quadraticCurveTo(cx, cy + ry * 1.12, cx - rx * 0.45 * chin, cy + ry);
    g.bezierCurveTo(cx - rx * 1.05, cy + ry * 0.4, cx - rx * 1.1, cy - ry, cx, cy - ry);
    g.closePath();
  };
}

function nose(g: CanvasRenderingContext2D, x: number, y: number, s: number, c: [number, number, number]): void {
  g.fillStyle = rgb(c, 0.45, 0.6);
  g.beginPath();
  g.ellipse(x + s * 0.35, y - s * 0.2, s * 0.25, s * 0.9, 0.1, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(0,0,0,0.85)';
  for (const sd of [-1, 1]) {
    g.beginPath();
    g.ellipse(x + sd * s * 0.32, y + s * 0.55, s * 0.18, s * 0.11, sd * 0.4, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = rgb(c, 1.2, 0.35);
  g.beginPath();
  g.ellipse(x - s * 0.1, y - s * 0.3, s * 0.1, s * 0.5, 0, 0, Math.PI * 2);
  g.fill();
}

function robe(g: CanvasRenderingContext2D, r: Rng, cx: number, neckY: number, colour: string, folds: string): void {
  g.fillStyle = colour;
  g.beginPath();
  g.moveTo(cx - 250, H);
  g.quadraticCurveTo(cx - 210, neckY + 70, cx - 50, neckY);
  g.lineTo(cx + 50, neckY);
  g.quadraticCurveTo(cx + 210, neckY + 70, cx + 250, H);
  g.closePath();
  g.fill();
  g.strokeStyle = folds;
  for (let i = 0; i < 14; i++) {
    const x = cx - 200 + r.next() * 400;
    g.lineWidth = 2 + r.next() * 6;
    g.beginPath();
    g.moveTo(x, neckY + 60 + r.next() * 60);
    g.quadraticCurveTo(x + (r.next() - 0.5) * 50, neckY + 200, x + (r.next() - 0.5) * 30, H);
    g.stroke();
  }
}

function poly(g: CanvasRenderingContext2D, pts: Array<[number, number]>): () => void {
  return () => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  };
}

/** A limb from (x0,y0) to (x1,y1), w0 wide at the start and w1 at the end. */
function limb(x0: number, y0: number, x1: number, y1: number, w0: number, w1: number): Array<[number, number]> {
  const a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2;
  const cx = Math.cos(a);
  const sy = Math.sin(a);
  return [[x0 + cx * w0, y0 + sy * w0], [x1 + cx * w1, y1 + sy * w1], [x1 - cx * w1, y1 - sy * w1], [x0 - cx * w0, y0 - sy * w0]];
}

/** Long curved claws from a point, bone-yellow. */
function claws(g: CanvasRenderingContext2D, x: number, y: number, dir: number, n: number, len: number): void {
  g.strokeStyle = '#cfc49a';
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const dx = (i - (n - 1) / 2) * 9;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x + dx, y);
    g.quadraticCurveTo(x + dx + dir * 6, y + len * 0.7, x + dx - dir * 4, y + len);
    g.stroke();
  }
}

/** Torn, filthy cloth: a jagged hem, folds, holes and stains, close to the background so it melts into it. */
function rag(g: CanvasRenderingContext2D, r: Rng, pts: Array<[number, number]>, hemY: number, x0: number, x1: number): void {
  const shape: Array<[number, number]> = [...pts];
  for (let x = x1; x >= x0; x -= 9 + r.next() * 10) shape.push([x, hemY + r.next() * 46 - (r.next() < 0.2 ? 30 : 0)]);
  g.save();
  poly(g, shape)();
  g.clip();
  const cl = g.createLinearGradient(0, pts[0]?.[1] ?? 0, 0, hemY + 40);
  cl.addColorStop(0, '#4a4430');
  cl.addColorStop(1, '#1c1a12');
  g.fillStyle = cl;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 18; i++) {
    const x = x0 + r.next() * (x1 - x0);
    g.strokeStyle = `rgba(0,0,0,${0.2 + r.next() * 0.3})`;
    g.lineWidth = 2 + r.next() * 5;
    g.beginPath();
    g.moveTo(x, (pts[0]?.[1] ?? 0) + r.next() * 30);
    g.quadraticCurveTo(x + (r.next() - 0.5) * 30, hemY - 40, x + (r.next() - 0.5) * 20, hemY + 40);
    g.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const x = x0 + r.next() * (x1 - x0);
    const y = (pts[0]?.[1] ?? 0) + r.next() * (hemY - (pts[0]?.[1] ?? 0));
    const s = 10 + r.next() * 26;
    const st = g.createRadialGradient(x, y, 0, x, y, s);
    st.addColorStop(0, r.next() < 0.3 ? 'rgba(70,20,10,0.45)' : 'rgba(10,8,4,0.5)');
    st.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = st;
    g.fillRect(x - s, y - s, s * 2, s * 2);
  }
  g.restore();
  // Moth holes show the dark behind.
  g.fillStyle = 'rgba(6,6,4,0.9)';
  for (let i = 0; i < 7; i++) {
    g.beginPath();
    g.ellipse(x0 + r.next() * (x1 - x0), (pts[0]?.[1] ?? 0) + 20 + r.next() * (hemY - (pts[0]?.[1] ?? 0) - 20), 3 + r.next() * 8, 2 + r.next() * 6, r.next() * 3, 0, Math.PI * 2);
    g.fill();
  }
  // Loose threads hang from the hem.
  g.strokeStyle = 'rgba(60,54,38,0.8)';
  g.lineWidth = 1;
  for (let i = 0; i < 14; i++) {
    const x = x0 + r.next() * (x1 - x0);
    g.beginPath();
    g.moveTo(x, hemY + 10);
    g.lineTo(x + (r.next() - 0.5) * 8, hemY + 40 + r.next() * 40);
    g.stroke();
  }
}

/**
 * The toyol, whole body, crouching on its heels in the dark: gaunt and wiry (ribs, knobbly joints, long
 * arms and claws; deliberately not a baby's body), wrapped in a torn filthy rag that melts into the
 * background. Green, bald, pointed ears, yellow eyes, jagged teeth (owner's decision, v28).
 */
function toyol(g: CanvasRenderingContext2D, r: Rng, c: [number, number, number], cx: number): void {
  const floor = g.createRadialGradient(cx, 640, 10, cx, 640, 260);
  floor.addColorStop(0, 'rgba(0,0,0,0.75)');
  floor.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = floor;
  g.fillRect(0, 380, W, H - 380);
  // Hunched torso with ribs.
  skin(g, r, () => {
    g.beginPath();
    g.moveTo(cx - 92, 318);
    g.quadraticCurveTo(cx - 82, 440, cx - 50, 505);
    g.lineTo(cx + 50, 505);
    g.quadraticCurveTo(cx + 82, 440, cx + 92, 318);
    g.quadraticCurveTo(cx, 280, cx - 92, 318);
    g.closePath();
  }, c, cx - 20, 400, 120);
  g.strokeStyle = 'rgba(15,30,8,0.55)';
  g.lineWidth = 2.5;
  for (let i = 0; i < 5; i++) {
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(cx + s * 8, 360 + i * 22);
      g.quadraticCurveTo(cx + s * 50, 352 + i * 22, cx + s * (72 - i * 3), 372 + i * 24);
      g.stroke();
    }
  }
  // Crouched legs: knees up high beside the chest, feet flat with long toes.
  for (const s of [-1, 1]) {
    skin(g, r, poly(g, limb(cx + s * 45, 490, cx + s * 150, 372, 34, 24)), c, cx + s * 100, 430, 90);
    skin(g, r, poly(g, limb(cx + s * 150, 372, cx + s * 142, 600, 24, 15)), c, cx + s * 146, 480, 110);
    g.fillStyle = rgb(c, 0.9);
    g.beginPath();
    g.arc(cx + s * 150, 372, 25, 0, Math.PI * 2); // knobbly knee
    g.fill();
    skin(g, r, poly(g, [[cx + s * 125, 590], [cx + s * 162, 590], [cx + s * 182, 630], [cx + s * 108, 632]]), c, cx + s * 145, 610, 50);
    claws(g, cx + s * 145, 628, s, 4, 20);
  }
  // Waist rag between the knees.
  rag(g, r, [[cx - 70, 470], [cx + 70, 470]], 565, cx - 80, cx + 80);
  // Long thin arms hanging over the knees, claws dangling between them.
  for (const s of [-1, 1]) {
    skin(g, r, poly(g, limb(cx + s * 88, 325, cx + s * 175, 440, 20, 14)), c, cx + s * 130, 380, 80);
    skin(g, r, poly(g, limb(cx + s * 175, 440, cx + s * 70, 540, 14, 10)), c, cx + s * 120, 490, 80);
    g.fillStyle = rgb(c, 0.7);
    g.beginPath();
    g.ellipse(cx + s * 64, 548, 17, 13, 0, 0, Math.PI * 2);
    g.fill();
    claws(g, cx + s * 64, 556, -s, 4, 34);
  }
  // A rag over one shoulder like a torn shawl.
  rag(g, r, [[cx - 105, 305], [cx - 20, 292], [cx + 50, 330]], 400, cx - 110, cx + 50);
  // Ears, then the bald head with its wrinkled scalp.
  const cy = 215;
  for (const s of [-1, 1]) {
    skin(g, r, poly(g, [[cx + s * 64, cy - 10], [cx + s * 160, cy - 90], [cx + s * 70, cy + 40]]), c, cx + s * 100, cy - 30, 70);
  }
  skin(g, r, headPath(g, cx, cy, 82, 98, 0.85), c, cx, cy - 8, 105);
  for (let i = 0; i < 5; i++) {
    g.strokeStyle = 'rgba(20,40,10,0.45)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(cx - 10 + i * 5, cy - 56 - i * 3, 26 + i * 4, Math.PI * 1.15, Math.PI * 1.6);
    g.stroke();
  }
  veins(g, r, cx + 40, cy - 40, 4, 'rgba(20,50,20,0.5)');
  eyes(g, r, cx, cy - 10, 33, 17, '#d0a818', true);
  nose(g, cx, cy + 26, 13, c);
  mouth(g, r, cx, cy + 66, 42, 25, false, true, 'rgba(40,60,20,0.95)');
  // The edges sink into the background murk.
  const murk = g.createRadialGradient(cx, 400, 150, cx, 400, 340);
  murk.addColorStop(0, 'rgba(42,44,28,0)');
  murk.addColorStop(1, 'rgba(30,32,20,0.7)');
  g.fillStyle = murk;
  g.fillRect(0, 0, W, H);
}

function paint(kind: number, g: CanvasRenderingContext2D, r: Rng): void {
  const look = LOOKS[kind % LOOKS.length] as Look;
  const c = look.skin;
  const cx = W / 2;
  const cy = 260;
  if (kind === 0) {
    // Pontianak.
    hair(g, r, cx - 170, cx + 170, 90, H, 700, 1);
    robe(g, r, cx, 380, '#bdb8ac', 'rgba(60,58,52,0.35)');
    skin(g, r, headPath(g, cx, cy, 92, 128), c, cx, cy, 130);
    veins(g, r, cx + 50, cy - 70, 5, 'rgba(60,70,100,0.4)');
    eyes(g, r, cx, cy - 20, 38, 19, null, true);
    nose(g, cx, cy + 34, 16, c);
    mouth(g, r, cx, cy + 86, 34, 16, true, false, 'rgba(60,20,24,0.9)');
    blood(g, r, cx - 20, cy + 100, 90);
    blood(g, r, cx + 24, cy + 100, 60);
    hair(g, r, cx - 110, cx - 40, 120, H, 160, 0.4); // strands fall over the face
    hair(g, r, cx + 50, cx + 120, 120, H, 140, 0.4);
  } else if (kind === 1) {
    // Jiangshi: Qing robe with a high collar and a round hat, no talisman.
    robe(g, r, cx, 400, '#121620', 'rgba(50,70,110,0.35)');
    g.fillStyle = '#1e3a66';
    g.fillRect(cx - 60, 380, 120, 50);
    for (let i = 0; i < 18; i++) {
      g.fillStyle = i % 2 ? '#5a2a18' : '#2a4a3a';
      g.beginPath();
      g.arc(cx - 120 + i * 14, 470 + Math.sin(i / 3) * 40, 7, 0, Math.PI * 2);
      g.fill();
    }
    skin(g, r, headPath(g, cx, cy + 10, 98, 130, 1.1), c, cx, cy, 135);
    veins(g, r, cx - 50, cy + 60, 7, 'rgba(30,40,60,0.55)');
    veins(g, r, cx + 40, cy - 50, 5, 'rgba(30,40,60,0.55)');
    eyes(g, r, cx, cy - 8, 40, 18, '#2a2a2a', true);
    nose(g, cx, cy + 40, 17, c);
    mouth(g, r, cx, cy + 100, 46, 32, true, false, 'rgba(40,24,40,0.9)');
    g.fillStyle = '#0a0a0e';
    g.beginPath();
    g.ellipse(cx, cy - 120, 150, 38, 0, 0, Math.PI * 2);
    g.fill();
    g.fillRect(cx - 100, cy - 220, 200, 100);
    g.fillStyle = '#7a1414';
    g.beginPath();
    g.arc(cx, cy - 226, 16, 0, Math.PI * 2);
    g.fill();
  } else if (kind === 2) {
    toyol(g, r, c, cx);
  } else if (kind === 3) {
    // A face through a curtain of very long hair.
    hair(g, r, cx - 200, cx + 200, 40, H, 520, 0.6);
    skin(g, r, headPath(g, cx + 6, cy - 10, 70, 100), c, cx, cy - 10, 110);
    eyes(g, r, cx + 6, cy - 30, 28, 14, 'white', false);
    nose(g, cx + 6, cy + 14, 12, c);
    g.strokeStyle = 'rgba(30,10,10,0.9)';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(cx - 28, cy + 52);
    g.quadraticCurveTo(cx + 6, cy + 70, cx + 44, cy + 48);
    g.stroke();
    hair(g, r, cx - 90, cx - 40, 60, H, 110, 0.3);
    hair(g, r, cx + 50, cx + 100, 60, H, 110, 0.3);
    hair(g, r, cx - 30, cx + 40, 90, cy - 40, 18, 0.2);
  } else {
    // The old master: grey dead skin, white eyes, a grin too wide.
    robe(g, r, cx, 400, '#120d09', 'rgba(70,50,30,0.3)');
    g.fillStyle = '#c8c0a8';
    g.beginPath();
    g.moveTo(cx - 40, 400);
    g.lineTo(cx, 470);
    g.lineTo(cx + 40, 400);
    g.fill();
    skin(g, r, headPath(g, cx, cy, 100, 140, 0.9), c, cx, cy, 145);
    for (let i = 0; i < 8; i++) {
      g.strokeStyle = 'rgba(40,30,20,0.4)';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(cx - 70, cy - 90 + i * 6);
      g.quadraticCurveTo(cx, cy - 98 + i * 6, cx + 70, cy - 90 + i * 6);
      g.stroke();
    }
    eyes(g, r, cx, cy - 20, 42, 18, 'white', false);
    nose(g, cx, cy + 34, 18, c);
    mouth(g, r, cx, cy + 92, 72, 18, false, false, 'rgba(50,30,24,0.9)');
    g.fillStyle = '#d8d4cc';
    g.beginPath();
    g.ellipse(cx, cy - 145, 105, 30, 0, Math.PI, 0);
    g.fill();
  }
}

/** A realistic frightening portrait (see the file comment for `kind`). */
export function portraitTexture(kind: number): Texture {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  if (!g) throw new Error('2D canvas not available');
  const r = createRng(9100 + kind * 31);
  const look = LOOKS[kind % LOOKS.length] as Look;
  const bg = g.createRadialGradient(W * 0.4, H * 0.35, 20, W / 2, H / 2, H * 0.75);
  bg.addColorStop(0, look.bg);
  bg.addColorStop(1, '#020202');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  paint(kind % LOOKS.length, g, r);
  // Old varnish, craquelure, dark corners, mould.
  g.fillStyle = `rgba(60,40,10,${look.varnish})`;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(0,0,0,0.3)';
  g.lineWidth = 0.6;
  for (let i = 0; i < 260; i++) {
    const x = r.next() * W;
    const y = r.next() * H;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (r.next() - 0.5) * 26, y + (r.next() - 0.5) * 26);
    g.stroke();
  }
  const vig = g.createRadialGradient(W / 2, H * 0.42, H * 0.25, W / 2, H / 2, H * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, `rgba(0,0,0,${look.vignette})`);
  g.fillStyle = vig;
  g.fillRect(0, 0, W, H);
  grain(g, r, 9000, 0.1);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
