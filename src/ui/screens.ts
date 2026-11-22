import type { GameState } from '../game/game';

/**
 * Plain title, pause, lose and win screens (task 8). Styled versions come in task 20, and the win
 * screen becomes the score screen in task 10.
 */
export type ScreenName = 'title' | 'paused' | 'lost' | 'won';

export interface Screens {
  show(name: ScreenName, state?: GameState): void;
  hide(): void;
  readonly current: ScreenName | null;
}

export interface ScreenHandlers {
  /** Start button on the title screen. Called from a click, so pointer lock may be requested. */
  onStart(): void;
  /** Restart button on the lose and win screens. */
  onRestart(): void;
}

/** The cause shown on the lose screen (R1.4). */
export function lossText(state: GameState): string {
  return state.lossReason === 'ghost'
    ? 'Something caught you in the dark.'
    : 'Your mind gave way in the dark.';
}

export function createScreens(parent: HTMLElement, handlers: ScreenHandlers): Screens {
  const root = document.createElement('div');
  root.style.cssText =
    'position:absolute;inset:0;display:none;flex-direction:column;align-items:center;' +
    'justify-content:center;gap:14px;text-align:center;color:#cfd8dc;' +
    'font:16px system-ui,sans-serif;';
  parent.appendChild(root);
  let current: ScreenName | null = null;

  const text = (tag: string, content: string, css: string): HTMLElement => {
    const el = document.createElement(tag);
    el.textContent = content;
    el.style.cssText = css;
    return el;
  };
  const button = (label: string, onClick: () => void): HTMLButtonElement => {
    const b = document.createElement('button');
    b.textContent = label;
    b.style.cssText =
      'font:16px system-ui,sans-serif;padding:10px 28px;color:#cfd8dc;background:#0b1424;' +
      'border:1px solid #6f8fa8;border-radius:8px;cursor:pointer;';
    b.addEventListener('click', onClick);
    return b;
  };

  return {
    get current() {
      return current;
    },
    hide() {
      current = null;
      root.style.display = 'none';
      root.replaceChildren();
    },
    show(name, state) {
      current = name;
      root.replaceChildren();
      // Title, lose and win cover the view and take clicks. Paused lets a click through to the canvas.
      const cover = name !== 'paused';
      root.style.pointerEvents = cover ? 'auto' : 'none';
      root.style.background = cover ? 'rgba(5,7,13,0.88)' : 'transparent';
      root.style.display = 'flex';
      const title = 'font:600 34px Georgia,serif;letter-spacing:0.06em;color:#e8eef5;';
      const small = 'max-width:34em;line-height:1.5;color:#9fb4bd;';
      if (name === 'title') {
        root.append(
          text('h1', 'Qubro Ghost Hunter', title),
          text(
            'p',
            'A haunted manor, the dark, and a phone with a battery. WASD move, mouse look, F phone light, E use, Esc pause. ' +
              'For now: pick up the nail in the kitchen and the attic key in the bathroom, then enter the attic.',
            small,
          ),
          button('Start', handlers.onStart),
        );
      } else if (name === 'paused') {
        root.append(
          text('p', 'Paused. Click to continue.', 'color:#cfd8dc;'),
          text('p', 'WASD move · mouse look · F phone light · E use · Esc pause', small),
        );
      } else if (name === 'lost') {
        root.append(
          text('h1', 'You lost', title),
          text('p', state ? lossText(state) : '', small),
          button('Try again', handlers.onRestart),
        );
      } else {
        root.append(
          text('h1', 'You won', title),
          text(
            'p',
            'You reached the attic holding the iron nail. This ending is a placeholder; the pontianak finale and the score screen come later.',
            small,
          ),
          button('Play again', handlers.onRestart),
        );
      }
    },
  };
}
