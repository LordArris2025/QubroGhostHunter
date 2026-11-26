/**
 * v36: the player's life on the phone HUD (cold voice: sans-serif, rounded rectangle, pale cyan glow),
 * as a bar with the number for readability, and a soft red edge on screen when hurt. The red comes in
 * and goes out slowly, never as a flash; with low-flash it is fainter and slower still.
 */
export interface LifeBar {
  set(life: number, max: number): void;
  /** Starts the soft red edge. */
  hurt(lowFlash: boolean): void;
  update(dt: number): void;
  setVisible(on: boolean): void;
}
export function createLifeBar(parent: HTMLElement): LifeBar {
  const box = document.createElement('div');
  box.setAttribute('role', 'meter');
  box.setAttribute('aria-label', 'Life');
  box.style.cssText =
    'position:absolute;left:14px;top:36px;width:220px;padding:6px 10px;border-radius:12px;display:none;' +
    'background:rgba(8,16,26,0.72);border:1px solid rgba(150,220,255,0.35);box-shadow:0 0 10px rgba(95,208,255,0.25);' +
    'font:600 13px system-ui,sans-serif;letter-spacing:0.06em;color:#d8f2ff;pointer-events:none;';
  const label = document.createElement('div');
  label.style.cssText = 'display:flex;justify-content:space-between;margin-bottom:4px;';
  const name = document.createElement('span');
  name.textContent = 'LIFE';
  const num = document.createElement('span');
  label.append(name, num);
  const track = document.createElement('div');
  track.style.cssText = 'height:8px;border-radius:4px;background:rgba(150,220,255,0.15);overflow:hidden;';
  const fill = document.createElement('div');
  fill.style.cssText = 'height:100%;width:100%;border-radius:4px;background:#9fe6ff;transition:width 0.25s linear;';
  track.appendChild(fill);
  box.append(label, track);
  parent.appendChild(box);
  const edge = document.createElement('div');
  edge.style.cssText = 'position:absolute;inset:0;pointer-events:none;opacity:0;display:none;box-shadow:inset 0 0 160px 60px rgba(150,10,10,0.9);';
  parent.appendChild(edge);
  let level = 0;
  let target = 0;
  let rise = 3;
  let hold = 0;
  return {
    set(life, max) {
      const v = Math.max(0, Math.min(max, life));
      num.textContent = `${Math.round(v)} / ${max}`;
      box.setAttribute('aria-valuenow', String(Math.round(v)));
      fill.style.width = `${(100 * v) / max}%`;
      // Cold cyan while healthy, a dull warning red when low (the number stays white for contrast).
      fill.style.background = v / max < 0.3 ? '#ff6a6a' : '#9fe6ff';
    },
    hurt(lowFlash) {
      target = lowFlash ? 0.3 : 0.55;
      rise = lowFlash ? 1.2 : 3;
      hold = 0.6;
    },
    update(dt) {
      if (target > 0) {
        level = Math.min(target, level + dt * rise);
        if (level >= target) {
          hold -= dt;
          if (hold <= 0) target = 0;
        }
      } else level = Math.max(0, level - dt * 0.5);
      edge.style.opacity = level.toFixed(3);
      edge.style.display = level > 0.001 ? 'block' : 'none';
    },
    setVisible(on) {
      box.style.display = on ? 'block' : 'none';
    },
  };
}
