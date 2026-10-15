import type { ReactNode } from 'react'

// Cabecalho padrao das paginas do hub: titulo tematico em Cinzel + subtitulo de mundo.
export function PageHeader({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-bold md:text-3xl">{title}</h1>
        <p className="text-muted-foreground text-sm">{subtitle}</p>
      </div>
      {action}
    </header>
  )
}
