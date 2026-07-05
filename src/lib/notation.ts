import type { CubeMove } from '@/lib/cubeModel'

/**
 * All recognized move tokens:
 *   Face turns:        R, L, U, D, F, B
 *   Wide (double-layer): r, l, u, d, f, b
 *   Middle slices:     M, E, S
 *   Whole-cube:        x, y, z
 */
const VALID_FACES = [
  'U', 'D', 'F', 'B', 'L', 'R',   // face turns
  'u', 'd', 'f', 'b', 'l', 'r',   // wide moves
  'M', 'E', 'S',                   // middle slices
  'x', 'y', 'z',                   // whole-cube rotations
]

/**
 * Parse standard Rubik's cube notation string into CubeMove array.
 * Supports: R, L, U, D, F, B, r, l, u, d, f, b, M, E, S, x, y, z
 * with optional ' (prime/CCW) and 2 (double).
 *
 * Parentheses are accepted (commonly used for grouping in cheat sheets like
 * `(R U R' U)(R U2' R')`) and stripped before tokenization.
 *
 * Doubled-prime variants `R2'` and `R'2` rotate 180° counter-clockwise
 * (visually). The resulting cube state is identical to `R2`, but the
 * animation spin direction differs.
 *
 * Example: "R U R' d R' U' R" → [{face:'R',direction:1}, ...]
 */
export function parseNotation(notation: string): CubeMove[] {
  const moves: CubeMove[] = []
  // Strip grouping parentheses/brackets — they have no semantic meaning here.
  const cleaned = notation.replace(/[()[\]]/g, ' ')
  const tokens = cleaned.trim().split(/\s+/)

  for (const token of tokens) {
    if (!token) continue
    const face = token[0]
    if (!VALID_FACES.includes(face)) continue

    const hasPrime = token.includes("'") || token.includes('\u2019')
    const hasDouble = token.includes('2')

    let direction: 1 | -1 | 2 | -2
    if (hasDouble && hasPrime) {
      // R2' / R'2 → 180° counter-clockwise (animation only).
      direction = -2
    } else if (hasDouble) {
      direction = 2
    } else if (hasPrime) {
      direction = -1
    } else {
      direction = 1
    }

    moves.push({ face, direction })
  }

  return moves
}

/** Convert CubeMove array back to standard notation string */
export function movesToString(moves: CubeMove[]): string {
  return moves
    .map((m) => {
      if (m.direction === -1) return `${m.face}'`
      if (m.direction === 2) return `${m.face}2`
      if (m.direction === -2) return `${m.face}2'`
      return m.face
    })
    .join(' ')
}

/** Get the inverse of a single move */
export function inverseMove(move: CubeMove): CubeMove {
  // For 180° turns the inverted state is identical, but we flip the spin
  // direction so stepping back visually rewinds the original rotation.
  let direction: 1 | -1 | 2 | -2
  if (move.direction === 1) direction = -1
  else if (move.direction === -1) direction = 1
  else if (move.direction === 2) direction = -2
  else direction = 2
  return { face: move.face, direction }
}

/** Get the inverse of a move sequence (reversed order, each move inverted) */
export function inverseSequence(moves: CubeMove[]): CubeMove[] {
  return moves.map(inverseMove).reverse()
}
