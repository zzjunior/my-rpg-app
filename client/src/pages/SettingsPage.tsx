import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  type AICredential,
  deleteCredential,
  listCredentials,
  upsertCredential,
} from '@/features/ai-credentials/api'

const KNOWN_PROVIDERS = [
  { value: 'gemini', label: 'Gemini' },
  { value: 'openai', label: 'OpenAI' },
  { value: 'anthropic', label: 'Anthropic (Claude)' },
  { value: 'outro', label: 'Outro' },
]

function providerLabel(provider: string) {
  return KNOWN_PROVIDERS.find((p) => p.value === provider)?.label ?? provider
}

const credentialSchema = z
  .object({
    provider: z.string().min(1, 'Escolha um provedor'),
    customProvider: z.string().optional(),
    apiKey: z.string().min(1, 'Cole sua chave de API'),
  })
  .refine((data) => data.provider !== 'outro' || !!data.customProvider?.trim(), {
    message: 'Informe o nome do provedor',
    path: ['customProvider'],
  })

type CredentialFormValues = z.infer<typeof credentialSchema>

export function SettingsPage() {
  const [credentials, setCredentials] = useState<AICredential[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [deletingProvider, setDeletingProvider] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CredentialFormValues>({
    resolver: zodResolver(credentialSchema),
    defaultValues: { provider: '', customProvider: '', apiKey: '' },
  })

  const selectedProvider = watch('provider')

  async function refreshCredentials() {
    try {
      setCredentials(await listCredentials())
      setLoadError(null)
    } catch {
      setLoadError('Nao foi possivel carregar suas credenciais.')
    }
  }

  useEffect(() => {
    refreshCredentials()
  }, [])

  async function onSubmit(data: CredentialFormValues) {
    const provider = data.provider === 'outro' ? data.customProvider!.trim() : data.provider

    try {
      await upsertCredential(provider, data.apiKey)
      reset()
      await refreshCredentials()
    } catch {
      setError('root', { message: 'Nao foi possivel salvar essa credencial.' })
    }
  }

  async function handleDelete(provider: string) {
    setDeletingProvider(provider)
    try {
      await deleteCredential(provider)
      await refreshCredentials()
    } finally {
      setDeletingProvider(null)
    }
  }

  return (
    <main className="mx-auto flex min-h-svh max-w-lg flex-col gap-6 p-4 py-10">
      <div>
        <h1 className="text-2xl font-semibold">Credenciais de IA</h1>
        <p className="text-muted-foreground text-sm">
          Conecte sua propria chave de IA (Gemini, OpenAI, Anthropic ou qualquer outro provedor)
          para usar durante suas sessoes como Mestre.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Adicionar ou atualizar</CardTitle>
          <CardDescription>
            Colar uma chave para um provedor ja cadastrado substitui a anterior.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <FieldGroup>
              <Field data-invalid={!!errors.provider}>
                <FieldLabel htmlFor="provider">Provedor</FieldLabel>
                <Controller
                  name="provider"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="provider" className="w-full">
                        <SelectValue placeholder="Escolha um provedor" />
                      </SelectTrigger>
                      <SelectContent>
                        {KNOWN_PROVIDERS.map((p) => (
                          <SelectItem key={p.value} value={p.value}>
                            {p.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={errors.provider ? [errors.provider] : undefined} />
              </Field>

              {selectedProvider === 'outro' && (
                <Field data-invalid={!!errors.customProvider}>
                  <FieldLabel htmlFor="customProvider">Nome do provedor</FieldLabel>
                  <Input id="customProvider" {...register('customProvider')} />
                  <FieldError errors={errors.customProvider ? [errors.customProvider] : undefined} />
                </Field>
              )}

              <Field data-invalid={!!errors.apiKey}>
                <FieldLabel htmlFor="apiKey">Chave de API</FieldLabel>
                <Input id="apiKey" type="password" autoComplete="off" {...register('apiKey')} />
                <FieldError errors={errors.apiKey ? [errors.apiKey] : undefined} />
              </Field>

              {errors.root && <FieldError>{errors.root.message}</FieldError>}

              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Salvando...' : 'Salvar'}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">Credenciais cadastradas</h2>

        {loadError && <p className="text-destructive text-sm">{loadError}</p>}

        {credentials && credentials.length === 0 && (
          <p className="text-muted-foreground text-sm">Nenhuma credencial cadastrada ainda.</p>
        )}

        {credentials?.map((credential) => (
          <Card key={credential.id}>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{providerLabel(credential.provider)}</p>
                <p className="text-muted-foreground text-xs">
                  Atualizado em {new Date(credential.updated_at).toLocaleDateString('pt-BR')}
                </p>
              </div>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={deletingProvider === credential.provider}
                onClick={() => handleDelete(credential.provider)}
              >
                Remover
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  )
}
