import { AmbientLight, Vector3, type Light } from 'three';
import { CAPTIONS, type CueId } from './audio/captions';
import { createAudioEngine, DOG_HOWL_SECONDS } from './audio/engine';
import {
  canOpenDoor,
  canPickUpBook,
  createOutside as createWalk,
  dropBook,
  ghostSignal,
  goodGhostPath,
  LANE_NOTE_TEXT,
  openDoor,
  pickUpBook,
  resolveOutside,
  START_POSITION,
  stepOutside,
  type BeatId,
  type GoodGhostPath,
  type OutsideState,
} from './game/outside';
import { createGoodGhost } from './render/good-ghost';
import {
  canReadNotebook,
  createHall as createHallState,
  HALL_START,
  hallSignal,
  NOTEBOOK_TEXT,
  readNotebook,
  resolveHall,
  stepHall,
  type HallState,
} from './game/hall';
import {
  chandelierLoad,
  createPack,
  cryCaptionAt,
  cryLoudnessAt,
  DROP_Y,
  CAPTURE_POINTS,
  DUST_POINTS,
  HUSH_LEAD,
  isDone,
  isSeen,
  kindOf,
  LIFE_MAX,
  OIL_FLOOR_Y,
  OIL_WALL_X,
  type Level,
  lightWorks,
  PACK,
  placeSweets,
  toyolAbout,
  TOYOL_Y,
  laughCaptionAt,
  memberOf,
  mouthOpenness,
  packSignal,
  PERCH,
  stepPack,
  throwLasso,
  type Member,
  type PackEvent,
  type PackInput,
  type PackState,
  type Role,
} from './game/pack';
import { CEILING_Y } from './game/pontianak';
import { createFirstPersonControls } from './render/controls';
import { createLasso } from './render/lasso';
import { createPontianak, type PontianakView } from './render/pontianak';
import { createDust } from './render/dust';
import { createSweets } from './render/sweets';
import { createToyol } from './render/toyol';
import { createOrangMinyak } from './render/orang-minyak';
import { createLifeBar } from './ui/life';
import { createLevelMenu } from './ui/levels';
import { createHands, HAND_LAYER, TORCH_LEVELS } from './render/hands';
import { createHall } from './render/hall';
import { createOutside } from './render/outside';
import { createStatsPanel } from './render/stats';
import { createRenderContext, EYE_HEIGHT } from './render/scene';
import { createHelpPanel } from './ui/help';
import { createNoteOverlay } from './ui/notes';
import { createPhase1Screens, type Phase1Screen } from './ui/phase1';
import { createPromptLine } from './ui/prompt';

/**
 * Phase 1 (v22): the walk outside the manor, from the graveyard lane to the front door, with sound.
 * Phase 2 (v26): through the door into the dark hall (old sheeted and broken furniture, portraits,
 * the chandelier, the notebook).
 * v30: 10 to 20 s after you come in, the pontianak wakes and hunts (logic in `game/pontianak.ts`).
 * v32: three of them hunt at once, each with her own role (logic in `game/pack.ts`): on the ceiling,
 * on the chandelier, on the floor. The electric rope (Q) ties a weak one; hold the beam to bottle her.
 * v34: the floor one is out of play for now; once two pontianak are caught, two toyol come in. G sets
 * down sweets that lure a toyol to eat. Every ghost is caught the same way: weaken it with the light,
 * then the rope into a bottle (100) or power 3 held on it until it turns to dust (50).
 * v36: a level menu (1 to 3) before the hall; at level 2 and 3 the floor pontianak is back and two
 * orang minyak come in after the toyol. The player has life (a bar on the HUD) apart from sanity:
 * strikes take life, a soft red edge and "[you are hurt]" show it, and lose = life 0 or sanity 0.
 * The interior game of v19 to v21 is kept in `main-interior.ts` and is not loaded.
 *
 * Testing aids in the address (all optional):
 *   ?skip=1     no title screen (the mouse still has to be captured by a click)
 *   ?z=10       start at that z along the lane (44 = the start, 0 = the gate, -18 = the yard by the door)
 *   ?yaw=90     start looking that way, in degrees (0 = north, towards the manor)
 *   ?hall=1     start inside the hall (phase 2), skipping the walk (?x= and ?z= place you in it)
 *   ?light=1    start with the flashlight on (?power=1..3 sets its power)
 *   ?wake=2     the first pontianak wakes after that many seconds in the hall (the other 2 s later)
 *   ?toyol=1    start with every pontianak in a bottle: the toyol come in at once
 *   ?oil=1      start with every pontianak and toyol caught: the orang minyak come in (level 2 or 3)
 *   ?level=1..3 skip the level menu and play that level
 *   ?show=oil|oil-rest|oil-wall|hurt   an orang minyak crawling on the boards, clinging still to
 *               the left wall, crawling up it; or the life bar just after a strike
 *   ?show=ceiling|drop|chandelier|mouth|lasso   one pontianak is posed and held still (screenshots;
 *               the logic is frozen). ?show=1 is the old pose: one hangs weak in front of you
 *   ?show=toyol|toyol-rest|toyol-eat|toyol-lasso|toyol-dust   the same for a toyol (running, at rest,
 *               eating the sweets, tied by the rope, turning to dust)
 *   ?lowflash=1 low-flash mode (also the L key): no light stutter, dimmer sparks
 *   ?moon=0.5   outside: the pale figure over the roof is held still at that point of her crossing (0 to 1; v43, screenshots)
 *   ?tower=1    outside: the pale shape behind the tower window is held still in mid-pass (v43, screenshots)
 *   ?good=0.4   outside: the good ghost is held still at that point of her crossing, 6 m ahead (0 to 1; v53, screenshots)
 *   ?auto=1     the hall runs without a captured mouse (for headless checks with ?clean=1); outside, no pause screen (v43)
 *   ?clean=1    hide all on-screen text and the hands, for screenshots (also skips the title)
 */
const app = document.getElementById('app');
if (!app) throw new Error('#app not found');
app.style.cssText = 'position:fixed;inset:0;background:#050507;overflow:hidden;';

const params = new URLSearchParams(window.location.search);
const clean = params.get('clean') === '1';
const autoplay = params.get('auto') === '1';
const startZ = Number.isFinite(Number(params.get('z'))) && params.has('z') ? Number(params.get('z')) : START_POSITION.z;

const ctx = createRenderContext(app);
ctx.camera.far = 420;
ctx.camera.updateProjectionMatrix();
for (const child of ctx.scene.children) {
  if (child instanceof AmbientLight) child.intensity = 0.25; // the outside gets its light from the moon
}
const world = createOutside(ctx.scene, ctx.camera);
ctx.scene.add(world.group);
/** v53: the good ghost who crosses the lane and leaves the notebook (part of the outside, hidden with it). */
const goodGhost = createGoodGhost(ctx.camera);
world.group.add(goodGhost.group);
const outsideFog = ctx.scene.fog;
const hall = createHall(ctx.camera);
ctx.scene.add(hall.group);
const ROLES: readonly Role[] = PACK.map((p) => p.role);
const viewOf = (r: Role): PontianakView => (kindOf(r) === 'toyol' ? createToyol(r) : kindOf(r) === 'orangMinyak' ? createOrangMinyak(r) : createPontianak(r));
const ghosts = Object.fromEntries(ROLES.map((r) => [r, viewOf(r)])) as Readonly<Record<Role, PontianakView>>;
for (const r of ROLES) hall.group.add(ghosts[r].group);
const lasso = createLasso();
hall.group.add(lasso.group);
const dust = createDust();
hall.group.add(dust.group);
const sweets = createSweets();
hall.group.add(sweets.group);
const baseAmbient = ctx.scene.children.filter((c): c is AmbientLight => c instanceof AmbientLight);

const audio = createAudioEngine();
const prompt = createPromptLine(app);
const lifeBar = createLifeBar(app);
const levelMenu = createLevelMenu(app);
const paramLevel = [1, 2, 3].includes(Number(params.get('level'))) ? (Number(params.get('level')) as Level) : null;
let level: Level = paramLevel ?? 1;
const hands = createHands(ctx.camera);
const stats = createStatsPanel(ctx.camera, ctx.renderer);
let frameDt = 0;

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
  stats.beginGpu();
  renderer.clear();
  camera.layers.set(0);
  renderer.render(scene, camera);
  renderer.clearDepth();
  camera.layers.set(HAND_LAYER);
  renderer.render(scene, camera);
  camera.layers.set(0);
  stats.endGpu();
  stats.end(frameDt);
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
const note = createNoteOverlay(app, closeNote);
// A black cover for the passage through the door into the hall.
const blackout = document.createElement('div');
blackout.style.cssText = 'position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;';
app.appendChild(blackout);
type Mode = 'outside' | 'hall';
let mode: Mode = 'outside';
let hallState: HallState = createHallState();
let hallFade = 0;
let hallSounds: Array<{ at: number; cue: CueId; every: number }> = [];
let pack: PackState = createPack(1);
let power: 1 | 2 | 3 = 1;
let lowFlash = params.get('lowflash') === '1';
/** The logic is held still for a posed screenshot (?show=...). */
let frozen = false;
/** Hall sounds and cries are held back until this pack time (the silence before an attack). */
let silentUntil = 0;
let struggleCaptioned = false;
let nextCry = 0;
let laughNext = true;
let nextCrawl = 0;
let nextFeet = 0;
let hallOver = false;
// The end of a run in the hall: captured (won) or lost. Plain screen, the phone's cold voice.
const endCard = document.createElement('div');
endCard.style.cssText =
  'position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;' +
  'text-align:center;background:rgba(0,0,0,0.88);color:#cfd8dc;font:16px system-ui,sans-serif;';
app.appendChild(endCard);
function showEnd(won: boolean, why: string): void {
  hallOver = true;
  document.exitPointerLock();
  endCard.replaceChildren();
  const h = document.createElement('h1');
  h.textContent = won ? 'The pontianak is in the bottle' : 'The hall takes you';
  h.style.cssText = `font:600 34px Georgia,serif;letter-spacing:0.06em;margin:0;color:${won ? '#e8eef5' : '#ff6a6a'};`;
  const p = document.createElement('p');
  p.textContent = why;
  p.style.cssText = 'max-width:34em;line-height:1.55;color:#9fb4bd;margin:0;';
  const again = document.createElement('button');
  again.textContent = 'Try the hall again';
  again.style.cssText = 'font:16px system-ui,sans-serif;padding:10px 30px;color:#cfd8dc;background:#0b1424;border:1px solid #6f8fa8;border-radius:8px;cursor:pointer;';
  again.addEventListener('click', () => {
    endCard.style.display = 'none';
    chooseLevel();
  });
  const quit = document.createElement('button');
  quit.textContent = 'Quit to title';
  quit.style.cssText = again.style.cssText;
  quit.addEventListener('click', quitToTitle);
  endCard.append(h, p, again, quit);
  endCard.style.display = 'flex';
}
if (clean) {
  prompt.hide();
  hands.setVisible(false);
  stats.setVisible(false);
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
/** v44: the far dog barks, howls DOG_HOWL_AFTER s later, and is cut DOG_CUT_AFTER s after it began. */
const DOG_HOWL_AFTER = 2.4;
const DOG_CUT_AFTER = DOG_HOWL_AFTER + DOG_HOWL_SECONDS + 0.9;
let dogAt = 0;
/** v53: the good ghost's crossing on this walk, once her beat has come. */
let ghostPath: GoodGhostPath | null = null;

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
  (from, to) => (mode === 'hall' ? resolveHall(from, to) : resolveOutside(from, to)),
  2.3,
);

function place(): void {
  ctx.camera.position.set(0, EYE_HEIGHT, startZ);
  controls.setLook(Number(params.get('yaw')) || 0, Number(params.get('pitch')) || 0);
}

/** v36: the level menu before the hall (skipped with ?level=N), then the hall. */
function chooseLevel(): void {
  if (paramLevel) {
    enterHall(paramLevel);
    hallFade = params.get('hall') === '1' ? 0 : 1;
    controls.lock();
    return;
  }
  document.exitPointerLock();
  levelMenu.show((l) => {
    enterHall(l);
    controls.lock();
    refreshScreen();
  });
  refreshScreen();
}
/** Through the door: the outside goes away, the dark hall comes up out of black. */
function enterHall(chosen: Level = level): void {
  level = chosen;
  mode = 'hall';
  hallState = createHallState();
  hallFade = 1;
  world.group.visible = false;
  world.setPointerEnabled(false);
  hall.enter(ctx.scene);
  hall.setNotebookTaken(false);
  pack = createPack(1 + Math.floor(Math.random() * 1e6), undefined, level);
  if (params.has('wake')) {
    const w = Math.max(0, Number(params.get('wake')) || 0);
    pack = { ...pack, members: pack.members.map((m, i) => (Number.isFinite(m.wakeAt) ? { ...m, wakeAt: w + 2 * i } : m)), nextAttackAt: w + 7 };
  }
  if (params.get('toyol') === '1') pack = { ...pack, members: pack.members.map((m) => (kindOf(m.role) === 'pontianak' ? { ...m, phase: 'captured' as const } : m)) };
  if (params.get('oil') === '1') pack = { ...pack, members: pack.members.map((m) => (kindOf(m.role) !== 'orangMinyak' ? { ...m, phase: 'captured' as const } : m)) };
  frozen = false;
  if (params.has('show')) posePack(params.get('show') ?? '1');
  silentUntil = 0;
  struggleCaptioned = false;
  for (const r of ROLES) ghosts[r].setSink(null);
  nextCry = 0;
  nextCrawl = 0;
  hallOver = false;
  endCard.style.display = 'none';
  for (const a of baseAmbient) a.intensity = 0.01;
  ctx.camera.position.set(HALL_START.x, EYE_HEIGHT, HALL_START.z);
  controls.setLook(0, 0);
  audio.enterHall();
  later = [];
  // The house is not quiet: a board, the chandelier, the walls. Times in seconds of hall time.
  hallSounds = [
    { at: 6, cue: 'floorCreak', every: 14 },
    { at: 13.3, cue: 'chandelier', every: 17 },
    { at: 24, cue: 'groan', every: 47 },
    { at: 3, cue: 'chain', every: 11 },
    { at: 9, cue: 'spiders', every: 19 },
    { at: 18, cue: 'knock', every: 29 },
    { at: 33, cue: 'upstairs', every: 41 },
    { at: 44, cue: 'whisper', every: 37 },
  ];
  objective.textContent = 'The hall. Look around with the flashlight (F) · H: help';
}
/** Testing aid: one pontianak posed and held still in front of the start, for screenshots. */
function posePack(show: string): void {
  const z = HALL_START.z;
  const pose: Record<string, { role: Role; patch: Partial<Member> }> = {
    '1': { role: 'chandelier', patch: { phase: 'weak', pos: { x: 0, y: 1.9, z: z - 2.6 } } },
    ceiling: { role: 'ceiling', patch: { phase: 'roam', pos: { x: 0.4, y: CEILING_Y, z: z - 3.2 } } },
    drop: { role: 'ceiling', patch: { phase: 'windup', pos: { x: 0, y: DROP_Y, z: z - 1.1 } } },
    chandelier: { role: 'chandelier', patch: { phase: 'perch', pos: PERCH } },
    mouth: { role: 'chandelier', patch: { phase: 'loom', pos: { x: 0, y: 1.68, z: z - 1.45 } } },
    lasso: { role: 'chandelier', patch: { phase: 'bound', pos: { x: 0, y: 1.75, z: z - 3 }, bind: 0.45 } },
    toyol: { role: 'toyolA', patch: { phase: 'roam', pos: { x: 0.2, y: TOYOL_Y, z: z - 2.2 } } },
    'toyol-rest': { role: 'toyolA', patch: { phase: 'perch', pos: { x: 0, y: TOYOL_Y, z: z - 2 } } },
    'toyol-eat': { role: 'toyolA', patch: { phase: 'eat', pos: { x: 0, y: TOYOL_Y, z: z - 2 } } },
    'toyol-lasso': { role: 'toyolA', patch: { phase: 'bound', pos: { x: 0, y: 0.9, z: z - 2.6 }, bind: 0.45 } },
    'toyol-dust': { role: 'toyolA', patch: { phase: 'weak', pos: { x: 0, y: TOYOL_Y, z: z - 2.2 } } },
    oil: { role: 'oilA', patch: { phase: 'roam', pos: { x: 0, y: OIL_FLOOR_Y, z: z - 2.6 } } },
    'oil-rest': { role: 'oilA', patch: { phase: 'perch', pos: { x: -OIL_WALL_X, y: 1.9, z: z - 3.4 } } },
    'oil-wall': { role: 'oilA', patch: { phase: 'roam', pos: { x: -OIL_WALL_X, y: 2.1, z: z - 3.4 } } },
    hurt: { role: 'ceiling', patch: { phase: 'retreat', pos: { x: 0.3, y: CEILING_Y, z: z - 3 } } },
  };
  const p = pose[show] ?? pose['1'];
  if (!p) return;
  if (show.startsWith('oil') && !pack.members.some((m) => m.role === 'oilA')) return; // level 2 or 3 only
  const at = p.patch.pos ?? PERCH;
  pack = {
    ...pack,
    members: pack.members.map((m) => (m.role === p.role ? { ...m, ...p.patch, target: at, phaseTime: 0.7, stay: 1e9, wakeAt: 0 } : { ...m, wakeAt: 1e9 })),
    nextAttackAt: 1e9,
  };
  frozen = true;
  if (show === 'hurt')
    window.setTimeout(() => {
      pack = { ...pack, life: LIFE_MAX - 35 };
      lifeBar.hurt(lowFlash);
      cue('hurt');
    }, 400);
  if (show === 'toyol-eat') pack = { ...pack, sweets: { x: 0, y: 0.05, z: z - 2 + 0.25 } };
  if (show === 'lasso' || show === 'toyol-lasso') window.setTimeout(() => lassoAt(p.role, true), 300);
  if (show === 'toyol-dust')
    window.setTimeout(() => {
      pack = { ...pack, members: pack.members.map((m) => (m.role === p.role ? { ...m, phase: 'dust' as const } : m)) };
      turnToDust(p.role);
    }, 600);
}
function leaveHall(): void {
  mode = 'outside';
  lifeBar.setVisible(false);
  hall.group.visible = false;
  world.group.visible = true;
  ctx.scene.fog = outsideFog;
  for (const a of baseAmbient) a.intensity = 0.25;
  blackout.style.opacity = '0';
  objective.textContent = 'Reach the front door of the manor · H: help';
}
function startRun(): void {
  audio.start(); // from the Start click: browsers allow audio only after a gesture (R19.1)
  leaveHall();
  walk = createWalk();
  later = [];
  ghostPath = null;
  goodGhost.reset();
  phoneOn = false;
  bushEyes = bushEyesTarget = doorEyes = doorEyesTarget = 0;
  endTime = -1;
  stepDistance = 0;
  world.setDoorOpen(0);
  world.setBushEyes(0);
  world.setDoorEyes(0);
  hands.setLight(false);
  hands.setPower(1);
  power = 1;
  help.hide();
  place();
  started = true;
  refreshScreen();
  controls.lock();
}

/** v37: back to the title screen. A fresh load of the page, so every sound and timer stops cleanly. */
function quitToTitle(): void {
  window.location.assign(`${window.location.pathname}`);
}
const screens = createPhase1Screens(app, {
  onStart: startRun,
  onRestart: startRun,
  onResume: () => controls.lock(),
  // In the hall: the level menu again; outside: the walk from the lane again.
  onRestartHere: () => {
    if (mode === 'hall') {
      hallOver = true;
      chooseLevel();
    } else startRun();
  },
  onQuit: quitToTitle,
});

function wantedScreen(): Phase1Screen | null {
  if (!started) return 'title';
  if (help.isOpen || note.isOpen || levelMenu.isOpen) return null;
  if (mode === 'hall') return !controls.isLocked && !clean && !autoplay && !hallOver ? 'paused' : null;
  if (!controls.isLocked && !walk.finished) return clean || autoplay ? null : 'paused';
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
      dogAt = walk.time;
      after(DOG_HOWL_AFTER, () => cue('dogHowl'));
      break;
    case 'moon':
      // v44: the dog barks and howls in full first (walking at once, you reach the moon a second after
      // the dog starts), then it stops at once, in the middle of a bark.
      after(Math.max(0, dogAt + DOG_CUT_AFTER - walk.time), () => {
        cue('dogStops');
        after(1.2, () => {
          cue('cry');
          world.startMoonFigure();
        });
      });
      break;
    case 'goodGhost': {
      // v53 (owner): the good ghost, the pontianak's daughter (our own invention), drifts once across the
      // lane ahead of you, slowly and see-through, and lets a notebook fall. The night goes quiet first.
      const path = goodGhostPath({ x: ctx.camera.position.x, z: ctx.camera.position.z });
      ghostPath = path;
      audio.silence(5);
      after(0.9, () => {
        goodGhost.start(path);
        cue('goodGhost');
      });
      break;
    }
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

/** Picks up the notebook and reads it. The mouse is released so the page can be clicked shut. */
function openNotebook(): void {
  const p = { x: ctx.camera.position.x, z: ctx.camera.position.z };
  if (!canReadNotebook(p)) return;
  const first = !hallState.notebookRead;
  hallState = readNotebook(hallState, p);
  hall.setNotebookTaken(true);
  cue('page');
  note.show(NOTEBOOK_TEXT);
  document.exitPointerLock();
  if (first) objective.textContent = 'Be careful in the hall. Keep the light with you · H: help';
}
/** v53: picks up the notebook the good ghost let fall on the lane, and reads it (optional: nothing waits for it). */
function openLaneNote(): void {
  const p = { x: ctx.camera.position.x, z: ctx.camera.position.z };
  if (!canPickUpBook(walk, p)) return;
  walk = pickUpBook(walk, p);
  goodGhost.setBookTaken(true);
  cue('page');
  note.show(LANE_NOTE_TEXT);
  document.exitPointerLock();
}
function closeNote(): void {
  note.hide();
  controls.lock();
  refreshScreen();
}
function closeHelp(): void {
  help.hide();
  controls.lock();
  refreshScreen();
}

// A click while the ray points at the help sign opens the help.
window.addEventListener('mousedown', (e) => {
  if (e.button !== 0 || !started || !controls.isLocked) return;
  if (mode === 'hall') {
    if (hall.helpHovered) openHelp();
    else if (hall.notebookHovered) openNotebook();
  } else if (!walk.finished && world.helpHovered) openHelp();
});

// Right click: the electric button, like Q.
window.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('mousedown', (e) => {
  if (e.button === 2 && started && (controls.isLocked || autoplay) && mode === 'hall') electric();
});
window.addEventListener('keydown', (e) => {
  if (e.repeat || !started) return;
  if (e.code === 'KeyH') {
    if (help.isOpen) closeHelp();
    else if (controls.isLocked && (mode === 'hall' || !walk.finished)) openHelp();
    return;
  }
  if (e.code === 'KeyP') {
    prompt.say(stats.toggle() ? 'Performance panel on.' : 'Performance panel off.', 1500);
    return;
  }
  if (e.code === 'KeyL') {
    lowFlash = !lowFlash;
    prompt.say(lowFlash ? 'Low-flash mode on: no light stutter, softer sparks.' : 'Low-flash mode off.', 2200);
    return;
  }
  if (e.code === 'KeyM') {
    prompt.say(audio.toggleMute() ? 'Sound off.' : 'Sound on.', 1800);
    return;
  }
  if ((!controls.isLocked && !autoplay) || (mode === 'outside' && walk.finished)) return;
  if (e.code === 'KeyR') {
    rayOn = !rayOn;
    prompt.say(rayOn ? 'Ray pointer on.' : 'Ray pointer off.', 1500);
  } else if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3') {
    const lvl = Number(e.code.slice(5)) as 1 | 2 | 3;
    hands.setPower(lvl);
    power = lvl;
    if (!phoneOn) {
      phoneOn = true;
      hands.setLight(true);
    }
    audio.play('click');
    prompt.say(`Flashlight power ${lvl}.`, 1500);
  } else if (e.code === 'KeyQ') {
    if (mode === 'hall') electric();
  } else if (e.code === 'KeyG') {
    if (mode === 'hall') setSweets();
  } else if (e.code === 'KeyF') {
    phoneOn = !phoneOn;
    hands.setLight(phoneOn);
    audio.play('click');
  } else if (e.code === 'KeyE') {
    if (mode === 'outside') {
      if (canPickUpBook(walk, { x: ctx.camera.position.x, z: ctx.camera.position.z })) openLaneNote();
      else pushDoor();
    }
    else if (canReadNotebook({ x: ctx.camera.position.x, z: ctx.camera.position.z })) openNotebook();
    else if (ctx.camera.position.z > -2.2 && Math.abs(ctx.camera.position.x) < 1.6) prompt.say('The door will not open.', 2200);
  }
});

place();
if (params.get('hall') === '1') {
  started = true;
  if (paramLevel) {
    enterHall(paramLevel);
    hallFade = 0;
  } else chooseLevel();
  if (params.has('x')) ctx.camera.position.x = Number(params.get('x')) || 0;
  if (params.has('z')) ctx.camera.position.z = startZ;
  controls.setLook(Number(params.get('yaw')) || 0, Number(params.get('pitch')) || 0);
}
if (params.has('power')) {
  power = Math.min(3, Math.max(1, Number(params.get('power')) || 1)) as 1 | 2 | 3;
  hands.setPower(power);
}
if (params.get('light') === '1') {
  phoneOn = true;
  hands.setLight(true);
}
if (params.has('moon')) world.startMoonFigure(Number(params.get('moon')) || 0.5);
if (params.get('tower') === '1') world.holdTowerGhost();
if (params.has('good')) {
  ghostPath = goodGhostPath({ x: ctx.camera.position.x, z: ctx.camera.position.z });
  goodGhost.start(ghostPath, Number(params.get('good')) || 0.4);
}
if (started && clean && !phoneOn) hands.setLight(false);
refreshScreen();

let last = performance.now();
let lastX = ctx.camera.position.x;
let lastZ = ctx.camera.position.z;
function frame(now: number): void {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  frameDt = dt;
  stats.begin();
  controls.update(dt);
  if (mode === 'hall') {
    hallFrame(dt);
    requestAnimationFrame(frame);
    return;
  }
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
    if (goodGhost.takeLanded() && ghostPath) {
      walk = dropBook(walk, ghostPath.drop);
      cue('bookDrop');
    }
    prompt.setPrompt(canOpenDoor(walk, p) ? 'E: push the door open' : canPickUpBook(walk, p) ? 'E: pick up the notebook' : null);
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
    if (endTime >= END_FADE_START) blackout.style.opacity = String(Math.min(1, (endTime - END_FADE_START) / END_FADE_LENGTH));
    if (endTime >= END_FADE_START + END_FADE_LENGTH) {
      endTime = -1;
      chooseLevel();
    }
  } else {
    endSoundPlayed = false;
  }

  bushEyes += (bushEyesTarget - bushEyes) * Math.min(1, dt * 0.8);
  doorEyes += (doorEyesTarget - doorEyes) * Math.min(1, dt * 3);
  world.setBushEyes(bushEyes);
  world.setDoorEyes(doorEyes);
  // v53: the good ghost's crossing runs on game time (it stops when paused); the tracker knows her.
  goodGhost.update(playing ? dt : 0);
  const good = goodGhost.visibility;
  hands.update(dt, walking, Math.max(ghostSignal(walk, { x: ctx.camera.position.x, z: ctx.camera.position.z }), 0.62 * good), good > 0.05);
  ctx.camera.updateMatrixWorld();
  world.setRayOrigin(hands.lensWorldPosition(lens));
  world.update(dt, ctx.camera.position.x, ctx.camera.position.z);
  if (playing) for (const y of world.takeYardCues()) cue(y === 'chain' ? 'stableChain' : y === 'rope' ? 'ropeCreak' : 'carCritters');
  else world.takeYardCues();
  refreshScreen();
  renderFrame();
  requestAnimationFrame(frame);
}
let endSoundPlayed = false;
let hallLastX = HALL_START.x;
let hallLastZ = HALL_START.z;
/** One frame inside the hall. */
function hallFrame(dt: number): void {
  const playing = started && (controls.isLocked || autoplay) && !help.isOpen && !note.isOpen;
  const p = { x: ctx.camera.position.x, z: ctx.camera.position.z };
  hall.setPointerEnabled(playing && rayOn);
  const showHud = !clean && started;
  dot.style.display = showHud && controls.isLocked ? 'block' : 'none';
  objective.style.display = showHud ? 'block' : 'none';
  let walking = 0;
  const live = playing && !hallOver;
  if (live) {
    hallState = stepHall(hallState, dt);
    // v44: the ghosts' clock starts once the hall has faded in from black, so the 30 s (v45) before the
    // first one wakes (FIRST_WAKE_MIN in game/pack.ts) are all time you can see.
    if (hallFade <= 0) pontianakFrame(dt, p);
    const moved = Math.hypot(p.x - hallLastX, p.z - hallLastZ);
    walking = dt > 0 && moved / dt > 0.3 ? 1 : 0;
    stepDistance += moved;
    if (stepDistance > 0.75) {
      stepDistance = 0;
      audio.step('wood');
    }
    for (const s of hallSounds) {
      if (pack.time < silentUntil) continue;
      if (hallState.time >= s.at) {
        s.at += s.every;
        cue(s.cue);
      }
    }
    const reach = canReadNotebook(p);
    prompt.setPrompt(reach ? (hallState.notebookRead ? 'E: read the notebook again' : 'E: pick up the old notebook') : null);
  } else {
    prompt.setPrompt(null);
  }
  hallLastX = p.x;
  hallLastZ = p.z;
  if (hallFade > 0) hallFade = Math.max(0, hallFade - dt / 2.5);
  blackout.style.opacity = String(hallFade);
  hands.update(dt, walking, Math.max(hallSignal(hallState, p), packSignal(pack, p)));
  lifeBar.setVisible(showHud);
  lifeBar.set(pack.life, LIFE_MAX);
  lifeBar.update(dt);
  ctx.camera.updateMatrixWorld();
  drawPack(dt, p);
  hall.setRayOrigin(hands.lensWorldPosition(lens));
  hall.update(dt, p.x, p.z);
  refreshScreen();
  renderFrame();
}
const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const toHer = new Vector3();
const forward = new Vector3();
const headPos = new Vector3();
const bodyPos = new Vector3();
const bottlePos = new Vector3();
/** The torch is dead during the flicker scene. Without low-flash it stutters first, then dies. */
function torchLive(): boolean {
  if (!phoneOn || pack.drained) return false;
  const left = pack.flickerUntil - pack.time;
  if (left <= 0) return true;
  if (lowFlash || reducedMotion) return false;
  const into = 0.9 - left;
  return into < 0.35 && Math.sin(into * 60) > 0.2;
}
/** What the logic needs this frame: where you stand and look, the power, and who is in the beam. */
function packInput(p: { x: number; z: number }): PackInput {
  ctx.camera.getWorldDirection(forward);
  const lit: Role[] = [];
  const on = phoneOn && lightWorks(pack);
  if (on) {
    const lvl = TORCH_LEVELS[power - 1];
    for (const m of pack.members) {
      if (!isSeen(m)) continue;
      ghosts[m.role].headPosition(headPos);
      toHer.copy(headPos).sub(ctx.camera.position);
      const d = toHer.length();
      if (d < lvl.distance && forward.angleTo(toHer) < lvl.angle * 0.85 + Math.min(0.25, 0.5 / Math.max(d, 0.5))) lit.push(m.role);
    }
  }
  return { player: p, facing: { x: forward.x, z: forward.z }, power: on ? power : 0, lit };
}
function sanityText(): string {
  if (pack.members.every((m) => m.phase === 'asleep')) return 'Be careful in the hall. Keep the light with you · H: help';
  const caught = pack.members.filter(isDone).length;
  const bound = pack.members.find((m) => m.phase === 'bound');
  const weak = pack.members.some((m) => m.phase === 'weak');
  const most = Math.max(...pack.members.filter((m) => !isDone(m) && m.phase !== 'asleep').map((m) => m.weakness), 0);
  const tail = bound
    ? ` · HOLD THE BEAM ON IT ${Math.round(bound.bind * 100)}%`
    : weak
      ? ` · Q: rope into a bottle (${CAPTURE_POINTS}) · hold power 3: dust (${DUST_POINTS})`
      : ` · weakest ${Math.round(most * 100)}%`;
  const lure = toyolAbout(pack) && !pack.sweets ? ' · G: sweets' : '';
  const battery = pack.drained ? 'Battery FLAT' : `Battery ${Math.round(pack.battery)}%`;
  return `Level ${pack.level} · Sanity ${Math.round(pack.sanity)} · ${battery} · Caught ${caught}/${pack.members.length} · Score ${pack.score}${tail}${lure} · H: help`;
}
/** Left, right, ahead or behind, for the captions of a sound from `at`. */
function sideOf(at: { x: number; z: number }, p: { x: number; z: number }): string {
  ctx.camera.getWorldDirection(forward);
  const dx = at.x - p.x;
  const dz = at.z - p.z;
  const ahead = forward.x * dx + forward.z * dz;
  const right = -forward.z * dx + forward.x * dz;
  if (Math.abs(right) > Math.abs(ahead)) return right > 0 ? 'on your right' : 'on your left';
  return ahead > 0 ? 'ahead of you' : 'behind you';
}
function panOf(at: { x: number; z: number }, p: { x: number; z: number }): number {
  ctx.camera.getWorldDirection(forward);
  const right = -forward.z * (at.x - p.x) + forward.x * (at.z - p.z);
  return Math.max(-1, Math.min(1, right / 4));
}
/** Her cry or laugh from `at`, inverted (faint near, loud far), with a caption that says how loud and from where. */
function voiceFrom(at: { x: number; z: number }, p: { x: number; z: number }): void {
  const loud = cryLoudnessAt(at, p);
  const where = sideOf(at, p);
  if (laughNext) {
    audio.pontianakLaugh(loud, panOf(at, p));
    prompt.say(laughCaptionAt(at, p).replace(/]$/, `, ${where}]`), 3500);
  } else {
    audio.pontianakCry(loud, panOf(at, p));
    prompt.say(cryCaptionAt(at, p).replace(/]$/, `, ${where}]`), 3500);
  }
  laughNext = !laughNext;
}
const WAKE_TEXT: Readonly<Record<Role, string>> = {
  ceiling: 'Something crawls over the ceiling. Find her with the light.',
  chandelier: 'The chandelier sways under a weight. Look up.',
  floor: 'Something scrapes under the sheets. Watch the floor.',
  toyolA: 'Small yellow eyes behind the sheets. A toyol. It loves sweets (G).',
  toyolB: 'A second pair of yellow eyes. Another toyol.',
  oilA: 'Something black and wet glistens on the wall. An orang minyak.',
  oilB: 'A second one slides down the far wall, shining like oil.',
};
const HIT_TEXT: Readonly<Record<Role, string>> = {
  ceiling: 'She drops in front of your face and claws at you.',
  chandelier: 'She reaches you. It hurts.',
  floor: 'She springs out of the dark at your legs.',
  toyolA: 'Small hands pull at you from behind.',
  toyolB: 'Small hands pull at you from behind.',
  oilA: 'Oily hands grab you and slip away.',
  oilB: 'Oily hands grab you and slip away.',
};
function onPack(ev: PackEvent, p: { x: number; z: number }): void {
  const role = ev.role;
  switch (ev.type) {
    case 'wake':
      if (role === 'ceiling') cue('crawl');
      else if (role === 'chandelier') cue('perch');
      else if (role && kindOf(role) === 'toyol') cue('toyolWake');
      else if (role && kindOf(role) === 'orangMinyak') cue('oilWake');
      else cue('spiders');
      if (role) prompt.say(WAKE_TEXT[role], 3500);
      nextCry = Math.min(nextCry, pack.time + 1.5);
      break;
    case 'hush':
      // Silence before an attack: the room drops away. A caption for deaf players.
      silentUntil = pack.time + HUSH_LEAD + 0.6;
      audio.silence(HUSH_LEAD + 0.6);
      prompt.say('[everything goes quiet]', 2000);
      break;
    case 'decoyCry':
      if (pack.decoy) voiceFrom(pack.decoy, p);
      break;
    case 'flickerOut':
      cue('flicker');
      break;
    case 'appear':
      cue('appear');
      break;
    case 'windup':
      if (role === 'ceiling') cue('drop');
      else if (role === 'chandelier') cue('tongue');
      break;
    case 'attack':
      cue(role === 'floor' ? 'pounce' : role && kindOf(role) === 'orangMinyak' ? 'oilSlide' : 'lunge');
      break;
    // ----- v34: the toyol's tricks, the sweets, the battery, the dust -----
    case 'steal':
      cue('steal');
      break;
    case 'lightOut':
      cue('lightOut');
      break;
    case 'tug':
      cue('tug');
      break;
    case 'giggle':
      if (role) toyolVoice(memberOf(pack, role).pos, p, true);
      break;
    case 'lured':
      prompt.say('A toyol has smelt the sweets. It runs to them...', 2600);
      break;
    case 'eat':
      cue('munch');
      prompt.say('It stops to eat. Shine the light on it now: it weakens fast while it eats.', 3500);
      break;
    case 'ate':
      prompt.say('The sweets are gone. It giggles and runs off. G: set down more.', 2600);
      if (role) toyolVoice(memberOf(pack, role).pos, p, false);
      break;
    case 'batteryDead':
      cue('batteryDead');
      break;
    case 'batteryBack':
      cue('batteryBack');
      break;
    case 'dusted':
      if (role) turnToDust(role);
      cue('dust');
      prompt.say(`It turns to fine dust and blows away into the fog. +${DUST_POINTS}`, 3000);
      announceLeft();
      break;
    case 'hit':
      if (role) prompt.say(HIT_TEXT[role], 3000);
      break;
    case 'repelled':
      cue('repel');
      break;
    case 'weak':
      prompt.say(`One of them is weak. Q: the electric rope pulls it into a bottle (${CAPTURE_POINTS}), or hold power 3 on it to turn it to dust (${DUST_POINTS}).`, 4500);
      break;
    case 'recovered':
      prompt.say('It is strong again.', 2000);
      break;
    case 'struggle':
      lasso.struggle(lowFlash || !!reducedMotion);
      if (struggleCaptioned) audio.play('struggle');
      else cue('struggle');
      struggleCaptioned = true;
      break;
    case 'escaped':
      lasso.snap();
      cue('escape');
      prompt.say('It tore free. Keep the beam on it while the rope holds!', 3000);
      break;
    case 'captured': {
      if (!role) break;
      ctx.camera.getWorldDirection(forward);
      bottlePos.copy(ctx.camera.position).addScaledVector(forward, 0.75).setY(ctx.camera.position.y - 0.28);
      ghosts[role].setSink(bottlePos);
      lasso.bottle(bottlePos);
      cue('capture');
      announceLeft();
      break;
    }
    case 'won':
      window.setTimeout(() => showEnd(true, `Every ghost in the hall is caught. Score ${pack.score}. Sealing the bottles with the iron nail comes in a later version.`), 2200);
      break;
    case 'hurt':
      lifeBar.hurt(lowFlash);
      cue('hurt');
      break;
    case 'lifeOut':
      showEnd(false, 'Your life is gone. Use power 2 or 3 when one rushes at you, and rest in the light when none is near.');
      break;
    case 'sanityOut':
      showEnd(false, 'Your sanity is gone. Keep the light on, and do not let them crowd round you.');
      break;
    default:
      break;
  }
}
/** Says how many are still loose, a moment after one is caught (and warns that the toyol are coming). */
function announceLeft(): void {
  const left = pack.members.filter((m) => !isDone(m)).length;
  const asleep = pack.members.filter((m) => m.phase === 'asleep' && !Number.isFinite(m.wakeAt)).length;
  if (left === 0) return;
  const loose = pack.members.filter((m) => !isDone(m) && !(m.phase === 'asleep' && !Number.isFinite(m.wakeAt))).length;
  const next = pack.members.find((m) => m.phase === 'asleep' && !isDone(m));
  const coming = next && loose === 0 && asleep > 0 ? kindOf(next.role) : null;
  const text =
    coming === 'toyol' ? 'Something small giggles behind the sheets...' : coming === 'orangMinyak' ? 'Something wet slithers high on the wall...' : left === 1 ? 'One is still loose in the hall.' : `${left} are still loose in the hall.`;
  window.setTimeout(() => prompt.say(text, 3000), 1800);
}
/** The dust effect where a ghost was. */
function turnToDust(role: Role): void {
  ghosts[role].bodyPosition(bodyPos);
  dust.burst(bodyPos, kindOf(role) === 'toyol' ? 0.8 : 1.6, !!reducedMotion, lowFlash);
}
/** A toyol's giggle from `at`, with a caption that says where (for deaf players). */
function toyolVoice(at: { x: number; z: number }, p: { x: number; z: number }, close: boolean): void {
  audio.toyolGiggle(panOf(at, p));
  prompt.say(close ? `[a small giggle right ${sideOf(at, p).replace(/^on your /, 'at your ')}]` : `[a small giggle ${sideOf(at, p)}]`, 3000);
}
function pontianakFrame(dt: number, p: { x: number; z: number }): void {
  if (frozen) return;
  const r = stepPack(pack, dt, packInput(p));
  pack = r.state;
  for (const ev of r.events) onPack(ev, p);
  if (pack.outcome !== 'playing') return;
  const quiet = pack.time < silentUntil;
  // Now and then one of them cries or laughs, inverted: faint when near, loud when far.
  if (!quiet && pack.time >= nextCry) {
    const voices = pack.members.filter((m) => isSeen(m) && m.phase !== 'bound' && m.phase !== 'weak' && kindOf(m.role) !== 'orangMinyak');
    const who = voices[Math.floor(Math.random() * voices.length)];
    if (who) {
      nextCry = pack.time + 7 + Math.random() * 4;
      if (kindOf(who.role) === 'toyol') toyolVoice(who.pos, p, false);
      else voiceFrom(who.pos, p);
    }
  }
  // A toyol running: tiny bare feet over the boards, from its side (a caption for deaf players).
  const runner = pack.members.find((m) => kindOf(m.role) === 'toyol' && (m.phase === 'roam' || m.phase === 'approach' || m.phase === 'lured'));
  if (!quiet && runner && pack.time >= nextFeet) {
    nextFeet = pack.time + 3.5 + Math.random() * 2;
    audio.toyolFeet(panOf(runner.pos, p));
    prompt.say(`[tiny feet run across the boards ${sideOf(runner.pos, p)}]`, 2200);
  }
  const crawler = pack.members.find((m) => m.role === 'ceiling');
  if (!quiet && crawler?.phase === 'roam' && pack.time >= nextCrawl) {
    nextCrawl = pack.time + 5;
    cue('crawl');
  }
  objective.textContent = sanityText();
}
/** Throws the rope at a member (used by the electric button and the ?show=lasso pose). */
function lassoAt(role: Role | null, tie: boolean): void {
  hands.lensWorldPosition(lens);
  if (role && isSeen(memberOf(pack, role))) {
    ghosts[role].bodyPosition(bodyPos);
    lasso.throwAt(lens, bodyPos, tie);
  } else {
    ctx.camera.getWorldDirection(forward);
    lasso.throwAt(lens, lens.clone().addScaledVector(forward, 4), false);
  }
}
/** The electric button: throws the electric rope from the flashlight. It ties a weak one in the beam. */
function electric(): void {
  if (hallOver || frozen) return;
  if (!phoneOn) {
    prompt.say('The flashlight is off. Press F first.', 1800);
    return;
  }
  const p = { x: ctx.camera.position.x, z: ctx.camera.position.z };
  const r = throwLasso(pack, packInput(p));
  if (r.result === 'none') return;
  if (r.result === 'busy') {
    prompt.say('The rope already holds one. Keep the beam on her.', 1800);
    return;
  }
  lassoAt(r.role, r.result === 'lassoed');
  if (r.result === 'lassoed') {
    pack = r.state;
    struggleCaptioned = false;
    cue('lasso');
    prompt.say('The rope is round her! Keep the beam on her or she slips free.', 3000);
  } else {
    cue('zap');
    if (r.result === 'tooStrong') prompt.say('She is too strong. The rope slides off. Weaken her with the light first.', 2400);
    else prompt.say('Missed. Keep the beam on a weak one, and get closer.', 2000);
  }
}
/** G: sets the sweets down in front of you, for the toyol. */
function setSweets(): void {
  if (hallOver || frozen) return;
  ctx.camera.getWorldDirection(forward);
  const r = placeSweets(pack, { player: { x: ctx.camera.position.x, z: ctx.camera.position.z }, facing: { x: forward.x, z: forward.z } });
  if (r.result === 'placed') {
    pack = r.state;
    cue('sweets');
    prompt.say('You set the sweets down on the boards. Wait in the dark...', 2600);
  } else if (r.result === 'notYet') prompt.say('Nothing here wants sweets. Not yet.', 2000);
  else if (r.result === 'already') prompt.say('The sweets are already on the floor.', 1800);
}
/** Draws the pack, the rope and the chandelier's swing from the logic state. */
function drawPack(dt: number, p: { x: number; z: number }): void {
  const calm = !!reducedMotion;
  let tied: Member | null = null;
  for (const m of pack.members) {
    const v = ghosts[m.role];
    if (m.phase === 'bound') tied = m;
    const jolt = m.phase === 'bound' ? Math.max(0, Math.sin(pack.time * 9)) : 0;
    v.update(dt, m, ctx.camera.position, calm, mouthOpenness(m, p), jolt);
  }
  hall.setChandelierLoad(chandelierLoad(pack));
  hands.lensWorldPosition(lens);
  if (tied) ghosts[tied.role].bodyPosition(bodyPos);
  lasso.update(dt, lens, tied ? bodyPos : null, tied ? tied.bind : 0, calm, lowFlash);
  sweets.update(pack.sweets);
  dust.update(dt);
  if (frozen && tied && Math.random() < dt * 1.4) lasso.struggle(lowFlash); // sparks for the posed screenshot
  hands.setLight(torchLive());
}
// The hall's lights must light the hands too (second pass).
ctx.scene.traverse((o) => {
  if ((o as Light).isLight && o.layers.mask === 1) o.layers.enableAll();
});
requestAnimationFrame(frame);
