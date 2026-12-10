import { memo } from 'react'
import HomePage from './pages/HomePage'
import QueryProvider from './providers/QueryProvider'

const App = () => {
  return (
    <QueryProvider>
      <HomePage />
    </QueryProvider>
  )
}

export default memo(App)
