import { useState, useMemo, useEffect } from 'react'
import { useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { PuzzleCube3D } from '@/components/puzzle-3d/PuzzleCube3D'
import { PuzzleControls } from '@/components/puzzle-3d/PuzzleControls'
import { CubeDiagram2D } from '@/components/CubeDiagram2D'
import { CubeIsometric } from '@/components/CubeIsometric'
import { usePuzzlePlayer } from '@/hooks/usePuzzlePlayer'
import { parseNotation, inverseSequence } from '@/lib/notation'
import { createSolvedCubeModel, applyMoves, cloneCubeModel, createOrtegaOLLModel } from '@/lib/cubeModel'
import {
  getAlgorithmsForMethod,
  getCategoriesForMethod,
  getSubcategoriesForMethod,
  getMethodDescription,
} from '@/data/algorithms'
import { ChevronDown, ChevronRight, ChevronLeft, X, Lightbulb, ExternalLink } from 'lucide-react'
import type { Algorithm } from '@/types/algorithm'

/** Strip "OLL #N — " / "PBL — " etc. prefix and prepend a sequential index. */
function shortAlgName(fullName: string, idx: number): string {
  const m = fullName.match(/—\s*(.+)$/)
  const title = m ? m[1].trim() : fullName
  return `${idx + 1}. ${title}`
}

/** Interactive demo page for a puzzle method — shows 3D cube + algorithm input */
export function MethodPage({ puzzle }: { puzzle: string }) {
  const { method } = useParams()
  const { t, i18n } = useTranslation()
  const lang = i18n.language as 'cs' | 'en'
  const size = puzzle === 'cube-2x2' ? 2 : 3

  const [notation, setNotation] = useState('')
  const [speed, setSpeed] = useState(500)
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set())
  const [activeAlgId, setActiveAlgId] = useState<string | null>(null)

  const moves = parseNotation(notation)
  const player = usePuzzlePlayer({ size: size as 2 | 3, moves, speed })

  const algorithms = useMemo(
    () => getAlgorithmsForMethod(puzzle, method ?? ''),
    [puzzle, method],
  )
  const categories = useMemo(
    () => getCategoriesForMethod(puzzle, method ?? ''),
    [puzzle, method],
  )
  const subcategories = useMemo(
    () => getSubcategoriesForMethod(puzzle, method ?? ''),
    [puzzle, method],
  )
  const description = useMemo(
    () => getMethodDescription(puzzle, method ?? ''),
    [puzzle, method],
  )

  // Build a case model for each algorithm (the state it solves FROM)
  const caseModels = useMemo(() => {
    const map = new Map<string, ReturnType<typeof createSolvedCubeModel>>()
    for (const alg of algorithms) {
      if (alg.caseSetup?.type === 'ortega-oll') {
        map.set(alg.id, createOrtegaOLLModel(alg.caseSetup.orientations))
        continue
      }
      if (!alg.notation) continue
      const setupMoves = alg.setup
        ? parseNotation(alg.setup)
        : inverseSequence(parseNotation(alg.notation))
      const m = applyMoves(cloneCubeModel(createSolvedCubeModel(size as 2 | 3)), setupMoves)
      map.set(alg.id, m)
    }
    return map
  }, [algorithms, size])

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  /** Load an algorithm into the player (sets notation + initial state). */
  const applyAlgorithmToPlayer = (alg: Algorithm, notationToPlay?: string) => {
    const playedNotation = notationToPlay ?? alg.notation
    setNotation(playedNotation)
    if (alg.caseSetup?.type === 'ortega-oll') {
      player.setInitialState(createOrtegaOLLModel(alg.caseSetup.orientations))
      return
    }
    const setupNotation = alg.setup ?? ''
    const setupMoves = setupNotation
      ? parseNotation(setupNotation)
      : inverseSequence(parseNotation(playedNotation))
    player.setSetup(setupMoves)
  }

  /** Open a case (card click) — show modal with player. */
  const openCase = (alg: Algorithm) => {
    setActiveAlgId(alg.id)
    applyAlgorithmToPlayer(alg)
  }

  const closeCase = () => setActiveAlgId(null)

  /** Switch the loaded variant inside the modal. */
  const playVariant = (alg: Algorithm, variantNotation: string) => {
    applyAlgorithmToPlayer(alg, variantNotation)
  }

  const activeAlg = activeAlgId ? algorithms.find((a) => a.id === activeAlgId) ?? null : null

  /** Navigate to prev/next case within the same category. */
  const navigateCase = (delta: 1 | -1) => {
    if (!activeAlg) return
    const catAlgs = algorithms.filter((a) => a.category === activeAlg.category)
    if (catAlgs.length === 0) return
    const idx = catAlgs.findIndex((a) => a.id === activeAlg.id)
    if (idx < 0) return
    const next = catAlgs[(idx + delta + catAlgs.length) % catAlgs.length]
    openCase(next)
  }

  // Keyboard shortcuts + scroll lock while modal is open
  useEffect(() => {
    if (!activeAlg) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCase()
      else if (e.key === 'ArrowRight') navigateCase(1)
      else if (e.key === 'ArrowLeft') navigateCase(-1)
    }
    document.addEventListener('keydown', handler)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handler)
      document.body.style.overflow = prevOverflow
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeAlgId])

  const methodLabels: Record<string, Record<string, string>> = {
    beginner: { cs: 'Začátečník (LBL)', en: 'Beginner (LBL)' },
    cross: { cs: 'CFOP — Kříž (Cross)', en: 'CFOP — Cross' },
    f2l: { cs: 'CFOP — F2L (První 2 vrstvy)', en: 'CFOP — F2L (First Two Layers)' },
    oll: { cs: 'CFOP — OLL (Orientace)', en: 'CFOP — OLL (Orient Last Layer)' },
    pll: { cs: 'CFOP — PLL (Permutace)', en: 'CFOP — PLL (Permute Last Layer)' },
    ortega: { cs: 'Ortega', en: 'Ortega' },
  }

  const label = methodLabels[method ?? '']?.[lang] ?? method ?? ''

  const puzzleLabels: Record<string, Record<string, string>> = {
    'cube-2x2': { cs: 'Kostka 2×2', en: '2×2 Cube' },
    'cube-3x3': { cs: 'Kostka 3×3', en: '3×3 Cube' },
    megaminx: { cs: 'Megaminx', en: 'Megaminx' },
  }

  const puzzleLabel = puzzleLabels[puzzle]?.[lang] ?? puzzle

  const hasAlgorithms = algorithms.length > 0

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">{puzzleLabel}</p>
        <h1 className="text-3xl font-bold">{label}</h1>
      </div>

      {/* Method intro */}
      {description?.intro && (
        <p className="text-muted-foreground leading-relaxed">
          {description.intro[lang]}
        </p>
      )}

      {/* Steps & algorithms — single unified accordion list */}
      <div className="space-y-3">
        {/* Descriptive sections (e.g. Step 1) — collapsible */}
        {description?.sections?.map((section, idx) => {
          const sectionId = `section-${idx}`
          const isOpen = expandedSections.has(sectionId)
          return (
            <div key={sectionId} className="rounded-xl border border-border bg-card overflow-hidden">
              <button
                onClick={() => toggleSection(sectionId)}
                className="w-full flex items-center gap-3 p-4 text-left hover:bg-muted/50 transition-colors"
              >
                {isOpen
                  ? <ChevronDown className="w-4 h-4 shrink-0 text-muted-foreground" />
                  : <ChevronRight className="w-4 h-4 shrink-0 text-muted-foreground" />}
                <h3 className="font-semibold">{section.title[lang]}</h3>
              </button>

              {isOpen && (
                <div className="border-t border-border p-4 space-y-3">
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {section.content[lang]}
                  </p>
                  {section.tips?.map((tip, i) => (
                    <div key={i} className="flex gap-2.5 text-sm bg-muted/50 rounded-lg p-3">
                      <Lightbulb className="w-4 h-4 shrink-0 text-primary mt-0.5" />
                      <p className="text-muted-foreground">{tip[lang]}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}

        {/* Category accordions (Step 2, Step 3) — each contains subcategory grids of case cards */}
        {categories.map((cat) => {
          const catAlgs = algorithms.filter((a) => a.category === cat.id)
          const isExpanded = expandedSections.has(cat.id)
          const catSubs = subcategories.filter((s) => s.categoryId === cat.id)

          // Group algorithms by subcategory (preserve original order)
          const groups: { sub: typeof catSubs[number] | null; algs: Algorithm[] }[] = []
          if (catSubs.length > 0) {
            for (const sub of catSubs) {
              const algs = catAlgs.filter((a) => a.subcategory === sub.id)
              if (algs.length > 0) groups.push({ sub, algs })
            }
            const unassigned = catAlgs.filter((a) => !a.subcategory)
            if (unassigned.length > 0) groups.push({ sub: null, algs: unassigned })
          } else {
            groups.push({ sub: null, algs: catAlgs })
          }

          return (
            <div key={cat.id} className="rounded-xl border border-border bg-card overflow-hidden">
              <button
                onClick={() => toggleSection(cat.id)}
                className="w-full flex items-center gap-3 p-4 text-left hover:bg-muted/50 transition-colors"
              >
                {isExpanded
                  ? <ChevronDown className="w-4 h-4 shrink-0 text-muted-foreground" />
                  : <ChevronRight className="w-4 h-4 shrink-0 text-muted-foreground" />}
                <div className="min-w-0">
                  <h3 className="font-semibold">{cat.name[lang] ?? cat.name.en}</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {cat.description[lang] ?? cat.description.en}
                  </p>
                </div>
                <span className="ml-auto text-xs text-muted-foreground shrink-0">
                  {catAlgs.length} {lang === 'cs' ? 'případů' : 'cases'}
                </span>
              </button>

              {isExpanded && (
                <div className="border-t border-border p-4">
                  <div className="flex flex-wrap gap-x-6 gap-y-5">
                    {groups.map((g, gi) => {
                      let runningIdx = 0
                      for (let k = 0; k < gi; k++) runningIdx += groups[k].algs.length
                      return (
                        <div key={g.sub?.id ?? `group-${gi}`} className="space-y-3">
                          {g.sub && (
                            <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                              {g.sub.name[lang] ?? g.sub.name.en}
                            </h4>
                          )}
                          <div className="flex flex-wrap gap-3">
                            {g.algs.map((alg, i) => {
                              const caseModel = caseModels.get(alg.id)
                              const headerTitle = shortAlgName(
                                alg.name[lang] ?? alg.name.en,
                                runningIdx + i,
                              )
                              const isDisabled = !alg.notation
                              return (
                                <button
                                  key={alg.id}
                                  onClick={() => openCase(alg)}
                                  disabled={isDisabled}
                                  className="group flex w-36 flex-col items-center gap-2 rounded-lg border-2 border-border bg-card p-3 text-center transition-colors enabled:hover:border-primary enabled:hover:bg-primary/5 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  <div className="flex items-center justify-center h-[88px]">
                                    {caseModel ? (
                                      alg.caseSetup?.type === 'ortega-oll' ? (
                                        <CubeDiagram2D model={caseModel} size={80} />
                                      ) : (
                                        <CubeIsometric model={caseModel} size={88} />
                                      )
                                    ) : (
                                      <div className="w-20 h-20 rounded-md bg-muted" />
                                    )}
                                  </div>
                                  <p className="text-sm font-semibold leading-tight">
                                    {headerTitle}
                                  </p>
                                  {alg.notation ? (
                                    <p className="font-mono text-xs text-muted-foreground leading-snug break-words w-full">
                                      {alg.notation}
                                    </p>
                                  ) : (
                                    <p className="text-xs italic text-muted-foreground/70">
                                      {lang === 'cs' ? 'Bez algoritmu' : 'No algorithm'}
                                    </p>
                                  )}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )
        })}

        {!hasAlgorithms && (!description?.sections || description.sections.length === 0) && (
          /* Placeholder for methods without algorithms yet */
          <div className="rounded-xl border border-border p-6 bg-card">
            <h2 className="text-xl font-semibold mb-2">{t('puzzle.tutorial')}</h2>
            <p className="text-muted-foreground text-sm">
              {lang === 'cs'
                ? 'Obsah tutoriálu bude brzy doplněn — interaktivní průvodce krok za krokem s vysvětlením a animacemi.'
                : 'Tutorial content coming soon — interactive step-by-step guide with explanations and animations.'}
            </p>
          </div>
        )}
      </div>

      {/* Sources */}
      {description?.sources && description.sources.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-semibold mb-2">{lang === 'cs' ? 'Zdroje' : 'Sources'}</h3>
          <ul className="text-sm space-y-1">
            {description.sources.map((src, i) => (
              <li key={i}>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline inline-flex items-center gap-1"
                >
                  {src.title}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Case detail modal */}
      {activeAlg && (() => {
        const allVariants = [activeAlg.notation, ...(activeAlg.alternatives ?? [])].filter(
          (v): v is string => !!v,
        )
        const activeIdx = Math.max(0, allVariants.indexOf(notation))
        const catAlgs = algorithms.filter((a) => a.category === activeAlg.category)
        const caseIdx = catAlgs.findIndex((a) => a.id === activeAlg.id)
        const headerTitle = shortAlgName(activeAlg.name[lang] ?? activeAlg.name.en, caseIdx)
        const caseModel = caseModels.get(activeAlg.id)

        return (
          <div
            className="fixed inset-0 z-50 flex items-stretch sm:items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4"
            onClick={closeCase}
            role="dialog"
            aria-modal="true"
            aria-label={headerTitle}
          >
            <div
              className="bg-card text-card-foreground w-full sm:max-w-3xl sm:rounded-xl border border-border shadow-2xl overflow-hidden flex flex-col max-h-screen sm:max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal header */}
              <div className="flex items-center gap-2 p-4 border-b border-border">
                <button
                  onClick={() => navigateCase(-1)}
                  disabled={catAlgs.length < 2}
                  className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-md hover:bg-muted transition-colors disabled:opacity-30 disabled:cursor-default"
                  title={lang === 'cs' ? 'Předchozí (←)' : 'Previous (←)'}
                  aria-label={lang === 'cs' ? 'Předchozí případ' : 'Previous case'}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <h2 className="text-lg font-bold flex-1 min-w-0 truncate text-center">
                  {headerTitle}
                </h2>
                <button
                  onClick={() => navigateCase(1)}
                  disabled={catAlgs.length < 2}
                  className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-md hover:bg-muted transition-colors disabled:opacity-30 disabled:cursor-default"
                  title={lang === 'cs' ? 'Další (→)' : 'Next (→)'}
                  aria-label={lang === 'cs' ? 'Další případ' : 'Next case'}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <button
                  onClick={closeCase}
                  className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-md hover:bg-muted transition-colors"
                  title={lang === 'cs' ? 'Zavřít (Esc)' : 'Close (Esc)'}
                  aria-label={lang === 'cs' ? 'Zavřít' : 'Close'}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal body — scrollable */}
              <div className="overflow-y-auto p-4 space-y-4">
                {/* Desktop: image left + description right; mobile: stacked */}
                <div className="flex flex-col md:flex-row md:items-start gap-4">
                  {caseModel && (
                    <div className="shrink-0 self-center md:self-start">
                      {activeAlg.caseSetup?.type === 'ortega-oll' ? (
                        <CubeDiagram2D model={caseModel} size={120} />
                      ) : (
                        <CubeIsometric model={caseModel} size={140} />
                      )}
                    </div>
                  )}
                  <p className="text-sm text-muted-foreground leading-relaxed flex-1 min-w-0">
                    {activeAlg.description[lang] ?? activeAlg.description.en}
                  </p>
                </div>

                {/* 3D player */}
                <div className="rounded-lg border border-border overflow-hidden bg-background">
                  <div className="px-4 py-2 border-b border-border flex items-center gap-3 flex-wrap">
                    <span className="text-xs font-semibold text-muted-foreground shrink-0">
                      {allVariants.length > 0 ? `${activeIdx + 1}.` : ''}
                    </span>
                    <p className="font-mono text-sm font-semibold flex-1 min-w-0 break-words">
                      {notation || '—'}
                    </p>
                  </div>
                  <div className="h-[260px] sm:h-[300px]">
                    <PuzzleCube3D
                      model={player.displayModel}
                      currentMove={player.currentMove}
                      animationProgress={player.progress}
                    />
                  </div>
                  <div className="border-t border-border p-3">
                    <PuzzleControls
                      isPlaying={player.isPlaying}
                      onPlay={player.play}
                      onPause={player.pause}
                      onReset={player.reset}
                      onStepForward={player.stepForward}
                      onStepBack={player.stepBack}
                      currentStep={player.currentMoveIndex}
                      totalSteps={moves.length}
                      speed={speed}
                      onSpeedChange={setSpeed}
                    />
                  </div>
                </div>

                {/* Algorithm list */}
                {allVariants.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground/70">
                      {lang === 'cs' ? 'Algoritmy' : 'Algorithms'}
                    </p>
                    <div className="space-y-1.5">
                      {allVariants.map((variant, i) => {
                        const isActive = i === activeIdx
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => playVariant(activeAlg, variant)}
                            disabled={isActive}
                            className={`w-full text-left flex items-center gap-3 rounded-md px-3 py-2 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background ${
                              isActive
                                ? 'border-2 border-primary bg-primary/5 cursor-default'
                                : 'border-2 border-border bg-card hover:border-primary hover:bg-primary/5 cursor-pointer'
                            }`}
                            aria-pressed={isActive}
                            title={isActive
                              ? (lang === 'cs' ? 'Právě přehráváno' : 'Currently playing')
                              : (lang === 'cs' ? 'Přehrát' : 'Play')}
                          >
                            <span className="shrink-0 text-xs font-semibold text-muted-foreground w-5">
                              {i + 1}.
                            </span>
                            <p className="font-mono text-sm flex-1 min-w-0 break-words">
                              {variant}
                            </p>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
