import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Dice3, Dice5, Pentagon, ArrowRight } from 'lucide-react'
import { HeroCube } from '@/components/puzzle-3d/HeroCube'

export function Home() {
  const { t } = useTranslation()

  const puzzles = [
    {
      key: 'cube2x2',
      path: '/cube-2x2',
      icon: <Dice3 className="w-8 h-8" />,
      title: t('nav.cube2x2'),
      desc: t('home.cube2x2Desc'),
      color: 'from-blue-500/20 to-blue-600/10',
    },
    {
      key: 'cube3x3',
      path: '/cube-3x3',
      icon: <Dice5 className="w-8 h-8" />,
      title: t('nav.cube3x3'),
      desc: t('home.cube3x3Desc'),
      color: 'from-green-500/20 to-green-600/10',
    },
    {
      key: 'megaminx',
      path: '/megaminx',
      icon: <Pentagon className="w-8 h-8" />,
      title: t('nav.megaminx'),
      desc: t('home.megaminxDesc'),
      color: 'from-orange-500/20 to-orange-600/10',
    },
  ]

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="flex flex-col lg:flex-row items-center gap-8 pt-4">
        <div className="flex-1 space-y-4">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
            {t('home.hero')}
          </h1>
          <p className="text-lg text-muted-foreground max-w-md">
            {t('home.heroSub')}
          </p>
          <Link
            to="/cube-2x2/ortega"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
          >
            {t('home.explore')}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="w-full lg:w-[400px] h-[350px]">
          <HeroCube />
        </div>
      </section>

      {/* Puzzle cards */}
      <section>
        <h2 className="text-2xl font-bold mb-6">{t('home.puzzles')}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {puzzles.map((p) => (
            <Link
              key={p.key}
              to={p.path}
              className={`group relative rounded-xl border border-border p-6 hover:border-primary/50 transition-all hover:shadow-lg ${
                p.key !== 'cube2x2' ? 'opacity-50 pointer-events-none' : ''
              }`}
            >
              <div
                className={`absolute inset-0 rounded-xl bg-gradient-to-br ${p.color} opacity-0 group-hover:opacity-100 transition-opacity`}
              />
              <div className="relative space-y-3">
                <div className="text-primary">{p.icon}</div>
                <h3 className="font-semibold text-lg">{p.title}</h3>
                <p className="text-sm text-muted-foreground">{p.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
