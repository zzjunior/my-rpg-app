import { ArrowRight, Castle, Sparkles, Swords, type LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import { EnterTableDialog } from '@/components/EnterTableDialog'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { listCredentials } from '@/features/ai-credentials/api'
import { useAuth } from '@/features/auth/AuthContext'

function ShortcutCard({
  to,
  icon: Icon,
  title,
  description,
}: {
  to: string
  icon: LucideIcon
  title: string
  description: string
}) {
  return (
    <Link to={to} viewTransition className="group animate-reveal block rounded-xl">
      <Card className="group-hover:ring-primary/40 h-full transition-shadow">
        <CardContent className="flex items-center gap-4">
          <div className="bg-primary/10 text-primary flex size-12 shrink-0 items-center justify-center rounded-full">
            <Icon className="size-6" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display font-semibold">{title}</h2>
            <p className="text-muted-foreground text-sm">{description}</p>
          </div>
          <ArrowRight
            className="text-muted-foreground size-4 transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </CardContent>
      </Card>
    </Link>
  )
}

// Inicio do hub. O aviso do Grimorio e informacao acessoria: falha na requisicao so o esconde.
export function TavernPage() {
  const { user } = useAuth()
  const [hasCredentials, setHasCredentials] = useState<boolean | null>(null)
  const username = user?.username ?? 'aventureiro'

  useEffect(() => {
    listCredentials()
      .then((credentials) => setHasCredentials(credentials.length > 0))
      .catch(() => setHasCredentials(true))
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        {/* Nome em linha propria: no celular a saudacao inteira nao cabe e o nome seria cortado. */}
        <h1 className="font-display min-w-0 text-2xl font-bold md:text-4xl">
          Bem-vindo à Taverna,{' '}
          <span className="text-primary block truncate" title={username}>
            {username}
          </span>
        </h1>
        <p className="text-muted-foreground">
          A lareira está acesa e as canecas cheias. Para onde a aventura te leva hoje?
        </p>
      </header>

      <div>
        <EnterTableDialog
          trigger={
            <Button size="lg">
              <Castle aria-hidden="true" />
              Entrar em uma mesa
            </Button>
          }
        />
      </div>

      {hasCredentials === false && (
        <div className="border-warning/40 bg-warning/10 enter-fade flex flex-wrap items-center gap-3 rounded-xl border p-4">
          <Sparkles className="text-warning size-5 shrink-0" aria-hidden="true" />
          <p className="min-w-0 flex-1 text-sm">
            Seu Grimório Arcano está vazio — conecte uma chave de IA para dar voz aos seus NPCs.
          </p>
          <Link
            to="/configuracoes"
            viewTransition
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            Abrir o Grimório
          </Link>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <ShortcutCard
          to="/personagens"
          icon={Swords}
          title="Seus heróis"
          description="Nenhum herói forjado ainda."
        />
        <ShortcutCard
          to="/campanhas"
          icon={Castle}
          title="Suas mesas"
          description="Nenhuma mesa reunida ainda."
        />
      </div>
    </div>
  )
}
