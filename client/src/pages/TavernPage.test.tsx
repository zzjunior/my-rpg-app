import { reset as resetBaseUiLogOnce } from '@base-ui/utils/error'
import { screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { listCredentials } from '@/features/ai-credentials/api'
import { renderWithProviders, testUser } from '@/test/render'

import { TavernPage } from './TavernPage'

vi.mock('@/features/ai-credentials/api', () => ({
  listCredentials: vi.fn(),
}))

beforeEach(() => {
  vi.mocked(listCredentials).mockReset()
})

describe('TavernPage', () => {
  it('saúda o usuário', () => {
    vi.mocked(listCredentials).mockResolvedValue([])
    renderWithProviders(<TavernPage />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(testUser.username)
  })

  it('mostra o aviso do Grimório sem credenciais', async () => {
    vi.mocked(listCredentials).mockResolvedValue([])
    renderWithProviders(<TavernPage />)
    expect(await screen.findByText(/Seu Grimório Arcano está vazio/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Abrir o Grimório/ })).toHaveAttribute(
      'href',
      '/configuracoes',
    )
  })

  it('link do Grimório não dispara aviso de botão não nativo', async () => {
    // Base UI so loga cada aviso uma vez: zera o registro para nao depender da ordem dos testes.
    resetBaseUiLogOnce()
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(listCredentials).mockResolvedValue([])
    renderWithProviders(<TavernPage />)
    await screen.findByText(/Seu Grimório Arcano está vazio/)
    expect(consoleError).not.toHaveBeenCalledWith(expect.stringContaining('nativeButton'))
    consoleError.mockRestore()
  })

  it('esconde o aviso com credenciais', async () => {
    vi.mocked(listCredentials).mockResolvedValue([
      { id: 1, provider: 'gemini', created_at: '2026-10-15', updated_at: '2026-10-15' },
    ])
    renderWithProviders(<TavernPage />)
    await waitFor(() => expect(listCredentials).toHaveBeenCalled())
    await Promise.resolve()
    expect(screen.queryByText(/Grimório Arcano está vazio/)).toBeNull()
  })

  it('esconde o aviso se a requisição falhar', async () => {
    vi.mocked(listCredentials).mockRejectedValue(new Error('offline'))
    renderWithProviders(<TavernPage />)
    await waitFor(() => expect(listCredentials).toHaveBeenCalled())
    await Promise.resolve()
    expect(screen.queryByText(/Grimório Arcano está vazio/)).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('atalhos de heróis e mesas', () => {
    vi.mocked(listCredentials).mockResolvedValue([])
    renderWithProviders(<TavernPage />)
    expect(screen.getByRole('link', { name: /Seus heróis/ })).toHaveAttribute('href', '/personagens')
    expect(screen.getByRole('link', { name: /Suas mesas/ })).toHaveAttribute('href', '/campanhas')
    expect(screen.getByRole('button', { name: 'Entrar em uma mesa' })).toBeInTheDocument()
  })

  it('nome longo na saudação é truncado', () => {
    vi.mocked(listCredentials).mockResolvedValue([])
    const username = 'b'.repeat(60)
    renderWithProviders(<TavernPage />, { auth: { user: { id: 2, email: 'b@b.dev', username } } })
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).not.toHaveClass('truncate')
    const name = within(heading).getByText(username)
    expect(name).toHaveClass('block', 'truncate')
    expect(name).toHaveAttribute('title', username)
  })

  it('saudação não esconde o nome: o nome fica numa linha própria', () => {
    vi.mocked(listCredentials).mockResolvedValue([])
    renderWithProviders(<TavernPage />)
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveTextContent(`Bem-vindo à Taverna, ${testUser.username}`)
    expect(within(heading).getByText(testUser.username)).toHaveClass('block')
  })
})
