import {
  BoxGeometry,
  Color,
  FogExp2,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  WebGLRenderer,
  AmbientLight,
} from 'three';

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

  const camera = new PerspectiveCamera(70, 1, 0.1, 100);
  camera.position.set(0, EYE_HEIGHT, 0);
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

  addPlaceholderWorld(scene);

  return { renderer, scene, camera, render: () => renderer.render(scene, camera) };
}

/** Temporary floor and pillars so movement is visible. Replaced by the manor in task 4. */
function addPlaceholderWorld(scene: Scene): void {
  // Very dim ambient light. Real lighting arrives in tasks 5 and 6.
  scene.add(new AmbientLight(0x404058, 0.8));

  const floor = new Mesh(
    new PlaneGeometry(40, 40),
    new MeshStandardMaterial({ color: 0x2a2420, roughness: 1 }),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const pillar = new BoxGeometry(0.6, 3, 0.6);
  const material = new MeshStandardMaterial({ color: 0x5a5048, roughness: 0.9 });
  for (const [x, z] of [
    [-3, -4],
    [3, -4],
    [-3, -9],
    [3, -9],
    [0, -14],
  ] as const) {
    const m = new Mesh(pillar, material);
    m.position.set(x, 1.5, z);
    scene.add(m);
  }
}
