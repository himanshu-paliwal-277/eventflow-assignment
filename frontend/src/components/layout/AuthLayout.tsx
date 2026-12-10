import { memo, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

type AuthLayoutProps = {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}

const AuthLayout = ({ title, subtitle, children, footer }: AuthLayoutProps) => {
  return (
    <main className="grid min-h-svh lg:grid-cols-[minmax(0,1fr)_32rem]">
      <section className="hidden bg-teal-800 px-12 py-16 text-white lg:flex lg:flex-col lg:justify-between">
        <Link to="/" className="text-lg font-semibold tracking-tight">
          EventFlow
        </Link>
        <div>
          <p className="text-sm font-medium text-teal-100">For organizations</p>
          <h1 className="mt-3 max-w-md text-4xl font-semibold tracking-tight">
            Create events, publish a page, and collect registrations.
          </h1>
        </div>
        <p className="text-sm text-teal-100">Free registrations. Your own dashboard.</p>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="text-sm font-semibold text-teal-700 lg:hidden">
            EventFlow
          </Link>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">
            {title}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-6 text-sm text-slate-600">{footer}</p>
        </div>
      </section>
    </main>
  )
}

export default memo(AuthLayout)
