/**
 * @deprecated — Use usePuzzlePlayer.ts instead.
 */

import { useState, useCallback } from 'react'
import { createSolvedCube, applyMove, applyMoves, generateScramble } from '@/lib/cubeLogic'

type CubeState = ReturnType<typeof createSolvedCube>
type Move = Parameters<typeof applyMove>[1]

export function useCubeState(size: 2 | 3) {
  const [state, setState] = useState<CubeState>(() => createSolvedCube(size))
  const [history, setHistory] = useState<Move[]>([])

  const doMove = useCallback((move: Move) => {
    setState((prev) => applyMove(prev, move))
    setHistory((prev) => [...prev, move])
  }, [])

  const doMoves = useCallback((moves: Move[]) => {
    setState((prev) => applyMoves(prev, moves))
    setHistory((prev) => [...prev, ...moves])
  }, [])

  const reset = useCallback(() => {
    setState(createSolvedCube(size))
    setHistory([])
  }, [size])

  const scramble = useCallback(() => {
    const moves = generateScramble(size)
    const scrambled = applyMoves(createSolvedCube(size), moves)
    setState(scrambled)
    setHistory(moves)
    return moves
  }, [size])

  const undo = useCallback(() => {
    if (history.length === 0) return
    const lastMove = history[history.length - 1]
    const inverse: Move = {
      face: lastMove.face,
      direction: lastMove.direction === 1 ? -1 : lastMove.direction === -1 ? 1 : 2,
    }
    setState((prev) => applyMove(prev, inverse))
    setHistory((prev) => prev.slice(0, -1))
  }, [history])

  return { state, history, doMove, doMoves, reset, scramble, undo }
}
