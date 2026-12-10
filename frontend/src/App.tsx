import { memo } from 'react'
import { BrowserRouter } from 'react-router-dom'
import QueryProvider from './providers/QueryProvider'
import AppRouter from './routes/AppRouter'

const App = () => {
  return (
    <QueryProvider>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </QueryProvider>
  )
}

export default memo(App)
