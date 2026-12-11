import { memo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiRequestError } from '../../api/client'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import FileField from '../../components/ui/FileField'
import TextArea from '../../components/ui/TextArea'
import TextField from '../../components/ui/TextField'
import { useAuth } from './useAuth'
import { validateRegister } from './validateAuth'

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  password: '',
  description: '',
}

const RegisterForm = () => {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [form, setForm] = useState(emptyForm)
  const [logo, setLogo] = useState<File | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')

  const updateField = (field: keyof typeof emptyForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const errors = validateRegister({ ...form, logo })
    setFieldErrors(errors)
    setFormError('')

    if (Object.keys(errors).length > 0) {
      return
    }

    register.mutate(
      {
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        description: form.description.trim(),
        logo,
      },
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
        label="Organization name"
        name="name"
        required
        autoComplete="organization"
        value={form.name}
        error={fieldErrors.name}
        onChange={(event) => updateField('name', event.target.value)}
      />
      <TextField
        label="Email"
        name="email"
        required
        type="email"
        autoComplete="email"
        value={form.email}
        error={fieldErrors.email}
        onChange={(event) => updateField('email', event.target.value)}
      />
      <TextField
        label="Phone"
        name="phone"
        required
        type="tel"
        autoComplete="tel"
        value={form.phone}
        error={fieldErrors.phone}
        onChange={(event) => updateField('phone', event.target.value)}
      />
      <TextField
        label="Password"
        name="password"
        required
        type="password"
        autoComplete="new-password"
        value={form.password}
        error={fieldErrors.password}
        onChange={(event) => updateField('password', event.target.value)}
      />
      <TextArea
        label="Description"
        name="description"
        value={form.description}
        error={fieldErrors.description}
        onChange={(event) => updateField('description', event.target.value)}
      />
      <FileField
        label="Logo"
        name="logo"
        accept="image/png,image/jpeg,image/webp,image/gif"
        fileName={logo?.name}
        error={fieldErrors.logo}
        onChange={(event) => setLogo(event.target.files?.[0] ?? null)}
      />
      <Button type="submit" className="w-full" isLoading={register.isPending}>
        Create account
      </Button>
    </form>
  )
}

export default memo(RegisterForm)
