import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/features/auth/AuthContext'
import { AuthLayout } from '@/layouts/AuthLayout'
import { ApiError } from '@/lib/api'

const registerSchema = z
  .object({
    email: z.string().email('Email invalido'),
    username: z.string().min(3, 'Minimo de 3 caracteres').max(50, 'Maximo de 50 caracteres'),
    password: z.string().min(8, 'Minimo de 8 caracteres'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas nao coincidem',
    path: ['confirmPassword'],
  })

type RegisterFormValues = z.infer<typeof registerSchema>

export function RegisterPage() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) })

  async function onSubmit(data: RegisterFormValues) {
    try {
      await registerUser(data.email, data.username, data.password)
      navigate('/', { replace: true })
    } catch (error) {
      const message =
        error instanceof ApiError && error.status === 409
          ? 'Email ou usuario ja cadastrado'
          : 'Nao foi possivel criar sua conta'
      setError('root', { message })
    }
  }

  return (
    <AuthLayout>
      <Card className="enter-fade w-full max-w-sm">
        <CardHeader>
          <CardTitle className="font-display text-xl">Cadastre-se</CardTitle>
          <CardDescription>Crie sua conta para comecar a jogar</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <FieldGroup>
              <Field data-invalid={!!errors.email}>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input id="email" type="email" autoComplete="email" {...register('email')} />
                <FieldError errors={errors.email ? [errors.email] : undefined} />
              </Field>
              <Field data-invalid={!!errors.username}>
                <FieldLabel htmlFor="username">Nome de usuario</FieldLabel>
                <Input id="username" autoComplete="username" {...register('username')} />
                <FieldError errors={errors.username ? [errors.username] : undefined} />
              </Field>
              <Field data-invalid={!!errors.password}>
                <FieldLabel htmlFor="password">Senha</FieldLabel>
                <Input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  {...register('password')}
                />
                <FieldError errors={errors.password ? [errors.password] : undefined} />
              </Field>
              <Field data-invalid={!!errors.confirmPassword}>
                <FieldLabel htmlFor="confirmPassword">Confirmar senha</FieldLabel>
                <Input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  {...register('confirmPassword')}
                />
                <FieldError errors={errors.confirmPassword ? [errors.confirmPassword] : undefined} />
              </Field>
              {errors.root && <FieldError>{errors.root.message}</FieldError>}
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Criando conta...' : 'Cadastre-se'}
              </Button>
            </FieldGroup>
          </form>
          <p className="text-muted-foreground mt-4 text-center text-sm">
            Ja tem conta?{' '}
            <Link to="/login" className="text-primary underline underline-offset-4">
              Entrar
            </Link>
          </p>
        </CardContent>
      </Card>
    </AuthLayout>
  )
}
