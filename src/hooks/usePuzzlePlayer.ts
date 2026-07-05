import { useState, useRef, useCallback, useEffect, useMemo } from 'react'
import type { CubeModel, CubeMove } from '@/lib/cubeModel'
import {
  createSolvedCubeModel,
  applyMove,
  applyMoves,
  generateScramble,
  cloneCubeModel,
} from '@/lib/cubeModel'
import { inverseMove } from '@/lib/notation'

export interface PuzzlePlayerState {
  /** The cube model BEFORE the currently-animating move (used for rendering) */
  displayModel: CubeModel
  /** The move being animated right now, or null */
  currentMove: CubeMove | null
  /** 0..1 animation progress */
  progress: number
  /** Whether the sequence is auto-playing */
  isPlaying: boolean
  /** Index of the current move in the sequence (-1 = before first) */
  currentMoveIndex: number
}

interface UsePuzzlePlayerOptions {
  size: 2 | 3
  moves: CubeMove[]
  speed?: number // ms per move (default 500)
}

export function usePuzzlePlayer({
  size,
  moves,
  speed = 500,
}: UsePuzzlePlayerOptions) {
  const initialModel = useMemo(() => createSolvedCubeModel(size), [size])
  const solvedModel = useRef(initialModel)

  // "base" = the model state with all moves up to (but NOT including)
  // the currently-animating move applied.
  const [base, setBase] = useState<CubeModel>(() => cloneCubeModel(initialModel))
  const [scrambleMoves, setScrambleMoves] = useState<CubeMove[]>([])
  /**
   * Optional custom starting model. When non-null, this fully REPLACES the
   * solved+scramble pipeline as the starting state for animation/reset.
   */
  const [customStart, setCustomStart] = useState<CubeModel | null>(null)

  const [playerState, setPlayerState] = useState<PuzzlePlayerState>({
    displayModel: cloneCubeModel(initialModel),
    currentMove: null,
    progress: 0,
    isPlaying: false,
    currentMoveIndex: -1,
  })

  // Refs for animation loop
  const rafRef = useRef<number | null>(null)
  const startTimeRef = useRef(0)
  const speedRef = useRef(speed)
  const movesRef = useRef(moves)
  const baseRef = useRef(base)
  const scrambleRef = useRef(scrambleMoves)
  const customStartRef = useRef<CubeModel | null>(null)
  /** Mirror of `playerState.currentMoveIndex` for synchronous reads (e.g. step buttons). */
  const currentMoveIndexRef = useRef(-1)

  useEffect(() => { speedRef.current = speed }, [speed])
  useEffect(() => { movesRef.current = moves }, [moves])
  useEffect(() => { baseRef.current = base }, [base])
  useEffect(() => { scrambleRef.current = scrambleMoves }, [scrambleMoves])
  useEffect(() => { customStartRef.current = customStart }, [customStart])
  useEffect(() => { currentMoveIndexRef.current = playerState.currentMoveIndex }, [playerState.currentMoveIndex])

  /**
   * Wrapper around setPlayerState that ALSO synchronously updates
   * `currentMoveIndexRef`. Use whenever you set a full new player state.
   * (Functional updater calls — e.g. progress tweaks — don't need this.)
   */
  const commitPlayerState = useCallback((next: PuzzlePlayerState) => {
    currentMoveIndexRef.current = next.currentMoveIndex
    setPlayerState(next)
  }, [])

  // Reset when size changes
  useEffect(() => {
    solvedModel.current = createSolvedCubeModel(size)
    const m = cloneCubeModel(solvedModel.current)
    setBase(m)
    setScrambleMoves([])
    commitPlayerState({
      displayModel: cloneCubeModel(m),
      currentMove: null,
      progress: 0,
      isPlaying: false,
      currentMoveIndex: -1,
    })
  }, [size, commitPlayerState])

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  // Build the pre-move base at a given move index:
  // Start from customStart (if set) or solved+scramble, then apply moves[0..moveIndex-1]
  const buildBaseAt = useCallback((moveIndex: number): CubeModel => {
    let m: CubeModel
    if (customStartRef.current) {
      m = cloneCubeModel(customStartRef.current)
    } else {
      m = cloneCubeModel(solvedModel.current)
      if (scrambleRef.current.length > 0) {
        m = applyMoves(m, scrambleRef.current)
      }
    }
    for (let i = 0; i < moveIndex; i++) {
      m = applyMove(m, movesRef.current[i])
    }
    return m
  }, [])

  // Core: animate one move, then recurse to next
  const animateMoveFnRef = useRef<(moveIndex: number) => void>(() => {})

  /**
   * Animate a single move starting from `preBase`. The displayed move-index
   * shown to UI = `displayIndex`. When the animation finishes we land on
   * `postBase` and report `finalIndex` as the resting position.
   *
   * If `onComplete` is provided, it is called instead of auto-advancing —
   * useful for one-shot step animations.
   */
  const animateSingleMove = useCallback(
    (
      move: CubeMove,
      preBase: CubeModel,
      postBase: CubeModel,
      displayIndex: number,
      finalIndex: number,
      onComplete?: () => void,
    ) => {
      setBase(preBase)
      commitPlayerState({
        displayModel: cloneCubeModel(preBase),
        currentMove: move,
        progress: 0,
        isPlaying: onComplete === undefined,
        currentMoveIndex: displayIndex,
      })

      startTimeRef.current = performance.now()

      const tick = (now: number) => {
        const elapsed = now - startTimeRef.current
        const p = Math.min(elapsed / speedRef.current, 1)

        setPlayerState((prev) => ({ ...prev, progress: p }))

        if (p < 1) {
          rafRef.current = requestAnimationFrame(tick)
        } else {
          // Animation finished — commit to postBase.
          setBase(postBase)
          commitPlayerState({
            displayModel: cloneCubeModel(postBase),
            currentMove: null,
            progress: 0,
            isPlaying: false,
            currentMoveIndex: finalIndex,
          })
          if (onComplete) onComplete()
        }
      }

      rafRef.current = requestAnimationFrame(tick)
    },
    [commitPlayerState],
  )

  useEffect(() => {
    animateMoveFnRef.current = (moveIndex: number) => {
      if (moveIndex >= movesRef.current.length) {
        // Sequence complete — show final state
        const finalBase = buildBaseAt(movesRef.current.length)
        setBase(finalBase)
        commitPlayerState({
          displayModel: cloneCubeModel(finalBase),
          currentMove: null,
          progress: 0,
          isPlaying: false,
          currentMoveIndex: movesRef.current.length - 1,
        })
        return
      }

      const move = movesRef.current[moveIndex]
      const preBase = buildBaseAt(moveIndex)
      const postBase = applyMove(cloneCubeModel(preBase), move)

      setBase(preBase)
      commitPlayerState({
        displayModel: cloneCubeModel(preBase),
        currentMove: move,
        progress: 0,
        isPlaying: true,
        currentMoveIndex: moveIndex,
      })

      startTimeRef.current = performance.now()

      const tick = (now: number) => {
        const elapsed = now - startTimeRef.current
        const p = Math.min(elapsed / speedRef.current, 1)

        setPlayerState((prev) => ({ ...prev, progress: p }))

        if (p < 1) {
          rafRef.current = requestAnimationFrame(tick)
        } else {
          // Commit post-state, then advance to next move on the next frame.
          setBase(postBase)
          commitPlayerState({
            displayModel: cloneCubeModel(postBase),
            currentMove: null,
            progress: 0,
            isPlaying: true,
            currentMoveIndex: moveIndex,
          })
          rafRef.current = requestAnimationFrame(() =>
            animateMoveFnRef.current(moveIndex + 1),
          )
        }
      }

      rafRef.current = requestAnimationFrame(tick)
    }
  }, [buildBaseAt, commitPlayerState])

  // --- Public API ---

  const play = useCallback(() => {
    stopAnimation()
    setPlayerState((prev) => {
      const startIdx =
        prev.currentMoveIndex >= 0 && prev.currentMoveIndex < movesRef.current.length - 1
          ? prev.currentMoveIndex + 1
          : prev.currentMoveIndex < 0
            ? 0
            : 0
      requestAnimationFrame(() => animateMoveFnRef.current(startIdx))
      return { ...prev, isPlaying: true }
    })
  }, [stopAnimation])

  const playFromStart = useCallback(() => {
    stopAnimation()
    const freshBase = (() => {
      if (customStartRef.current) return cloneCubeModel(customStartRef.current)
      let m = cloneCubeModel(solvedModel.current)
      if (scrambleRef.current.length > 0) {
        m = applyMoves(m, scrambleRef.current)
      }
      return m
    })()
    setBase(freshBase)
    commitPlayerState({
      displayModel: cloneCubeModel(freshBase),
      currentMove: null,
      progress: 0,
      isPlaying: true,
      currentMoveIndex: -1,
    })
    requestAnimationFrame(() => animateMoveFnRef.current(0))
  }, [stopAnimation, commitPlayerState])

  const pause = useCallback(() => {
    stopAnimation()
    setPlayerState((prev) => ({ ...prev, isPlaying: false }))
  }, [stopAnimation])

  const reset = useCallback(() => {
    stopAnimation()
    const freshBase = (() => {
      if (customStartRef.current) return cloneCubeModel(customStartRef.current)
      let m = cloneCubeModel(solvedModel.current)
      if (scrambleRef.current.length > 0) {
        m = applyMoves(m, scrambleRef.current)
      }
      return m
    })()
    setBase(freshBase)
    commitPlayerState({
      displayModel: cloneCubeModel(freshBase),
      currentMove: null,
      progress: 0,
      isPlaying: false,
      currentMoveIndex: -1,
    })
  }, [stopAnimation, commitPlayerState])

  const stepForward = useCallback(() => {
    stopAnimation()
    const curIdx = currentMoveIndexRef.current
    const nextIndex = curIdx + 1
    if (nextIndex >= movesRef.current.length) return

    const preBase = buildBaseAt(nextIndex)
    const postBase = buildBaseAt(nextIndex + 1)
    const move = movesRef.current[nextIndex]
    animateSingleMove(move, preBase, postBase, nextIndex, nextIndex, () => {})
  }, [stopAnimation, buildBaseAt, animateSingleMove])

  const stepBack = useCallback(() => {
    stopAnimation()
    const curIdx = currentMoveIndexRef.current
    if (curIdx < 0) return

    const preBase = buildBaseAt(curIdx + 1) // current visible state
    const postBase = buildBaseAt(curIdx)    // state after undoing one move
    const undo = inverseMove(movesRef.current[curIdx])
    animateSingleMove(undo, preBase, postBase, curIdx, curIdx - 1, () => {})
  }, [stopAnimation, buildBaseAt, animateSingleMove])

  const scramble = useCallback(() => {
    stopAnimation()
    const scrMoves = generateScramble(size)
    setScrambleMoves(scrMoves)
    scrambleRef.current = scrMoves
    const scrambled = applyMoves(cloneCubeModel(solvedModel.current), scrMoves)
    setBase(scrambled)
    commitPlayerState({
      displayModel: cloneCubeModel(scrambled),
      currentMove: null,
      progress: 0,
      isPlaying: false,
      currentMoveIndex: -1,
    })
    return scrMoves
  }, [stopAnimation, size, commitPlayerState])

  const resetToSolved = useCallback(() => {
    stopAnimation()
    setScrambleMoves([])
    scrambleRef.current = []
    const m = cloneCubeModel(solvedModel.current)
    setBase(m)
    commitPlayerState({
      displayModel: cloneCubeModel(m),
      currentMove: null,
      progress: 0,
      isPlaying: false,
      currentMoveIndex: -1,
    })
  }, [stopAnimation, commitPlayerState])

  /** Set specific moves as the initial "setup" position (like scramble but deterministic) */
  const setSetup = useCallback((setupMoves: CubeMove[]) => {
    stopAnimation()
    // Clear any custom start — setup moves take precedence and use the solved cube.
    setCustomStart(null)
    customStartRef.current = null
    setScrambleMoves(setupMoves)
    scrambleRef.current = setupMoves
    const m = setupMoves.length > 0
      ? applyMoves(cloneCubeModel(solvedModel.current), setupMoves)
      : cloneCubeModel(solvedModel.current)
    setBase(m)
    commitPlayerState({
      displayModel: cloneCubeModel(m),
      currentMove: null,
      progress: 0,
      isPlaying: false,
      currentMoveIndex: -1,
    })
  }, [stopAnimation, commitPlayerState])

  /**
   * Use an arbitrary cube model as the starting state for animation.
   * Replaces the solved+scramble pipeline entirely. Pass `null` to clear.
   */
  const setInitialState = useCallback((startModel: CubeModel | null) => {
    stopAnimation()
    setScrambleMoves([])
    scrambleRef.current = []
    setCustomStart(startModel)
    customStartRef.current = startModel
    const m = startModel
      ? cloneCubeModel(startModel)
      : cloneCubeModel(solvedModel.current)
    setBase(m)
    commitPlayerState({
      displayModel: cloneCubeModel(m),
      currentMove: null,
      progress: 0,
      isPlaying: false,
      currentMoveIndex: -1,
    })
  }, [stopAnimation, commitPlayerState])

  return {
    ...playerState,
    /** Whether a custom starting state (e.g. case visualization) is active. */
    hasCustomStart: customStart !== null,
    play,
    playFromStart,
    pause,
    reset,
    stepForward,
    stepBack,
    scramble,
    resetToSolved,
    setSetup,
    setInitialState,
  }
}
