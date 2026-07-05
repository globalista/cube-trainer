/**
 * Piece-based Rubik's cube model.
 *
 * Each cubie carries its world-space face colors. When a move rotates a layer,
 * cubie positions AND their color maps are rotated together — so colors always
 * stay correct without any sticker-to-3D mapping.
 *
 * Standard speedcubing orientation:
 *   U = yellow, D = white, F = green, B = blue, R = red, L = orange
 */

import type { Color } from '@/types/puzzle'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type Vec3 = [number, number, number]
export type FaceDir = '+x' | '-x' | '+y' | '-y' | '+z' | '-z'

/** 3×3 matrix in row-major flat array */
export type Mat3 = [
  number, number, number,
  number, number, number,
  number, number, number,
]

export interface Cubie {
  /** Unique id derived from solved position, e.g. "1,1,1" */
  id: string
  /** Current grid position — integers in {-1,0,1} for 3×3, {-1,1} for 2×2 */
  position: Vec3
  /** World-space face direction → sticker color (only outer faces) */
  colors: Partial<Record<FaceDir, Color>>
}

export interface CubeModel {
  size: 2 | 3
  cubies: Cubie[]
}

/** Describes a single move (face turn or whole-cube rotation) */
export interface CubeMove {
  /** Face turn: R,L,U,D,F,B  — Whole-cube: x,y,z */
  face: string
  /** 1 = CW, -1 = CCW (prime), 2 = double */
  direction: 1 | -1 | 2 | -2
}

// ---------------------------------------------------------------------------
// Helpers: linear algebra on integer 3-vectors / 3×3 matrices
// ---------------------------------------------------------------------------

const FACE_DIR_VEC: Record<FaceDir, Vec3> = {
  '+x': [1, 0, 0],
  '-x': [-1, 0, 0],
  '+y': [0, 1, 0],
  '-y': [0, -1, 0],
  '+z': [0, 0, 1],
  '-z': [0, 0, -1],
}

const ALL_DIRS: FaceDir[] = ['+x', '-x', '+y', '-y', '+z', '-z']

function vecToDir(v: Vec3): FaceDir {
  if (v[0] === 1) return '+x'
  if (v[0] === -1) return '-x'
  if (v[1] === 1) return '+y'
  if (v[1] === -1) return '-y'
  if (v[2] === 1) return '+z'
  return '-z'
}

function mulMV(m: Mat3, v: Vec3): Vec3 {
  return [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
  ]
}

function roundVec(v: Vec3): Vec3 {
  return [Math.round(v[0]), Math.round(v[1]), Math.round(v[2])]
}



// ---------------------------------------------------------------------------
// Rotation matrices for single CW moves
// ---------------------------------------------------------------------------
// Convention: "clockwise when looking at the face from outside the cube".
//
//   R  = Rx(−90°)  layer x = +max
//   L  = Rx(+90°)  layer x = −max
//   U  = Ry(−90°)  layer y = +max
//   D  = Ry(+90°)  layer y = −max
//   F  = Rz(−90°)  layer z = +max
//   B  = Rz(+90°)  layer z = −max
//
// Whole-cube rotations act on ALL cubies:
//   x  = Rx(−90°)   (same direction as R)
//   y  = Ry(−90°)   (same direction as U)
//   z  = Rz(−90°)   (same direction as F)

const RX_CW: Mat3 = [1, 0, 0, 0, 0, 1, 0, -1, 0]   // Rx(−90°)
const RX_CCW: Mat3 = [1, 0, 0, 0, 0, -1, 0, 1, 0]   // Rx(+90°)
const RY_CW: Mat3 = [0, 0, -1, 0, 1, 0, 1, 0, 0]    // Ry(−90°)
const RY_CCW: Mat3 = [0, 0, 1, 0, 1, 0, -1, 0, 0]   // Ry(+90°)
const RZ_CW: Mat3 = [0, 1, 0, -1, 0, 0, 0, 0, 1]    // Rz(−90°)
const RZ_CCW: Mat3 = [0, -1, 0, 1, 0, 0, 0, 0, 1]   // Rz(+90°)

interface MoveConfig {
  matrix: Mat3
  axis: 0 | 1 | 2
  /** Which layer values to include. Empty array = all (whole cube rotation). */
  layers: number[]
}

function buildMoveConfigs(max: number): Record<string, MoveConfig> {
  // For 3×3: coords are -1,0,1. Wide moves take 2 layers.
  // For 2×2: coords are -1,1. Wide moves = whole cube.
  const mid = max === 1 ? 0 : undefined // 3×3 has a middle layer at 0

  return {
    // Single-layer face turns
    R: { matrix: RX_CW, axis: 0, layers: [max] },
    L: { matrix: RX_CCW, axis: 0, layers: [-max] },
    U: { matrix: RY_CW, axis: 1, layers: [max] },
    D: { matrix: RY_CCW, axis: 1, layers: [-max] },
    F: { matrix: RZ_CW, axis: 2, layers: [max] },
    B: { matrix: RZ_CCW, axis: 2, layers: [-max] },
    // Whole-cube rotations
    x: { matrix: RX_CW, axis: 0, layers: [] },
    y: { matrix: RY_CW, axis: 1, layers: [] },
    z: { matrix: RZ_CW, axis: 2, layers: [] },
    // Wide (double-layer) moves — lowercase
    // r = R + M slice (same direction as R) → layers x ≥ 0 on 3×3
    r: { matrix: RX_CW, axis: 0, layers: mid !== undefined ? [max, mid] : [] },
    l: { matrix: RX_CCW, axis: 0, layers: mid !== undefined ? [-max, mid] : [] },
    u: { matrix: RY_CW, axis: 1, layers: mid !== undefined ? [max, mid] : [] },
    d: { matrix: RY_CCW, axis: 1, layers: mid !== undefined ? [-max, mid] : [] },
    f: { matrix: RZ_CW, axis: 2, layers: mid !== undefined ? [max, mid] : [] },
    b: { matrix: RZ_CCW, axis: 2, layers: mid !== undefined ? [-max, mid] : [] },
    // Middle slices: M, E, S
    M: { matrix: RX_CCW, axis: 0, layers: mid !== undefined ? [mid] : [] }, // between L and R, same direction as L
    E: { matrix: RY_CCW, axis: 1, layers: mid !== undefined ? [mid] : [] }, // between D and U, same direction as D
    S: { matrix: RZ_CW,  axis: 2, layers: mid !== undefined ? [mid] : [] }, // between F and B, same direction as F
  }
}

// ---------------------------------------------------------------------------
// Animation helpers (exported for renderer)
// ---------------------------------------------------------------------------

export interface MoveAnimationInfo {
  axis: 'x' | 'y' | 'z'
  /** Angle in radians for a single CW turn (negative = CW in Three.js right-hand rule) */
  angleCW: number
  /** Which cubies participate (indices into cubies array) */
  cubieIndices: number[]
}

const AXIS_NAMES: ('x' | 'y' | 'z')[] = ['x', 'y', 'z']

/**
 * Get animation info for a move without actually applying it.
 */
export function getMoveAnimationInfo(
  model: CubeModel,
  move: CubeMove,
): MoveAnimationInfo {
  const max = model.size === 3 ? 1 : 1
  const configs = buildMoveConfigs(max)
  const config = configs[move.face]
  if (!config) throw new Error(`Unknown move: ${move.face}`)

  const axisName = AXIS_NAMES[config.axis]
  const isWholeCube = config.layers.length === 0

  // For CW moves: determine the base rotation angle
  // The matrices encode one CW turn. In Three.js with right-hand rule,
  // CW when looking from +axis is a negative angle.
  const baseAngle = (() => {
    switch (move.face) {
      case 'R': case 'r': case 'x': return -Math.PI / 2
      case 'L': case 'l': case 'M': return Math.PI / 2
      case 'U': case 'u': case 'y': return -Math.PI / 2
      case 'D': case 'd': case 'E': return Math.PI / 2
      case 'F': case 'f': case 'z': case 'S': return -Math.PI / 2
      case 'B': case 'b': return Math.PI / 2
      default: return -Math.PI / 2
    }
  })()

  const layerSet = new Set(config.layers)
  const cubieIndices: number[] = []
  model.cubies.forEach((c, i) => {
    if (isWholeCube || layerSet.has(c.position[config.axis])) {
      cubieIndices.push(i)
    }
  })

  return { axis: axisName, angleCW: baseAngle, cubieIndices }
}

// ---------------------------------------------------------------------------
// Core: create & manipulate CubeModel
// ---------------------------------------------------------------------------

/** Solved-state color for each world-face direction */
const SOLVED_COLORS: Record<FaceDir, Color> = {
  '+y': 'yellow', // U
  '-y': 'white',  // D
  '+z': 'green',  // F
  '-z': 'blue',   // B
  '+x': 'red',    // R
  '-x': 'orange', // L
}

export function createSolvedCubeModel(size: 2 | 3): CubeModel {
  const coords = size === 3 ? [-1, 0, 1] : [-1, 1]
  const max = size === 3 ? 1 : 1
  const cubies: Cubie[] = []

  for (const x of coords) {
    for (const y of coords) {
      for (const z of coords) {
        // For 3×3, skip the hidden core
        if (size === 3 && x === 0 && y === 0 && z === 0) continue

        const colors: Partial<Record<FaceDir, Color>> = {}
        if (x === max) colors['+x'] = SOLVED_COLORS['+x']
        if (x === -max) colors['-x'] = SOLVED_COLORS['-x']
        if (y === max) colors['+y'] = SOLVED_COLORS['+y']
        if (y === -max) colors['-y'] = SOLVED_COLORS['-y']
        if (z === max) colors['+z'] = SOLVED_COLORS['+z']
        if (z === -max) colors['-z'] = SOLVED_COLORS['-z']

        cubies.push({
          id: `${x},${y},${z}`,
          position: [x, y, z],
          colors,
        })
      }
    }
  }

  return { size, cubies }
}

/** Deep-clone a CubeModel */
export function cloneCubeModel(model: CubeModel): CubeModel {
  return {
    size: model.size,
    cubies: model.cubies.map((c) => ({
      ...c,
      position: [...c.position] as Vec3,
      colors: { ...c.colors },
    })),
  }
}

/**
 * Apply a single CW turn of the given face (or whole-cube rotation) to a cubie.
 * Mutates the cubie in place.
 */
function rotateCubie(cubie: Cubie, matrix: Mat3): void {
  // Rotate position
  cubie.position = roundVec(mulMV(matrix, cubie.position))

  // Rotate color map: a sticker that was facing direction d
  // now faces direction matrix * d.
  const newColors: Partial<Record<FaceDir, Color>> = {}
  for (const dir of ALL_DIRS) {
    const color = cubie.colors[dir]
    if (color === undefined) continue
    const newDir = vecToDir(roundVec(mulMV(matrix, FACE_DIR_VEC[dir])))
    newColors[newDir] = color
  }
  cubie.colors = newColors
}

/**
 * Apply a single CW rotation to the appropriate layer(s).
 * Returns a NEW model (immutable from caller's perspective).
 */
function applySingleCW(model: CubeModel, face: string): CubeModel {
  const max = model.size === 3 ? 1 : 1
  const configs = buildMoveConfigs(max)
  const config = configs[face]
  if (!config) throw new Error(`Unknown move face: ${face}`)

  const result = cloneCubeModel(model)
  const isWholeCube = config.layers.length === 0
  const layerSet = new Set(config.layers)

  for (const cubie of result.cubies) {
    if (isWholeCube || layerSet.has(cubie.position[config.axis])) {
      rotateCubie(cubie, config.matrix)
    }
  }

  return result
}

/** Apply a CubeMove (CW / CCW / double) to a CubeModel. Returns a new model. */
export function applyMove(model: CubeModel, move: CubeMove): CubeModel {
  let m = model
  const times = [2, -2].includes(move.direction) ? 2 : move.direction === -1 ? 3 : 1
  for (let i = 0; i < times; i++) {
    m = applySingleCW(m, move.face)
  }
  return m
}

/** Apply a sequence of moves */
export function applyMoves(model: CubeModel, moves: CubeMove[]): CubeModel {
  let m = model
  for (const move of moves) {
    m = applyMove(m, move)
  }
  return m
}

/** Check if the cube is solved (each face has one color) */
export function isSolved(model: CubeModel): boolean {
  // Collect all sticker colors per face direction
  const faceColors: Record<string, Set<Color>> = {}
  for (const dir of ALL_DIRS) {
    faceColors[dir] = new Set()
  }
  for (const cubie of model.cubies) {
    for (const dir of ALL_DIRS) {
      const c = cubie.colors[dir]
      if (c) faceColors[dir].add(c)
    }
  }
  return ALL_DIRS.every((d) => faceColors[d].size <= 1)
}

// ---------------------------------------------------------------------------
// Special-purpose models for tutorials / case visualization
// ---------------------------------------------------------------------------

/**
 * Generic helper: produce a new model where every visible sticker is recolored
 * by a `paint` function. The function is called once per (cubie, dir) where
 * dir is a face that is currently exposed (already has a color in the source
 * model). Returning `undefined` keeps the original color; returning a Color
 * replaces it.
 */
export function paintCubies(
  model: CubeModel,
  paint: (cubie: Cubie, dir: FaceDir) => Color | undefined,
): CubeModel {
  const next = cloneCubeModel(model)
  for (const cubie of next.cubies) {
    const newColors: Partial<Record<FaceDir, Color>> = {}
    for (const dir of ALL_DIRS) {
      const existing = cubie.colors[dir]
      if (existing === undefined) continue
      const painted = paint(cubie, dir)
      newColors[dir] = painted ?? existing
    }
    cubie.colors = newColors
  }
  return next
}

/**
 * Build a 2×2 cube model for visualizing Ortega OLL cases.
 *
 * The cube has:
 *   - Bottom 4 corners: white on the bottom (−y), gray on all other visible sides.
 *   - Top 4 corners: gray everywhere except for ONE yellow sticker per corner,
 *     placed on the face given by the orientation code.
 *
 * Orientations are listed in the order [TL, TR, BL, BR] as seen from above:
 *   TL = back-left   (−x, +y, −z)
 *   TR = back-right  (+x, +y, −z)
 *   BL = front-left  (−x, +y, +z)
 *   BR = front-right (+x, +y, +z)
 *
 * Code values (where the yellow sticker faces, from bird's-eye view):
 *   0 = top  (+y)
 *   1 = left side  (−x)
 *   2 = upper side (−z, back)
 *   3 = right side (+x)
 *   4 = lower side (+z, front)
 */
export function createOrtegaOLLModel(
  orientations: [number, number, number, number],
): CubeModel {
  const codeToDir = (code: number): FaceDir => {
    switch (code) {
      case 0: return '+y'
      case 1: return '-x'
      case 2: return '-z'
      case 3: return '+x'
      case 4: return '+z'
      default: throw new Error(`Invalid Ortega OLL orientation code: ${code}`)
    }
  }

  // [TL, TR, BL, BR] → world positions on the top layer.
  const topCorners: Vec3[] = [
    [-1, 1, -1], // TL
    [1, 1, -1],  // TR
    [-1, 1, 1],  // BL
    [1, 1, 1],   // BR
  ]
  const yellowDirByPosKey = new Map<string, FaceDir>()
  topCorners.forEach((p, i) => {
    yellowDirByPosKey.set(p.join(','), codeToDir(orientations[i]))
  })

  return paintCubies(createSolvedCubeModel(2), (cubie, dir) => {
    const [, y] = cubie.position
    if (y === -1) {
      // Bottom layer: keep white on the bottom, everything else gray.
      return dir === '-y' ? 'white' : 'gray'
    }
    // Top layer: yellow on the chosen face, gray everywhere else.
    const yellowDir = yellowDirByPosKey.get(cubie.position.join(','))
    return dir === yellowDir ? 'yellow' : 'gray'
  })
}

/** Generate a random scramble */
export function generateScramble(size: 2 | 3, length?: number): CubeMove[] {
  const faces = ['U', 'D', 'F', 'B', 'L', 'R']
  const dirs: (1 | -1 | 2)[] = [1, -1, 2]
  const n = length ?? (size === 2 ? 9 : 20)
  const moves: CubeMove[] = []
  let lastFace: string | null = null

  for (let i = 0; i < n; i++) {
    let face: string
    do {
      face = faces[Math.floor(Math.random() * faces.length)]
    } while (face === lastFace)
    lastFace = face
    moves.push({ face, direction: dirs[Math.floor(Math.random() * dirs.length)] })
  }
  return moves
}

// Re-export types used externally
export { FACE_DIR_VEC, ALL_DIRS, SOLVED_COLORS }
