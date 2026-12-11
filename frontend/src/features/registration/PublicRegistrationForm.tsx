import { useMutation } from '@tanstack/react-query'
import { memo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiRequestError } from '../../api/client'
import { submitRegistration, uploadRegistrationFile } from '../../api/registration'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import FileField from '../../components/ui/FileField'
import SelectField from '../../components/ui/SelectField'
import TextArea from '../../components/ui/TextArea'
import TextField from '../../components/ui/TextField'
import type { PublicEvent } from '../../types/event'
import type { FormField } from '../../types/registration'

type PublicRegistrationFormProps = {
  event: PublicEvent
}

type AnswerValue = string | string[]

const isChoice = (field: FormField) =>
  field.type === 'dropdown' || field.type === 'radio' || field.type === 'checkbox'

const PublicRegistrationForm = ({ event }: PublicRegistrationFormProps) => {
  const navigate = useNavigate()
  const [ticketCategoryId, setTicketCategoryId] = useState(
    event.tickets.find((ticket) => ticket.remaining > 0)?.id ?? '',
  )
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({})
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [fileNames, setFileNames] = useState<Record<string, string>>({})
  const [uploadingField, setUploadingField] = useState('')

  const registration = useMutation({
    mutationFn: () =>
      submitRegistration(event.slug, {
        ticketCategoryId,
        answers: event.registrationForm.map((field) => ({
          fieldId: field.id,
          value: answers[field.id] ?? (field.type === 'checkbox' ? [] : ''),
        })),
      }),
    onSuccess: (confirmation) => {
      navigate(`/event/${event.slug}/confirmation/${confirmation.code}`)
    },
    onError: (error) => {
      if (error instanceof ApiRequestError) {
        setFieldErrors(error.fieldErrors)
        setFormError(error.message)
        return
      }

      setFormError('Registration could not be completed.')
    },
  })

  const setAnswer = (fieldId: string, value: AnswerValue) => {
    setAnswers((current) => ({ ...current, [fieldId]: value }))
  }

  const validate = () => {
    const nextErrors: Record<string, string> = {}

    if (!ticketCategoryId) {
      nextErrors.ticketCategoryId = 'Choose a ticket category'
    }

    for (const field of event.registrationForm) {
      const value = answers[field.id]

      if (field.type === 'checkbox') {
        const selected = Array.isArray(value) ? value : []
        if (field.required && selected.length === 0) {
          nextErrors[field.id] = `${field.label} is required`
        }
        continue
      }

      const text = typeof value === 'string' ? value.trim() : ''

      if (field.required && text === '') {
        nextErrors[field.id] = `${field.label} is required`
        continue
      }

      if (text && field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
        nextErrors[field.id] = 'Enter a valid email'
      }

      if (text && field.type === 'phone' && !/^[0-9+\-()\s]{8,20}$/.test(text)) {
        nextErrors[field.id] = 'Enter a valid phone number'
      }

      if (text && isChoice(field) && !field.options.includes(text)) {
        nextErrors[field.id] = 'Choose one of the listed options'
      }
    }

    return nextErrors
  }

  const closed = event.registrationState !== 'open'

  return (
    <section className="mx-auto max-w-3xl px-6 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Register</h2>
        <p className="mt-2 text-sm text-slate-500">{event.seatsRemaining} seats left for this event</p>
        {closed ? (
          <p className="mt-6 text-slate-700">{event.registrationMessage}</p>
        ) : (
          <form
            className="mt-6 space-y-5"
            noValidate
            onSubmit={(submitEvent) => {
              submitEvent.preventDefault()
              const nextErrors = validate()
              setFieldErrors(nextErrors)
              setFormError('')

              if (Object.keys(nextErrors).length > 0) {
                return
              }

              registration.mutate()
            }}
          >
            {formError && <Alert>{formError}</Alert>}
            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-medium text-slate-700">
                Ticket<span className="text-red-600"> *</span>
              </legend>
              {event.tickets.map((ticket) => (
                <label
                  key={ticket.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-3 text-sm"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="ticket"
                      value={ticket.id}
                      checked={ticketCategoryId === ticket.id}
                      disabled={ticket.remaining === 0}
                      onChange={() => setTicketCategoryId(ticket.id)}
                    />
                    {ticket.name}
                  </span>
                  <span className="text-slate-500">
                    {ticket.remaining === 0 ? 'Full' : `${ticket.remaining} left`}
                  </span>
                </label>
              ))}
              {fieldErrors.ticketCategoryId && (
                <span className="block text-sm text-red-700">{fieldErrors.ticketCategoryId}</span>
              )}
            </fieldset>

            {event.registrationForm.map((field) => {
              if (field.type === 'long_text') {
                return (
                  <TextArea
                    key={field.id}
                    label={field.label}
                    required={field.required}
                    value={typeof answers[field.id] === 'string' ? answers[field.id] : ''}
                    error={fieldErrors[field.id]}
                    onChange={(change) => setAnswer(field.id, change.target.value)}
                  />
                )
              }

              if (field.type === 'dropdown') {
                return (
                  <SelectField
                    key={field.id}
                    label={field.label}
                    required={field.required}
                    value={typeof answers[field.id] === 'string' ? answers[field.id] : ''}
                    error={fieldErrors[field.id]}
                    options={[
                      { value: '', label: 'Choose one' },
                      ...field.options.map((option) => ({ value: option, label: option })),
                    ]}
                    onChange={(change) => setAnswer(field.id, change.target.value)}
                  />
                )
              }

              if (field.type === 'file') {
                return (
                  <FileField
                    key={field.id}
                    label={field.label}
                    required={field.required}
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    error={fieldErrors[field.id]}
                    fileName={
                      fileNames[field.id] ||
                      (typeof answers[field.id] === 'string' && answers[field.id]
                        ? 'File uploaded'
                        : '')
                    }
                    disabled={uploadingField === field.id}
                    onChange={(change) => {
                      const file = change.target.files?.[0]

                      if (!file) {
                        return
                      }

                      setUploadingField(field.id)
                      setFormError('')
                      void uploadRegistrationFile(event.slug, file)
                        .then((url) => {
                          setAnswer(field.id, url)
                          setFileNames((current) => ({ ...current, [field.id]: file.name }))
                          setFieldErrors((current) => ({ ...current, [field.id]: '' }))
                        })
                        .catch((error: unknown) => {
                          if (error instanceof ApiRequestError) {
                            setFieldErrors((current) => ({ ...current, [field.id]: error.message }))
                            return
                          }

                          setFieldErrors((current) => ({
                            ...current,
                            [field.id]: 'The file could not be uploaded.',
                          }))
                        })
                        .finally(() => setUploadingField(''))
                    }}
                  />
                )
              }

              if (field.type === 'radio' || field.type === 'checkbox') {
                const selected = answers[field.id]
                return (
                  <fieldset key={field.id}>
                    <legend className="mb-2 text-sm font-medium text-slate-700">
                      {field.label}
                      {field.required && <span className="text-red-600"> *</span>}
                    </legend>
                    <div className="space-y-2">
                      {field.options.map((option) => (
                        <label key={option} className="flex items-center gap-2 text-sm text-slate-800">
                          <input
                            type={field.type === 'radio' ? 'radio' : 'checkbox'}
                            name={field.id}
                            value={option}
                            checked={
                              field.type === 'radio'
                                ? selected === option
                                : Array.isArray(selected) && selected.includes(option)
                            }
                            onChange={() => {
                              if (field.type === 'radio') {
                                setAnswer(field.id, option)
                                return
                              }

                              const current = Array.isArray(selected) ? selected : []
                              setAnswer(
                                field.id,
                                current.includes(option)
                                  ? current.filter((item) => item !== option)
                                  : [...current, option],
                              )
                            }}
                          />
                          {option}
                        </label>
                      ))}
                    </div>
                    {fieldErrors[field.id] && (
                      <span className="mt-1.5 block text-sm text-red-700">{fieldErrors[field.id]}</span>
                    )}
                  </fieldset>
                )
              }

              const inputType =
                field.type === 'email'
                  ? 'email'
                  : field.type === 'phone'
                    ? 'tel'
                    : field.type === 'number'
                      ? 'number'
                      : field.type === 'date'
                        ? 'date'
                        : 'text'

              return (
                <TextField
                  key={field.id}
                  label={field.label}
                  type={inputType}
                  required={field.required}
                  value={typeof answers[field.id] === 'string' ? answers[field.id] : ''}
                  error={fieldErrors[field.id]}
                  onChange={(change) => setAnswer(field.id, change.target.value)}
                />
              )
            })}

            <Button type="submit" isLoading={registration.isPending || Boolean(uploadingField)}>
              Complete registration
            </Button>
          </form>
        )}
      </div>
    </section>
  )
}

export default memo(PublicRegistrationForm)
