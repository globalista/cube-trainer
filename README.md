# cube-trainer

cube-trainer is a React + TypeScript + Vite app for learning puzzle-solving methods with animated cube visualizations, bilingual UI, and method-by-method walkthroughs.

## What It Covers

- 2×2 Ortega, with the beginner route kept as a fallback but not presented as the main path.
- 3×3 CFOP split into Cross, F2L, OLL, and PLL.
- 3D move playback with step controls and algorithm loading.
- Czech/English UI text via `i18next`.

## Project Layout

- `src/` — React app source: routing, 3D viewer, method pages, algorithm data, i18n, hooks, and cube logic.
- `public/` — static assets served as-is.
- `index.html` — Vite entry HTML.
- `tempForClaude/` — ignored internal notes and handoff context.

## Working Conventions

- Keep `README.md` public and concise.
- Keep `TODO.md` public, short, and publish-safe.
- Keep detailed scratch notes in `tempForClaude/` so they do not end up on GitHub.
- Prefer translation keys for UI strings; keep raw text only where the content itself is the data.

## Development

The app uses Vite, React 19, TypeScript, react-router, i18next, Three.js, and Tailwind CSS.

```bash
pnpm dev          # start dev server
pnpm build        # typecheck + production build
pnpm typecheck    # tsc --noEmit
pnpm lint         # eslint
pnpm preview      # preview production build
```

## Notes For Future Sessions

If you return to this repo later, start with `TODO.md` for the public roadmap and `tempForClaude/` for the detailed working context. That keeps the public repo clean while preserving enough history to continue quickly.
