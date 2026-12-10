import { memo } from 'react'
import { Link } from 'react-router-dom'
import AppHeader from '../components/layout/AppHeader'
import { useAuth } from '../features/auth/useAuth'

const HomePage = () => {
  const { organization } = useAuth()

  return (
    <div className="min-h-svh bg-slate-50">
      <AppHeader />
      <main className="mx-auto flex max-w-5xl flex-col justify-center px-6 py-20">
        <p className="text-sm font-medium text-teal-700">EventFlow</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
          Create. Publish. Manage.
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-600">
          A workspace for organizations to publish event pages and collect free
          registrations.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {organization ? (
            <Link
              to="/dashboard"
              className="inline-flex h-11 items-center rounded-lg bg-teal-700 px-4 text-sm font-medium text-white hover:bg-teal-800"
            >
              Open workspace
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="inline-flex h-11 items-center rounded-lg bg-teal-700 px-4 text-sm font-medium text-white hover:bg-teal-800"
              >
                Create account
              </Link>
              <Link
                to="/login"
                className="inline-flex h-11 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                Log in
              </Link>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

export default memo(HomePage)
