import { ChevronRight, LogOut, Sparkles } from 'lucide-react'
import { Link } from 'react-router'

import { ThemeToggle } from '@/components/navigation/ThemeToggle'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/features/auth/AuthContext'

export function ProfilePage() {
  const { user, logout } = useAuth()
  const username = user?.username ?? ''

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4">
      <PageHeader title="Perfil" subtitle="Sua conta e preferências de aventura." />

      <Card>
        <CardContent className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="bg-primary/15 text-primary flex size-12 shrink-0 items-center justify-center rounded-full text-lg font-semibold"
          >
            {username.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold" title={username}>
              {username}
            </p>
            <p className="text-muted-foreground truncate text-sm">{user?.email}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col gap-2">
          <Link
            to="/configuracoes"
            viewTransition
            className="hover:bg-muted flex items-center gap-3 rounded-lg p-2 transition-colors"
          >
            <Sparkles className="text-primary size-5" aria-hidden="true" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-medium">Grimório Arcano</span>
              <span className="text-muted-foreground text-xs">chaves de IA</span>
            </span>
            <ChevronRight className="text-muted-foreground size-4" aria-hidden="true" />
          </Link>
          <div className="flex items-center justify-between gap-2 p-2">
            <span className="text-sm">Aparência</span>
            <ThemeToggle showLabel className="min-h-11" />
          </div>
        </CardContent>
      </Card>

      <Button variant="outline" className="min-h-11" onClick={() => logout()}>
        <LogOut aria-hidden="true" />
        Sair
      </Button>
    </div>
  )
}
