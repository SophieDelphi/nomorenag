import * as THREE from 'three';

import { createMagnetTile, TILE_SIZE } from './magnet-tile';

/** The status colors from the plan, so the spike shows every tile color. */
const TILE_COLORS = ['#3B82F6', '#22C55E', '#EF4444', '#EAB308', '#A855F7'] as const;
const SPACING = TILE_SIZE * 1.4;

/** The minimum a WebGL host must provide; expo-gl's context and a browser canvas both do. */
export interface SceneSurface {
  context: WebGL2RenderingContext;
  width: number;
  height: number;
  /** Called after each render, for hosts that must present the frame (expo-gl). */
  present?: () => void;
}

export interface SpinScene {
  /** Render one frame; `seconds` is the time since the scene started. */
  frame(seconds: number): void;
  setTileCount(count: number): void;
  dispose(): void;
}

/** A grid of spinning magnet tiles. Plain three.js: no React Native imports. */
export function createSpinScene(surface: SceneSurface, initialCount = 1): SpinScene {
  const { context, width, height } = surface;

  // three.js expects a canvas; expo-gl has only a context, so give it the parts three reads.
  const canvas = {
    width,
    height,
    clientWidth: width,
    clientHeight: height,
    style: {},
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    getContext: () => context,
  } as unknown as HTMLCanvasElement;

  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: false });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.setClearColor('#F4F1EA');

  const scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight('#FFFFFF', 1.2));
  const sun = new THREE.DirectionalLight('#FFFFFF', 2.2);
  sun.position.set(3, 5, 4);
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 200);
  const grid = new THREE.Group();
  scene.add(grid);

  function setTileCount(count: number) {
    // Copy first: grid.clear() empties the live children array.
    const previous = grid.children.slice();
    grid.clear();
    previous.forEach(disposeMeshes);
    const columns = Math.ceil(Math.sqrt(count));
    const rows = Math.ceil(count / columns);
    for (let i = 0; i < count; i += 1) {
      const tile = createMagnetTile(TILE_COLORS[i % TILE_COLORS.length] ?? TILE_COLORS[0]);
      tile.position.set(
        ((i % columns) - (columns - 1) / 2) * SPACING,
        ((rows - 1) / 2 - Math.floor(i / columns)) * SPACING,
        0,
      );
      tile.rotation.y = i * 0.35;
      grid.add(tile);
    }
    // Pull the camera back so the whole grid fits the narrower screen axis.
    const span = Math.max(columns, rows) * SPACING;
    const fit = span / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    camera.position.set(0, 0, (fit / Math.min(1, camera.aspect)) * 1.15 + 1);
    camera.lookAt(0, 0, 0);
  }

  setTileCount(initialCount);

  return {
    frame(seconds) {
      grid.children.forEach((tile, i) => {
        tile.rotation.y = seconds * 1.2 + i * 0.35;
        tile.rotation.x = Math.sin(seconds * 0.8 + i) * 0.35;
      });
      renderer.render(scene, camera);
      surface.present?.();
    },
    setTileCount,
    dispose() {
      disposeMeshes(scene);
      renderer.dispose();
    },
  };
}

function disposeMeshes(root: THREE.Object3D) {
  root.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      (object.geometry as THREE.BufferGeometry).dispose();
      (object.material as THREE.Material).dispose();
    }
  });
}
