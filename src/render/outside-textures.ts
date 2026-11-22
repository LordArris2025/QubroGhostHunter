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

/** The warm hall seen through the open door: bright floor, dark corners, a stair rail in silhouette. */
export function doorGlowTexture(): Texture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const g = c.getContext('2d');
  if (g) {
    const base = g.createLinearGradient(0, 0, 0, 256);
    base.addColorStop(0, '#2a1208');
    base.addColorStop(0.45, '#8a4a1a');
    base.addColorStop(1, '#ffc27a');
    g.fillStyle = base;
    g.fillRect(0, 0, 128, 256);
    const centre = g.createRadialGradient(64, 170, 4, 64, 170, 110);
    centre.addColorStop(0, 'rgba(255,225,160,0.85)');
    centre.addColorStop(1, 'rgba(255,225,160,0)');
    g.fillStyle = centre;
    g.fillRect(0, 0, 128, 256);
    // Dark side walls of the hall and a stair rail on the left.
    g.fillStyle = 'rgba(20,8,2,0.55)';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(26, 40);
    g.lineTo(26, 200);
    g.lineTo(0, 256);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(128, 0);
    g.lineTo(102, 40);
    g.lineTo(102, 200);
    g.lineTo(128, 256);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(25,10,4,0.8)';
    g.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.moveTo(34 + i * 6, 190 - i * 14);
      g.lineTo(34 + i * 6, 214 - i * 14);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(32, 192);
    g.lineTo(70, 108);
    g.stroke();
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
