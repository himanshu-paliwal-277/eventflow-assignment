import { memo, type SelectHTMLAttributes } from 'react'
import FieldLabel from './FieldLabel'

type SelectOption = {
  value: string
  label: string
}

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
  error?: string
  options: SelectOption[]
}

const SelectField = ({
  label,
  error,
  options,
  id,
  className = '',
  required,
  ...props
}: SelectFieldProps) => {
  const fieldId = id ?? props.name

  return (
    <label className="block" htmlFor={fieldId}>
      <FieldLabel label={label} required={required} />
      <select
        id={fieldId}
        required={required}
        className={`h-11 w-full rounded-lg border bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 ${error ? 'border-red-400' : 'border-slate-300'} ${className}`}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value || 'empty'} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <span className="mt-1.5 block text-sm text-red-700">{error}</span>}
    </label>
  )
}

export default memo(SelectField)
