import { memo, type ReactNode } from 'react'

type EmptyStateProps = {
  title: string
  children?: ReactNode
}

const EmptyState = ({ title, children }: EmptyStateProps) => {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
      <p className="text-sm font-medium text-slate-700">{title}</p>
      {children && <div className="mt-2 text-sm text-slate-500">{children}</div>}
    </div>
  )
}

export default memo(EmptyState)
