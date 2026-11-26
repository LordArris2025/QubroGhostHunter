import {
  CanvasTexture,
  LinearFilter,
  RepeatWrapping,
  SRGBColorSpace,
  type Texture,
} from 'three';
import { createRng, type Rng } from '../game/rng';

/** Small canvas textures for the outside world, drawn by code (seeded, so the world is the same every time). */
function canvasTexture(size: number, draw: (g: CanvasRenderingContext2D, r: Rng) => void, seed: number): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  if (g) draw(g, createRng(seed));
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

/** Dark earth with grass blades and small stones. Tiles. */
export function groundTexture(): Texture {
  return canvasTexture(
    256,
    (g, r) => {
      g.fillStyle = '#1c2218';
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2600; i++) {
        const x = r.next() * 256;
        const y = r.next() * 256;
        const v = 20 + Math.floor(r.next() * 30);
        g.fillStyle = `rgb(${v - 4},${v + 10},${v - 8})`;
        g.fillRect(x, y, 1 + r.next() * 2, 2 + r.next() * 5);
      }
      for (let i = 0; i < 160; i++) {
        const v = 40 + Math.floor(r.next() * 30);
        g.fillStyle = `rgb(${v},${v},${v + 6})`;
        g.beginPath();
        g.arc(r.next() * 256, r.next() * 256, 0.8 + r.next() * 1.6, 0, Math.PI * 2);
        g.fill();
      }
    },
    21,
  );
}

/** Packed earth and gravel for the lane. Tiles. */
export function laneTexture(): Texture {
  return canvasTexture(
    256,
    (g, r) => {
      g.fillStyle = '#3a3428';
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 3000; i++) {
        const v = 40 + Math.floor(r.next() * 50);
        g.fillStyle = `rgb(${v + 6},${v},${v - 8})`;
        g.fillRect(r.next() * 256, r.next() * 256, 1 + r.next() * 3, 1 + r.next() * 3);
      }
    },
    22,
  );
}

/** Old plaster and stone blocks for the manor walls. Tiles. */
export function wallTexture(): Texture {
  return canvasTexture(
    256,
    (g, r) => {
      g.fillStyle = '#2a2d36';
      g.fillRect(0, 0, 256, 256);
      for (let row = 0; row < 8; row++) {
        const off = row % 2 === 0 ? 0 : 16;
        for (let col = -1; col < 8; col++) {
          const v = 38 + Math.floor(r.next() * 26);
          g.fillStyle = `rgb(${v},${v + 2},${v + 10})`;
          g.fillRect(col * 32 + off + 1, row * 32 + 1, 30, 30);
        }
      }
      for (let i = 0; i < 40; i++) {
        g.fillStyle = `rgba(10,14,12,${0.05 + r.next() * 0.12})`;
        g.beginPath();
        g.arc(r.next() * 256, r.next() * 256, 6 + r.next() * 22, 0, Math.PI * 2);
        g.fill();
      }
    },
    23,
  );
}

/** Tile-less dark slate for the roof. */
export function roofTexture(): Texture {
  return canvasTexture(
    128,
    (g, r) => {
      g.fillStyle = '#161a24';
      g.fillRect(0, 0, 128, 128);
      for (let row = 0; row < 16; row++) {
        for (let col = 0; col < 16; col++) {
          const v = 22 + Math.floor(r.next() * 16);
          g.fillStyle = `rgb(${v},${v + 3},${v + 12})`;
          g.fillRect(col * 8 + (row % 2) * 4, row * 8, 7, 7);
        }
      }
    },
    24,
  );
}

/** Sky: deep blue at the top, a pale band at the horizon. Used on the inside of a big sphere. */
export function skyTexture(): Texture {
  const c = document.createElement('canvas');
  c.width = 8;
  c.height = 256;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#05070d');
    grad.addColorStop(0.55, '#0b1424');
    grad.addColorStop(0.82, '#1a2a46');
    grad.addColorStop(1, '#3a4c6e');
    g.fillStyle = grad;
    g.fillRect(0, 0, 8, 256);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.magFilter = LinearFilter;
  return t;
}

/** The full moon with soft maria and a halo. */
export function moonTexture(): Texture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  if (g) {
    const r = createRng(25);
    const halo = g.createRadialGradient(256, 256, 120, 256, 256, 256);
    halo.addColorStop(0, 'rgba(200,215,245,0.45)');
    halo.addColorStop(1, 'rgba(200,215,245,0)');
    g.fillStyle = halo;
    g.fillRect(0, 0, size, size);
    g.save();
    g.beginPath();
    g.arc(256, 256, 118, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = '#f0f3fb';
    g.fillRect(0, 0, size, size);
    for (let i = 0; i < 14; i++) {
      g.fillStyle = `rgba(120,135,165,${0.1 + r.next() * 0.16})`;
      g.beginPath();
      g.ellipse(190 + r.next() * 130, 190 + r.next() * 130, 14 + r.next() * 34, 10 + r.next() * 26, r.next() * 3, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** A soft white puff, for drifting ground fog. */
export function puffTexture(): Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(174,191,216,0.55)');
    grad.addColorStop(1, 'rgba(174,191,216,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** A pair of glowing red eyes (palette `#FF2A2A`), for the dark between the bushes. */
export function eyesTexture(): Texture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const g = c.getContext('2d');
  if (g) {
    for (const x of [38, 90]) {
      const halo = g.createRadialGradient(x, 32, 0, x, 32, 26);
      halo.addColorStop(0, 'rgba(255,42,42,0.85)');
      halo.addColorStop(1, 'rgba(255,42,42,0)');
      g.fillStyle = halo;
      g.fillRect(0, 0, 128, 64);
      g.fillStyle = '#ff2a2a';
      g.beginPath();
      g.ellipse(x, 32, 9, 4.5, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffb3a0';
      g.beginPath();
      g.ellipse(x, 32, 4, 2, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** The glowing help button: a cold cyan ring and a question mark (the phone's voice, not the notes'). */
export function helpTexture(): Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  if (g) {
    const halo = g.createRadialGradient(128, 128, 60, 128, 128, 128);
    halo.addColorStop(0, 'rgba(95,208,255,0.55)');
    halo.addColorStop(1, 'rgba(95,208,255,0)');
    g.fillStyle = halo;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#071018';
    g.beginPath();
    g.arc(128, 128, 88, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#7fe3ff';
    g.lineWidth = 8;
    g.stroke();
    g.fillStyle = '#d8f6ff';
    g.font = 'bold 120px system-ui,sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('?', 128, 122);
    g.font = '600 24px system-ui,sans-serif';
    g.fillStyle = '#9fd4e8';
    g.fillText('HELP', 128, 196);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Old, damp plaster over stone: dark stains running down from the roof line, cracks, moss at the foot. Tiles. */
export function oldWallTexture(): Texture {
  return canvasTexture(
    512,
    (g, r) => {
      g.fillStyle = '#3a3d43';
      g.fillRect(0, 0, 512, 512);
      // Blocks of stone under the plaster, only partly visible.
      for (let row = 0; row < 12; row++) {
        const off = row % 2 === 0 ? 0 : 24;
        for (let col = -1; col < 11; col++) {
          const v = 34 + Math.floor(r.next() * 18);
          g.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
          g.fillRect(col * 48 + off + 1, row * 43 + 1, 46, 41);
        }
      }
      // Damp streaks running down.
      for (let i = 0; i < 70; i++) {
        const x = r.next() * 512;
        const w = 4 + r.next() * 22;
        const h = 60 + r.next() * 400;
        const grad = g.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, `rgba(8,10,8,${(0.3 + r.next() * 0.4).toFixed(2)})`);
        grad.addColorStop(1, 'rgba(8,10,8,0)');
        g.fillStyle = grad;
        g.fillRect(x, 0, w, h);
      }
      // Big blotches of mould.
      for (let i = 0; i < 40; i++) {
        g.fillStyle = `rgba(${12 + r.next() * 10},${18 + r.next() * 12},${10 + r.next() * 8},${(0.2 + r.next() * 0.35).toFixed(2)})`;
        g.beginPath();
        g.ellipse(r.next() * 512, r.next() * 512, 10 + r.next() * 50, 8 + r.next() * 30, r.next() * 3, 0, Math.PI * 2);
        g.fill();
      }
      // Cracks.
      g.strokeStyle = 'rgba(4,4,5,0.85)';
      for (let i = 0; i < 14; i++) {
        let x = r.next() * 512;
        let y = r.next() * 512;
        g.lineWidth = 1 + r.next() * 1.6;
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < 9; k++) {
          x += (r.next() - 0.5) * 34;
          y += 8 + r.next() * 22;
          g.lineTo(x, y);
        }
        g.stroke();
      }
      // Moss along the bottom.
      for (let i = 0; i < 900; i++) {
        const y = 512 - Math.pow(r.next(), 2) * 120;
        g.fillStyle = `rgba(${20 + r.next() * 20},${36 + r.next() * 26},${18 + r.next() * 14},${(0.25 + r.next() * 0.4).toFixed(2)})`;
        g.fillRect(r.next() * 512, y, 2 + r.next() * 4, 2 + r.next() * 4);
      }
    },
    31,
  );
}

/** A window pane, dirty and cracked, with a piece of glass missing (black hole into the house). */
export function brokenWindowTexture(seed: number): Texture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const g = c.getContext('2d');
  if (g) {
    const r = createRng(seed);
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#0c1320');
    grad.addColorStop(1, '#05080d');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 256);
    // Dirt and old curtains behind the glass.
    for (let i = 0; i < 26; i++) {
      g.fillStyle = `rgba(${30 + r.next() * 20},${28 + r.next() * 18},${24 + r.next() * 14},${(0.15 + r.next() * 0.3).toFixed(2)})`;
      g.fillRect(r.next() * 128, r.next() * 256, 6 + r.next() * 30, 6 + r.next() * 60);
    }
    // A missing shard: pure black.
    g.fillStyle = '#000';
    g.beginPath();
    const cx = 30 + r.next() * 68;
    const cy = 40 + r.next() * 170;
    g.moveTo(cx, cy - 34);
    g.lineTo(cx + 26, cy - 6);
    g.lineTo(cx + 8, cy + 30);
    g.lineTo(cx - 22, cy + 18);
    g.lineTo(cx - 14, cy - 12);
    g.closePath();
    g.fill();
    // Cracks spreading from the hole.
    g.strokeStyle = 'rgba(180,200,230,0.35)';
    g.lineWidth = 1;
    for (let i = 0; i < 9; i++) {
      const a = r.next() * Math.PI * 2;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(a) * (40 + r.next() * 70), cy + Math.sin(a) * (40 + r.next() * 90));
      g.stroke();
    }
    // Glazing bars.
    g.fillStyle = '#120d09';
    g.fillRect(61, 0, 6, 256);
    g.fillRect(0, 84, 128, 6);
    g.fillRect(0, 170, 128, 6);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Grey, rotten planks for the door, boards and shutters. Tiles. */
export function rottenWoodTexture(): Texture {
  return canvasTexture(
    256,
    (g, r) => {
      g.fillStyle = '#2a241e';
      g.fillRect(0, 0, 256, 256);
      for (let p = 0; p < 6; p++) {
        const x = p * 43;
        const v = 36 + Math.floor(r.next() * 20);
        g.fillStyle = `rgb(${v + 4},${v},${v - 4})`;
        g.fillRect(x + 1, 0, 41, 256);
        for (let i = 0; i < 40; i++) {
          g.strokeStyle = `rgba(14,10,8,${(0.2 + r.next() * 0.4).toFixed(2)})`;
          g.lineWidth = 1;
          g.beginPath();
          const lx = x + 3 + r.next() * 36;
          g.moveTo(lx, r.next() * 256);
          g.lineTo(lx + (r.next() - 0.5) * 4, r.next() * 256);
          g.stroke();
        }
        // Rot at the foot and dark knots.
        const rot = g.createLinearGradient(0, 180, 0, 256);
        rot.addColorStop(0, 'rgba(10,12,8,0)');
        rot.addColorStop(1, 'rgba(10,12,8,0.75)');
        g.fillStyle = rot;
        g.fillRect(x, 180, 43, 76);
        g.fillStyle = 'rgba(8,6,4,0.8)';
        g.beginPath();
        g.ellipse(x + 10 + r.next() * 24, r.next() * 200, 3, 5, 0, 0, Math.PI * 2);
        g.fill();
      }
    },
    32,
  );
}

/**
 * The pale shape that passes behind the broken tower window (v43): a woman in white with long black hair,
 * soft at the sides as if seen through dirty glass. Tiny on screen, so only the shape matters.
 */
export function towerGhostTexture(): Texture {
  const W = 128;
  const H = 320;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  if (g) {
    // The white gown from the shoulders down, fading out at the hem.
    const gown = g.createLinearGradient(0, 90, 0, H);
    gown.addColorStop(0, 'rgba(236,240,248,0.95)');
    gown.addColorStop(0.7, 'rgba(236,240,248,0.5)');
    gown.addColorStop(1, 'rgba(236,240,248,0)');
    g.fillStyle = gown;
    g.beginPath();
    g.moveTo(40, 96);
    g.quadraticCurveTo(64, 82, 88, 96);
    g.lineTo(108, H);
    g.lineTo(20, H);
    g.closePath();
    g.fill();
    // The pale face, long and narrow.
    g.fillStyle = 'rgba(240,243,251,0.95)';
    g.beginPath();
    g.ellipse(64, 58, 15, 22, 0, 0, Math.PI * 2);
    g.fill();
    // Long black hair: a dark crown, and two heavy locks over the cheeks, down past the shoulders.
    g.fillStyle = 'rgba(5,7,13,0.94)';
    g.beginPath();
    g.ellipse(64, 40, 21, 15, 0, Math.PI, Math.PI * 2);
    g.fill();
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(64 + side * 4, 26);
      g.quadraticCurveTo(64 + side * 26, 30, 64 + side * 24, 90);
      g.lineTo(64 + side * 30, 220);
      g.lineTo(64 + side * 16, 214);
      g.quadraticCurveTo(64 + side * 12, 120, 64 + side * 9, 62);
      g.quadraticCurveTo(64 + side * 8, 40, 64 + side * 4, 26);
      g.closePath();
      g.fill();
    }
    // Soft sides, as if seen through dirty glass.
    g.globalCompositeOperation = 'destination-in';
    const sides = g.createLinearGradient(0, 0, W, 0);
    sides.addColorStop(0, 'rgba(0,0,0,0)');
    sides.addColorStop(0.15, 'rgba(0,0,0,1)');
    sides.addColorStop(0.85, 'rgba(0,0,0,1)');
    sides.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sides;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** A torn, uneven wisp of mist (not a round puff), so drifting fog looks like it is blown by wind. */
export function wispTexture(seed: number): Texture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d');
  if (g) {
    const r = createRng(seed);
    for (let i = 0; i < 26; i++) {
      const x = 30 + r.next() * 196;
      const y = 40 + r.next() * 48;
      const rad = 16 + r.next() * 40;
      const grad = g.createRadialGradient(x, y, 0, x, y, rad);
      grad.addColorStop(0, `rgba(174,191,216,${(0.18 + r.next() * 0.2).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(174,191,216,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 128);
    }
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}
