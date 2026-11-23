/**
 * The help panel (opened with `H`, or by pointing the ray at the glowing "?" sign and clicking). A plain panel in
 * the phone's cold voice. It releases the mouse while open, so a click closes it.
 */
export interface HelpPanel {
  show(): void;
  hide(): void;
  readonly isOpen: boolean;
}

const LINES: ReadonlyArray<readonly [string, string]> = [
  ['Goal', 'Walk up the lane, through the iron gate, to the front door of the manor. Push the door open.'],
  ['W A S D', 'Walk'],
  ['Mouse', 'Look. The dot in the middle is where you aim.'],
  ['R', 'Ray pointer on or off. It shines from the tip of the flashlight; aim it at the glowing ? sign and click to open this help.'],
  ['F', 'Flashlight on or off (right hand). Its other mode, capture, comes in phase 2.'],
  ['P', 'Performance panel on or off: FPS, CPU (the game\'s main-thread share of each frame) and GPU (drawing time, where the browser allows measuring it).'],
  ['1 2 3', 'Flashlight power: 1 normal, 2 brighter and wider, 3 brightest and widest.'],
  ['Tracker', 'Left hand. It shows how near a ghost is: the signal bar and red blips rise near eyes in the dark.'],
  ['E', 'Push the front door when you stand near it'],
  ['M', 'Sound on or off. Every sound that matters also has a caption.'],
  ['H', 'This help'],
  ['Esc', 'Pause'],
];

export function createHelpPanel(parent: HTMLElement, onClose: () => void): HelpPanel {
  const root = document.createElement('div');
  root.style.cssText =
    'position:absolute;inset:0;display:none;align-items:center;justify-content:center;' +
    'background:rgba(5,7,13,0.78);cursor:pointer;font:16px system-ui,sans-serif;color:#cfd8dc;';
  const box = document.createElement('div');
  box.style.cssText =
    'max-width:34em;margin:24px;padding:26px 30px;background:#0b1424;border:1px solid #6f8fa8;' +
    'border-radius:14px;box-shadow:0 0 30px rgba(95,208,255,0.18);';
  const title = document.createElement('div');
  title.textContent = 'Help';
  title.style.cssText = 'font:600 22px Georgia,serif;letter-spacing:0.06em;color:#e8eef5;margin-bottom:12px;';
  const list = document.createElement('div');
  list.style.cssText = 'display:grid;grid-template-columns:7em 1fr;gap:8px 14px;line-height:1.45;';
  for (const [key, text] of LINES) {
    const k = document.createElement('div');
    k.textContent = key;
    k.style.cssText = 'color:#9fd4e8;letter-spacing:0.04em;';
    const v = document.createElement('div');
    v.textContent = text;
    list.append(k, v);
  }
  const hint = document.createElement('div');
  hint.textContent = 'Click, or press H, to close.';
  hint.style.cssText = 'margin-top:16px;font-size:14px;color:#7f98a8;text-align:right;';
  box.append(title, list, hint);
  root.appendChild(box);
  parent.appendChild(root);
  let open = false;
  root.addEventListener('click', onClose);
  return {
    get isOpen() {
      return open;
    },
    show() {
      root.style.display = 'flex';
      open = true;
    },
    hide() {
      root.style.display = 'none';
      open = false;
    },
  };
}
