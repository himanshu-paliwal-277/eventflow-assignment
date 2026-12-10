import { useQuery } from '@tanstack/react-query'
import { memo } from 'react'
import { fetchHealth } from '../api/health'

const statusLabel: Record<string, string> = {
  connected: 'Connected',
  disconnected: 'Disconnected',
  configured: 'Configured',
  not_configured: 'Not configured',
}

const HomePage = () => {
  const healthQuery = useQuery({
    queryKey: ['health'],
    queryFn: fetchHealth,
  })

  const health = healthQuery.data?.data

  return (
    <main className="mx-auto flex min-h-svh max-w-3xl flex-col justify-center px-6 py-16">
      <p className="text-sm font-medium tracking-wide text-teal-700">EventFlow</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900">
        Frontend setup is ready
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-600">
        React, TypeScript, Vite, Tailwind, and TanStack Query are in place.
        This page calls the backend health check.
      </p>

      <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-medium text-slate-500">API status</h2>

        {healthQuery.isPending && (
          <p className="mt-3 text-slate-700">Checking the API...</p>
        )}

        {healthQuery.isError && (
          <p className="mt-3 text-red-700">
            The API is not reachable. Start the backend with npm run dev in the
            backend folder.
          </p>
        )}

        {health && (
          <dl className="mt-4 grid gap-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Server</dt>
              <dd className="font-medium text-slate-900">
                {healthQuery.data?.message}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Database</dt>
              <dd className="font-medium text-slate-900">
                {statusLabel[health.database] ?? health.database}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Cloudinary</dt>
              <dd className="font-medium text-slate-900">
                {statusLabel[health.cloudinary] ?? health.cloudinary}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Email</dt>
              <dd className="font-medium text-slate-900">
                {statusLabel[health.mail] ?? health.mail}
              </dd>
            </div>
          </dl>
        )}
      </section>
    </main>
  )
}

export default memo(HomePage)
