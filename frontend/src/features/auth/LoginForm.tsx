import { memo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiRequestError } from '../../api/client'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import TextField from '../../components/ui/TextField'
import { useAuth } from './useAuth'
import { validateLogin } from './validateAuth'

const LoginForm = () => {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const errors = validateLogin({ email, password })
    setFieldErrors(errors)
    setFormError('')

    if (Object.keys(errors).length > 0) {
      return
    }

    login.mutate(
      { email: email.trim(), password },
      {
        onSuccess: () => navigate('/dashboard'),
        onError: (error) => {
          if (error instanceof ApiRequestError) {
            setFieldErrors(error.fieldErrors)
            setFormError(error.message)
            return
          }

          setFormError('Something went wrong. Please try again.')
        },
      },
    )
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit} noValidate>
      {formError && <Alert>{formError}</Alert>}
      <TextField
        label="Email"
        name="email"
        required
        type="email"
        autoComplete="email"
        value={email}
        error={fieldErrors.email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <TextField
        label="Password"
        name="password"
        required
        type="password"
        autoComplete="current-password"
        value={password}
        error={fieldErrors.password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <Button type="submit" className="w-full" isLoading={login.isPending}>
        Log in
      </Button>
    </form>
  )
}

export default memo(LoginForm)
