import type { FieldType, FormField } from '../../types/registration'

export const fieldTypeOptions: { value: FieldType; label: string }[] = [
  { value: 'short_text', label: 'Short text' },
  { value: 'long_text', label: 'Long text' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'number', label: 'Number' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'radio', label: 'Radio' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'date', label: 'Date' },
  { value: 'file', label: 'File upload' },
]

const choiceTypes = new Set<FieldType>(['dropdown', 'radio', 'checkbox'])

export const isChoiceField = (type: FieldType) => choiceTypes.has(type)

export const blankField = (type: FieldType): FormField => ({
  id: crypto.randomUUID(),
  label: '',
  type,
  required: type === 'email',
  options: isChoiceField(type) ? ['Option 1', 'Option 2'] : [],
})

export const blankTicket = () => ({
  id: crypto.randomUUID(),
  name: '',
  quantity: 50,
  sold: 0,
})
