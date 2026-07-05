/**
 * Isometric mini-cube preview (kungfoomanchu cheat-sheet style).
 *
 * Shows the cube from a top-front-right corner so three faces are visible:
 * U (top), F (front, lower-left rhombus) and R (right, lower-right rhombus).
 *
 * Works for any cube size (2 or 3); each visible face is subdivided into an
 * N×N grid of parallelogram stickers.
 */

import { useMemo } from 'react'
import type { CubeModel, FaceDir } from '@/lib/cubeModel'
import { COLOR_HEX } from '@/types/puzzle'
import type { Color } from '@/types/puzzle'

interface CubeIsometricProps {
  model: CubeModel
  /** SVG total width/height in px (default 72) */
  size?: number
  className?: string
}

const STROKE = '#222'
const STROKE_W = 1.1
const DARK = '#1a1a1a'

export function CubeIsometric({ model, size = 72, className }: CubeIsometricProps) {
  const faces = useMemo(() => extractVisibleFaces(model), [model])
  const n = model.size

  // Geometry: top face is a flat isometric diamond, side faces extend further
  // down for a "taller" cube look. `w` is the horizontal half-width of one
  // face, `hTop` is the top-diamond half-height (true 30° isometric ratio),
  // `hSide` is how far the side faces extend vertically (per half-edge).
  const w = (size - 4) / 4
  const hTop = w * 0.5      // top face is half as tall as wide (iso projection)
  const hSide = w * 1.425   // side faces (≈1.5× the previous height)
  const cx = size / 2
  // Vertically center the whole figure (total height = 2*hTop + 2*hSide).
  // `cy` is the y-coordinate of the front-top vertex of the cube.
  const cy = (size - (2 * hTop + 2 * hSide)) / 2 + 2 * hTop

  // Cube-vertex helpers (corner where U, F, R meet = "front" vertex).
  // Top face corners (looking down from above, in face-local 2D space):
  //   back  = (cx, cy - 2*hTop)
  //   right = (cx + 2w, cy - hTop)
  //   front = (cx, cy)
  //   left  = (cx - 2w, cy - hTop)
  // Front face is a parallelogram extending down by 2*hSide from its top edge.
  // Right face mirrors front.

  // Top face geometry
  const topBack = { x: cx, y: cy - 2 * hTop }
  const topLeft = { x: cx - 2 * w, y: cy - hTop }
  const topRight = { x: cx + 2 * w, y: cy - hTop }
  const topFront = { x: cx, y: cy }
  const topColAxis = { x: (topLeft.x - topBack.x) / n, y: (topLeft.y - topBack.y) / n }
  const topRowAxis = { x: (topRight.x - topBack.x) / n, y: (topRight.y - topBack.y) / n }

  // Front face geometry. front[row][col], row 0 = top of face, col 0 = left.
  const frontTL = topLeft
  const frontTR = topFront
  const frontBL = { x: cx - 2 * w, y: cy - hTop + 2 * hSide }
  const frontColAxis = { x: (frontTR.x - frontTL.x) / n, y: (frontTR.y - frontTL.y) / n }
  const frontRowAxis = { x: (frontBL.x - frontTL.x) / n, y: (frontBL.y - frontTL.y) / n }

  // Right face geometry. right[row][col], row 0 = top, col 0 = front-side.
  const rightTL = topFront
  const rightTR = topRight
  const rightBL = { x: cx, y: cy + 2 * hSide }
  const rightColAxis = { x: (rightTR.x - rightTL.x) / n, y: (rightTR.y - rightTL.y) / n }
  const rightRowAxis = { x: (rightBL.x - rightTL.x) / n, y: (rightBL.y - rightTL.y) / n }

  const renderFace = (
    grid: string[][],
    origin: { x: number; y: number },
    colAxis: { x: number; y: number },
    rowAxis: { x: number; y: number },
    keyPrefix: string,
  ) =>
    grid.map((row, r) =>
      row.map((hex, c) => {
        const p1 = {
          x: origin.x + c * colAxis.x + r * rowAxis.x,
          y: origin.y + c * colAxis.y + r * rowAxis.y,
        }
        const p2 = {
          x: p1.x + colAxis.x,
          y: p1.y + colAxis.y,
        }
        const p3 = {
          x: p2.x + rowAxis.x,
          y: p2.y + rowAxis.y,
        }
        const p4 = {
          x: p1.x + rowAxis.x,
          y: p1.y + rowAxis.y,
        }
        return (
          <polygon
            key={`${keyPrefix}-${r}-${c}`}
            points={`${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y} ${p4.x},${p4.y}`}
            fill={hex}
            stroke={STROKE}
            strokeWidth={STROKE_W}
            strokeLinejoin="round"
          />
        )
      }),
    )

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Subtle outer outline of the whole cube silhouette */}
      <polygon
        points={`
          ${topBack.x},${topBack.y}
          ${topRight.x},${topRight.y}
          ${cx + 2 * w},${cy - hTop + 2 * hSide}
          ${cx},${cy + 2 * hSide}
          ${cx - 2 * w},${cy - hTop + 2 * hSide}
          ${topLeft.x},${topLeft.y}
        `}
        fill="none"
        stroke={STROKE}
        strokeWidth={STROKE_W * 1.2}
        strokeLinejoin="round"
      />
      {renderFace(faces.top, topBack, topColAxis, topRowAxis, 'u')}
      {renderFace(faces.front, frontTL, frontColAxis, frontRowAxis, 'f')}
      {renderFace(faces.right, rightTL, rightColAxis, rightRowAxis, 'r')}
    </svg>
  )
}

// ---------------------------------------------------------------------------
// Extract U, F, R face grids from the cube model
// ---------------------------------------------------------------------------

function extractVisibleFaces(model: CubeModel) {
  const n = model.size
  const max = 1
  const coords = n === 2 ? [-1, 1] : [-1, 0, 1]

  const posMap = new Map<string, typeof model.cubies[0]>()
  for (const c of model.cubies) {
    posMap.set(c.position.join(','), c)
  }

  const colorAt = (x: number, y: number, z: number, face: FaceDir): string => {
    const cubie = posMap.get(`${x},${y},${z}`)
    if (!cubie) return DARK
    const col = cubie.colors[face]
    return col ? COLOR_HEX[col as Color] : DARK
  }

  // U face: top[row][col]
  //   row 0 = back (z=-max), row n-1 = front (z=+max)
  //   col 0 = left (x=-max), col n-1 = right (x=+max)
  const top: string[][] = []
  for (let r = 0; r < n; r++) {
    const z = coords[r]
    const row: string[] = []
    for (let c = 0; c < n; c++) {
      const x = coords[c]
      row.push(colorAt(x, max, z, '+y'))
    }
    top.push(row)
  }

  // F face: front[row][col] — looking at +z face of the cube
  //   row 0 = top (y=+max), row n-1 = bottom (y=-max)
  //   col 0 = left (x=-max), col n-1 = right (x=+max)
  const front: string[][] = []
  for (let r = 0; r < n; r++) {
    const y = coords[n - 1 - r] // row 0 = top so y goes +max → -max
    const row: string[] = []
    for (let c = 0; c < n; c++) {
      const x = coords[c]
      row.push(colorAt(x, y, max, '+z'))
    }
    front.push(row)
  }

  // R face: right[row][col] — looking at +x face
  //   row 0 = top, row n-1 = bottom
  //   col 0 = front (z=+max, closest to viewer), col n-1 = back (z=-max)
  const right: string[][] = []
  for (let r = 0; r < n; r++) {
    const y = coords[n - 1 - r]
    const row: string[] = []
    for (let c = 0; c < n; c++) {
      const z = coords[n - 1 - c] // col 0 = front (z=+max)
      row.push(colorAt(max, y, z, '+x'))
    }
    right.push(row)
  }

  return { top, front, right }
}
