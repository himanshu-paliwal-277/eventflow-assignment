import { memo } from 'react'
import AppHeader from '../components/layout/AppHeader'
import { useAuth } from '../features/auth/useAuth'

const DashboardPage = () => {
  const { organization } = useAuth()

  if (!organization) {
    return null
  }

  const initial = organization.name.slice(0, 1).toUpperCase()

  return (
    <div className="min-h-svh bg-slate-50">
      <AppHeader />
      <main className="mx-auto max-w-5xl px-6 py-10">
        <p className="text-sm font-medium text-teal-700">Workspace</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          {organization.name}
        </h1>
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            {organization.logoUrl ? (
              <img
                src={organization.logoUrl}
                alt=""
                className="h-16 w-16 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-700 text-xl font-semibold text-white">
                {initial}
              </div>
            )}
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Organization profile
              </h2>
              <p className="text-sm text-slate-500">{organization.email}</p>
            </div>
          </div>
          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate-500">Phone</dt>
              <dd className="mt-1 font-medium text-slate-900">{organization.phone}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Email</dt>
              <dd className="mt-1 font-medium text-slate-900">{organization.email}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-slate-500">Description</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {organization.description || 'No description yet.'}
              </dd>
            </div>
          </dl>
        </section>
      </main>
    </div>
  )
}

export default memo(DashboardPage)
