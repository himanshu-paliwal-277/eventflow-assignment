import { memo } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../components/layout/AuthLayout'
import LoginForm from '../features/auth/LoginForm'

const LoginPage = () => {
  return (
    <AuthLayout
      title="Log in"
      subtitle="Use your organization email and password."
      footer={
        <>
          New organization?{' '}
          <Link to="/register" className="font-medium text-teal-700">
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthLayout>
  )
}

export default memo(LoginPage)
