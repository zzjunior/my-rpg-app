import { render, screen } from '@testing-library/react'
import { Swords } from 'lucide-react'
import { describe, expect, it } from 'vitest'

import { EmptyState } from './EmptyState'

describe('EmptyState', () => {
  it('renderiza título e descrição', () => {
    render(<EmptyState icon={Swords} title="Nenhum herói ainda" description="A forja está acesa." />)
    expect(screen.getByRole('heading', { name: 'Nenhum herói ainda' })).toBeInTheDocument()
    expect(screen.getByText('A forja está acesa.')).toBeInTheDocument()
  })

  it('renderiza a ação quando fornecida', () => {
    render(
      <EmptyState
        icon={Swords}
        title="Nenhum herói ainda"
        description="A forja está acesa."
        action={<button>Criar</button>}
      />,
    )
    expect(screen.getByRole('button', { name: 'Criar' })).toBeInTheDocument()
  })

  it('omite a ação quando ausente', () => {
    render(<EmptyState icon={Swords} title="Nenhum herói ainda" description="A forja está acesa." />)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('ícone é decorativo', () => {
    const { container } = render(
      <EmptyState icon={Swords} title="Nenhum herói ainda" description="A forja está acesa." />,
    )
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
})
