import { useRef, useCallback, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import * as THREE from 'three'
import { COLOR_HEX } from '@/types/puzzle'
import type { Color } from '@/types/puzzle'
import type { CubeModel, CubeMove, FaceDir } from '@/lib/cubeModel'
import {
  createSolvedCubeModel,
  applyMove,
  applyMoves,
  generateScramble,
} from '@/lib/cubeModel'

const DIR_ORDER: FaceDir[] = ['+x', '-x', '+y', '-y', '+z', '-z']
const BLACK = '#1a1a1a'

function HeroCubeScene() {
  const groupRef = useRef<Group>(null)
  const [model, setModel] = useState<CubeModel>(() => {
    const solved = createSolvedCubeModel(3)
    const scrMoves = generateScramble(3, 20)
    return applyMoves(solved, scrMoves)
  })

  const moveTimerRef = useRef(0)
  const doRandomMove = useCallback(() => {
    const faces = ['U', 'D', 'F', 'B', 'L', 'R']
    const dirs: CubeMove['direction'][] = [1, -1]
    const move: CubeMove = {
      face: faces[Math.floor(Math.random() * faces.length)],
      direction: dirs[Math.floor(Math.random() * dirs.length)],
    }
    setModel((prev) => applyMove(prev, move))
  }, [])

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.3
      groupRef.current.rotation.x = Math.sin(Date.now() * 0.0003) * 0.15
    }
    moveTimerRef.current += delta
    if (moveTimerRef.current > 2) {
      moveTimerRef.current = 0
      doRandomMove()
    }
  })

  return (
    <group ref={groupRef}>
      {model.cubies.map((cubie) => {
        const materials = DIR_ORDER.map((dir) => {
          const color = cubie.colors[dir]
          const hex = color ? COLOR_HEX[color as Color] : BLACK
          return new THREE.MeshStandardMaterial({ color: hex })
        })
        return (
          <mesh key={cubie.id} position={cubie.position} material={materials}>
            <boxGeometry args={[0.95, 0.95, 0.95]} />
          </mesh>
        )
      })}
    </group>
  )
}

export function HeroCube() {
  return (
    <Canvas camera={{ position: [3.5, 3, 3.5], fov: 40 }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} />
      <directionalLight position={[-3, -3, 2]} intensity={0.3} />
      <HeroCubeScene />
    </Canvas>
  )
}
