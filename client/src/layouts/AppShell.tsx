import { Outlet } from 'react-router'

import { AppSidebar } from '@/components/navigation/AppSidebar'
import { BottomTabBar } from '@/components/navigation/BottomTabBar'

// Casca logada: fundo atmosferico + sidebar (>= md) ou abas inferiores (< md).
export function AppShell() {
  return (
    <div className="bg-atmosphere min-h-svh md:flex">
      <AppSidebar />
      <main className="min-w-0 flex-1 pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
        <div className="enter-fade mx-auto max-w-5xl p-4 md:p-8">
          <Outlet />
        </div>
      </main>
      <BottomTabBar />
    </div>
  )
}
