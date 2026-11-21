import {
  AmbientLight,
  Color,
  FogExp2,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';
import { START_POSITION } from '../game/layout';

export const EYE_HEIGHT = 1.6;

export interface RenderContext {
  readonly renderer: WebGLRenderer;
  readonly scene: Scene;
  readonly camera: PerspectiveCamera;
  render(): void;
}

/** Creates the renderer, scene and camera, and keeps them sized to the container. */
export function createRenderContext(container: HTMLElement): RenderContext {
  const renderer = new WebGLRenderer({ antialias: true });
  // Cap pixel ratio to keep the frame budget predictable (see task 14).
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const background = new Color(0x050507);
  const scene = new Scene();
  scene.background = background;
  scene.fog = new FogExp2(background, 0.12);
  // A very dim base light so shapes are never pure black. The real light is in lights.ts.
  scene.add(new AmbientLight(0x4a4a6a, 1.6));

  const camera = new PerspectiveCamera(70, 1, 0.1, 100);
  camera.position.set(START_POSITION.x, EYE_HEIGHT, START_POSITION.z);
  camera.rotation.order = 'YXZ';

  const resize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', resize);
  resize();

  return { renderer, scene, camera, render: () => renderer.render(scene, camera) };
}
