import { NavLink } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Dice3, Dice5, Pentagon, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

interface SidebarProps {
  open: boolean
  onClose: () => void
}

interface NavGroup {
  label: string
  icon: React.ReactNode
  basePath: string
  disabled?: boolean
  overviewDisabled?: boolean
  children: { label: string; path: string; disabled?: boolean }[]
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { t } = useTranslation()

  const groups: NavGroup[] = [
    {
      label: t('nav.cube2x2'),
      icon: <Dice3 className="w-4 h-4" />,
      basePath: '/cube-2x2',
      overviewDisabled: true,
      children: [
        { label: t('nav.beginner'), path: '/cube-2x2/beginner', disabled: true },
        { label: t('nav.ortega'), path: '/cube-2x2/ortega' },
      ],
    },
    {
      label: t('nav.cube3x3'),
      icon: <Dice5 className="w-4 h-4" />,
      basePath: '/cube-3x3',
      disabled: true,
      overviewDisabled: true,
      children: [
        { label: t('nav.beginner'), path: '/cube-3x3/beginner', disabled: true },
        { label: t('nav.cross'), path: '/cube-3x3/cross', disabled: true },
        { label: t('nav.f2l'), path: '/cube-3x3/f2l', disabled: true },
        { label: t('nav.oll'), path: '/cube-3x3/oll', disabled: true },
        { label: t('nav.pll'), path: '/cube-3x3/pll', disabled: true },
      ],
    },
    {
      label: t('nav.megaminx'),
      icon: <Pentagon className="w-4 h-4" />,
      basePath: '/megaminx',
      disabled: true,
      overviewDisabled: true,
      children: [
        { label: t('nav.beginner'), path: '/megaminx/beginner', disabled: true },
      ],
    },
  ]

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={onClose} />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-14 left-0 z-40 h-[calc(100vh-3.5rem)] w-64 border-r border-border bg-sidebar transition-transform duration-200',
          'lg:translate-x-0 lg:static lg:z-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <nav className="p-4 space-y-1 overflow-y-auto h-full">
          <NavLink
            to="/"
            end
            onClick={onClose}
            className={({ isActive }) =>
              cn(
                'block px-3 py-2 rounded-md text-sm font-medium transition-colors',
                isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
              )
            }
          >
            {t('nav.home')}
          </NavLink>

          <div className="pt-2" />

          {groups.map((group) => (
            <NavGroupItem key={group.basePath} group={group} onNavigate={onClose} />
          ))}
        </nav>
      </aside>
    </>
  )
}

function NavGroupItem({ group, onNavigate }: { group: NavGroup; onNavigate: () => void }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div>
      <button
        onClick={() => !group.disabled && setExpanded((e) => !e)}
        className="flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm font-medium hover:bg-muted transition-colors"
      >
        {group.icon}
        <span className={cn('flex-1 text-left', group.disabled ? 'text-muted-foreground' : 'text-foreground')}>
          {group.label}
        </span>
        <ChevronDown
          className={cn(
            'w-4 h-4 transition-transform',
            group.disabled ? 'text-muted-foreground' : 'text-foreground',
            expanded && 'rotate-180',
          )}
        />
      </button>

      {expanded && (
        <div className="ml-4 mt-1 space-y-0.5">
          {group.overviewDisabled ? (
            <span className="block px-3 py-1.5 rounded-md text-sm text-muted-foreground/70 cursor-not-allowed">
              Přehled
            </span>
          ) : (
            <NavLink
              to={group.basePath}
              end
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'block px-3 py-1.5 rounded-md text-sm transition-colors',
                  isActive
                    ? 'bg-muted text-foreground font-medium'
                    : 'text-foreground hover:bg-muted'
                )
              }
            >
              Přehled
            </NavLink>
          )}
          {group.children.map((child) => (
            child.disabled ? (
              <span
                key={child.path}
                aria-disabled="true"
                className="block px-3 py-1.5 rounded-md text-sm text-muted-foreground/70 cursor-not-allowed"
              >
                {child.label}
              </span>
            ) : (
              <NavLink
                key={child.path}
                to={child.path}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'block px-3 py-1.5 rounded-md text-sm transition-colors',
                    isActive
                      ? 'bg-muted text-foreground font-medium'
                      : 'text-foreground hover:bg-muted'
                  )
                }
              >
                {child.label}
              </NavLink>
            )
          ))}
        </div>
      )}
    </div>
  )
}
