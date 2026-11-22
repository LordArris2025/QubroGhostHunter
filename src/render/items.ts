import {
  CanvasTexture,
  Group,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TextureLoader,
  type Texture,
} from 'three';
import type { GameState } from '../game/game';
import { ITEM_SPOTS, NOTE_SPOTS } from '../game/interact';
import { ITEM_IDS, ROOM_IDS, type ItemId } from '../game/manor';
import { NOTE_IDS } from '../game/notes';

/**
 * Things the player can use with `E` (task 9): items as small sprites from the gadget icons in
 * `public/art/` (the two keys have no icon, so they are drawn here), and notes as small pages.
 * Positions come from `game/interact.ts`. The sprites are not lit, so they are dimmed to stay in
 * the fog; the light is scarce (style steering).
 */
const ICON_FILES: Readonly<Partial<Record<ItemId, string>>> = {
  nail: 'icon-nail.svg',
  sweets: 'icon-sweets.svg',
  thorn: 'icon-thorn.svg',
  mirror: 'icon-mirror.svg',
};

const ITEM_SIZE = 0.42;
const ITEM_HEIGHT = 0.75;
const NOTE_SIZE = 0.4;
const NOTE_HEIGHT = 1.0;
const DIM = 0xa8b2c0;

function drawKey(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (g) {
    g.strokeStyle = '#d9b24e';
    g.fillStyle = '#d9b24e';
    g.lineWidth = 9;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(40, 40, 20, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(54, 54);
    g.lineTo(108, 108);
    g.stroke();
    g.beginPath();
    g.moveTo(92, 92);
    g.lineTo(104, 80);
    g.moveTo(78, 78);
    g.lineTo(90, 66);
    g.stroke();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

function drawPage(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (g) {
    g.save();
    g.translate(64, 64);
    g.rotate(-0.12);
    g.fillStyle = '#e8d7ae';
    g.fillRect(-42, -52, 84, 104);
    g.strokeStyle = '#4a3b22';
    g.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.moveTo(-30, -34 + i * 14);
      g.lineTo(-30 + 40 + ((i * 17) % 18), -34 + i * 14 + (i % 2));
      g.stroke();
    }
    g.restore();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export interface ItemSprites {
  readonly group: Group;
  /** Shows an item only while it lies in a room, and dims a note once it has been read. */
  sync(state: GameState): void;
}

export function createItemSprites(): ItemSprites {
  const group = new Group();
  group.name = 'interactables';
  const loader = new TextureLoader();
  const base = import.meta.env.BASE_URL;
  const keyTexture = drawKey();
  const pageTexture = drawPage();

  const make = (texture: Texture, size: number, height: number, x: number, z: number) => {
    const sprite = new Sprite(
      new SpriteMaterial({ map: texture, color: DIM, transparent: true, depthWrite: false }),
    );
    sprite.scale.set(size, size, 1);
    sprite.position.set(x, height, z);
    group.add(sprite);
    return sprite;
  };

  const items = new Map<ItemId, Sprite>();
  for (const id of ITEM_IDS) {
    const file = ICON_FILES[id];
    const texture = file
      ? loader.load(`${base}art/${file}`, (t) => {
          t.colorSpace = SRGBColorSpace;
        })
      : keyTexture;
    const s = ITEM_SPOTS[id];
    const sprite = make(texture, ITEM_SIZE, ITEM_HEIGHT, s.x, s.z);
    sprite.name = `item-${id}`;
    items.set(id, sprite);
  }
  const notes = NOTE_IDS.map((id) => {
    const s = NOTE_SPOTS[id];
    const sprite = make(pageTexture, NOTE_SIZE, NOTE_HEIGHT, s.x, s.z);
    sprite.name = `note-${id}`;
    return { id, sprite };
  });

  return {
    group,
    sync(state) {
      const lying = new Set<ItemId>(ROOM_IDS.flatMap((r) => state.roomItems[r]));
      for (const [id, sprite] of items) sprite.visible = lying.has(id);
      for (const { id, sprite } of notes) {
        sprite.material.opacity = state.notesRead.includes(id) ? 0.45 : 1;
      }
    },
  };
}
