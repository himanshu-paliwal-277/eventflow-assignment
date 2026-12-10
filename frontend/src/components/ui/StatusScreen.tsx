import { memo, type ReactNode } from 'react'

type StatusScreenProps = {
  title: string
  children?: ReactNode
}

const StatusScreen = ({ title, children }: StatusScreenProps) => {
  return (
    <main className="flex min-h-svh items-center justify-center px-6">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
        {children && <div className="mt-3 text-sm text-slate-600">{children}</div>}
      </div>
    </main>
  )
}

export default memo(StatusScreen)
