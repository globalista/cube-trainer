export interface Algorithm {
  id: string
  name: { cs: string; en: string }
  /** Primary algorithm notation */
  notation: string
  /** Alternative algorithms for the same case */
  alternatives?: string[]
  description: { cs: string; en: string }
  category: string
  /** Optional subgrouping within a category (e.g. 'one-oriented' inside Ortega OLL). */
  subcategory?: string
  puzzle: '2x2' | '3x3' | 'megaminx'
  tags: string[]
  /**
   * Optional explicit setup sequence (notation string).
   * When omitted, the setup is auto-computed as the inverse of `notation`
   * — i.e. the scramble that produces the case this algorithm solves.
   */
  setup?: string
  /**
   * Optional custom initial cube state for visualization.
   * When provided, this overrides the normal scramble/setup pipeline
   * and the algorithm runs from this exact state.
   */
  caseSetup?:
    | {
        /**
         * 2×2 Ortega OLL visualization cube.
         * Bottom 4 corners: white face down, gray sides.
         * Top 4 corners: 1 yellow sticker placed per orientation code, gray on the other visible faces.
         *
         * `orientations` order: [TL, TR, BL, BR] — top layer corners as seen from above
         * (TL = back-left, TR = back-right, BL = front-left, BR = front-right).
         *
         * Orientation codes (which face the yellow sticker shows on, from the bird's-eye view):
         *   0 = top (yellow on +y)
         *   1 = left  side (yellow on −x)   — only valid for TL & BL
         *   2 = upper side (yellow on −z, the back) — only valid for TL & TR
         *   3 = right side (yellow on +x)   — only valid for TR & BR
         *   4 = lower side (yellow on +z, the front) — only valid for BL & BR
         */
        type: 'ortega-oll'
        orientations: [number, number, number, number]
      }
}

export interface TutorialStep {
  id: string
  title: { cs: string; en: string }
  description: { cs: string; en: string }
  algorithms: string[] // notation strings for this step
  tip?: { cs: string; en: string }
}

export interface Tutorial {
  id: string
  puzzle: '2x2' | '3x3' | 'megaminx'
  method: string
  title: { cs: string; en: string }
  steps: TutorialStep[]
}
