import { createGame, move } from './game/game';
import { openDoorways, resolveMovement, ROOM_RECTS, roomAt } from './game/layout';
import { ITEM_IDS, ROOM_IDS, type RoomId } from './game/manor';
import { createFirstPersonControls } from './render/controls';
import { createLighting } from './render/lights';
import { createManor } from './render/manor';
import { createRenderContext } from './render/scene';

const app = document.getElementById('app');
if (!app) throw new Error('#app not found');

app.style.cssText = 'position:fixed;inset:0;background:#050507;';

const ctx = createRenderContext(app);
const manor = createManor();
ctx.scene.add(manor.group);

// Game state is the source of truth. The renderer only reads it and reports which room you are in.
let game = createGame();
// Testing aid: add ?items=all to the address to start holding every item, so locked doors can be tried.
if (new URLSearchParams(window.location.search).get('items') === 'all') {
  game = { ...game, inventory: [...ITEM_IDS] };
}
manor.setHeldItems(game.inventory);

// Testing aids, all optional in the address:
//   ?room=ballroom   start in the middle of that room
//   ?yaw=90&pitch=0  start looking that way (degrees; 0 = north, 90 = west)
//   ?clean=1         hide the on-screen text, for screenshots
const params = new URLSearchParams(window.location.search);
const wantedRoom = params.get('room') as RoomId | null;
if (wantedRoom && (ROOM_IDS as readonly string[]).includes(wantedRoom)) {
  const r = ROOM_RECTS[wantedRoom];
  ctx.camera.position.x = (r.minX + r.maxX) / 2;
  ctx.camera.position.z = (r.minZ + r.maxZ) / 2;
  game = { ...game, room: wantedRoom };
}

const lighting = createLighting(ctx.scene, ctx.camera);
lighting.setLantern(game.inventory.includes('lantern'));

// Temporary prompt. The real title and pause screens come in task 13.
const prompt = document.createElement('div');
prompt.textContent = 'Click to start. WASD to move, mouse to look, F flashlight, Esc to release.';
prompt.style.cssText =
  'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;' +
  'color:#cfd8dc;font:16px system-ui,sans-serif;pointer-events:none;';
app.appendChild(prompt);

// Temporary room label. The phone HUD replaces it in task 9.
const roomLabel = document.createElement('div');
roomLabel.style.cssText =
  'position:absolute;left:12px;top:10px;color:#7f8c93;font:12px system-ui,sans-serif;' +
  'pointer-events:none;letter-spacing:0.08em;text-transform:uppercase;';
app.appendChild(roomLabel);
const showRoom = () => {
  const flash = lighting.flashlightOn ? 'flashlight on' : 'flashlight off';
  roomLabel.textContent = `${game.room} · ${game.inventory.length} item(s) · ${flash} (F)`;
};
showRoom();

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyF' && !e.repeat) {
    lighting.toggleFlashlight();
    showRoom();
  }
});

const controls = createFirstPersonControls(
  ctx.camera,
  ctx.renderer.domElement,
  (locked) => {
    prompt.style.display = locked ? 'none' : 'flex';
  },
  // Walls and locked doors decide where you can stand.
  (from, to) => resolveMovement(from, to, openDoorways(game.inventory)),
);

if (params.has('yaw') || params.has('pitch')) {
  const yaw = Number(params.get('yaw'));
  const pitch = Number(params.get('pitch'));
  controls.setLook(Number.isFinite(yaw) ? yaw : 0, Number.isFinite(pitch) ? pitch : 0);
}
if (params.get('clean') === '1') {
  prompt.style.display = 'none';
  roomLabel.style.display = 'none';
}

let last = performance.now();
function frame(now: number) {
  // Clamp dt so a background tab does not cause a huge jump.
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  controls.update(dt);
  lighting.update(dt);

  // Crossing a doorway changes the room in the game state.
  const room = roomAt(ctx.camera.position.x, ctx.camera.position.z);
  if (room && room !== game.room) {
    game = move(game, room);
    showRoom();
  }

  ctx.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
