import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { renderWithProviders } from '@/test/render'

import { AppSidebar } from './AppSidebar'
import { BottomTabBar } from './BottomTabBar'

describe('BottomTabBar', () => {
  it('tem Taverna, Heróis, Mesas e Perfil, sem Grimório', () => {
    renderWithProviders(<BottomTabBar />)
    const nav = screen.getByRole('navigation', { name: 'Navegação principal (mobile)' })
    for (const name of ['Taverna', 'Heróis', 'Mesas', 'Perfil']) {
      expect(within(nav).getByRole('link', { name })).toBeInTheDocument()
    }
    expect(within(nav).queryByRole('link', { name: /Grimório/ })).toBeNull()
  })

  it('no Grimório a aba Perfil fica ativa (o Grimório vive dentro de Perfil no mobile)', () => {
    renderWithProviders(<BottomTabBar />, { path: '/configuracoes' })
    const nav = screen.getByRole('navigation', { name: 'Navegação principal (mobile)' })
    expect(within(nav).getByRole('link', { name: 'Perfil' })).toHaveAttribute('aria-current', 'page')
  })
})

describe('AppSidebar', () => {
  it('contém o Grimório Arcano com subtítulo', () => {
    renderWithProviders(<AppSidebar />)
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' })
    expect(within(nav).getByRole('link', { name: /Grimório Arcano/ })).toBeInTheDocument()
    expect(within(nav).getByText('chaves de IA')).toBeInTheDocument()
  })

  it('só o item da rota atual fica ativo', () => {
    renderWithProviders(<AppSidebar />, { path: '/personagens' })
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' })
    expect(within(nav).getByRole('link', { name: /Heróis/ })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: /Taverna/ })).not.toHaveAttribute('aria-current')
  })

  it('recolher persiste', async () => {
    renderWithProviders(<AppSidebar />)
    await userEvent.click(screen.getByRole('button', { name: 'Recolher menu' }))
    expect(localStorage.getItem('sidebar-collapsed')).toBe('true')
    expect(screen.getByRole('button', { name: 'Expandir menu' })).toBeInTheDocument()
  })

  it('lê o estado recolhido salvo', () => {
    localStorage.setItem('sidebar-collapsed', 'true')
    renderWithProviders(<AppSidebar />)
    expect(screen.getByRole('button', { name: 'Expandir menu' })).toBeInTheDocument()
  })

  it('estado recolhido inválido vira expandido', () => {
    localStorage.setItem('sidebar-collapsed', 'talvez')
    renderWithProviders(<AppSidebar />)
    expect(screen.getByRole('button', { name: 'Recolher menu' })).toBeInTheDocument()
  })

  it('nome longo é truncado', () => {
    const username = 'a'.repeat(60)
    renderWithProviders(<AppSidebar />, {
      auth: { user: { id: 1, email: 'x@y.dev', username } },
    })
    const name = screen.getByText(username)
    expect(name).toHaveClass('truncate')
    expect(name).toHaveAttribute('title', username)
  })

  it('alternância de tema', async () => {
    renderWithProviders(<AppSidebar />)
    await userEvent.click(screen.getByRole('button', { name: 'Ativar tema claro' }))
    expect(screen.getByRole('button', { name: 'Ativar tema escuro' })).toBeInTheDocument()
  })

  it('sair chama logout', async () => {
    const { authValue } = renderWithProviders(<AppSidebar />)
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(authValue.logout).toHaveBeenCalledOnce()
  })
})
