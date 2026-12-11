import { memo, useEffect, useMemo, useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { ApiRequestError } from '../../api/client'
import { createEvent, updateEvent, type EventPayload } from '../../api/events'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import FileField from '../../components/ui/FileField'
import SelectField from '../../components/ui/SelectField'
import TextArea from '../../components/ui/TextArea'
import TextField from '../../components/ui/TextField'
import { eventCategories, type EventFormValues, type EventItem } from '../../types/event'
import { validateEvent } from './validateEvent'

type EventFormProps = {
  event?: EventItem
}

const emptyValues: EventFormValues = {
  name: '',
  description: '',
  category: '',
  date: '',
  startTime: '',
  endTime: '',
  mode: 'offline',
  venue: '',
  organizerName: '',
  contactEmail: '',
  contactPhone: '',
}

const valuesFromEvent = (event: EventItem): EventFormValues => ({
  name: event.name,
  description: event.description,
  category: event.category,
  date: event.date,
  startTime: event.startTime,
  endTime: event.endTime,
  mode: event.mode,
  venue: event.venue,
  organizerName: event.organizerName,
  contactEmail: event.contactEmail,
  contactPhone: event.contactPhone,
})

const EventForm = ({ event }: EventFormProps) => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [form, setForm] = useState<EventFormValues>(
    event ? valuesFromEvent(event) : emptyValues,
  )
  const [banner, setBanner] = useState<File | null>(null)
  const [logo, setLogo] = useState<File | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')

  const saveEvent = useMutation({
    mutationFn: (input: EventPayload) =>
      event ? updateEvent(event.id, input) : createEvent(input),
    onSuccess: async (saved) => {
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.setQueryData(['events', saved.id], saved)
      navigate('/dashboard')
    },
  })

  const updateField = (field: keyof EventFormValues, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const handleSubmit = (submitEvent: FormEvent<HTMLFormElement>) => {
    submitEvent.preventDefault()
    const errors = validateEvent({ ...form, banner, logo })
    setFieldErrors(errors)
    setFormError('')

    if (Object.keys(errors).length > 0) {
      return
    }

    saveEvent.mutate(
      {
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        venue: form.venue.trim(),
        organizerName: form.organizerName.trim(),
        contactEmail: form.contactEmail.trim(),
        contactPhone: form.contactPhone.trim(),
        banner,
        logo,
      },
      {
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

  const bannerPreview = useMemo(
    () => (banner ? URL.createObjectURL(banner) : null),
    [banner],
  )
  const logoPreview = useMemo(() => (logo ? URL.createObjectURL(logo) : null), [logo])

  useEffect(() => {
    return () => {
      if (bannerPreview) {
        URL.revokeObjectURL(bannerPreview)
      }
    }
  }, [bannerPreview])

  useEffect(() => {
    return () => {
      if (logoPreview) {
        URL.revokeObjectURL(logoPreview)
      }
    }
  }, [logoPreview])

  const bannerSrc = bannerPreview ?? event?.bannerUrl
  const logoSrc = logoPreview ?? event?.logoUrl

  return (
    <form className="space-y-5" onSubmit={handleSubmit} noValidate>
      {formError && <Alert>{formError}</Alert>}
      <TextField
        label="Event name"
        name="name"
        required
        value={form.name}
        error={fieldErrors.name}
        onChange={(input) => updateField('name', input.target.value)}
      />
      <TextArea
        label="Description"
        name="description"
        required
        value={form.description}
        error={fieldErrors.description}
        onChange={(input) => updateField('description', input.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Category"
          name="category"
          required
          value={form.category}
          error={fieldErrors.category}
          options={[
            { value: '', label: 'Choose a category' },
            ...eventCategories.map((category) => ({ value: category, label: category })),
          ]}
          onChange={(input) => updateField('category', input.target.value)}
        />
        <SelectField
          label="Event mode"
          name="mode"
          required
          value={form.mode}
          error={fieldErrors.mode}
          options={[
            { value: 'offline', label: 'Offline' },
            { value: 'online', label: 'Online' },
          ]}
          onChange={(input) => updateField('mode', input.target.value)}
        />
        <TextField
          label="Date"
          name="date"
          required
          type="date"
          value={form.date}
          error={fieldErrors.date}
          onChange={(input) => updateField('date', input.target.value)}
        />
        <TextField
          label="Venue or meeting link"
          name="venue"
          required
          value={form.venue}
          error={fieldErrors.venue}
          onChange={(input) => updateField('venue', input.target.value)}
        />
        <TextField
          label="Start time"
          name="startTime"
          required
          type="time"
          value={form.startTime}
          error={fieldErrors.startTime}
          onChange={(input) => updateField('startTime', input.target.value)}
        />
        <TextField
          label="End time"
          name="endTime"
          required
          type="time"
          value={form.endTime}
          error={fieldErrors.endTime}
          onChange={(input) => updateField('endTime', input.target.value)}
        />
        <TextField
          label="Organizer name"
          name="organizerName"
          required
          value={form.organizerName}
          error={fieldErrors.organizerName}
          onChange={(input) => updateField('organizerName', input.target.value)}
        />
        <TextField
          label="Contact email"
          name="contactEmail"
          required
          type="email"
          value={form.contactEmail}
          error={fieldErrors.contactEmail}
          onChange={(input) => updateField('contactEmail', input.target.value)}
        />
        <TextField
          label="Contact phone"
          name="contactPhone"
          required
          type="tel"
          value={form.contactPhone}
          error={fieldErrors.contactPhone}
          onChange={(input) => updateField('contactPhone', input.target.value)}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FileField
            label="Event banner"
            name="banner"
            accept="image/png,image/jpeg,image/webp,image/gif"
            fileName={banner?.name}
            error={fieldErrors.banner}
            onChange={(input) => setBanner(input.target.files?.[0] ?? null)}
          />
          {bannerSrc && (
            <img
              src={bannerSrc}
              alt=""
              className="mt-3 h-32 w-full rounded-lg object-cover"
            />
          )}
        </div>
        <div>
          <FileField
            label="Event logo"
            name="logo"
            accept="image/png,image/jpeg,image/webp,image/gif"
            fileName={logo?.name}
            error={fieldErrors.logo}
            onChange={(input) => setLogo(input.target.files?.[0] ?? null)}
          />
          {logoSrc && (
            <img src={logoSrc} alt="" className="mt-3 h-24 w-24 rounded-lg object-cover" />
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" isLoading={saveEvent.isPending}>
          {event ? 'Save changes' : 'Create event'}
        </Button>
        <Button type="button" variant="secondary" onClick={() => navigate('/dashboard')}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

export default memo(EventForm)
