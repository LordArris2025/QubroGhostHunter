import { RELIGHT_LEVEL } from '../game/battery';
import type { GameState } from '../game/game';

/** Words for the phone light, so the player can tell why F did nothing. */
function lightText(state: GameState): string {
  if (state.lightOn) return 'on';
  if (state.exhausted) return `out, back at ${RELIGHT_LEVEL}%`;
  return 'off';
}

/** The one-line text status (task 8). The styled phone HUD replaces it in task 19. */
export function formatStatus(state: GameState): string {
  const items = state.inventory.length > 0 ? state.inventory.join(', ') : 'none';
  return [
    `Room ${state.room}`,
    `Light ${lightText(state)} (F)`,
    `Battery ${Math.round(state.battery)}%`,
    `Sanity ${Math.round(state.sanity)}`,
    `Bottles ${state.bottles}`,
    `Items ${items}`,
  ].join(' · ');
}

export function createStatusLine(parent: HTMLElement): { update(state: GameState): void; hide(): void } {
  const el = document.createElement('div');
  el.setAttribute('role', 'status');
  el.style.cssText =
    'position:absolute;left:12px;right:12px;bottom:10px;color:#9fb4bd;' +
    'font:13px system-ui,sans-serif;letter-spacing:0.04em;pointer-events:none;' +
    'text-shadow:0 0 4px #000;';
  parent.appendChild(el);
  let last = '';
  return {
    update(state) {
      const text = formatStatus(state);
      if (text !== last) {
        el.textContent = text;
        last = text;
      }
    },
    hide() {
      el.style.display = 'none';
    },
  };
}
