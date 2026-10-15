import { Swords } from 'lucide-react'

import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'

export function CharactersPage() {
  return (
    <>
      <PageHeader title="Heróis" subtitle="Seus personagens e fichas de aventura." />
      <EmptyState
        icon={Swords}
        title="Nenhum herói ainda"
        description="A forja está acesa — em breve você poderá criar sua ficha aqui."
      />
    </>
  )
}
