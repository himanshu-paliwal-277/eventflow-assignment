import { memo, type InputHTMLAttributes } from 'react'

type FileFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  fileName?: string
}

const FileField = ({
  label,
  error,
  fileName,
  id,
  className = '',
  ...props
}: FileFieldProps) => {
  const fieldId = id ?? props.name

  return (
    <label className="block" htmlFor={fieldId}>
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      <input
        id={fieldId}
        type="file"
        className={`block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-teal-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-teal-800 hover:file:bg-teal-100 ${className}`}
        {...props}
      />
      {fileName && <span className="mt-1.5 block text-sm text-slate-500">{fileName}</span>}
      {error && <span className="mt-1.5 block text-sm text-red-700">{error}</span>}
    </label>
  )
}

export default memo(FileField)
