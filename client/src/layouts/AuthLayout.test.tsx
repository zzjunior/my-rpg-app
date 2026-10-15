import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { AuthLayout } from './AuthLayout'

describe('AuthLayout', () => {
  it('mostra a marca e o conteúdo dentro do main atmosférico', () => {
    render(
      <AuthLayout>
        <p>formulário</p>
      </AuthLayout>,
    )
    const main = screen.getByRole('main')
    expect(main).toHaveClass('bg-atmosphere')
    expect(screen.getByText('D&D VTT')).toHaveClass('font-display')
    expect(screen.getByText('formulário')).toBeInTheDocument()
  })
})
