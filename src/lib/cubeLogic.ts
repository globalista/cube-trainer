/**
 * @deprecated — Use cubeModel.ts (piece-based) instead.
 * This file is kept temporarily for reference but is not used.
 */

import type { Face, Color } from '@/types/puzzle'
import { FACE_COLORS } from '@/types/puzzle'

interface CubeState {
  size: 2 | 3
  faces: Record<Face, Color[]>
}

interface Move {
  face: Face
  direction: 1 | -1 | 2 | -2
}

/** Create a solved cube state */
export function createSolvedCube(size: 2 | 3): CubeState {
  const n = size * size
  const faces = {} as Record<Face, Color[]>
  for (const face of ['U', 'D', 'F', 'B', 'L', 'R'] as Face[]) {
    faces[face] = Array(n).fill(FACE_COLORS[face])
  }
  return { size, faces }
}

/** Clone a cube state (deep copy) */
export function cloneCube(state: CubeState): CubeState {
  const faces = {} as Record<Face, Color[]>
  for (const face of ['U', 'D', 'F', 'B', 'L', 'R'] as Face[]) {
    faces[face] = [...state.faces[face]]
  }
  return { size: state.size, faces }
}

/** Rotate a face's stickers 90° clockwise */
function rotateFaceCW(face: Color[], size: number): Color[] {
  const result = [...face]
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      result[c * size + (size - 1 - r)] = face[r * size + c]
    }
  }
  return result
}

/**
 * Get row of a face (0 = top row, size-1 = bottom row)
 */
function getRow(face: Color[], size: number, row: number): Color[] {
  return face.slice(row * size, row * size + size)
}

function setRow(face: Color[], size: number, row: number, values: Color[]): void {
  for (let i = 0; i < size; i++) {
    face[row * size + i] = values[i]
  }
}

function getCol(face: Color[], size: number, col: number): Color[] {
  const result: Color[] = []
  for (let r = 0; r < size; r++) {
    result.push(face[r * size + col])
  }
  return result
}

function setCol(face: Color[], size: number, col: number, values: Color[]): void {
  for (let r = 0; r < size; r++) {
    face[r * size + col] = values[r]
  }
}

/**
 * Apply a single 90° clockwise move to a cube state.
 * Returns a new state (immutable).
 *
 * For 3×3 cube, layer 0 = outer face layer.
 * Face adjacency and cycle definitions follow standard orientation:
 *   U=white on top, F=green facing us, R=red on right.
 */
function applySingleCW(state: CubeState, face: Face): CubeState {
  const s = cloneCube(state)
  const n = s.size

  // Rotate the face itself clockwise
  s.faces[face] = rotateFaceCW(s.faces[face], n)

  // Cycle the adjacent edge strips
  switch (face) {
    case 'U': {
      const temp = getRow(s.faces.F, n, 0)
      setRow(s.faces.F, n, 0, getRow(s.faces.R, n, 0))
      setRow(s.faces.R, n, 0, getRow(s.faces.B, n, 0))
      setRow(s.faces.B, n, 0, getRow(s.faces.L, n, 0))
      setRow(s.faces.L, n, 0, temp)
      break
    }
    case 'D': {
      const temp = getRow(s.faces.F, n, n - 1)
      setRow(s.faces.F, n, n - 1, getRow(s.faces.L, n, n - 1))
      setRow(s.faces.L, n, n - 1, getRow(s.faces.B, n, n - 1))
      setRow(s.faces.B, n, n - 1, getRow(s.faces.R, n, n - 1))
      setRow(s.faces.R, n, n - 1, temp)
      break
    }
    case 'F': {
      const temp = getRow(s.faces.U, n, n - 1)
      setRow(s.faces.U, n, n - 1, getCol(s.faces.L, n, n - 1).reverse())
      setCol(s.faces.L, n, n - 1, getRow(s.faces.D, n, 0))
      setRow(s.faces.D, n, 0, getCol(s.faces.R, n, 0).reverse())
      setCol(s.faces.R, n, 0, temp)
      break
    }
    case 'B': {
      const temp = getRow(s.faces.U, n, 0)
      setRow(s.faces.U, n, 0, getCol(s.faces.R, n, n - 1))
      setCol(s.faces.R, n, n - 1, getRow(s.faces.D, n, n - 1).reverse())
      setRow(s.faces.D, n, n - 1, getCol(s.faces.L, n, 0))
      setCol(s.faces.L, n, 0, temp.reverse())
      break
    }
    case 'R': {
      const temp = getCol(s.faces.U, n, n - 1)
      setCol(s.faces.U, n, n - 1, getCol(s.faces.F, n, n - 1))
      setCol(s.faces.F, n, n - 1, getCol(s.faces.D, n, n - 1))
      setCol(s.faces.D, n, n - 1, getCol(s.faces.B, n, 0).reverse())
      setCol(s.faces.B, n, 0, temp.reverse())
      break
    }
    case 'L': {
      const temp = getCol(s.faces.U, n, 0)
      setCol(s.faces.U, n, 0, getCol(s.faces.B, n, n - 1).reverse())
      setCol(s.faces.B, n, n - 1, getCol(s.faces.D, n, 0).reverse())
      setCol(s.faces.D, n, 0, getCol(s.faces.F, n, 0))
      setCol(s.faces.F, n, 0, temp)
      break
    }
  }

  return s
}

/** Apply a single move (CW, CCW, or double) */
export function applyMove(state: CubeState, move: Move): CubeState {
  let s = state
  if (move.direction === 1) {
    s = applySingleCW(s, move.face)
  } else if (move.direction === -1) {
    // CCW = 3 × CW
    s = applySingleCW(s, move.face)
    s = applySingleCW(s, move.face)
    s = applySingleCW(s, move.face)
  } else {
    // double = 2 × CW
    s = applySingleCW(s, move.face)
    s = applySingleCW(s, move.face)
  }
  return s
}

/** Apply a sequence of moves */
export function applyMoves(state: CubeState, moves: Move[]): CubeState {
  let s = state
  for (const move of moves) {
    s = applyMove(s, move)
  }
  return s
}

/** Check if a cube is solved */
export function isSolved(state: CubeState): boolean {
  for (const face of ['U', 'D', 'F', 'B', 'L', 'R'] as Face[]) {
    const stickers = state.faces[face]
    if (!stickers.every((c: Color) => c === stickers[0])) return false
  }
  return true
}

/** Simple scramble: generate random moves */
export function generateScramble(size: 2 | 3, length?: number): Move[] {
  const faces: Face[] = ['U', 'D', 'F', 'B', 'L', 'R']
  const dirs: (1 | -1 | 2)[] = [1, -1, 2]
  const n = length ?? (size === 2 ? 9 : 20)
  const moves: Move[] = []
  let lastFace: Face | null = null

  for (let i = 0; i < n; i++) {
    let face: Face
    do {
      face = faces[Math.floor(Math.random() * faces.length)]
    } while (face === lastFace)
    lastFace = face
    moves.push({ face, direction: dirs[Math.floor(Math.random() * dirs.length)] })
  }
  return moves
}
