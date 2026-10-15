import { Castle } from 'lucide-react'
import type { ReactElement } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

// "Entrar em uma mesa" e uma acao, nao um destino. Ate as salas existirem (Fase 3), so avisa.
export function EnterTableDialog({ trigger }: { trigger: ReactElement }) {
  return (
    <Dialog>
      <DialogTrigger render={trigger} />
      <DialogContent>
        <DialogHeader>
          <div className="bg-primary/10 text-primary mb-2 flex size-12 items-center justify-center rounded-full">
            <Castle className="animate-breathe size-6" aria-hidden="true" />
          </div>
          <DialogTitle className="font-display text-lg">Entrar em uma mesa</DialogTitle>
          <DialogDescription>
            As mesas ainda estão sendo montadas pelos carpinteiros da guilda. Em breve você poderá
            entrar numa sessão usando o código que o Mestre compartilhar.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button />}>Voltar à Taverna</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
