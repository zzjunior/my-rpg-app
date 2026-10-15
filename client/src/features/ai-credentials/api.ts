import { request } from '@/lib/api'

export type AICredential = {
  id: number
  provider: string
  created_at: string
  updated_at: string
}

export function listCredentials() {
  return request<AICredential[]>('/api/ai-credentials')
}

export function upsertCredential(provider: string, apiKey: string) {
  return request<AICredential>(`/api/ai-credentials/${encodeURIComponent(provider)}`, {
    method: 'PUT',
    body: JSON.stringify({ api_key: apiKey }),
  })
}

export function deleteCredential(provider: string) {
  return request<void>(`/api/ai-credentials/${encodeURIComponent(provider)}`, {
    method: 'DELETE',
  })
}
