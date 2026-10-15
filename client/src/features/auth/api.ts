import { request } from '@/lib/api'

export type User = {
  id: number
  email: string
  username: string
}

export function me() {
  return request<User>('/api/auth/me')
}

export function login(email: string, password: string) {
  return request<User>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function register(email: string, username: string, password: string) {
  return request<User>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, username, password }),
  })
}

export function logout() {
  return request<void>('/api/auth/logout', { method: 'POST' })
}
