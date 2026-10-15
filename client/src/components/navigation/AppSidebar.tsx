import { faDAndD } from '@fortawesome/free-brands-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { cn } from 'cn'
import { LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router'

import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useAuth } from '@/features/auth/AuthContext'

import { NAV_ITEMS, PROFILE_ITEM, type NavItem } from './nav-items'
import { ThemeToggle } from './ThemeToggle'

export const SIDEBAR_STORAGE_KEY = 'sidebar-collapsed'

// So 'true' salvo recolhe; qualquer outro valor (ou storage bloqueado) mantem expandida.
function readCollapsed() {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

function SidebarLink({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const { label, subtitle, icon: Icon, to } = item

  const link = (
    <NavLink
      to={to}
      end={to === '/'}
      viewTransition
      aria-label={collapsed ? label : undefined}
      className={({ isActive }) =>
        cn(
          'relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
          isActive
            ? 'bg-sidebar-accent text-sidebar-accent-foreground glow-active'
            : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span
              aria-hidden="true"
              className="bg-primary absolute inset-y-2 left-0 w-1 rounded-full [view-transition-name:nav-indicator]"
            />
          )}
          <Icon className="size-5 shrink-0" aria-hidden="true" />
          {!collapsed && (
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-medium">{label}</span>
              <span className="text-muted-foreground truncate text-xs">{subtitle}</span>
            </span>
          )}
        </>
      )}
    </NavLink>
  )

  if (!collapsed) {
    return link
  }

  return (
    <Tooltip>
      <TooltipTrigger render={link} />
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}

// Navegacao desktop (>= md): recolhivel, com perfil, tema e sair no rodape.
export function AppSidebar() {
  const { user, logout } = useAuth()
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const username = user?.username ?? ''

  function toggleCollapsed() {
    const next = !collapsed
    setCollapsed(next)
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next))
    } catch {
      // storage bloqueado: a preferencia vale so para esta visita.
    }
  }

  return (
    <TooltipProvider>
      <aside
        className={cn(
          'bg-sidebar text-sidebar-foreground border-sidebar-border sticky top-0 hidden h-svh shrink-0 flex-col gap-2 border-r p-2 backdrop-blur-md transition-[width] duration-200 md:flex',
          collapsed ? 'w-16' : 'w-64',
        )}
      >
        <Link
          to="/"
          viewTransition
          className="flex items-center gap-3 rounded-lg px-3 py-3"
          aria-label={collapsed ? 'D&D VTT' : undefined}
        >
          <FontAwesomeIcon icon={faDAndD} className="text-primary spin-on-hover size-6 shrink-0" />
          {!collapsed && <span className="font-display text-lg font-bold">D&amp;D VTT</span>}
        </Link>

        <nav aria-label="Navegação principal" className="flex flex-1 flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <SidebarLink key={item.to} item={item} collapsed={collapsed} />
          ))}
        </nav>

        <div className="border-sidebar-border flex flex-col gap-1 border-t pt-2">
          <NavLink
            to={PROFILE_ITEM.to}
            viewTransition
            aria-label={collapsed ? PROFILE_ITEM.label : undefined}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-2 py-2 text-sm transition-colors',
                isActive ? 'bg-sidebar-accent glow-active' : 'hover:bg-sidebar-accent/60',
              )
            }
          >
            <span
              aria-hidden="true"
              className="bg-primary/15 text-primary flex size-8 shrink-0 items-center justify-center rounded-full font-semibold"
            >
              {username.charAt(0).toUpperCase()}
            </span>
            {!collapsed && (
              <span className="truncate font-medium" title={username}>
                {username}
              </span>
            )}
          </NavLink>

          <div className={cn('flex gap-1', collapsed ? 'flex-col items-center' : 'items-center')}>
            <ThemeToggle />
            <Button variant="ghost" size="icon" aria-label="Sair" onClick={() => logout()}>
              <LogOut aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={collapsed ? undefined : 'ml-auto'}
              aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
              onClick={toggleCollapsed}
            >
              {collapsed ? <PanelLeftOpen aria-hidden="true" /> : <PanelLeftClose aria-hidden="true" />}
            </Button>
          </div>
        </div>
      </aside>
    </TooltipProvider>
  )
}
