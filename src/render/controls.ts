import type { PerspectiveCamera } from 'three';

const MOVE_SPEED = 3; // metres per second
const LOOK_SENSITIVITY = 0.0022; // radians per pixel
const MAX_PITCH = Math.PI / 2 - 0.05;

export interface FirstPersonControls {
  /** Advances movement by dt seconds. */
  update(dt: number): void;
  /** Turns the view, in degrees. Used for the `?yaw=` testing aid. 0 faces north (-z), 90 faces west. */
  setLook(yawDegrees: number, pitchDegrees?: number): void;
  readonly isLocked: boolean;
  /** Asks the browser to capture the mouse. Works only from a click or key press. */
  lock(): void;
}

/** Pointer-lock mouse look with WASD movement on the ground plane. */
/** Turns a wanted move on the floor into the move that is allowed (walls, locked doors). */
export type Constrain = (
  from: { x: number; z: number },
  to: { x: number; z: number },
) => { x: number; z: number };

/** Asks for the mouse. The browser may refuse (Esc pressed at once, no gesture), which is not an error. */
function requestLock(element: HTMLElement): void {
  // Some browsers return a promise, some return nothing.
  try {
    Promise.resolve(element.requestPointerLock() as unknown).catch(() => undefined);
  } catch {
    // Refused at once; the pause screen stays and the player can click again.
  }
}

export function createFirstPersonControls(
  camera: PerspectiveCamera,
  element: HTMLElement,
  onLockChange: (locked: boolean) => void,
  constrain: Constrain = (_from, to) => to,
  speed: number = MOVE_SPEED,
): FirstPersonControls {
  const keys = new Set<string>();
  let yaw = 0;
  let pitch = 0;
  let locked = false;

  element.addEventListener('click', () => {
    if (!locked) requestLock(element);
  });

  document.addEventListener('pointerlockchange', () => {
    locked = document.pointerLockElement === element;
    if (!locked) keys.clear();
    onLockChange(locked);
  });

  document.addEventListener('mousemove', (e) => {
    if (!locked) return;
    yaw -= e.movementX * LOOK_SENSITIVITY;
    pitch -= e.movementY * LOOK_SENSITIVITY;
    pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, pitch));
  });

  window.addEventListener('keydown', (e) => keys.add(e.code));
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());

  return {
    get isLocked() {
      return locked;
    },
    lock() {
      if (!locked) requestLock(element);
    },
    setLook(yawDegrees, pitchDegrees = 0) {
      yaw = (yawDegrees * Math.PI) / 180;
      pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, (pitchDegrees * Math.PI) / 180));
    },
    update(dt) {
      camera.rotation.set(pitch, yaw, 0);
      if (!locked) return;

      const forward = (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0);
      const right = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0);
      if (forward === 0 && right === 0) return;

      // Normalise so diagonals are not faster.
      const len = Math.hypot(forward, right);
      const step = (speed * dt) / len;
      const sin = Math.sin(yaw);
      const cos = Math.cos(yaw);
      const from = { x: camera.position.x, z: camera.position.z };
      const wanted = {
        x: from.x + (-sin * forward + cos * right) * step,
        z: from.z + (-cos * forward - sin * right) * step,
      };
      const allowed = constrain(from, wanted);
      camera.position.x = allowed.x;
      camera.position.z = allowed.z;
    },
  };
}
