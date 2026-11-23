import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, type PerspectiveCamera, type WebGLRenderer } from 'three';
import { HAND_LAYER } from './hands';
/**
 * A small floating performance panel (v27, owner's request): FPS, CPU and GPU, drawn like the help
 * button as a glowing panel in the world, hanging at the upper left of the view with a slow bob.
 * `P` shows or hides it.
 *
 * What the numbers really are (a browser cannot read the system's CPU or GPU usage):
 * - FPS: frames counted over half a second.
 * - CPU: the time the game's own frame code takes on the main thread, as a share of the frame time.
 * - GPU: the time the GPU spends drawing a frame, from the WebGL timer query extension
 *   (`EXT_disjoint_timer_query_webgl2`), as a share of the frame time. Many browsers (Safari, and
 *   Chrome on some Macs) do not offer it; then the panel says "n/a".
 */
export interface StatsPanel {
  /** Call at the start of the frame's work. */
  begin(): void;
  /** Call around the draw calls, so the GPU time can be measured. */
  beginGpu(): void;
  endGpu(): void;
  /** Call at the end of the frame's work, with the time since the previous frame in seconds. */
  end(dt: number): void;
  toggle(): boolean;
  setVisible(visible: boolean): void;
}

interface TimerExt {
  TIME_ELAPSED_EXT: number;
  GPU_DISJOINT_EXT: number;
}

export function createStatsPanel(camera: PerspectiveCamera, renderer: WebGLRenderer): StatsPanel {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 112;
  const g = canvas.getContext('2d');
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const panel = new Mesh(
    new PlaneGeometry(0.12, 0.0525),
    new MeshBasicMaterial({ map: texture, transparent: true, depthTest: false, depthWrite: false, fog: false }),
  );
  panel.layers.set(HAND_LAYER);
  panel.renderOrder = 20;
  const base = { x: -0.235, y: 0.15, z: -0.42 };
  panel.position.set(base.x, base.y, base.z);
  panel.rotation.y = 0.18;
  camera.add(panel);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const gl = renderer.getContext() as WebGL2RenderingContext;
  const ext = (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext
    ? gl.getExtension('EXT_disjoint_timer_query_webgl2')
    : null) as TimerExt | null;
  let query: WebGLQuery | null = null;
  let waiting: WebGLQuery | null = null;
  let gpuMs = -1;

  let visible = true;
  let frames = 0;
  let span = 0;
  let cpuSum = 0;
  let start = 0;
  let t = 0;
  let fps = 0;
  let cpu = 0;
  let gpu = -1;

  function draw(): void {
    if (!g) return;
    g.clearRect(0, 0, 256, 112);
    g.fillStyle = 'rgba(8,16,28,0.72)';
    g.strokeStyle = 'rgba(120,200,235,0.75)';
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(3, 3, 250, 106, 14);
    g.fill();
    g.stroke();
    g.font = '600 22px system-ui, sans-serif';
    g.textBaseline = 'middle';
    const row = (y: number, label: string, value: string, share: number) => {
      g.fillStyle = '#9fc6d8';
      g.fillText(label, 16, y);
      g.fillStyle = '#e8f6ff';
      g.fillText(value, 82, y);
      if (share >= 0) {
        g.fillStyle = 'rgba(95,208,255,0.25)';
        g.fillRect(170, y - 6, 70, 12);
        g.fillStyle = share > 0.8 ? '#ff6a5a' : '#5fd0ff';
        g.fillRect(170, y - 6, 70 * Math.min(1, share), 12);
      }
    };
    row(26, 'FPS', String(Math.round(fps)), -1);
    row(57, 'CPU', `${Math.round(cpu * 100)}%`, cpu);
    row(88, 'GPU', gpu < 0 ? 'n/a' : `${Math.round(gpu * 100)}%`, gpu);
    texture.needsUpdate = true;
  }
  draw();

  return {
    begin() {
      start = performance.now();
    },
    beginGpu() {
      if (!ext || !visible || query || waiting) return;
      query = gl.createQuery();
      if (query) gl.beginQuery(ext.TIME_ELAPSED_EXT, query);
    },
    endGpu() {
      if (!ext || !query) return;
      gl.endQuery(ext.TIME_ELAPSED_EXT);
      waiting = query;
      query = null;
    },
    end(dt) {
      if (waiting && ext) {
        const ready = gl.getQueryParameter(waiting, gl.QUERY_RESULT_AVAILABLE) as boolean;
        const disjoint = gl.getParameter(ext.GPU_DISJOINT_EXT) as boolean;
        if (ready || disjoint) {
          if (ready && !disjoint) gpuMs = (gl.getQueryParameter(waiting, gl.QUERY_RESULT) as number) / 1e6;
          gl.deleteQuery(waiting);
          waiting = null;
        }
      }
      t += dt;
      if (!calm) panel.position.y = base.y + Math.sin(t * 1.3) * 0.0025;
      frames += 1;
      span += dt;
      cpuSum += performance.now() - start;
      if (span >= 0.5) {
        const frameMs = (span * 1000) / frames;
        fps = frames / span;
        cpu = Math.min(1, cpuSum / frames / frameMs);
        gpu = gpuMs < 0 ? -1 : Math.min(1, gpuMs / frameMs);
        frames = 0;
        span = 0;
        cpuSum = 0;
        if (visible) draw();
      }
    },
    toggle() {
      visible = !visible;
      panel.visible = visible;
      return visible;
    },
    setVisible(v) {
      visible = v;
      panel.visible = v;
    },
  };
}
