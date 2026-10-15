import { BrowserRouter, Navigate, Route, Routes } from 'react-router'

import { ProtectedRoute } from '@/features/auth/ProtectedRoute'
import { AppShell } from '@/layouts/AppShell'
import { CampaignsPage } from '@/pages/CampaignsPage'
import { CharactersPage } from '@/pages/CharactersPage'
import { LoginPage } from '@/pages/LoginPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { RegisterPage } from '@/pages/RegisterPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { TavernPage } from '@/pages/TavernPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/cadastro" element={<RegisterPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<TavernPage />} />
        <Route path="personagens" element={<CharactersPage />} />
        <Route path="campanhas" element={<CampaignsPage />} />
        <Route path="configuracoes" element={<SettingsPage />} />
        <Route path="perfil" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
