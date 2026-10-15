import { faDAndD } from '@fortawesome/free-brands-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/AuthContext'

export function HomePage() {
  const { user, logout } = useAuth()

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-8 text-center">
      <FontAwesomeIcon icon={faDAndD} className="text-primary h-12 w-12" />
      <h1 className="text-2xl font-semibold">D&D 5e VTT &amp; AI Assistant</h1>
      <p className="text-muted-foreground max-w-md text-sm">
        Ola, {user?.username}. Design system em construcao — tokens de marca (violeta/vermelho) e
        componentes shadcn/ui ja configurados.
      </p>
      <div className="flex gap-2">
        <Button variant="outline" render={<Link to="/configuracoes" />}>
          Credenciais de IA
        </Button>
        <Button onClick={() => logout()}>Sair</Button>
      </div>
    </main>
  )
}
