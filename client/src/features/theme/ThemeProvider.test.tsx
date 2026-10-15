import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ThemeProvider, useTheme } from './ThemeProvider'

function Probe() {
  const { theme, toggleTheme } = useTheme()
  return (
    <>
      <span data-testid="theme">{theme}</span>
      <button onClick={toggleTheme}>alternar</button>
    </>
  )
}

function renderWithProvider() {
  return render(
    <ThemeProvider>
      <Probe />
    </ThemeProvider>,
  )
}

const isDarkApplied = () => document.documentElement.classList.contains('dark')

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ThemeProvider', () => {
  it('usa escuro por padrão sem valor salvo', () => {
    renderWithProvider()
    expect(screen.getByTestId('theme')).toHaveTextContent('dark')
    expect(isDarkApplied()).toBe(true)
  })

  it('lê o tema salvo', () => {
    localStorage.setItem('theme', 'light')
    renderWithProvider()
    expect(screen.getByTestId('theme')).toHaveTextContent('light')
    expect(isDarkApplied()).toBe(false)
  })

  it('ignora valor salvo inválido', () => {
    localStorage.setItem('theme', 'azul')
    renderWithProvider()
    expect(screen.getByTestId('theme')).toHaveTextContent('dark')
  })

  it('alternar aplica a classe e persiste', async () => {
    renderWithProvider()
    await userEvent.click(screen.getByRole('button', { name: 'alternar' }))
    expect(screen.getByTestId('theme')).toHaveTextContent('light')
    expect(isDarkApplied()).toBe(false)
    expect(localStorage.getItem('theme')).toBe('light')

    await userEvent.click(screen.getByRole('button', { name: 'alternar' }))
    expect(screen.getByTestId('theme')).toHaveTextContent('dark')
    expect(isDarkApplied()).toBe(true)
    expect(localStorage.getItem('theme')).toBe('dark')
  })

  it('sobrevive a localStorage que lança', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    renderWithProvider()
    expect(screen.getByTestId('theme')).toHaveTextContent('dark')
    await userEvent.click(screen.getByRole('button', { name: 'alternar' }))
    expect(screen.getByTestId('theme')).toHaveTextContent('light')
  })

  it('useTheme fora do provider lança', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<Probe />)).toThrow('useTheme precisa ser usado dentro de ThemeProvider')
  })
})
