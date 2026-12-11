import { memo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ApiRequestError } from '../api/client'
import AuthLayout from '../components/layout/AuthLayout'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import TextField from '../components/ui/TextField'
import { useAdmin } from '../features/admin/useAdmin'
import { validateLogin } from '../features/auth/validateAuth'

const AdminLoginPage = () => {
  const navigate = useNavigate()
  const { login } = useAdmin()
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
        onSuccess: () => navigate('/admin'),
        onError: (error) => {
          if (error instanceof ApiRequestError) {
            setFormError(error.message)
            return
          }

          setFormError('Something went wrong. Please try again.')
        },
      },
    )
  }

  return (
    <AuthLayout
      title="Platform admin"
      subtitle="This login is separate from an organization account."
      footer={
        <Link to="/login" className="font-medium text-teal-700">
          Organization login
        </Link>
      }
    >
      <form className="space-y-4" noValidate onSubmit={handleSubmit}>
        {formError && <Alert>{formError}</Alert>}
        <TextField
          label="Email"
          type="email"
          required
          value={email}
          error={fieldErrors.email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextField
          label="Password"
          type="password"
          required
          value={password}
          error={fieldErrors.password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Button type="submit" className="w-full" isLoading={login.isPending}>
          Log in
        </Button>
      </form>
    </AuthLayout>
  )
}

export default memo(AdminLoginPage)
