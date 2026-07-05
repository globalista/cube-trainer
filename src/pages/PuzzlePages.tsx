import { Link, Outlet, useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'

export function Cube3x3Page() {
  const { t } = useTranslation()
  const location = useLocation()
  const isRoot = location.pathname === '/cube-3x3'

  if (!isRoot) return <Outlet />

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t('nav.cube3x3')}</h1>
      <p className="text-muted-foreground">
        {t('home.cube3x3Desc')}
      </p>

      <h2 className="text-xl font-semibold">{t('puzzle.methods')}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <MethodCard
          title={t('nav.beginner')}
          description="Layer by Layer — krok za krokem k vyřešené kostce"
          path="/cube-3x3/beginner"
        />
      </div>

      <h2 className="text-xl font-semibold">CFOP (Fridrich)</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MethodCard
          title={t('nav.cross')}
          description="Bílý kříž na spodní straně — základ řešení"
          path="/cube-3x3/cross"
        />
        <MethodCard
          title={t('nav.f2l')}
          description="Rohové a hranové páry do prvních dvou vrstev"
          path="/cube-3x3/f2l"
        />
        <MethodCard
          title={t('nav.oll')}
          description="Zorientuj horní vrstvu — žlutá nahoru"
          path="/cube-3x3/oll"
        />
        <MethodCard
          title={t('nav.pll')}
          description="Permutuj horní vrstvu — dořeš kostku"
          path="/cube-3x3/pll"
        />
      </div>
    </div>
  )
}

export function Cube2x2Page() {
  const { t } = useTranslation()
  const location = useLocation()
  const isRoot = location.pathname === '/cube-2x2'

  if (!isRoot) return <Outlet />

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t('nav.cube2x2')}</h1>
      <p className="text-muted-foreground">
        {t('home.cube2x2Desc')}
      </p>

      <h2 className="text-xl font-semibold">{t('puzzle.methods')}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <MethodCard
          title={t('nav.beginner')}
          description="Jednoduchá layer-by-layer metoda pro 2×2"
          path="/cube-2x2/beginner"
        />
        <MethodCard
          title={t('nav.ortega')}
          description="Ortega metoda — rychlá a efektivní pro 2×2"
          path="/cube-2x2/ortega"
        />
      </div>
    </div>
  )
}

export function MegaminxPage() {
  const { t } = useTranslation()
  const location = useLocation()
  const isRoot = location.pathname === '/megaminx'

  if (!isRoot) return <Outlet />

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t('nav.megaminx')}</h1>
      <p className="text-muted-foreground">
        {t('home.megaminxDesc')}
      </p>

      <h2 className="text-xl font-semibold">{t('puzzle.methods')}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <MethodCard
          title={t('nav.beginner')}
          description="Layer-by-layer metoda pro Megaminx"
          path="/megaminx/beginner"
        />
      </div>
    </div>
  )
}

function MethodCard({ title, description, path }: { title: string; description: string; path: string }) {
  const disabled = path.includes('/cube-3x3/') || path.includes('/megaminx/') || path.includes('/cube-2x2/beginner')

  if (disabled) {
    return (
      <div className="block rounded-xl border border-border bg-muted/30 p-5 text-muted-foreground">
        <h3 className="font-semibold mb-1">{title}</h3>
        <p className="text-sm text-muted-foreground/80">{description}</p>
      </div>
    )
  }

  return (
    <Link
      to={path}
      className="block rounded-xl border border-border p-5 text-foreground hover:bg-muted transition-colors"
    >
      <h3 className="font-semibold mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </Link>
  )
}
