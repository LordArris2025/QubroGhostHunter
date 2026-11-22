import {
  createGame,
  move,
  pickUp,
  tick,
  toggleLight,
  withAllItems,
  type GameState,
} from './game/game';
import { openDoorways, resolveMovement, ROOM_RECTS, roomAt, START_POSITION } from './game/layout';
import { ROOM_IDS, type RoomId } from './game/manor';
import { createRng, type Rng } from './game/rng';
import { createFirstPersonControls } from './render/controls';
import { createItemMarkers } from './render/items';
import { createLighting } from './render/lights';
import { createManor } from './render/manor';
import { createRenderContext, EYE_HEIGHT } from './render/scene';
import { createScreens, type ScreenName } from './ui/screens';
import { createStatusLine } from './ui/status';

const app = document.getElementById('app');
if (!app) throw new Error('#app not found');
app.style.cssText = 'position:fixed;inset:0;background:#050507;';

const ctx = createRenderContext(app);
const manor = createManor();
ctx.scene.add(manor.group);
const markers = createItemMarkers();
ctx.scene.add(markers.group);
const lighting = createLighting(ctx.scene, ctx.camera);

// Testing aids, all optional in the address:
//   ?skip=1          no title screen: the run starts at once (the prologue comes in task 12)
//   ?items=all       start holding every item, so locked doors and the placeholder win can be tried
//   ?room=ballroom   start in the middle of that room
//   ?yaw=90&pitch=0  start looking that way (degrees; 0 = north, 90 = west)
//   ?clean=1         hide the on-screen text and the title, for screenshots
//   ?seed=7          seed of the run (default 2026)
const params = new URLSearchParams(window.location.search);
const clean = params.get('clean') === '1';
const wantedRoom = ((): RoomId | null => {
  const r = params.get('room');
  return r && (ROOM_IDS as readonly string[]).includes(r) ? (r as RoomId) : null;
})();
const baseSeed = Number(params.get('seed')) || 2026;

// Game state is the source of truth. The renderer only reads it and reports facts.
let runs = 0;
let rng: Rng = createRng(baseSeed);
let game: GameState = createGame();
let started = params.get('skip') === '1' || clean;

const controls = createFirstPersonControls(
  ctx.camera,
  ctx.renderer.domElement,
  () => refreshScreen(),
  // Walls and locked doors decide where you can stand.
  (from, to) => resolveMovement(from, to, openDoorways(game.inventory)),
);

const status = createStatusLine(app);
if (clean) status.hide();

/** Builds a new run, with the testing aids applied again, and puts the player at its start. */
function newRun(): GameState {
  let g = createGame();
  if (params.get('items') === 'all') g = withAllItems(g);
  const spot = wantedRoom
    ? {
        x: (ROOM_RECTS[wantedRoom].minX + ROOM_RECTS[wantedRoom].maxX) / 2,
        z: (ROOM_RECTS[wantedRoom].minZ + ROOM_RECTS[wantedRoom].maxZ) / 2,
      }
    : START_POSITION;
  if (wantedRoom) g = { ...g, room: wantedRoom };
  ctx.camera.position.set(spot.x, EYE_HEIGHT, spot.z);
  controls.setLook(0, 0);
  rng = createRng(baseSeed + runs++);
  manor.setHeldItems(g.inventory);
  markers.sync(g.roomItems);
  lighting.setPhoneLight(g.lightOn);
  return g;
}

function startRun() {
  started = true;
  game = newRun();
  refreshScreen();
  controls.lock();
}

const screens = createScreens(app, { onStart: startRun, onRestart: startRun });

/** Which screen the current state needs, or null when the player is in the game. */
function wantedScreen(): ScreenName | null {
  if (!started) return 'title';
  if (game.status === 'won') return 'won';
  if (game.status === 'lost') return 'lost';
  if (!controls.isLocked) return clean ? null : 'paused';
  return null;
}

function refreshScreen() {
  const want = wantedScreen();
  if (want === screens.current) return;
  if (want === null) screens.hide();
  else screens.show(want, game);
}

game = newRun();
if (params.has('yaw') || params.has('pitch')) {
  const yaw = Number(params.get('yaw'));
  const pitch = Number(params.get('pitch'));
  controls.setLook(Number.isFinite(yaw) ? yaw : 0, Number.isFinite(pitch) ? pitch : 0);
}
refreshScreen();

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyF' && !e.repeat && started && controls.isLocked) {
    game = toggleLight(game);
  }
});

let last = performance.now();
function frame(now: number) {
  // Clamp dt so a background tab does not cause a huge jump.
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  controls.update(dt);
  lighting.update(dt);

  // Game time runs only while a run is going and the pointer is locked (R1.6, R1.7).
  if (started && game.status === 'playing' && controls.isLocked) {
    // Crossing a doorway changes the room in the game state.
    const room = roomAt(ctx.camera.position.x, ctx.camera.position.z);
    if (room && room !== game.room) game = move(game, room);

    // Temporary walk-over pickup; task 9 replaces it with E.
    const here = markers.near(
      game.room,
      ctx.camera.position.x,
      ctx.camera.position.z,
      game.roomItems[game.room],
    );
    if (here.length > 0) {
      for (const item of here) game = pickUp(game, item);
      manor.setHeldItems(game.inventory);
      markers.sync(game.roomItems);
    }

    game = tick(game, dt, { roomLit: lighting.hasCandle(game.room) }, rng);
    if (game.status !== 'playing') document.exitPointerLock();
  }

  lighting.setPhoneLight(game.lightOn);
  status.update(game);
  refreshScreen();
  ctx.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
