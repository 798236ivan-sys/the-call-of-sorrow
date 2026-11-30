/** Единые координаты арены (GAME-02R1) */
export const ARENA_LAYOUT = {
  knightHome: [-2.55, 0, 0] as [number, number, number],
  barbarianHome: [2.55, 0, 0] as [number, number, number],
  knightFacingY: Math.PI / 2,
  barbarianFacingY: -Math.PI / 2,
  approachGap: 1.25,
  camera: {
    position: [0, 2.45, 10.2] as [number, number, number],
    lookAt: [0, 1.05, 0] as [number, number, number],
    fov: 46,
  },
  fighterScale: 1,
} as const;