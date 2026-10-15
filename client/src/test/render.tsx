import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'

import type { User } from '@/features/auth/api'
import { AuthContext, type AuthContextValue } from '@/features/auth/AuthContext'
import { ThemeProvider } from '@/features/theme/ThemeProvider'

export const testUser: User = { id: 1, email: 'aragorn@taverna.dev', username: 'Aragorn' }

type Options = {
  path?: string
  auth?: Partial<AuthContextValue>
}

// Renderiza com roteador em memoria, tema e um AuthContext falso (sem chamadas de rede).
export function renderWithProviders(ui: ReactElement, { path = '/', auth = {} }: Options = {}) {
  const authValue: AuthContextValue = {
    user: testUser,
    isLoading: false,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn().mockResolvedValue(undefined),
    ...auth,
  }

  const result = render(
    <ThemeProvider>
      <AuthContext.Provider value={authValue}>
        <MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>
      </AuthContext.Provider>
    </ThemeProvider>,
  )
  return { ...result, authValue }
}
