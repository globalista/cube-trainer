/**
 * 2D top-down cube diagram (standard OLL/PBL style).
 * Shows the U face as a grid + side strips for F, R, B, L.
 */

import { useMemo } from 'react'
import type { CubeModel, FaceDir } from '@/lib/cubeModel'
import { COLOR_HEX } from '@/types/puzzle'
import type { Color } from '@/types/puzzle'

interface CubeDiagram2DProps {
  model: CubeModel
  /** SVG total width/height in px (default 64) */
  size?: number
  className?: string
}

const DARK = '#1a1a1a'
const STROKE = '#333'

export function CubeDiagram2D({ model, size = 64, className }: CubeDiagram2DProps) {
  const { grid, strips } = useMemo(() => extractTopView(model), [model])

  const n = model.size
  // Layout: sideW | n*cellW | sideW, sideH | n*cellH | sideH
  const pad = 1 // outer padding
  const sideW = 6
  const totalInner = size - 2 * pad - 2 * sideW
  const cellW = totalInner / n
  const originX = pad + sideW
  const originY = pad + sideW

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* U face grid */}
      {grid.map((row, r) =>
        row.map((hex, c) => (
          <rect
            key={`u-${r}-${c}`}
            x={originX + c * cellW}
            y={originY + r * cellW}
            width={cellW}
            height={cellW}
            fill={hex}
            stroke={STROKE}
            strokeWidth={0.8}
          />
        )),
      )}

      {/* Back strip (top of diagram) */}
      {strips.back.map((hex, i) => (
        <rect
          key={`b-${i}`}
          x={originX + i * cellW}
          y={originY - sideW}
          width={cellW}
          height={sideW}
          fill={hex}
          stroke={STROKE}
          strokeWidth={0.5}
        />
      ))}

      {/* Front strip (bottom) */}
      {strips.front.map((hex, i) => (
        <rect
          key={`f-${i}`}
          x={originX + i * cellW}
          y={originY + n * cellW}
          width={cellW}
          height={sideW}
          fill={hex}
          stroke={STROKE}
          strokeWidth={0.5}
        />
      ))}

      {/* Left strip */}
      {strips.left.map((hex, i) => (
        <rect
          key={`l-${i}`}
          x={originX - sideW}
          y={originY + i * cellW}
          width={sideW}
          height={cellW}
          fill={hex}
          stroke={STROKE}
          strokeWidth={0.5}
        />
      ))}

      {/* Right strip */}
      {strips.right.map((hex, i) => (
        <rect
          key={`r-${i}`}
          x={originX + n * cellW}
          y={originY + i * cellW}
          width={sideW}
          height={cellW}
          fill={hex}
          stroke={STROKE}
          strokeWidth={0.5}
        />
      ))}
    </svg>
  )
}

// ---------------------------------------------------------------------------
// Extract U-face grid + side strips from model
// ---------------------------------------------------------------------------

function extractTopView(model: CubeModel) {
  const n = model.size
  const max = n === 2 ? 1 : 1
  const coords = n === 2 ? [-1, 1] : [-1, 0, 1]

  // Build position → cubie lookup
  const posMap = new Map<string, typeof model.cubies[0]>()
  for (const c of model.cubies) {
    posMap.set(c.position.join(','), c)
  }

  const getColor = (x: number, y: number, z: number, face: FaceDir): string => {
    const cubie = posMap.get(`${x},${y},${z}`)
    if (!cubie) return DARK
    const color = cubie.colors[face]
    return color ? COLOR_HEX[color as Color] : DARK
  }

  // U face: looking down. Row 0 = z=-max (back), Row n-1 = z=+max (front)
  const grid: string[][] = []
  for (let ri = 0; ri < n; ri++) {
    const z = coords[ri] // row 0 = back (z=-max)
    const row: string[] = []
    for (let ci = 0; ci < n; ci++) {
      const x = coords[ci]
      row.push(getColor(x, max, z, '+y'))
    }
    grid.push(row)
  }

  // Side strips — colors of top-layer cubies on their side faces
  // Back strip: z=-max, face '-z', left to right = x ascending
  const back: string[] = coords.map((x) => getColor(x, max, -max, '-z'))
  // Front strip: z=+max, face '+z', left to right = x ascending
  const front: string[] = coords.map((x) => getColor(x, max, max, '+z'))
  // Left strip: x=-max, face '-x', top to bottom = z ascending (back to front)
  const left: string[] = []
  for (let ri = 0; ri < n; ri++) {
    const z = coords[ri]
    left.push(getColor(-max, max, z, '-x'))
  }
  // Right strip: x=+max, face '+x', top to bottom = z ascending
  const right: string[] = []
  for (let ri = 0; ri < n; ri++) {
    const z = coords[ri]
    right.push(getColor(max, max, z, '+x'))
  }

  return { grid, strips: { front, back, left, right } }
}
