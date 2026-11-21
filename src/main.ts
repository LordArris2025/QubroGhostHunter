import { createFirstPersonControls } from './render/controls';
import { createRenderContext } from './render/scene';

const app = document.getElementById('app');
if (!app) throw new Error('#app not found');

app.style.cssText = 'position:fixed;inset:0;background:#050507;';

const ctx = createRenderContext(app);

// Temporary prompt. The real title and pause screens come in task 13.
const prompt = document.createElement('div');
prompt.textContent = 'Click to start. WASD to move, mouse to look, Esc to release.';
prompt.style.cssText =
  'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;' +
  'color:#cfd8dc;font:16px system-ui,sans-serif;pointer-events:none;';
app.appendChild(prompt);

const controls = createFirstPersonControls(ctx.camera, ctx.renderer.domElement, (locked) => {
  prompt.style.display = locked ? 'none' : 'flex';
});

let last = performance.now();
function frame(now: number) {
  // Clamp dt so a background tab does not cause a huge jump.
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  controls.update(dt);
  ctx.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
