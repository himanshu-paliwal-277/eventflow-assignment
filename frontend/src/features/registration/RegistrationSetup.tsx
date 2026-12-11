import { useMutation, useQueryClient } from '@tanstack/react-query'
import { memo, useState } from 'react'
import { ApiRequestError } from '../../api/client'
import { publishEvent, saveRegistrationSetup } from '../../api/registration'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import SelectField from '../../components/ui/SelectField'
import TextField from '../../components/ui/TextField'
import type { EventDetails } from '../../types/event'
import type { FieldType, FormField, TicketCategory } from '../../types/registration'
import { blankField, blankTicket, fieldTypeOptions, isChoiceField } from './fieldCatalog'
import { validateSetup } from './validateSetup'

type RegistrationSetupProps = {
  event: EventDetails
}

const errorMessage = (error: unknown) => {
  if (error instanceof ApiRequestError) {
    return Object.values(error.fieldErrors)[0] || error.message
  }

  return 'The registration setup could not be saved.'
}

const RegistrationSetup = ({ event }: RegistrationSetupProps) => {
  const queryClient = useQueryClient()
  const [fields, setFields] = useState<FormField[]>(event.registrationForm)
  const [tickets, setTickets] = useState<TicketCategory[]>(event.tickets)
  const [registrationOpens, setRegistrationOpens] = useState(event.registrationOpens)
  const [registrationCloses, setRegistrationCloses] = useState(event.registrationCloses)
  const [registrationLimit, setRegistrationLimit] = useState(event.registrationLimit)
  const [fieldType, setFieldType] = useState<FieldType>('short_text')
  const [status, setStatus] = useState(event.status)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')

  const payload = {
    fields,
    registrationOpens,
    registrationCloses,
    registrationLimit,
    categories: tickets.map(({ id, name, quantity }) => ({ id, name, quantity })),
  }

  const applySaved = (saved: EventDetails, message: string) => {
    queryClient.setQueryData(['events', event.id], saved)
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    setStatus(saved.status)
    setTickets(saved.tickets)
    setNote(message)
    setError('')
  }

  const save = useMutation({
    mutationFn: () => saveRegistrationSetup(event.id, payload),
    onSuccess: (saved) => applySaved(saved, 'Registration setup saved'),
    onError: (saveError) => {
      setNote('')
      setError(errorMessage(saveError))
    },
  })

  const publish = useMutation({
    mutationFn: async () => {
      await saveRegistrationSetup(event.id, payload)
      return publishEvent(event.id)
    },
    onSuccess: (saved) => applySaved(saved, 'Event published'),
    onError: (publishError) => {
      setNote('')
      setError(errorMessage(publishError))
    },
  })

  const busy = save.isPending || publish.isPending

  const updateField = (id: string, next: FormField) => {
    setNote('')
    setFields((current) => current.map((field) => (field.id === id ? next : field)))
  }

  const moveField = (index: number, direction: -1 | 1) => {
    setNote('')
    setFields((current) => {
      const nextIndex = index + direction
      if (nextIndex < 0 || nextIndex >= current.length) {
        return current
      }

      const copy = [...current]
      const [item] = copy.splice(index, 1)
      copy.splice(nextIndex, 0, item)
      return copy
    })
  }

  const run = (action: 'save' | 'publish') => {
    const message = validateSetup(payload, tickets)
    if (message) {
      setNote('')
      setError(message)
      return
    }

    setError('')
    if (action === 'save') {
      save.mutate()
      return
    }

    publish.mutate()
  }

  const publicUrl = `${window.location.origin}/event/${event.slug}`

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Registration form</h2>
        <p className="mt-1 text-sm text-slate-500">
          Participants do not need an account. Include an email field for the confirmation.
        </p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div className="min-w-56 flex-1">
            <SelectField
              label="Add a field"
              value={fieldType}
              options={fieldTypeOptions}
              onChange={(change) => setFieldType(change.target.value as FieldType)}
            />
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setNote('')
              setFields((current) => [...current, blankField(fieldType)])
            }}
          >
            Add field
          </Button>
        </div>
        <div className="mt-6 space-y-4">
          {fields.map((field, index) => (
            <article key={field.id} className="rounded-xl border border-slate-200 p-4">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-medium text-slate-900">
                  {index + 1}. {fieldTypeOptions.find((option) => option.value === field.type)?.label}
                </h3>
                <div className="flex gap-2">
                  <Button type="button" variant="secondary" disabled={index === 0} onClick={() => moveField(index, -1)}>
                    Up
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={index === fields.length - 1}
                    onClick={() => moveField(index, 1)}
                  >
                    Down
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setNote('')
                      setFields((current) => current.filter((item) => item.id !== field.id))
                    }}
                  >
                    Remove
                  </Button>
                </div>
              </div>
              <div className="space-y-4">
                <TextField
                  label="Label"
                  required
                  value={field.label}
                  onChange={(change) => updateField(field.id, { ...field, label: change.target.value })}
                />
                <SelectField
                  label="Type"
                  required
                  value={field.type}
                  options={fieldTypeOptions}
                  onChange={(change) => {
                    const type = change.target.value as FieldType
                    updateField(field.id, {
                      ...field,
                      type,
                      required: type === 'email' ? true : field.required,
                      options: isChoiceField(type)
                        ? field.options.length > 0
                          ? field.options
                          : ['Option 1', 'Option 2']
                        : [],
                    })
                  }}
                />
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={field.required}
                    onChange={(change) => updateField(field.id, { ...field, required: change.target.checked })}
                  />
                  Required
                </label>
                {isChoiceField(field.type) && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-slate-700">
                      Options<span className="text-red-600"> *</span>
                    </p>
                    {field.options.map((option, optionIndex) => (
                      <div key={`${field.id}-${optionIndex}`} className="flex gap-2">
                        <input
                          className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
                          value={option}
                          onChange={(change) => {
                            const options = [...field.options]
                            options[optionIndex] = change.target.value
                            updateField(field.id, { ...field, options })
                          }}
                        />
                        <button
                          type="button"
                          className="px-3 text-sm font-medium text-red-700"
                          onClick={() =>
                            updateField(field.id, {
                              ...field,
                              options: field.options.filter((_, itemIndex) => itemIndex !== optionIndex),
                            })
                          }
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="text-sm font-medium text-teal-700"
                      onClick={() => updateField(field.id, { ...field, options: [...field.options, ''] })}
                    >
                      Add option
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Tickets and capacity</h2>
        <p className="mt-1 text-sm text-slate-500">
          Registration is free. Categories only control how many people can sign up.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <TextField
            label="Opens"
            type="date"
            required
            value={registrationOpens}
            onChange={(change) => {
              setNote('')
              setRegistrationOpens(change.target.value)
            }}
          />
          <TextField
            label="Closes"
            type="date"
            required
            value={registrationCloses}
            onChange={(change) => {
              setNote('')
              setRegistrationCloses(change.target.value)
            }}
          />
          <TextField
            label="Event limit"
            type="number"
            required
            min={1}
            value={registrationLimit}
            onChange={(change) => {
              setNote('')
              setRegistrationLimit(Number(change.target.value))
            }}
          />
        </div>
        <div className="mt-6 space-y-4">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-[1fr_8rem_auto]">
              <TextField
                label="Ticket name"
                required
                value={ticket.name}
                onChange={(change) => {
                  setNote('')
                  setTickets((current) =>
                    current.map((item) =>
                      item.id === ticket.id ? { ...item, name: change.target.value } : item,
                    ),
                  )
                }}
              />
              <TextField
                label="Quantity"
                type="number"
                required
                min={1}
                value={ticket.quantity}
                onChange={(change) => {
                  setNote('')
                  setTickets((current) =>
                    current.map((item) =>
                      item.id === ticket.id ? { ...item, quantity: Number(change.target.value) } : item,
                    ),
                  )
                }}
              />
              <div className="flex items-end">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={ticket.sold > 0}
                  onClick={() => {
                    setNote('')
                    setTickets((current) => current.filter((item) => item.id !== ticket.id))
                  }}
                >
                  Remove
                </Button>
              </div>
              {ticket.sold > 0 && (
                <p className="text-sm text-slate-500 sm:col-span-3">{ticket.sold} already registered</p>
              )}
            </div>
          ))}
        </div>
        <Button
          type="button"
          variant="secondary"
          className="mt-4"
          onClick={() => {
            setNote('')
            setTickets((current) => [...current, blankTicket()])
          }}
        >
          Add ticket
        </Button>
      </section>

      {error && <Alert>{error}</Alert>}
      {note && (
        <p className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-sm text-teal-800">{note}</p>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="secondary" isLoading={busy} onClick={() => run('save')}>
          Save setup
        </Button>
        <Button type="button" isLoading={busy} onClick={() => run('publish')}>
          {status === 'published' ? 'Save and keep published' : 'Save and publish'}
        </Button>
      </div>

      {status === 'published' && (
        <p className="text-sm text-slate-600">
          Public link:{' '}
          <a className="font-medium text-teal-700" href={publicUrl}>
            {publicUrl}
          </a>
        </p>
      )}
    </div>
  )
}

export default memo(RegistrationSetup)
