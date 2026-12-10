import { memo, type ReactNode } from 'react'

type AlertProps = {
  children: ReactNode
}

const Alert = ({ children }: AlertProps) => {
  return (
    <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
      {children}
    </p>
  )
}

export default memo(Alert)
