import { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import * as THREE from 'three'
import { COLOR_HEX } from '@/types/puzzle'
import type { Color } from '@/types/puzzle'
import type {
  CubeModel,
  CubeMove,
  Cubie,
  FaceDir,
} from '@/lib/cubeModel'
import { getMoveAnimationInfo } from '@/lib/cubeModel'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const BLACK = '#1a1a1a'
const GAP = 0.06

/** Box face order in Three.js: +x, -x, +y, -y, +z, -z */
const DIR_ORDER: FaceDir[] = ['+x', '-x', '+y', '-y', '+z', '-z']

// Fixed camera: shows Front + Right + Up (standard speedcubing viewing angle)
const CAMERA_POS: [number, number, number] = [6.5, 5.5, 6.5]
const CAMERA_FOV = 35

/** Grid spacing between cubie centers: 1 for 3×3, 2 for 2×2 */
function getSpacing(size: 2 | 3): number {
  return size === 2 ? 2 : 1
}

// ---------------------------------------------------------------------------
// Single cubie mesh
// ---------------------------------------------------------------------------

function CubieMesh({
  cubie,
  cubieSize,
}: {
  cubie: Cubie
  cubieSize: number
}) {
  const materials = useMemo(() => {
    return DIR_ORDER.map((dir) => {
      const color = cubie.colors[dir]
      const hex = color ? COLOR_HEX[color as Color] : BLACK
      return new THREE.MeshStandardMaterial({
        color: hex,
        transparent: false,
        opacity: 1,
      })
    })
  }, [cubie.colors])
  // Dispose materials on unmount
  useEffect(() => {
    return () => { materials.forEach((m) => m.dispose()) }
  }, [materials])

  return (
    <mesh
      position={cubie.position}
      material={materials}
    >
      <boxGeometry args={[cubieSize, cubieSize, cubieSize]} />
    </mesh>
  )
}

// ---------------------------------------------------------------------------
// Animated layer group
// ---------------------------------------------------------------------------

function AnimatedLayer({
  model,
  currentMove,
  progress,
  cubieSize,
}: {
  model: CubeModel
  currentMove: CubeMove
  progress: number
  cubieSize: number
}) {
  const groupRef = useRef<Group>(null)

  const animInfo = useMemo(
    () => getMoveAnimationInfo(model, currentMove),
    [model, currentMove],
  )

  // Total angle for this move (accounting for direction)
  const totalAngle = useMemo(() => {
    const base = animInfo.angleCW
    if (currentMove.direction === -1) return -base
    if (currentMove.direction === 2) return base * 2
    if (currentMove.direction === -2) return -base * 2
    return base
  }, [animInfo.angleCW, currentMove.direction])

  useFrame(() => {
    if (!groupRef.current) return
    // Ease-in-out
    const t =
      progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2

    const angle = totalAngle * t
    groupRef.current.rotation.set(0, 0, 0)
    if (animInfo.axis === 'x') groupRef.current.rotation.x = angle
    if (animInfo.axis === 'y') groupRef.current.rotation.y = angle
    if (animInfo.axis === 'z') groupRef.current.rotation.z = angle
  })

  const layerCubies = animInfo.cubieIndices.map((i) => model.cubies[i])

  return (
    <group ref={groupRef}>
      {layerCubies.map((cubie) => (
        <CubieMesh key={cubie.id} cubie={cubie} cubieSize={cubieSize} />
      ))}
    </group>
  )
}

// ---------------------------------------------------------------------------
// Full scene
// ---------------------------------------------------------------------------

function CubeScene({
  model,
  currentMove,
  animationProgress,
}: {
  model: CubeModel
  currentMove: CubeMove | null
  animationProgress: number
}) {
  const cubieSize = getSpacing(model.size) - GAP

  const animInfo = useMemo(
    () => (currentMove ? getMoveAnimationInfo(model, currentMove) : null),
    [model, currentMove],
  )

  const animatingIds = useMemo(() => {
    if (!animInfo) return new Set<string>()
    return new Set(animInfo.cubieIndices.map((i) => model.cubies[i].id))
  }, [animInfo, model.cubies])

  const staticCubies = currentMove
    ? model.cubies.filter((c) => !animatingIds.has(c.id))
    : model.cubies

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} />
      <directionalLight position={[-3, -3, 2]} intensity={0.3} />

      {staticCubies.map((cubie) => (
        <CubieMesh key={cubie.id} cubie={cubie} cubieSize={cubieSize} />
      ))}

      {currentMove && (
        <AnimatedLayer
          model={model}
          currentMove={currentMove}
          progress={animationProgress}
          cubieSize={cubieSize}
        />
      )}
    </>
  )
}

// ---------------------------------------------------------------------------
// Public component
// ---------------------------------------------------------------------------

export interface PuzzleCube3DProps {
  model: CubeModel
  currentMove?: CubeMove | null
  animationProgress?: number
  className?: string
  style?: React.CSSProperties
}

export function PuzzleCube3D({
  model,
  currentMove = null,
  animationProgress = 0,
  className,
  style,
}: PuzzleCube3DProps) {
  return (
    <div className={className} style={{ width: '100%', height: '100%', minHeight: 200, ...style }}>
      <Canvas camera={{ position: CAMERA_POS, fov: CAMERA_FOV }}>
        <CubeScene
          model={model}
          currentMove={currentMove}
          animationProgress={animationProgress}
        />
      </Canvas>
    </div>
  )
}
