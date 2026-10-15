import { Castle } from 'lucide-react'

import { EmptyState } from '@/components/EmptyState'
import { EnterTableDialog } from '@/components/EnterTableDialog'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'

export function CampaignsPage() {
  return (
    <>
      <PageHeader title="Mesas" subtitle="Suas campanhas e sessões de jogo." />
      <EmptyState
        icon={Castle}
        title="Nenhuma mesa reunida"
        description="Em breve você poderá criar campanhas e convocar aventureiros."
        action={<EnterTableDialog trigger={<Button>Entrar em uma mesa</Button>} />}
      />
    </>
  )
}
