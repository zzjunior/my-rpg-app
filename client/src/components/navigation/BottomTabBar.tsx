import { cn } from 'cn'
import { Link, matchPath, useLocation, useMatch } from 'react-router'

import { NAV_ITEMS, PROFILE_ITEM, type NavItem } from './nav-items'

const MOBILE_ITEMS = [...NAV_ITEMS.filter((item) => item.mobile), PROFILE_ITEM]

// Destinos que nao tem aba propria no mobile e por isso marcam a aba Perfil como ativa.
const PROFILE_NESTED = NAV_ITEMS.filter((item) => !item.mobile).map((item) => item.to)

function TabLink({ item }: { item: NavItem }) {
  const { label, icon: Icon, to } = item
  const { pathname } = useLocation()
  const ownMatch = useMatch({ path: to, end: to === '/' })
  const nestedInProfile =
    to === PROFILE_ITEM.to && PROFILE_NESTED.some((path) => matchPath({ path, end: false }, pathname))
  const isActive = ownMatch !== null || nestedInProfile

  return (
    <Link
      to={to}
      viewTransition
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'relative flex min-h-14 flex-col items-center justify-center gap-1 text-xs transition-colors',
        isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
      )}
    >
      {isActive && (
        <span
          aria-hidden="true"
          className="bg-primary glow-active absolute inset-x-6 top-0 h-0.5 rounded-full [view-transition-name:nav-indicator]"
        />
      )}
      <Icon className="size-5" aria-hidden="true" />
      {label}
    </Link>
  )
}

// Barra de abas inferior (< md), na zona do polegar e respeitando a safe-area do iPhone.
export function BottomTabBar() {
  return (
    <nav
      aria-label="Navegação principal (mobile)"
      className="bg-sidebar border-sidebar-border fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="grid grid-cols-4">
        {MOBILE_ITEMS.map((item) => (
          <li key={item.to}>
            <TabLink item={item} />
          </li>
        ))}
      </ul>
    </nav>
  )
}
