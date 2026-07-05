/**
 * @deprecated — Use usePuzzlePlayer.ts instead.
 */

import { useState, useRef, useCallback, useEffect } from 'react'

interface Move {
  face: string
  direction: 1 | -1 | 2
}

interface AnimationState {
  isPlaying: boolean
  currentMoveIndex: number
  currentMove: Move | null
  /** 0..1 progress of current move animation */
  progress: number
}

interface UseCubeAnimationOptions {
  moves: Move[]
  speed?: number // ms per move (default 500)
  onMoveComplete?: (move: Move, index: number) => void
  onSequenceComplete?: () => void
}

export function useCubeAnimation({
  moves,
  speed = 500,
  onMoveComplete,
  onSequenceComplete,
}: UseCubeAnimationOptions) {
  const [animState, setAnimState] = useState<AnimationState>({
    isPlaying: false,
    currentMoveIndex: -1,
    currentMove: null,
    progress: 0,
  })

  const rafRef = useRef<number | null>(null)
  const startTimeRef = useRef<number>(0)

  // Use refs for values that change but shouldn't trigger re-renders of callbacks
  const speedRef = useRef(speed)
  const movesRef = useRef(moves)
  const onMoveCompleteRef = useRef(onMoveComplete)
  const onSequenceCompleteRef = useRef(onSequenceComplete)
  const animateMoveFnRef = useRef<(moveIndex: number) => void>(() => {})

  // Sync refs in effects
  useEffect(() => { speedRef.current = speed }, [speed])
  useEffect(() => { movesRef.current = moves }, [moves])
  useEffect(() => { onMoveCompleteRef.current = onMoveComplete }, [onMoveComplete])
  useEffect(() => { onSequenceCompleteRef.current = onSequenceComplete }, [onSequenceComplete])

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  // Set up the recursive animate function via effect
  useEffect(() => {
    animateMoveFnRef.current = (moveIndex: number) => {
      if (moveIndex >= movesRef.current.length) {
        setAnimState((prev) => ({
          ...prev,
          isPlaying: false,
          currentMove: null,
          progress: 0,
        }))
        onSequenceCompleteRef.current?.()
        return
      }

      const move = movesRef.current[moveIndex]
      setAnimState({
        isPlaying: true,
        currentMoveIndex: moveIndex,
        currentMove: move,
        progress: 0,
      })

      startTimeRef.current = performance.now()

      const tick = (now: number) => {
        const elapsed = now - startTimeRef.current
        const progress = Math.min(elapsed / speedRef.current, 1)

        setAnimState((prev) => ({ ...prev, progress }))

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(tick)
        } else {
          onMoveCompleteRef.current?.(move, moveIndex)
          rafRef.current = requestAnimationFrame(() =>
            animateMoveFnRef.current(moveIndex + 1)
          )
        }
      }

      rafRef.current = requestAnimationFrame(tick)
    }
  }, [])

  const animateMove = useCallback((moveIndex: number) => {
    animateMoveFnRef.current(moveIndex)
  }, [])

  const play = useCallback(() => {
    stopAnimation()
    setAnimState((prev) => {
      const startIndex = prev.currentMoveIndex >= 0 ? prev.currentMoveIndex : 0
      requestAnimationFrame(() => animateMove(startIndex))
      return prev
    })
  }, [stopAnimation, animateMove])

  const playFromStart = useCallback(() => {
    stopAnimation()
    animateMove(0)
  }, [stopAnimation, animateMove])

  const pause = useCallback(() => {
    stopAnimation()
    setAnimState((prev) => ({ ...prev, isPlaying: false }))
  }, [stopAnimation])

  const resetAnim = useCallback(() => {
    stopAnimation()
    setAnimState({
      isPlaying: false,
      currentMoveIndex: -1,
      currentMove: null,
      progress: 0,
    })
  }, [stopAnimation])

  const stepForward = useCallback(() => {
    stopAnimation()
    setAnimState((prev) => {
      const nextIndex = prev.currentMoveIndex < 0 ? 0 : prev.currentMoveIndex + 1
      if (nextIndex < movesRef.current.length) {
        onMoveCompleteRef.current?.(movesRef.current[nextIndex], nextIndex)
        return {
          isPlaying: false,
          currentMoveIndex: nextIndex,
          currentMove: movesRef.current[nextIndex],
          progress: 1,
        }
      }
      return prev
    })
  }, [stopAnimation])

  // Cleanup on unmount
  useEffect(() => {
    return () => stopAnimation()
  }, [stopAnimation])

  return {
    ...animState,
    play,
    playFromStart,
    pause,
    reset: resetAnim,
    stepForward,
  }
}
