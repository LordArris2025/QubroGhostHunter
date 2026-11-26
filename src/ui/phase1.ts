/**
 * Plain screens for phase 1: the title (on the manor backdrop), the pause screen and the end card.
 * Styled menus come later (phase 2). Text is English.
 */
export type Phase1Screen = 'title' | 'paused' | 'end';

export interface Phase1Screens {
  show(name: Phase1Screen): void;
  hide(): void;
  /** Fades the end card in over `seconds`. */
  fadeEnd(progress: number): void;
  readonly current: Phase1Screen | null;
}

export interface Phase1Handlers {
  onStart(): void;
  onRestart(): void;
  /** v37: the pause menu. */
  onResume(): void;
  onRestartHere(): void;
  onQuit(): void;
}

export function createPhase1Screens(parent: HTMLElement, handlers: Phase1Handlers): Phase1Screens {
  const root = document.createElement('div');
  root.style.cssText =
    'position:absolute;inset:0;display:none;flex-direction:column;align-items:center;' +
    'justify-content:center;gap:14px;text-align:center;color:#cfd8dc;font:16px system-ui,sans-serif;';
  parent.appendChild(root);
  let current: Phase1Screen | null = null;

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
      'font:16px system-ui,sans-serif;padding:10px 30px;color:#cfd8dc;background:#0b1424;' +
      'border:1px solid #6f8fa8;border-radius:8px;cursor:pointer;';
    b.addEventListener('click', onClick);
    return b;
  };
  const heading = 'font:600 36px Georgia,serif;letter-spacing:0.06em;color:#e8eef5;margin:0;';
  const small = 'max-width:36em;line-height:1.55;color:#9fb4bd;margin:0;';

  return {
    get current() {
      return current;
    },
    hide() {
      current = null;
      root.style.display = 'none';
      root.replaceChildren();
    },
    fadeEnd(progress) {
      if (current === 'end') root.style.opacity = String(Math.min(1, Math.max(0, progress)));
    },
    show(name) {
      current = name;
      root.replaceChildren();
      root.style.display = 'flex';
      root.style.opacity = '1';
      root.style.backgroundImage = 'none';
      root.style.pointerEvents = 'auto';
      if (name === 'title') {
        root.style.backgroundColor = 'rgba(5,7,13,0.55)';
        root.style.backgroundImage = `linear-gradient(rgba(5,7,13,0.45),rgba(5,7,13,0.8)),url(${import.meta.env.BASE_URL}art/backdrop-manor.svg)`;
        root.style.backgroundSize = 'cover';
        root.style.backgroundPosition = 'center';
        root.append(
          text('h1', 'Qubro Ghost Hunter', heading),
          text('p', 'Phase 1 and 2: the lane and the hall', 'color:#9fd4e8;letter-spacing:0.08em;margin:0;'),
          text(
            'p',
            'Walk up the graveyard lane, through the iron gate, and in through the front door to the dark hall. WASD to walk, mouse to look, ' +
              'F for the flashlight, 1 2 3 for its power, Q for electric capture, R for the ray pointer, E to push the door or pick things up, H for help, M for sound, L for low-flash, P for the performance panel, Esc to pause. Headphones help.',
            small,
          ),
          // v52: a quiet content note before play. In two scares the flashlight stutters; L or the OS reduced-motion setting stops it.
          text('p', 'Horror: sudden screams and a flickering flashlight. Press L for low-flash, M for sound.', small + 'font-size:14px;color:#aebfd8;max-width:48em;'),
          button('Start', handlers.onStart),
        );
      } else if (name === 'paused') {
        root.style.backgroundColor = 'transparent';
        root.append(
          text('p', 'Paused', 'font:600 26px system-ui,sans-serif;letter-spacing:0.08em;color:#e8f6ff;margin:0;'),
          button('Resume', handlers.onResume),
          button('Restart', handlers.onRestartHere),
          button('Quit to title', handlers.onQuit),
          text('p', 'WASD walk · mouse look · F flashlight · 1 2 3 power · Q rope · G sweets · R ray · E use · H help · M sound · L low-flash · P perf · Esc pause', small),
        );
      } else {
        root.style.backgroundColor = '#000';
        root.append(
          text('h1', 'End of phase 1', heading),
          text(
            'p',
            'The door shuts behind you. What waits inside the manor is phase 2, which is not built yet.',
            small,
          ),
          button('Walk the lane again', handlers.onRestart),
        );
      }
    },
  };
}
