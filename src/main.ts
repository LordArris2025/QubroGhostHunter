import { AmbientLight, Vector3, type Light } from 'three';
import { CAPTIONS, type CueId } from './audio/captions';
import { createAudioEngine } from './audio/engine';
import {
  canOpenDoor,
  createOutside as createWalk,
  ghostSignal,
  openDoor,
  resolveOutside,
  START_POSITION,
  stepOutside,
  type BeatId,
  type OutsideState,
} from './game/outside';
import { createFirstPersonControls } from './render/controls';
import { createHands, HAND_LAYER } from './render/hands';
import { createOutside } from './render/outside';
import { createRenderContext, EYE_HEIGHT } from './render/scene';
import { createHelpPanel } from './ui/help';
import { createPhase1Screens, type Phase1Screen } from './ui/phase1';
import { createPromptLine } from './ui/prompt';

/**
 * Phase 1 (v22): the walk outside the manor, from the graveyard lane to the front door, with sound.
 * The interior game of v19 to v21 is kept in `main-interior.ts` and is not loaded.
 *
 * Testing aids in the address (all optional):
 *   ?skip=1     no title screen (the mouse still has to be captured by a click)
 *   ?z=10       start at that z along the lane (44 = the start, 0 = the gate, -18 = the yard by the door)
 *   ?yaw=90     start looking that way, in degrees (0 = north, towards the manor)
 *   ?clean=1    hide all on-screen text and the hands, for screenshots (also skips the title)
 */
const app = document.getElementById('app');
if (!app) throw new Error('#app not found');
app.style.cssText = 'position:fixed;inset:0;background:#050507;overflow:hidden;';

const params = new URLSearchParams(window.location.search);
const clean = params.get('clean') === '1';
const startZ = Number.isFinite(Number(params.get('z'))) && params.has('z') ? Number(params.get('z')) : START_POSITION.z;

const ctx = createRenderContext(app);
ctx.camera.far = 420;
ctx.camera.updateProjectionMatrix();
for (const child of ctx.scene.children) {
  if (child instanceof AmbientLight) child.intensity = 0.25; // the outside gets its light from the moon
}
const world = createOutside(ctx.scene, ctx.camera);
ctx.scene.add(world.group);

const audio = createAudioEngine();
const prompt = createPromptLine(app);
const hands = createHands(ctx.camera);

// Two passes: the world, then the hands on their own layer over it, so they never sink into a fence.
// Lights light both layers. The sky sphere replaces the flat background colour.
ctx.scene.background = null;
ctx.renderer.setClearColor(0x05070d, 1);
ctx.renderer.autoClear = false;
ctx.scene.traverse((o) => {
  if ((o as Light).isLight && o.layers.mask === 1) o.layers.enableAll();
});
function renderFrame(): void {
  const { renderer, scene, camera } = ctx;
  renderer.clear();
  camera.layers.set(0);
  renderer.render(scene, camera);
  renderer.clearDepth();
  camera.layers.set(HAND_LAYER);
  renderer.render(scene, camera);
  camera.layers.set(0);
}
const lens = new Vector3();
let rayOn = true;
// A small dot in the middle: the end of the ray pointer. The objective is always on screen, top left.
const dot = document.createElement('div');
dot.style.cssText =
  'position:absolute;left:50%;top:50%;width:5px;height:5px;margin:-2.5px 0 0 -2.5px;border-radius:50%;' +
  'background:rgba(190,235,255,0.75);box-shadow:0 0 6px rgba(95,208,255,0.8);pointer-events:none;display:none;';
app.appendChild(dot);
const objective = document.createElement('div');
objective.textContent = 'Reach the front door of the manor · H: help';
objective.style.cssText =
  'position:absolute;left:14px;top:12px;color:#7f98a8;font:13px system-ui,sans-serif;letter-spacing:0.05em;' +
  'pointer-events:none;text-shadow:0 0 4px #000;display:none;';
app.appendChild(objective);
const help = createHelpPanel(app, closeHelp);
if (clean) {
  prompt.hide();
  hands.setVisible(false);
}

let walk: OutsideState = createWalk();
let started = params.get('skip') === '1' || clean;
let phoneOn = false;
let bushEyes = 0;
let bushEyesTarget = 0;
let doorEyes = 0;
let doorEyesTarget = 0;
let endTime = -1;
let stepDistance = 0;
/** Things that happen a few seconds after a beat. Time here is game time, so it stops when paused. */
let later: Array<{ at: number; run: () => void }> = [];

function after(seconds: number, run: () => void): void {
  later.push({ at: walk.time + seconds, run });
}

function cue(id: CueId): void {
  audio.play(id);
  const caption = CAPTIONS[id];
  if (caption) prompt.say(caption, 4200);
}

const controls = createFirstPersonControls(
  ctx.camera,
  ctx.renderer.domElement,
  () => refreshScreen(),
  (from, to) => resolveOutside(from, to),
  2.3,
);

function place(): void {
  ctx.camera.position.set(0, EYE_HEIGHT, startZ);
  controls.setLook(Number(params.get('yaw')) || 0, Number(params.get('pitch')) || 0);
}

function startRun(): void {
  audio.start(); // from the Start click: browsers allow audio only after a gesture (R19.1)
  walk = createWalk();
  later = [];
  phoneOn = false;
  bushEyes = bushEyesTarget = doorEyes = doorEyesTarget = 0;
  endTime = -1;
  stepDistance = 0;
  world.setDoorOpen(0);
  world.setBushEyes(0);
  world.setDoorEyes(0);
  hands.setLight(false);
  help.hide();
  place();
  started = true;
  refreshScreen();
  controls.lock();
}

const screens = createPhase1Screens(app, { onStart: startRun, onRestart: startRun });

function wantedScreen(): Phase1Screen | null {
  if (!started) return 'title';
  if (help.isOpen) return null;
  if (walk.finished && endTime >= END_FADE_START) return 'end';
  if (!controls.isLocked && !walk.finished) return clean ? null : 'paused';
  return null;
}

function refreshScreen(): void {
  const want = wantedScreen();
  if (want === screens.current) return;
  if (want === null) screens.hide();
  else screens.show(want);
}

/** What happens at each beat: a sound, a caption, and sometimes something to see. */
function onBeat(beat: BeatId): void {
  switch (beat) {
    case 'owl':
      cue('owl');
      break;
    case 'dog':
      cue('dog');
      break;
    case 'moon':
      cue('dogStops');
      after(1.2, () => {
        cue('cry');
        world.startMoonFigure();
      });
      break;
    case 'gate':
      cue('leaves');
      bushEyesTarget = 1;
      after(2, () => cue('feet'));
      break;
    case 'pass':
      cue('creak');
      break;
    case 'door':
      doorEyesTarget = 1;
      after(2.5, () => cue('giggle'));
      after(3.8, () => {
        doorEyesTarget = 0;
        cue('running');
      });
      after(6, () => audio.hush());
      break;
    case 'end':
      endTime = 0;
      break;
  }
}

const END_FADE_START = 3;
const END_FADE_LENGTH = 2.5;

function pushDoor(): void {
  const r = openDoor(walk, { x: ctx.camera.position.x, z: ctx.camera.position.z });
  walk = r.state;
  for (const b of r.fired) onBeat(b);
}

/** Opens the help panel. The mouse is released so the panel can be clicked shut. */
function openHelp(): void {
  help.show();
  document.exitPointerLock();
}

function closeHelp(): void {
  help.hide();
  controls.lock();
  refreshScreen();
}

// A click while the ray points at the help sign opens the help.
window.addEventListener('mousedown', (e) => {
  if (e.button === 0 && started && controls.isLocked && !walk.finished && world.helpHovered) openHelp();
});

window.addEventListener('keydown', (e) => {
  if (e.repeat || !started) return;
  if (e.code === 'KeyH') {
    if (help.isOpen) closeHelp();
    else if (controls.isLocked && !walk.finished) openHelp();
    return;
  }
  if (e.code === 'KeyM') {
    prompt.say(audio.toggleMute() ? 'Sound off.' : 'Sound on.', 1800);
    return;
  }
  if (!controls.isLocked || walk.finished) return;
  if (e.code === 'KeyR') {
    rayOn = !rayOn;
    prompt.say(rayOn ? 'Ray pointer on.' : 'Ray pointer off.', 1500);
  } else if (e.code === 'KeyF') {
    phoneOn = !phoneOn;
    hands.setLight(phoneOn);
    audio.play('click');
  } else if (e.code === 'KeyE') {
    pushDoor();
  }
});

place();
if (started && clean) hands.setLight(false);
refreshScreen();

let last = performance.now();
let lastX = ctx.camera.position.x;
let lastZ = ctx.camera.position.z;
function frame(now: number): void {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  controls.update(dt);

  // Game time runs only while the walk is going and the mouse is captured (pause = release the mouse).
  const playing = started && controls.isLocked && !walk.finished;
  world.setPointerEnabled(playing && rayOn);
  const showHud = !clean && started && !walk.finished;
  dot.style.display = showHud && controls.isLocked ? 'block' : 'none';
  objective.style.display = showHud ? 'block' : 'none';
  let walking = 0;
  if (playing) {
    const p = { x: ctx.camera.position.x, z: ctx.camera.position.z };
    const moved = Math.hypot(p.x - lastX, p.z - lastZ);
    walking = dt > 0 && moved / dt > 0.3 ? 1 : 0;
    stepDistance += moved;
    if (stepDistance > 0.8) {
      stepDistance = 0;
      audio.step();
    }
    const r = stepOutside(walk, dt, p);
    walk = r.state;
    for (const b of r.fired) onBeat(b);
    const due = later.filter((l) => l.at <= walk.time);
    later = later.filter((l) => l.at > walk.time);
    for (const l of due) l.run();
    prompt.setPrompt(canOpenDoor(walk, p) ? 'E: push the door open' : null);
  } else if (!walk.finished) {
    prompt.setPrompt(null);
  }
  lastX = ctx.camera.position.x;
  lastZ = ctx.camera.position.z;

  // The door opens, the light spills out, and the screen fades to black (the door shuts behind you).
  if (walk.finished && endTime >= 0) {
    endTime += dt;
    prompt.setPrompt(null);
    world.setDoorOpen(endTime / 2);
    if (endTime > 1 && !endSoundPlayed) {
      endSoundPlayed = true;
      cue('doorShut');
    }
    if (endTime >= END_FADE_START) {
      refreshScreen();
      screens.fadeEnd((endTime - END_FADE_START) / END_FADE_LENGTH);
    }
    if (endTime >= END_FADE_START + END_FADE_LENGTH && document.pointerLockElement) document.exitPointerLock();
  } else {
    endSoundPlayed = false;
  }

  bushEyes += (bushEyesTarget - bushEyes) * Math.min(1, dt * 0.8);
  doorEyes += (doorEyesTarget - doorEyes) * Math.min(1, dt * 3);
  world.setBushEyes(bushEyes);
  world.setDoorEyes(doorEyes);
  hands.update(dt, walking, ghostSignal(walk, { x: ctx.camera.position.x, z: ctx.camera.position.z }));
  ctx.camera.updateMatrixWorld();
  world.setRayOrigin(hands.lensWorldPosition(lens));
  world.update(dt, ctx.camera.position.x, ctx.camera.position.z);
  refreshScreen();
  renderFrame();
  requestAnimationFrame(frame);
}
let endSoundPlayed = false;
requestAnimationFrame(frame);
