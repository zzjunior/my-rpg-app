import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { listCredentials } from '@/features/ai-credentials/api'
import { renderWithProviders, testUser } from '@/test/render'

import { AppRoutes } from './router'

vi.mock('@/features/ai-credentials/api', () => ({
  listCredentials: vi.fn(),
  upsertCredential: vi.fn(),
  deleteCredential: vi.fn(),
}))

beforeEach(() => {
  vi.mocked(listCredentials).mockResolvedValue([])
})

describe('AppRoutes', () => {
  it('rota protegida renderiza dentro da casca', () => {
    renderWithProviders(<AppRoutes />, { path: '/personagens' })
    expect(screen.getByRole('navigation', { name: 'Navegação principal' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: /Heróis/ })).toBeInTheDocument()
  })

  it('rota desconhecida volta à Taverna', async () => {
    renderWithProviders(<AppRoutes />, { path: '/nao-existe' })
    expect(
      await screen.findByRole('heading', { level: 1, name: /Bem-vindo à Taverna/ }),
    ).toBeInTheDocument()
  })

  it('sem login vai para /login', () => {
    renderWithProviders(<AppRoutes />, { path: '/campanhas', auth: { user: null } })
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument()
  })

  it('Mesas abre o diálogo de entrar em mesa', async () => {
    renderWithProviders(<AppRoutes />, { path: '/campanhas' })
    await userEvent.click(screen.getByRole('button', { name: 'Entrar em uma mesa' }))
    expect(await screen.findByRole('dialog')).toHaveTextContent('ainda estão sendo montadas')
  })

  it('Perfil tem alvos de toque de pelo menos 44px para Sair e tema', () => {
    renderWithProviders(<AppRoutes />, { path: '/perfil' })
    const main = screen.getByRole('main')
    expect(within(main).getByRole('button', { name: /Sair/ })).toHaveClass('min-h-11')
    expect(within(main).getByRole('button', { name: 'Ativar tema claro' })).toHaveClass('min-h-11')
  })

  it('Perfil mostra dados e link do Grimório', () => {
    renderWithProviders(<AppRoutes />, { path: '/perfil' })
    const main = screen.getByRole('main')
    expect(within(main).getByText(testUser.email)).toBeInTheDocument()
    expect(within(main).getByRole('link', { name: /Grimório Arcano/ })).toHaveAttribute(
      'href',
      '/configuracoes',
    )
  })
})
