/**
 * Algorithm database — all algorithms organized by puzzle + method + category.
 *
 * Each algorithm has:
 *  - Unique id
 *  - Bilingual name + description (cs/en)
 *  - Notation string (standard Rubik's cube notation)
 *  - Optional alternative algorithms for the same case
 *  - Setup: optional scramble to demonstrate the case
 *  - Category for grouping within a method
 *
 * F2L numbering follows the standard Ruwix / JPerm / CubeSkills convention.
 */

import type { Algorithm } from '@/types/algorithm'

// ---------------------------------------------------------------------------
// Method description types
// ---------------------------------------------------------------------------

export interface MethodCategory {
  id: string
  name: { cs: string; en: string }
  description: { cs: string; en: string }
}

export interface MethodSubcategory {
  id: string
  /** Parent MethodCategory.id */
  categoryId: string
  name: { cs: string; en: string }
  description?: { cs: string; en: string }
}

export interface MethodDescription {
  intro: { cs: string; en: string }
  sections?: {
    title: { cs: string; en: string }
    content: { cs: string; en: string }
    tips?: { cs: string; en: string }[]
  }[]
  sources?: { title: string; url: string }[]
}

// ---------------------------------------------------------------------------
// 3×3 CFOP — F2L (First Two Layers) — 41 standard cases
// ---------------------------------------------------------------------------
// Grouped by situation (Ruwix convention):
//   1. Easy cases (basic inserts)
//   2. Corner in bottom, edge in top layer
//   3. Corner in top, edge in middle
//   4. Corner pointing outwards, edge in top layer
//   5. Corner pointing upwards, edge in top layer
//   6. Corner in bottom, edge in middle (both in slot)
//
// Target slot: FR (front-right). All algorithms assume the pair
// belongs to the FR slot. To apply to other slots, rotate y first.

export const F2L_ALGORITHMS: Algorithm[] = [
  // ── Case group 1: Easy cases (3-4 moves) ─────────────────────────────
  {
    id: 'f2l-01',
    name: { cs: 'F2L #1 — Easy insert', en: 'F2L #1 — Easy insert' },
    notation: "R U R'",
    description: {
      cs: 'Roh a hrana spojené, snadné vložení vpravo.',
      en: 'Corner and edge paired, simple right insert.',
    },
    category: 'f2l-easy',
    puzzle: '3x3',
    tags: ['f2l', 'basic'],
  },
  {
    id: 'f2l-02',
    name: { cs: "F2L #2 — Easy insert (mirror)", en: "F2L #2 — Easy insert (mirror)" },
    notation: "F' U' F",
    description: {
      cs: 'Zrcadlový případ #1 — vložení zleva.',
      en: 'Mirror of #1 — insert from left.',
    },
    category: 'f2l-easy',
    puzzle: '3x3',
    tags: ['f2l', 'basic'],
  },
  {
    id: 'f2l-03',
    name: { cs: "F2L #3 — Spojit a vložit", en: "F2L #3 — Split & insert" },
    notation: "U' F' U F",
    description: {
      cs: 'Roh a hrana odpojené — spojit nahoře, pak vložit.',
      en: 'Corner and edge split — pair on top, then insert.',
    },
    category: 'f2l-easy',
    puzzle: '3x3',
    tags: ['f2l', 'basic'],
  },
  {
    id: 'f2l-04',
    name: { cs: "F2L #4 — Spojit a vložit (mirror)", en: "F2L #4 — Split & insert (mirror)" },
    notation: "U R U' R'",
    description: {
      cs: 'Zrcadlový případ #3.',
      en: 'Mirror of #3.',
    },
    category: 'f2l-easy',
    puzzle: '3x3',
    tags: ['f2l', 'basic'],
  },

  // ── Case group 2: Corner in bottom, edge in top layer ─────────────────
  {
    id: 'f2l-05',
    name: { cs: 'F2L #5 — Roh dole, hrana nahoře', en: 'F2L #5 — Corner bottom, edge top' },
    notation: "U R U' R' U' F' U F",
    alternatives: ["d R' U' R U' R' U' R"],
    description: {
      cs: 'Roh ve slotu, hrana v U — klasický sledgehammer.',
      en: 'Corner in slot, edge in U — classic sledgehammer.',
    },
    category: 'f2l-corner-bottom',
    puzzle: '3x3',
    tags: ['f2l', 'basic'],
  },
  {
    id: 'f2l-06',
    name: { cs: "F2L #6 — Roh dole, hrana nahoře (mirror)", en: "F2L #6 — Corner bottom, edge top (mirror)" },
    notation: "U' F' U F U R U' R'",
    alternatives: ["d' F U F' U F U F'"],
    description: {
      cs: 'Zrcadlový případ #5.',
      en: 'Mirror of #5.',
    },
    category: 'f2l-corner-bottom',
    puzzle: '3x3',
    tags: ['f2l', 'basic'],
  },
  {
    id: 'f2l-07',
    name: { cs: 'F2L #7 — Roh dole správně', en: 'F2L #7 — Corner correct in slot' },
    notation: "F' U F U' F' U F",
    alternatives: ["R U' R' U R U' R'"],
    description: {
      cs: 'Roh správně ve slotu, hrana v U.',
      en: 'Corner correctly placed, edge in U.',
    },
    category: 'f2l-corner-bottom',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },
  {
    id: 'f2l-08',
    name: { cs: "F2L #8 — Roh dole správně (mirror)", en: "F2L #8 — Corner correct in slot (mirror)" },
    notation: "R U R' U' R U R'",
    alternatives: ["F' U' F U F' U' F"],
    description: {
      cs: 'Zrcadlo #7.',
      en: 'Mirror of #7.',
    },
    category: 'f2l-corner-bottom',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },
  {
    id: 'f2l-09',
    name: { cs: 'F2L #9 — Roh otočený ve slotu', en: 'F2L #9 — Corner twisted in slot' },
    notation: "R U' R' U R U' R'",
    description: {
      cs: 'Roh ve slotu otočený, hrana nahoře.',
      en: 'Corner twisted in slot, edge in U.',
    },
    category: 'f2l-corner-bottom',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },
  {
    id: 'f2l-10',
    name: { cs: "F2L #10 — Roh otočený (mirror)", en: "F2L #10 — Corner twisted (mirror)" },
    notation: "F' U' F U F' U' F",
    description: {
      cs: 'Zrcadlo #9.',
      en: 'Mirror of #9.',
    },
    category: 'f2l-corner-bottom',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },

  // ── Case group 3: Corner in top, edge in middle ──────────────────────
  {
    id: 'f2l-11',
    name: { cs: 'F2L #11 — Roh nahoře, hrana uprostřed', en: 'F2L #11 — Corner top, edge middle' },
    notation: "R U R' U' R U R' U' R U R'",
    alternatives: ["U R U' R' d R' U' R"],
    description: {
      cs: 'Roh v U s bílou nahoru, hrana ve slotu — opakovaný insert.',
      en: 'Corner in U white-up, edge in slot — repeated insert.',
    },
    category: 'f2l-corner-top-edge-mid',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },
  {
    id: 'f2l-12',
    name: { cs: "F2L #12 — Roh nahoře, hrana uprostřed (2)", en: "F2L #12 — Corner top, edge middle (2)" },
    notation: "R U' R' d R' U2 R",
    alternatives: ["R U' R' U d R' U' R"],
    description: {
      cs: 'Roh v U, hrana uprostřed — vytáhnout a přepárovat.',
      en: 'Corner in U, edge in middle — extract and re-pair.',
    },
    category: 'f2l-corner-top-edge-mid',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },
  {
    id: 'f2l-13',
    name: { cs: 'F2L #13 — Hrana překlopená uprostřed', en: 'F2L #13 — Edge flipped in middle' },
    notation: "U F' U F U F' U2 F",
    alternatives: ["R U' R' U R U2 R' U R U' R'"],
    description: {
      cs: 'Hrana překlopená ve slotu, roh s bílou vpředu.',
      en: 'Edge flipped in slot, corner with white facing front.',
    },
    category: 'f2l-corner-top-edge-mid',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },
  {
    id: 'f2l-14',
    name: { cs: "F2L #14 — Hrana překlopená (mirror)", en: "F2L #14 — Edge flipped (mirror)" },
    notation: "U' R U' R' U' R U2 R'",
    alternatives: ["F' U F U' F' U2 F U' F' U F"],
    description: {
      cs: 'Zrcadlo #13.',
      en: 'Mirror of #13.',
    },
    category: 'f2l-corner-top-edge-mid',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },
  {
    id: 'f2l-15',
    name: { cs: 'F2L #15 — Roh bílá vpředu, hrana uprostřed', en: 'F2L #15 — Corner white-front, edge mid' },
    notation: "U F' U' F U' F' U' F",
    alternatives: ["d R' U' R U' R' U' R"],
    description: {
      cs: 'Roh s bílou vpředu nahoře, hrana ve slotu.',
      en: 'White-face-front corner in U, edge in middle slot.',
    },
    category: 'f2l-corner-top-edge-mid',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },
  {
    id: 'f2l-16',
    name: { cs: "F2L #16 — Roh bílá vpravo, hrana uprostřed", en: "F2L #16 — Corner white-right, edge mid" },
    notation: "U' R U R' U R U R'",
    alternatives: ["d' F U F' U F U F'"],
    description: {
      cs: 'Roh s bílou vpravo nahoře, hrana ve slotu.',
      en: 'White-face-right corner in U, edge in slot.',
    },
    category: 'f2l-corner-top-edge-mid',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },

  // ── Case group 4: Corner pointing outwards, edge in top layer ─────────
  {
    id: 'f2l-17',
    name: { cs: 'F2L #17 — Roh ven, hrana nahoře', en: 'F2L #17 — Corner out, edge top' },
    notation: "R U' R' U d R' U' R",
    alternatives: ["R U' R' U2 F' U' F"],
    description: {
      cs: 'Roh bílou ven (vpravo), hrana v U — přepárovat.',
      en: 'Corner white-out (right), edge in U — re-pair.',
    },
    category: 'f2l-corner-out',
    puzzle: '3x3',
    tags: ['f2l', 'basic'],
  },
  {
    id: 'f2l-18',
    name: { cs: "F2L #18 — Roh ven (mirror)", en: "F2L #18 — Corner out (mirror)" },
    notation: "F' U F U' d' F U F'",
    alternatives: ["F' U F U2 R U R'"],
    description: {
      cs: 'Zrcadlo #17.',
      en: 'Mirror of #17.',
    },
    category: 'f2l-corner-out',
    puzzle: '3x3',
    tags: ['f2l', 'basic'],
  },
  {
    id: 'f2l-19',
    name: { cs: 'F2L #19 — Dvojité spárování', en: 'F2L #19 — Double pair' },
    notation: "U F' U2 F U F' U2 F",
    alternatives: ["U' R U R' U R U' R' U R U' R'"],
    description: {
      cs: 'Roh bílou ven, hrana na protilehlé — dvojitý manévr.',
      en: 'Corner white-out, edge opposite — double maneuver.',
    },
    category: 'f2l-corner-out',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },
  {
    id: 'f2l-20',
    name: { cs: "F2L #20 — Dvojité spárování (mirror)", en: "F2L #20 — Double pair (mirror)" },
    notation: "U' R U2 R' U' R U2 R'",
    description: {
      cs: 'Zrcadlo #19.',
      en: 'Mirror of #19.',
    },
    category: 'f2l-corner-out',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },
  {
    id: 'f2l-21',
    name: { cs: 'F2L #21 — Roh ven, hrana protilehlá', en: 'F2L #21 — Corner out, edge opposite' },
    notation: "U F' U' F U F' U2 F",
    alternatives: ["d R' U' R U' R' U2 R"],
    description: {
      cs: 'Roh ven, hrana daleko — přesunout a spárovat.',
      en: 'Corner out, edge far — reposition and pair.',
    },
    category: 'f2l-corner-out',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },
  {
    id: 'f2l-22',
    name: { cs: "F2L #22 — Roh ven, hrana protilehlá (mirror)", en: "F2L #22 — Corner out, edge opposite (mirror)" },
    notation: "U' R U R' U' R U2 R'",
    description: {
      cs: 'Zrcadlo #21.',
      en: 'Mirror of #21.',
    },
    category: 'f2l-corner-out',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },
  {
    id: 'f2l-23',
    name: { cs: 'F2L #23 — Roh ven, spojen s hranou', en: 'F2L #23 — Corner out, paired with edge' },
    notation: "U' R U' R' U R U R'",
    alternatives: ["U2 F' U' F U' F' U F"],
    description: {
      cs: 'Roh a hrana spojené ale špatně orientované.',
      en: 'Corner and edge paired but wrong orientation.',
    },
    category: 'f2l-corner-out',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },
  {
    id: 'f2l-24',
    name: { cs: "F2L #24 — Roh ven, spojeno (mirror)", en: "F2L #24 — Corner out, paired (mirror)" },
    notation: "U F' U F U' F' U' F",
    alternatives: ["U2 R U R' U R U' R'"],
    description: {
      cs: 'Zrcadlo #23.',
      en: 'Mirror of #23.',
    },
    category: 'f2l-corner-out',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },
  {
    id: 'f2l-25',
    name: { cs: 'F2L #25 — Roh ven, diagonální', en: 'F2L #25 — Corner out, diagonal' },
    notation: "U F' U2 F U' R U R'",
    alternatives: ["U' R U2 R' U F' U' F"],
    description: {
      cs: 'Roh ven, hrana diagonálně — přeskupení.',
      en: 'Corner out, edge diagonal — re-routing.',
    },
    category: 'f2l-corner-out',
    puzzle: '3x3',
    tags: ['f2l', 'advanced'],
  },
  {
    id: 'f2l-26',
    name: { cs: "F2L #26 — Diagonální (mirror)", en: "F2L #26 — Diagonal (mirror)" },
    notation: "U' R U2 R' U F' U' F",
    description: {
      cs: 'Zrcadlo #25.',
      en: 'Mirror of #25.',
    },
    category: 'f2l-corner-out',
    puzzle: '3x3',
    tags: ['f2l', 'advanced'],
  },

  // ── Case group 5: Corner pointing upwards (white on top), edge in top ──
  {
    id: 'f2l-27',
    name: { cs: 'F2L #27 — Bílá nahoru, hrana vedle', en: 'F2L #27 — White up, edge beside' },
    notation: "R U2 R' U' R U R'",
    alternatives: ["R U2 R' U R U' R' U R U' R'"],
    description: {
      cs: 'Bílá nahoru, hrana vedle — spárovat a vložit.',
      en: 'White on top, edge beside — pair and insert.',
    },
    category: 'f2l-corner-up',
    puzzle: '3x3',
    tags: ['f2l', 'basic'],
  },
  {
    id: 'f2l-28',
    name: { cs: "F2L #28 — Bílá nahoru (mirror)", en: "F2L #28 — White up (mirror)" },
    notation: "F' U2 F U F' U' F",
    description: {
      cs: 'Zrcadlo #27.',
      en: 'Mirror of #27.',
    },
    category: 'f2l-corner-up',
    puzzle: '3x3',
    tags: ['f2l', 'basic'],
  },
  {
    id: 'f2l-29',
    name: { cs: 'F2L #29 — Bílá nahoru, hrana protilehlá', en: 'F2L #29 — White up, edge opposite' },
    notation: "U' R U2 R' U R U' R'",
    description: {
      cs: 'Bílá nahoru, hrana na protilehlé straně.',
      en: 'White on top, edge on opposite side.',
    },
    category: 'f2l-corner-up',
    puzzle: '3x3',
    tags: ['f2l', 'basic'],
  },
  {
    id: 'f2l-30',
    name: { cs: "F2L #30 — Bílá nahoru, protilehlá (mirror)", en: "F2L #30 — White up, opposite (mirror)" },
    notation: "U F' U2 F U' F' U F",
    description: {
      cs: 'Zrcadlo #29.',
      en: 'Mirror of #29.',
    },
    category: 'f2l-corner-up',
    puzzle: '3x3',
    tags: ['f2l', 'basic'],
  },
  {
    id: 'f2l-31',
    name: { cs: 'F2L #31 — Bílá nahoru, hrana spojená', en: 'F2L #31 — White up, edge connected' },
    notation: "U R U' R' U' F' U F",
    alternatives: ["R U' R' U F' U' F"],
    description: {
      cs: 'Bílá nahoru, pár spojený špatnou orientací.',
      en: 'White up, pair connected wrong orientation.',
    },
    category: 'f2l-corner-up',
    puzzle: '3x3',
    tags: ['f2l', 'basic'],
  },
  {
    id: 'f2l-32',
    name: { cs: "F2L #32 — Bílá nahoru, spojeno (mirror)", en: "F2L #32 — White up, connected (mirror)" },
    notation: "U' F' U F U R U' R'",
    alternatives: ["F' U F U' R U R'"],
    description: {
      cs: 'Zrcadlo #31.',
      en: 'Mirror of #31.',
    },
    category: 'f2l-corner-up',
    puzzle: '3x3',
    tags: ['f2l', 'basic'],
  },
  {
    id: 'f2l-33',
    name: { cs: 'F2L #33 — Bílá nahoru, spojené správně', en: 'F2L #33 — White up, paired correctly' },
    notation: "R U2 R' U' R U R'",
    description: {
      cs: 'Bílá nahoru, pár spojen — dvouotáčkový insert.',
      en: 'White up, pair formed — double-turn insert.',
    },
    category: 'f2l-corner-up',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },
  {
    id: 'f2l-34',
    name: { cs: "F2L #34 — Bílá nahoru, správně (mirror)", en: "F2L #34 — White up, paired (mirror)" },
    notation: "F' U2 F U F' U' F",
    description: {
      cs: 'Zrcadlo #33.',
      en: 'Mirror of #33.',
    },
    category: 'f2l-corner-up',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },
  {
    id: 'f2l-35',
    name: { cs: 'F2L #35 — Bílá nahoru, hrana daleko', en: 'F2L #35 — White up, edge away' },
    notation: "U R U2 R' U R U' R'",
    description: {
      cs: 'Bílá nahoru, hrana na vzdálené pozici.',
      en: 'White up, edge on far position.',
    },
    category: 'f2l-corner-up',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },
  {
    id: 'f2l-36',
    name: { cs: "F2L #36 — Bílá nahoru, daleko (mirror)", en: "F2L #36 — White up, away (mirror)" },
    notation: "U' F' U2 F U' F' U F",
    description: {
      cs: 'Zrcadlo #35.',
      en: 'Mirror of #35.',
    },
    category: 'f2l-corner-up',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },
  {
    id: 'f2l-37',
    name: { cs: 'F2L #37 — Bílá nahoru, opakování', en: 'F2L #37 — White up, repetitive' },
    notation: "R U R' U' R U R' U' R U R'",
    alternatives: ["U2 R U R' U R U' R'"],
    description: {
      cs: 'Opakovaný sexy move (R U R\' U\') ×3.',
      en: "Repeated sexy move (R U R' U') ×3.",
    },
    category: 'f2l-corner-up',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },
  {
    id: 'f2l-38',
    name: { cs: "F2L #38 — Bílá nahoru, opakování (mirror)", en: "F2L #38 — White up, repetitive (mirror)" },
    notation: "U2 F' U' F U' F' U F",
    alternatives: ["F' U' F U F' U' F U F' U' F"],
    description: {
      cs: 'Zrcadlo #37.',
      en: 'Mirror of #37.',
    },
    category: 'f2l-corner-up',
    puzzle: '3x3',
    tags: ['f2l', 'intermediate'],
  },

  // ── Case group 6: Corner in bottom, edge in middle (both in slot) ─────
  {
    id: 'f2l-39',
    name: { cs: 'F2L #39 — Oba ve slotu, spojené', en: 'F2L #39 — Both in slot, paired' },
    notation: "R U' R' U R U2 R' U R U' R'",
    alternatives: ["R U' R' d R' U R U' R' U' R"],
    description: {
      cs: 'Roh i hrana ve správném slotu ale špatně orientované.',
      en: 'Both in correct slot but wrong orientation.',
    },
    category: 'f2l-both-in-slot',
    puzzle: '3x3',
    tags: ['f2l', 'advanced'],
  },
  {
    id: 'f2l-40',
    name: { cs: "F2L #40 — Oba ve slotu (mirror)", en: "F2L #40 — Both in slot (mirror)" },
    notation: "F' U F U' F' U2 F U' F' U F",
    description: {
      cs: 'Zrcadlo #39.',
      en: 'Mirror of #39.',
    },
    category: 'f2l-both-in-slot',
    puzzle: '3x3',
    tags: ['f2l', 'advanced'],
  },
  {
    id: 'f2l-41',
    name: { cs: 'F2L #41 — Oba ve slotu, prohozené', en: 'F2L #41 — Both in slot, swapped' },
    notation: "R U R' U' R U' R' U d R' U' R",
    alternatives: ["R U' R' U R U' R' U R U' R' U R U' R'"],
    description: {
      cs: 'Roh a hrana ve správném slotu, ale prohozené/otočené.',
      en: 'Corner and edge in correct slot but swapped/twisted.',
    },
    category: 'f2l-both-in-slot',
    puzzle: '3x3',
    tags: ['f2l', 'advanced'],
  },
]

// ---------------------------------------------------------------------------
// F2L category metadata
// ---------------------------------------------------------------------------

export const F2L_CATEGORIES = [
  {
    id: 'f2l-easy',
    name: { cs: '1. Snadné případy', en: '1. Easy cases' },
    description: {
      cs: 'Roh i hrana v horní vrstvě — 3-4 tahy, štěstí!',
      en: 'Corner and edge both in U layer — 3-4 moves, lucky cases!',
    },
  },
  {
    id: 'f2l-corner-bottom',
    name: { cs: '2. Roh dole, hrana nahoře', en: '2. Corner in bottom, edge in top' },
    description: {
      cs: 'Roh je ve slotu (správně nebo otočený), hrana je v U vrstvě.',
      en: 'Corner already in its slot (correct or twisted), edge in U layer.',
    },
  },
  {
    id: 'f2l-corner-top-edge-mid',
    name: { cs: '3. Roh nahoře, hrana uprostřed', en: '3. Corner in top, edge in middle' },
    description: {
      cs: 'Roh v horní vrstvě, hrana ve středním řezu — nutno oba vytáhnout.',
      en: 'Corner in U layer, edge in middle layer — need to extract both.',
    },
  },
  {
    id: 'f2l-corner-out',
    name: { cs: '4. Roh bílou ven, hrana nahoře', en: '4. Corner pointing outwards, edge in top' },
    description: {
      cs: 'Roh s bílou mířící do strany (ne nahoru), hrana v U vrstvě.',
      en: 'Corner with white facing sideways (not up), edge in U layer.',
    },
  },
  {
    id: 'f2l-corner-up',
    name: { cs: '5. Roh bílou nahoru, hrana nahoře', en: '5. Corner pointing upwards, edge in top' },
    description: {
      cs: 'Roh s bílou na vrchu (U), hrana v U vrstvě.',
      en: 'Corner with white on top (U face), edge in U layer.',
    },
  },
  {
    id: 'f2l-both-in-slot',
    name: { cs: '6. Oba ve slotu (špatně)', en: '6. Both in slot (wrong)' },
    description: {
      cs: 'Roh i hrana ve slotu, ale špatně — nutno vytáhnout a opravit.',
      en: 'Both corner and edge in slot but wrong — need to extract and fix.',
    },
  },
]

// ---------------------------------------------------------------------------
// 2×2 Ortega method
// ---------------------------------------------------------------------------
// Steps: 1) First face (intuitive), 2) OLL — orient opposite face, 3) PBL — permute both layers

export const ORTEGA_ALGORITHMS: Algorithm[] = [
  // ── OLL (Orient Last Layer on 2×2) — 7 cases + Solved ──────────────────
  // Case numbering & visual orientations match the standard
  // kungfoomanchu.com Ortega cheat sheet (top-down view).
  //
  // `caseSetup.orientations` is a 4-tuple [TL, TR, BL, BR] describing where
  // yellow sits on each top corner. See `createOrtegaOLLModel` jsdoc for codes.
  {
    id: 'ortega-oll-1',
    name: { cs: 'OLL #1 — Sune', en: 'OLL #1 — Sune' },
    notation: "(R U R' U)(R U2' R')",
    alternatives: ["y' (R' U2)(R U R' U R)"],
    caseSetup: { type: 'ortega-oll', orientations: [2, 3, 0, 4] },
    description: {
      cs: 'Jeden roh orientovaný — klasický Sune.',
      en: 'One corner oriented — classic Sune.',
    },
    category: 'ortega-oll',
    subcategory: 'oll-one-oriented',
    puzzle: '2x2',
    tags: ['ortega', 'oll'],
  },
  {
    id: 'ortega-oll-2',
    name: { cs: 'OLL #2 — Anti-Sune', en: 'OLL #2 — Anti-Sune' },
    notation: "(R' U' R U')(R' U2 R)",
    alternatives: ["y (R U2')(R' U' R U' R')"],
    caseSetup: { type: 'ortega-oll', orientations: [0, 2, 4, 3] },
    description: {
      cs: 'Jeden roh orientovaný — Anti-Sune (zrcadlo Sune).',
      en: 'One corner oriented — Anti-Sune (Sune mirror).',
    },
    category: 'ortega-oll',
    subcategory: 'oll-one-oriented',
    puzzle: '2x2',
    tags: ['ortega', 'oll'],
  },
  {
    id: 'ortega-oll-3',
    name: { cs: 'OLL #3 — T', en: 'OLL #3 — T' },
    notation: "F (R U R' U')(R U R' U') F'",
    alternatives: ["y' (R' F)(R2 U' R2)(F R)"],
    caseSetup: { type: 'ortega-oll', orientations: [1, 2, 1, 4] },
    description: {
      cs: 'Žádný roh není orientovaný — vzor „T".',
      en: 'No corner oriented — T pattern.',
    },
    category: 'ortega-oll',
    subcategory: 'oll-none-oriented',
    puzzle: '2x2',
    tags: ['ortega', 'oll'],
  },
  {
    id: 'ortega-oll-4',
    name: { cs: 'OLL #4 — H', en: 'OLL #4 — H' },
    notation: "R2 U2 R U2 R2",
    caseSetup: { type: 'ortega-oll', orientations: [2, 2, 4, 4] },
    description: {
      cs: 'Žádný roh není orientovaný — vzor „H" (protilehlé strany se žlutou).',
      en: 'No corner oriented — H pattern (yellow on opposite sides).',
    },
    category: 'ortega-oll',
    subcategory: 'oll-none-oriented',
    puzzle: '2x2',
    tags: ['ortega', 'oll'],
  },
  {
    id: 'ortega-oll-5',
    name: { cs: 'OLL #5 — Bowtie', en: 'OLL #5 — Bowtie' },
    notation: "(R U R' U')(R' F)(R F')",
    caseSetup: { type: 'ortega-oll', orientations: [2, 0, 4, 0] },
    description: {
      cs: 'Dva diagonální rohy orientované, dva na bocích — „motýlek".',
      en: 'Two diagonal corners oriented, two on sides — bowtie.',
    },
    category: 'ortega-oll',
    subcategory: 'oll-two-oriented',
    puzzle: '2x2',
    tags: ['ortega', 'oll'],
  },
  {
    id: 'ortega-oll-6',
    name: { cs: 'OLL #6 — Headlights', en: 'OLL #6 — Headlights' },
    notation: "F (R U R' U') F'",
    alternatives: ["y2 F U (R U' R') F'"],
    caseSetup: { type: 'ortega-oll', orientations: [1, 0, 1, 0] },
    description: {
      cs: 'Dva sousední rohy orientované — „světla".',
      en: 'Two adjacent corners oriented — headlights.',
    },
    category: 'ortega-oll',
    subcategory: 'oll-two-oriented',
    puzzle: '2x2',
    tags: ['ortega', 'oll'],
  },
  {
    id: 'ortega-oll-7',
    name: { cs: "OLL #7 — Pi", en: "OLL #7 — Pi" },
    notation: "F' (R U R' U') R' F R",
    alternatives: ["y' (F R' F' R)(U R U' R')", "y' (R' F)(R B')(R' F')(R B)"],
    caseSetup: { type: 'ortega-oll', orientations: [1, 0, 0, 4] },
    description: {
      cs: 'Dva sousední rohy orientované — vzor „Pi".',
      en: 'Two adjacent corners oriented — Pi pattern.',
    },
    category: 'ortega-oll',
    subcategory: 'oll-two-oriented',
    puzzle: '2x2',
    tags: ['ortega', 'oll'],
  },
  {
    id: 'ortega-oll-8',
    name: { cs: 'OLL — Solved (skip)', en: 'OLL — Solved (skip)' },
    notation: '',
    caseSetup: { type: 'ortega-oll', orientations: [0, 0, 0, 0] },
    description: {
      cs: 'Všechny 4 rohy mají žlutou nahoře — OLL skip.',
      en: 'All 4 corners have yellow on top — OLL skip.',
    },
    category: 'ortega-oll',
    subcategory: 'oll-solved',
    puzzle: '2x2',
    tags: ['ortega', 'oll'],
  },

  // ── PBL (Permute Both Layers) ─────────────────────────────────────────
  // Algorithms from kungfoomanchu.com cheat sheet.
  // Convention: "[top] [bottom]" — Adj = adjacent (corner) swap, Opp = opposite (diagonal) swap.
  // When only one keyword is used, the other layer is already solved.
  {
    id: 'ortega-pbl-adj',
    name: { cs: 'PBL — Adj', en: 'PBL — Adj' },
    notation: "y R U R' F' R U R' U' R' F R2 U' R'",
    alternatives: [
      "y R' F R F' R U2 R' U R U2 R'",
      "y R U R' U' R' F R2 U' R' U' R U R' F'",
      "y2 R' F R' F2 R U' R' F2 R2",
    ],
    description: {
      cs: 'Sousední výměna na jedné vrstvě (druhá vrstva je už složená). Otoč kostku tak, aby vrstva ke složení byla nahoře a blok („bar" — dvě stejné samolepky vedle sebe) směřoval dozadu.',
      en: 'Adjacent (corner) swap on one layer — the other layer is already solved. Orient the cube so the layer to solve is on top and the bar (two matching side stickers) faces back.',
    },
    category: 'ortega-pbl',
    subcategory: 'pbl-one-layer',
    puzzle: '2x2',
    tags: ['ortega', 'pbl'],
  },
  {
    id: 'ortega-pbl-opp',
    name: { cs: 'PBL — Opp', en: 'PBL — Opp' },
    notation: "R U' R' U' F2 U' R U R' U F2",
    alternatives: [
      "F R U' R' U' R U R' F' R U R' U' R' F R F'",
      "R U' R' U' F2 U' R U R' D R2",
      "z2 R U' R' U' F2 U R U R' U R2 B2",
    ],
    description: {
      cs: 'Diagonální (protilehlá) výměna na jedné vrstvě — druhá vrstva je už složená. Otoč kostku tak, aby vrstva ke složení byla nahoře.',
      en: 'Diagonal (opposite) swap on one layer — the other layer is already solved. Orient the cube so the unsolved layer is on top.',
    },
    category: 'ortega-pbl',
    subcategory: 'pbl-one-layer',
    puzzle: '2x2',
    tags: ['ortega', 'pbl'],
  },
  {
    id: 'ortega-pbl-opp-opp',
    name: { cs: 'PBL — Opp Opp', en: 'PBL — Opp Opp' },
    notation: "R2 F2 R2",
    alternatives: [
      "R2 B2 R2",
      "x R2 U2 R2",
      "x' R2 U2 R2",
    ],
    description: {
      cs: 'Diagonální výměna na obou vrstvách — na žádné straně nenajdeš blok (žádné dvě stejné samolepky vedle sebe). Velmi krátký algoritmus.',
      en: 'Diagonal swap on both layers — no bar on any side. Very short algorithm.',
    },
    category: 'ortega-pbl',
    subcategory: 'pbl-both-layers',
    puzzle: '2x2',
    tags: ['ortega', 'pbl'],
  },
  {
    id: 'ortega-pbl-adj-adj',
    name: { cs: 'PBL — Adj Adj', en: 'PBL — Adj Adj' },
    notation: "R2 U' B2 U2 R2 U' R2",
    alternatives: [
      "y2 R2 U' R2 U2 F2 U' R2",
      "R2 U R2 U2 F2 U F2",
      "R2 U' F2 U2 R2 U' B2",
    ],
    description: {
      cs: 'Sousední výměna na obou vrstvách — nejčastější PBL případ. Na každé vrstvě najdeš blok. Otoč kostku tak, aby oba bloky směřovaly dozadu (na stejnou stranu).',
      en: 'Adjacent swap on both layers — the most common PBL case. Both layers have a bar. Orient the cube so both bars face back (the same side).',
    },
    category: 'ortega-pbl',
    subcategory: 'pbl-both-layers',
    puzzle: '2x2',
    tags: ['ortega', 'pbl'],
  },
  {
    id: 'ortega-pbl-adj-opp',
    name: { cs: 'PBL — Adj Opp', en: 'PBL — Adj Opp' },
    notation: "R U' R F2 R' U R'",
    alternatives: [
      "R' F R' F2 R U' R",
      "y2 R' U R' F2 R F' R",
      "y2 R' U L' U2 R U' L",
    ],
    description: {
      cs: 'Nahoře sousední výměna (blok), dole diagonální (žádný blok). Blok horní vrstvy směřuje dozadu.',
      en: 'Adjacent swap on top (bar), diagonal on bottom (no bar). Top bar faces back.',
    },
    category: 'ortega-pbl',
    subcategory: 'pbl-both-layers',
    puzzle: '2x2',
    tags: ['ortega', 'pbl'],
  },
  {
    id: 'ortega-pbl-opp-adj',
    name: { cs: 'PBL — Opp Adj', en: 'PBL — Opp Adj' },
    notation: "y R2 U R2 U' R2 U R2 U' R2",
    alternatives: [
      "R' D R' F2 R D' R",
      "z2 R U' R F2 R' U R'",
      "y R2 U' R2 U R2 U' R2 U R2",
    ],
    description: {
      cs: 'Nahoře diagonální výměna (žádný blok), dole sousední (blok). Pokud znáš Adj Opp, můžeš kostku otočit dnem vzhůru a použít jeho algoritmus.',
      en: 'Diagonal swap on top (no bar), adjacent on bottom (bar). If you know Adj Opp, you can flip the cube upside-down and use that algorithm instead.',
    },
    category: 'ortega-pbl',
    subcategory: 'pbl-both-layers',
    puzzle: '2x2',
    tags: ['ortega', 'pbl'],
  },
]

export const ORTEGA_CATEGORIES: MethodCategory[] = [
  {
    id: 'ortega-oll',
    name: { cs: 'Krok 2: OLL — Orientace horní vrstvy', en: 'Step 2: OLL — Orient Last Layer' },
    description: {
      cs: 'Naorientuj protější stranu k té, kterou jsi složil jako první. Výsledkem bude, že budeš mít složeny 2 protější stěny (např. žlutou a bílou). Vznikne ti jeden ze 7 případů.',
      en: 'Orient the opposite face to the one you solved first. The result is two opposite faces solved (e.g. yellow and white). You will encounter one of 7 cases.',
    },
  },
  {
    id: 'ortega-pbl',
    name: { cs: 'Krok 3: PBL — Permutace obou vrstev', en: 'Step 3: PBL — Permute Both Layers' },
    description: {
      cs: 'Jedním z 6 algoritmů prohoď dílky horní a spodní vrstvy zároveň. Při rozpoznávání sleduj, jestli máš na každé vrstvě „blok" (dvě stejné samolepky vedle sebe). Každá vrstva bude buď složená, nebo v ní bude blok (sousední výměna — Adj), nebo v ní blok nebude (diagonální výměna — Opp). U algoritmů si pohlídej správné natočení kostky.',
      en: 'Use one of 6 algorithms to swap pieces in both layers at once. Look for "bars" (two same stickers next to each other) on each layer. Each layer is either solved, has a bar (adjacent swap — Adj), or has no bar (diagonal swap — Opp). Make sure the cube is correctly oriented before applying the algorithm.',
    },
  },
]

export const ORTEGA_SUBCATEGORIES: MethodSubcategory[] = [
  // OLL — grouped by how many corners are already oriented (yellow on top)
  {
    id: 'oll-one-oriented',
    categoryId: 'ortega-oll',
    name: { cs: 'Jeden roh orientovaný (Sune family)', en: 'One corner oriented (Sune family)' },
    description: {
      cs: 'Žlutá je nahoře jen na jednom rohu, zbylé tři míří do strany. Sune a Anti-Sune.',
      en: 'Yellow on top on a single corner, the other three face sideways. Sune and Anti-Sune.',
    },
  },
  {
    id: 'oll-none-oriented',
    categoryId: 'ortega-oll',
    name: { cs: 'Žádný roh orientovaný', en: 'No corner oriented' },
    description: {
      cs: 'Žádný roh nemá žlutou nahoře. Vzory T a H.',
      en: 'No corner has yellow on top. Patterns T and H.',
    },
  },
  {
    id: 'oll-two-oriented',
    categoryId: 'ortega-oll',
    name: { cs: 'Dva rohy orientované', en: 'Two corners oriented' },
    description: {
      cs: 'Dva rohy mají žlutou nahoře — buď sousední (Headlights, Pi) nebo diagonální (Bowtie).',
      en: 'Two corners have yellow on top — either adjacent (Headlights, Pi) or diagonal (Bowtie).',
    },
  },
  {
    id: 'oll-solved',
    categoryId: 'ortega-oll',
    name: { cs: 'OLL skip', en: 'OLL skip' },
    description: {
      cs: 'Všechny 4 rohy mají žlutou nahoře — žádný algoritmus není potřeba.',
      en: 'All 4 corners already have yellow on top — no algorithm needed.',
    },
  },
  // PBL — grouped by how many layers need permuting
  {
    id: 'pbl-one-layer',
    categoryId: 'ortega-pbl',
    name: { cs: 'Jedna vrstva už složená', en: 'One layer already solved' },
    description: {
      cs: 'Druhá vrstva potřebuje jen sousední (Adj) nebo diagonální (Opp) výměnu rohů.',
      en: 'Only one layer needs an adjacent (Adj) or diagonal (Opp) corner swap.',
    },
  },
  {
    id: 'pbl-both-layers',
    categoryId: 'ortega-pbl',
    name: { cs: 'Obě vrstvy potřebují výměnu', en: 'Both layers need permuting' },
    description: {
      cs: 'V každé vrstvě je buď „blok" (Adj), nebo žádný (Opp). Kombinace obou vrstev: Adj-Adj, Opp-Opp, Adj-Opp, Opp-Adj.',
      en: 'Each layer has a "bar" (Adj) or none (Opp). Layer combinations: Adj-Adj, Opp-Opp, Adj-Opp, Opp-Adj.',
    },
  },
]

export const ORTEGA_DESCRIPTION: MethodDescription = {
  intro: {
    cs: 'Ortega je relativně jednoduchá metoda pro 2×2 kostku, se kterou se dá dostat na velmi slušné časy. Potřebuješ celkem jen 12 algoritmů (některé z nich možná znáš z 3×3) a ti nejlepší s Ortegou skládají i pod 3 vteřiny. Metoda má jen 3 kroky: složíš jednu stěnu (bez ohledu na barvy po stranách), naorientuješ protější stěnu pomocí OLL algoritmů a nakonec jedním PBL algoritmem prohodíš dílky v obou vrstvách najednou.',
    en: 'Ortega is a relatively simple method for the 2×2 cube that can achieve impressive times. You need just 12 algorithms total (some of which you may already know from 3×3), and top solvers can get under 3 seconds with it. The method has only 3 steps: solve one face (ignoring side colors), orient the opposite face with OLL algorithms, and finally permute both layers at once with a PBL algorithm.',
  },
  sections: [
    {
      title: { cs: 'Krok 1 — První stěna', en: 'Step 1 — First Face' },
      content: {
        cs: 'Cílem prvního kroku je složit jednu stěnu — stačí, aby na jedné straně kostky byly 4 stejné samolepky. Na rozdíl od začátečnické metody ti tentokrát nemusí sedět barvy po stranách, takže je tento krok jednodušší a dá se zvládnout mnohem rychleji.',
        en: 'The goal of the first step is to solve one face — just make sure one side of the cube has 4 identical stickers. Unlike the beginner method, the side colors don\'t need to match this time, making this step easier and faster.',
      },
      tips: [
        {
          cs: 'Na 2×2 kostce se vyplatí být color neutral (barevně neutrální) — umět začít od kterékoliv barvy. Podívej se, která barva bude nejjednodušší, místo automatického začínání bílou.',
          en: 'On the 2×2 cube, it pays to be color neutral — able to start from any color. Look for the easiest color instead of always starting with white.',
        },
        {
          cs: 'Inspekce je u 2×2 extrémně důležitá. Trénuj vymyšlení celé první stěny předtím, než začneš skládat. Až ti to půjde, zkus i předpovídat, které OLL ti vznikne.',
          en: 'Inspection is extremely important on the 2×2. Practice planning the entire first face before you start solving. Once you\'re comfortable, try predicting which OLL case you\'ll get.',
        },
      ],
    },
  ],
  sources: [
    {
      title: 'FYFT.cz — Jak složit 2×2 kostku metodou Ortega',
      url: 'https://www.fyft.cz/speedcube-clanky/jak-slozit-rubikovu-kostku-2x2-ortega/',
    },
    {
      title: 'Kung Foo Manchu — Speedcubing cheat sheets',
      url: 'https://www.kungfoomanchu.com/',
    },
  ],
}

// ---------------------------------------------------------------------------
// Lookup helpers
// ---------------------------------------------------------------------------

export function getAlgorithmsForMethod(puzzle: string, method: string): Algorithm[] {
  if (puzzle === 'cube-3x3' && method === 'f2l') return F2L_ALGORITHMS
  if (puzzle === 'cube-2x2' && method === 'ortega') return ORTEGA_ALGORITHMS
  // cross, oll, pll — algorithms will be added later
  return []
}

export function getCategoriesForMethod(
  puzzle: string,
  method: string,
): MethodCategory[] {
  if (puzzle === 'cube-3x3' && method === 'f2l') return F2L_CATEGORIES
  if (puzzle === 'cube-2x2' && method === 'ortega') return ORTEGA_CATEGORIES
  return []
}

export function getSubcategoriesForMethod(
  puzzle: string,
  method: string,
): MethodSubcategory[] {
  if (puzzle === 'cube-2x2' && method === 'ortega') return ORTEGA_SUBCATEGORIES
  return []
}

export function getMethodDescription(puzzle: string, method: string): MethodDescription | null {
  if (puzzle === 'cube-2x2' && method === 'ortega') return ORTEGA_DESCRIPTION
  return null
}
