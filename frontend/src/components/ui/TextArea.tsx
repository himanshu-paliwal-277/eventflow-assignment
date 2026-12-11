import { memo, type TextareaHTMLAttributes } from 'react'
import FieldLabel from './FieldLabel'

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string
  error?: string
}

const TextArea = ({ label, error, id, className = '', required, ...props }: TextAreaProps) => {
  const fieldId = id ?? props.name

  return (
    <label className="block" htmlFor={fieldId}>
      <FieldLabel label={label} required={required} />
      <textarea
        id={fieldId}
        required={required}
        className={`min-h-28 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 ${error ? 'border-red-400' : 'border-slate-300'} ${className}`}
        {...props}
      />
      {error && <span className="mt-1.5 block text-sm text-red-700">{error}</span>}
    </label>
  )
}

export default memo(TextArea)
