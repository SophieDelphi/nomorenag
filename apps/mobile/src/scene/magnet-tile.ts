import * as THREE from 'three';

/** Edge length of one square tile, in scene units. */
export const TILE_SIZE = 1;
const THICKNESS = 0.06;
const FRAME_WIDTH = 0.08;

/**
 * One flat square magnet tile: a translucent colored pane inside an opaque frame,
 * like the plastic building tiles it is named after. Plain three.js, no React Native.
 */
export function createMagnetTile(color: THREE.ColorRepresentation): THREE.Group {
  const tile = new THREE.Group();
  const base = new THREE.Color(color);

  const pane = new THREE.Mesh(
    new THREE.BoxGeometry(TILE_SIZE - FRAME_WIDTH, TILE_SIZE - FRAME_WIDTH, THICKNESS * 0.6),
    new THREE.MeshStandardMaterial({
      color: base,
      transparent: true,
      opacity: 0.7,
      roughness: 0.25,
      metalness: 0,
    }),
  );
  tile.add(pane);

  const frameMaterial = new THREE.MeshStandardMaterial({
    color: base.clone().lerp(new THREE.Color('#FFFFFF'), 0.35),
    roughness: 0.4,
  });
  const half = TILE_SIZE / 2 - FRAME_WIDTH / 2;
  const horizontal = new THREE.BoxGeometry(TILE_SIZE, FRAME_WIDTH, THICKNESS);
  const vertical = new THREE.BoxGeometry(FRAME_WIDTH, TILE_SIZE - 2 * FRAME_WIDTH, THICKNESS);
  for (const [geometry, x, y] of [
    [horizontal, 0, half],
    [horizontal, 0, -half],
    [vertical, half, 0],
    [vertical, -half, 0],
  ] as const) {
    const bar = new THREE.Mesh(geometry, frameMaterial);
    bar.position.set(x, y, 0);
    tile.add(bar);
  }

  return tile;
}
