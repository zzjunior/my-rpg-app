import { faDAndD } from '@fortawesome/free-brands-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { ReactNode } from 'react'

// Login e cadastro ficam fora da casca, mas com a mesma ambientacao (fundo + marca).
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="bg-atmosphere flex min-h-svh flex-col items-center justify-center gap-6 p-4">
      <div className="flex items-center gap-3">
        <FontAwesomeIcon icon={faDAndD} className="text-primary spin-on-hover size-9" />
        <span className="font-display text-2xl font-bold">D&amp;D VTT</span>
      </div>
      {children}
    </main>
  )
}
