import { cn } from 'cn'
import { NavLink } from 'react-router'

import { NAV_ITEMS, PROFILE_ITEM } from './nav-items'

const MOBILE_ITEMS = [...NAV_ITEMS.filter((item) => item.mobile), PROFILE_ITEM]

// Barra de abas inferior (< md), na zona do polegar e respeitando a safe-area do iPhone.
export function BottomTabBar() {
  return (
    <nav
      aria-label="Navegação principal (mobile)"
      className="bg-sidebar border-sidebar-border fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="grid grid-cols-4">
        {MOBILE_ITEMS.map(({ label, icon: Icon, to }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              viewTransition
              className={({ isActive }) =>
                cn(
                  'relative flex min-h-14 flex-col items-center justify-center gap-1 text-xs transition-colors',
                  isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="bg-primary glow-active absolute inset-x-6 top-0 h-0.5 rounded-full [view-transition-name:nav-indicator]"
                    />
                  )}
                  <Icon className="size-5" aria-hidden="true" />
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
