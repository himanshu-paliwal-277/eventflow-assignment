import { memo } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../components/layout/AuthLayout'
import RegisterForm from '../features/auth/RegisterForm'

const RegisterPage = () => {
  return (
    <AuthLayout
      title="Create an account"
      subtitle="Register your organization to start creating events."
      footer={
        <>
          Already registered?{' '}
          <Link to="/login" className="font-medium text-teal-700">
            Log in
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthLayout>
  )
}

export default memo(RegisterPage)
