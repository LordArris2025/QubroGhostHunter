/**
 * The player's hand holding the phone (`public/art/hand-phone.svg`), fixed at the lower right of the
 * view. The torch beam is the game's spot light; this overlay only dims when the light is off and
 * sways a little while the player walks (not with reduced motion).
 */
export interface Hand {
  setLight(on: boolean): void;
  /** `walking` is 0 or 1; the hand sways more while walking. */
  update(dt: number, walking: number): void;
  hide(): void;
}

export function createHand(parent: HTMLElement): Hand {
  const img = document.createElement('img');
  img.src = `${import.meta.env.BASE_URL}art/hand-phone.svg`;
  img.alt = '';
  img.draggable = false;
  img.style.cssText =
    'position:absolute;right:-3vh;bottom:-9vh;height:66vh;width:auto;pointer-events:none;' +
    'user-select:none;transform-origin:80% 100%;transition:filter 0.25s;';
  parent.appendChild(img);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let on = false;
  let t = 0;
  let amount = 0;
  const filter = () => (on ? 'brightness(1.08) drop-shadow(0 0 18px rgba(170,210,255,0.45))' : 'brightness(0.5) saturate(0.8)');
  img.style.filter = filter();
  return {
    setLight(value) {
      on = value;
      img.style.filter = filter();
    },
    update(dt, walking) {
      if (calm) return;
      t += dt * (1.5 + walking * 4.5);
      amount += (walking - amount) * Math.min(1, dt * 4);
      const x = Math.sin(t) * (0.4 + amount * 1.1);
      const y = Math.abs(Math.sin(t * 0.5)) * (0.4 + amount * 1.4);
      const r = Math.sin(t * 0.7) * (0.4 + amount * 0.8);
      img.style.transform = `translate(${x.toFixed(2)}vh,${y.toFixed(2)}vh) rotate(${r.toFixed(2)}deg)`;
    },
    hide() {
      img.style.display = 'none';
    },
  };
}
