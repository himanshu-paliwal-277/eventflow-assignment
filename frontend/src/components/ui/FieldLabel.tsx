import { memo } from 'react'

type FieldLabelProps = {
  label: string
  required?: boolean
}

const FieldLabel = ({ label, required = false }: FieldLabelProps) => {
  return (
    <span className="mb-1.5 block text-sm font-medium text-slate-700">
      {label}
      {required && <span className="text-red-600"> *</span>}
    </span>
  )
}

export default memo(FieldLabel)
