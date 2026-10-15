import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type EmptyStateProps = {
  icon: LucideIcon
  title: string
  description: string
  action?: ReactNode
}

// Estado vazio tematico das secoes que ainda nao tem conteudo (docs/design-system.md secao 3.6).
export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <section className="enter-fade flex flex-col items-center gap-4 px-4 py-12 text-center">
      <div className="bg-primary/10 text-primary flex size-16 items-center justify-center rounded-full">
        <Icon className="animate-breathe size-8" aria-hidden="true" />
      </div>
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      <p className="text-muted-foreground max-w-sm text-sm">{description}</p>
      {action}
    </section>
  )
}
