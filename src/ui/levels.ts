import { LEVELS, rolesFor, type Level } from '../game/pack';
/**
 * v36: the level menu, shown before the hall (phone voice: cold, clean, sans-serif). Keys 1, 2, 3 or a click.
 */
const TEXT: Readonly<Record<Level, string>> = {
  1: 'Two pontianak, then two toyol.',
  2: 'Three pontianak (the floor one is back); after two are caught, two toyol; after one toyol, two orang minyak.',
  3: 'As level 2, but faster, they wake sooner, and your sanity drains faster.',
};
export interface LevelMenu {
  show(onPick: (level: Level) => void): void;
  readonly isOpen: boolean;
}
export function createLevelMenu(parent: HTMLElement): LevelMenu {
  const root = document.createElement('div');
  root.style.cssText =
    'position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:16px;' +
    'background:rgba(2,4,8,0.9);color:#d8f2ff;font:16px system-ui,sans-serif;text-align:center;';
  parent.appendChild(root);
  let pick: ((level: Level) => void) | null = null;
  const choose = (l: Level) => {
    if (!pick) return;
    const p = pick;
    pick = null;
    root.style.display = 'none';
    p(l);
  };
  window.addEventListener('keydown', (e) => {
    if (!pick) return;
    if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3') {
      e.stopImmediatePropagation();
      choose(Number(e.code.slice(5)) as Level);
    }
  }, true);
  const h = document.createElement('h1');
  h.textContent = 'Choose a level';
  h.style.cssText = 'font:600 28px system-ui,sans-serif;letter-spacing:0.08em;margin:0 0 6px;color:#e8f6ff;';
  root.appendChild(h);
  for (const l of LEVELS) {
    const b = document.createElement('button');
    b.style.cssText =
      'width:min(30em,86vw);padding:12px 18px;border-radius:14px;cursor:pointer;text-align:left;color:#d8f2ff;font:15px system-ui,sans-serif;' +
      'background:rgba(8,16,26,0.85);border:1px solid rgba(150,220,255,0.4);box-shadow:0 0 12px rgba(95,208,255,0.2);';
    const t = document.createElement('div');
    t.textContent = `${l.level} · ${l.name} · ${rolesFor(l.level).length} ghosts`;
    t.style.cssText = 'font-weight:600;font-size:17px;margin-bottom:4px;';
    const d = document.createElement('div');
    d.textContent = TEXT[l.level];
    d.style.cssText = 'color:#a9c6d4;line-height:1.4;';
    b.append(t, d);
    b.addEventListener('click', () => choose(l.level));
    root.appendChild(b);
  }
  const hint = document.createElement('p');
  hint.textContent = 'Press 1, 2 or 3, or click a level.';
  hint.style.cssText = 'color:#7f98a8;margin:4px 0 0;font-size:14px;';
  root.appendChild(hint);
  return {
    show(onPick) {
      pick = onPick;
      root.style.display = 'flex';
    },
    get isOpen() {
      return pick !== null;
    },
  };
}
