import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';
import { createRng, type Rng } from '../game/rng';
/**
 * Seeded canvas textures for the hall (phase 2): peeling damask wallpaper with damp stains, old
 * floorboards, a cracked plaster ceiling, dusty dust-sheets, creepy portraits, the notebook cover
 * and cobwebs. Nothing is loaded from a file, and every texture looks the same on every run.
 */
function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) throw new Error('2D canvas not available');
  return [c, g];
}
function finish(c: HTMLCanvasElement, repeat = false): Texture {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
function speckle(g: CanvasRenderingContext2D, r: Rng, w: number, h: number, n: number, alpha: number): void {
  for (let i = 0; i < n; i++) {
    const v = r.next() < 0.5 ? 0 : 255;
    g.fillStyle = `rgba(${v},${v},${v},${(r.next() * alpha).toFixed(3)})`;
    g.fillRect(r.next() * w, r.next() * h, 1 + r.next() * 2, 1 + r.next() * 2);
  }
}
function stain(g: CanvasRenderingContext2D, r: Rng, x: number, y: number, size: number, colour: string): void {
  const grd = g.createRadialGradient(x, y, 0, x, y, size);
  grd.addColorStop(0, colour);
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.beginPath();
  g.ellipse(x, y, size, size * (0.6 + r.next() * 0.8), r.next() * 3, 0, Math.PI * 2);
  g.fill();
}

/** Dark green damask wallpaper, peeling in strips, with damp running down from the ceiling. */
export function wallpaperTexture(): Texture {
  const W = 512;
  const H = 1024;
  const [c, g] = canvas(W, H);
  const r = createRng(4101);
  g.fillStyle = '#3a4434';
  g.fillRect(0, 0, W, H);
  // Damask: a repeating pale motif in rows.
  g.strokeStyle = 'rgba(150,160,120,0.22)';
  g.fillStyle = 'rgba(140,150,110,0.12)';
  g.lineWidth = 3;
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 3; col++) {
      const x = col * 170 + (row % 2) * 85 + 42;
      const y = row * 118 + 50;
      g.beginPath();
      g.moveTo(x, y - 46);
      g.bezierCurveTo(x + 40, y - 20, x + 40, y + 20, x, y + 46);
      g.bezierCurveTo(x - 40, y + 20, x - 40, y - 20, x, y - 46);
      g.fill();
      g.stroke();
      g.beginPath();
      g.arc(x, y, 10, 0, Math.PI * 2);
      g.stroke();
    }
  }
  // Vertical seams between the paper strips.
  for (let x = 0; x < W; x += 128) {
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.fillRect(x, 0, 2, H);
  }
  // Damp: brown water runs from the top, and stains.
  for (let i = 0; i < 9; i++) {
    const x = r.next() * W;
    const len = 200 + r.next() * 600;
    const grd = g.createLinearGradient(0, 0, 0, len);
    grd.addColorStop(0, 'rgba(60,40,15,0.55)');
    grd.addColorStop(1, 'rgba(60,40,15,0)');
    g.fillStyle = grd;
    g.fillRect(x, 0, 10 + r.next() * 40, len);
  }
  for (let i = 0; i < 14; i++) stain(g, r, r.next() * W, r.next() * H, 30 + r.next() * 90, 'rgba(40,30,12,0.45)');
  // Peeled patches: the bare grey plaster shows through, with a curled dark edge.
  for (let i = 0; i < 7; i++) {
    const x = r.next() * W;
    const y = r.next() * H;
    const w = 40 + r.next() * 90;
    const h = 80 + r.next() * 220;
    g.fillStyle = '#6d6a5e';
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k <= 8; k++) g.lineTo(x + w * (k / 8) + (r.next() - 0.5) * 12, y + (r.next() - 0.5) * 18);
    for (let k = 8; k >= 0; k--) g.lineTo(x + w * (k / 8) + (r.next() - 0.5) * 12, y + h + (r.next() - 0.5) * 30);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(15,12,6,0.7)';
    g.lineWidth = 4;
    g.stroke();
  }
  // Mould at the bottom.
  const mould = g.createLinearGradient(0, H - 260, 0, H);
  mould.addColorStop(0, 'rgba(20,24,12,0)');
  mould.addColorStop(1, 'rgba(20,24,12,0.85)');
  g.fillStyle = mould;
  g.fillRect(0, H - 260, W, 260);
  speckle(g, r, W, H, 9000, 0.12);
  return finish(c, true);
}

/** Old dark floorboards, scuffed, with gaps, dust and one or two broken boards. */
export function floorTexture(): Texture {
  const S = 1024;
  const [c, g] = canvas(S, S);
  const r = createRng(4202);
  const board = S / 8;
  for (let i = 0; i < 8; i++) {
    let y = 0;
    while (y < S) {
      const len = 260 + r.next() * 500;
      const shade = 38 + r.next() * 22;
      g.fillStyle = `rgb(${shade + 14},${shade + 4},${shade - 8})`;
      g.fillRect(i * board, y, board - 3, len - 3);
      // Grain.
      g.strokeStyle = 'rgba(0,0,0,0.25)';
      g.lineWidth = 1;
      for (let k = 0; k < 9; k++) {
        const gx = i * board + 6 + r.next() * (board - 12);
        g.beginPath();
        g.moveTo(gx, y);
        g.bezierCurveTo(gx + 6, y + len * 0.3, gx - 6, y + len * 0.6, gx + 2, y + len);
        g.stroke();
      }
      y += len;
    }
    g.fillStyle = '#0b0805';
    g.fillRect(i * board + board - 3, 0, 3, S);
  }
  for (let i = 0; i < 18; i++) stain(g, r, r.next() * S, r.next() * S, 40 + r.next() * 120, 'rgba(10,8,4,0.5)');
  // Dust: pale grey bloom.
  for (let i = 0; i < 10; i++) stain(g, r, r.next() * S, r.next() * S, 80 + r.next() * 160, 'rgba(120,115,100,0.16)');
  // A broken board: a black hole with splinters.
  g.fillStyle = '#020101';
  g.beginPath();
  g.moveTo(board * 5 + 8, 600);
  g.lineTo(board * 6 - 10, 590);
  g.lineTo(board * 6 - 20, 700);
  g.lineTo(board * 5 + 30, 720);
  g.closePath();
  g.fill();
  speckle(g, r, S, S, 12000, 0.14);
  return finish(c, true);
}

/** Cracked, stained plaster for the ceiling, with a dark ring round the chandelier hook. */
export function ceilingTexture(): Texture {
  const S = 1024;
  const [c, g] = canvas(S, S);
  const r = createRng(4303);
  g.fillStyle = '#4a463e';
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 16; i++) stain(g, r, r.next() * S, r.next() * S, 60 + r.next() * 200, 'rgba(40,28,10,0.5)');
  g.strokeStyle = 'rgba(10,8,4,0.8)';
  for (let i = 0; i < 14; i++) {
    let x = r.next() * S;
    let y = r.next() * S;
    g.lineWidth = 1 + r.next() * 2;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 12; k++) {
      x += (r.next() - 0.5) * 80;
      y += (r.next() - 0.5) * 80;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  speckle(g, r, S, S, 8000, 0.12);
  return finish(c, true);
}

/** A dust-sheet: off-white cotton gone grey and yellow, with dirt in the folds and some holes. */
export function sheetTexture(seed: number): Texture {
  const S = 512;
  const [c, g] = canvas(S, S);
  const r = createRng(4400 + seed);
  g.fillStyle = '#a69f8c';
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 14; i++) stain(g, r, r.next() * S, r.next() * S, 30 + r.next() * 110, 'rgba(90,70,40,0.35)');
  for (let i = 0; i < 6; i++) stain(g, r, r.next() * S, r.next() * S, 20 + r.next() * 60, 'rgba(30,28,22,0.4)');
  // Weave.
  g.fillStyle = 'rgba(0,0,0,0.05)';
  for (let y = 0; y < S; y += 3) g.fillRect(0, y, S, 1);
  for (let x = 0; x < S; x += 3) g.fillRect(x, 0, 1, S);
  // Dirt towards the bottom edge (the hem drags on the floor).
  const hem = g.createLinearGradient(0, S * 0.6, 0, S);
  hem.addColorStop(0, 'rgba(40,32,20,0)');
  hem.addColorStop(1, 'rgba(40,32,20,0.6)');
  g.fillStyle = hem;
  g.fillRect(0, 0, S, S);
  // Moth holes.
  for (let i = 0; i < 5; i++) {
    g.fillStyle = 'rgba(8,6,4,0.9)';
    g.beginPath();
    g.ellipse(r.next() * S, r.next() * S, 2 + r.next() * 6, 2 + r.next() * 4, r.next() * 3, 0, Math.PI * 2);
    g.fill();
  }
  speckle(g, r, S, S, 4000, 0.1);
  return finish(c, true);
}

/**
 * A creepy portrait: a dark old oil painting of a person whose face is too pale, with black,
 * empty eyes. `kind` changes the sitter; some are slashed or have the face scratched out.
 */
export function portraitTexture(kind: number): Texture {
  const W = 256;
  const H = 340;
  const [c, g] = canvas(W, H);
  const r = createRng(4500 + kind * 17);
  const bg = g.createRadialGradient(W / 2, H * 0.4, 10, W / 2, H * 0.5, H * 0.7);
  bg.addColorStop(0, ['#3b2a1a', '#24261c', '#2c1a1a', '#1c2128', '#2a2418'][kind % 5] as string);
  bg.addColorStop(1, '#070504');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  const cx = W / 2 + (r.next() - 0.5) * 16;
  const headY = H * 0.36;
  // Shoulders and dark clothes.
  g.fillStyle = '#0d0a08';
  g.beginPath();
  g.moveTo(cx - 110, H);
  g.quadraticCurveTo(cx - 95, headY + 90, cx, headY + 70);
  g.quadraticCurveTo(cx + 95, headY + 90, cx + 110, H);
  g.fill();
  if (kind % 2 === 0) {
    // A pale collar or lace.
    g.fillStyle = 'rgba(190,180,160,0.5)';
    g.beginPath();
    g.moveTo(cx - 30, headY + 74);
    g.lineTo(cx, headY + 110);
    g.lineTo(cx + 30, headY + 74);
    g.fill();
  }
  // Hair.
  g.fillStyle = '#0a0806';
  g.beginPath();
  g.ellipse(cx, headY - 8, 52, kind % 3 === 1 ? 90 : 62, 0, 0, Math.PI * 2);
  g.fill();
  // The face: too pale, long, a little grey-green.
  const face = g.createRadialGradient(cx - 8, headY - 8, 4, cx, headY, 52);
  face.addColorStop(0, '#d8d2bf');
  face.addColorStop(0.7, '#a59f8a');
  face.addColorStop(1, '#4a463a');
  g.fillStyle = face;
  g.beginPath();
  g.ellipse(cx, headY, 36, 50, 0, 0, Math.PI * 2);
  g.fill();
  // Eyes: black hollows, no whites.
  for (const s of [-1, 1]) {
    const e = g.createRadialGradient(cx + s * 14, headY - 6, 1, cx + s * 14, headY - 6, 13);
    e.addColorStop(0, '#000');
    e.addColorStop(0.6, 'rgba(0,0,0,0.9)');
    e.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = e;
    g.beginPath();
    g.ellipse(cx + s * 14, headY - 6, 13, 10, 0, 0, Math.PI * 2);
    g.fill();
    if (kind === 3) {
      // One sitter's eyes have a tiny pale point, as if they catch the light.
      g.fillStyle = 'rgba(230,230,210,0.8)';
      g.fillRect(cx + s * 14 - 1, headY - 7, 2, 2);
    }
  }
  // Thin mouth, a little open and dark.
  g.fillStyle = 'rgba(20,10,8,0.9)';
  g.beginPath();
  g.ellipse(cx, headY + 26, kind === 1 ? 9 : 12, kind === 1 ? 7 : 2.5, 0, 0, Math.PI * 2);
  g.fill();
  // Old varnish: brown wash and craquelure.
  g.fillStyle = 'rgba(70,45,10,0.28)';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(0,0,0,0.35)';
  g.lineWidth = 0.7;
  for (let i = 0; i < 90; i++) {
    const x = r.next() * W;
    const y = r.next() * H;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (r.next() - 0.5) * 30, y + (r.next() - 0.5) * 30);
    g.stroke();
  }
  if (kind === 2) {
    // The face is scratched out.
    g.strokeStyle = 'rgba(15,10,6,0.95)';
    g.lineWidth = 3;
    for (let i = 0; i < 26; i++) {
      g.beginPath();
      g.moveTo(cx - 34 + r.next() * 68, headY - 48 + r.next() * 20);
      g.lineTo(cx - 34 + r.next() * 68, headY + 30 + r.next() * 20);
      g.stroke();
    }
  }
  if (kind === 4) {
    // A slash across the canvas.
    g.fillStyle = '#000';
    g.beginPath();
    g.moveTo(20, H * 0.2);
    g.lineTo(W - 30, H * 0.62);
    g.lineTo(W - 36, H * 0.66);
    g.lineTo(16, H * 0.25);
    g.fill();
  }
  // Mould at the corners.
  for (let i = 0; i < 4; i++) stain(g, r, i % 2 ? W : 0, i < 2 ? 0 : H, 60 + r.next() * 40, 'rgba(10,14,6,0.7)');
  speckle(g, r, W, H, 2500, 0.12);
  return finish(c);
}

/** The cover of the old notebook: worn brown leather with a pale, stained label. */
export function notebookTexture(): Texture {
  const W = 256;
  const H = 340;
  const [c, g] = canvas(W, H);
  const r = createRng(4606);
  g.fillStyle = '#4b2d18';
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 10; i++) stain(g, r, r.next() * W, r.next() * H, 20 + r.next() * 70, 'rgba(20,10,4,0.5)');
  g.fillStyle = '#c8b48a';
  g.fillRect(60, 110, 136, 70);
  g.strokeStyle = '#3a2a18';
  g.lineWidth = 2;
  g.strokeRect(66, 116, 124, 58);
  g.fillStyle = '#2a1c0e';
  g.font = 'italic 22px Georgia, serif';
  g.textAlign = 'center';
  g.fillText('Catatan', W / 2, 152);
  stain(g, r, 150, 150, 26, 'rgba(70,40,12,0.6)');
  speckle(g, r, W, H, 3000, 0.15);
  return finish(c);
}

/** A cobweb: thin pale threads from one corner, for transparent planes in corners and on the chandelier. */
export function cobwebTexture(seed: number): Texture {
  const S = 256;
  const [c, g] = canvas(S, S);
  const r = createRng(4700 + seed);
  g.clearRect(0, 0, S, S);
  g.strokeStyle = 'rgba(220,220,210,0.55)';
  g.lineWidth = 0.8;
  const spokes = 9;
  const ends: Array<[number, number]> = [];
  for (let i = 0; i < spokes; i++) {
    const a = (i / (spokes - 1)) * (Math.PI / 2) + (r.next() - 0.5) * 0.1;
    const len = S * (0.75 + r.next() * 0.3);
    ends.push([Math.cos(a) * len, Math.sin(a) * len]);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    g.stroke();
  }
  for (let ring = 1; ring < 12; ring++) {
    const k = ring / 12;
    g.beginPath();
    ends.forEach(([x, y], i) => {
      const sag = 1 + (r.next() - 0.5) * 0.08;
      if (i === 0) g.moveTo(x * k * sag, y * k * sag);
      else g.lineTo(x * k * sag, y * k * sag);
    });
    g.stroke();
  }
  // A torn part hangs down.
  g.strokeStyle = 'rgba(220,220,210,0.4)';
  for (let i = 0; i < 5; i++) {
    const x = S * (0.3 + r.next() * 0.5);
    g.beginPath();
    g.moveTo(x, S * 0.3);
    g.quadraticCurveTo(x + 10, S * 0.6, x - 4, S * (0.8 + r.next() * 0.2));
    g.stroke();
  }
  return finish(c);
}

/** A soft dust mote, for the specks that float in the flashlight beam. */
export function moteTexture(): Texture {
  const [c, g] = canvas(32, 32);
  const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  grd.addColorStop(0, 'rgba(255,250,235,0.9)');
  grd.addColorStop(1, 'rgba(255,250,235,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 32, 32);
  return finish(c);
}

/** A pale shaft of moonlight through a crack in the boarded windows (for an additive plane). */
export function shaftTexture(): Texture {
  const [c, g] = canvas(64, 256);
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, 'rgba(150,175,220,0.5)');
  grd.addColorStop(1, 'rgba(150,175,220,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 256);
  const side = g.createLinearGradient(0, 0, 64, 0);
  side.addColorStop(0, 'rgba(0,0,0,1)');
  side.addColorStop(0.5, 'rgba(0,0,0,0)');
  side.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = side;
  g.fillRect(0, 0, 64, 256);
  return finish(c);
}
