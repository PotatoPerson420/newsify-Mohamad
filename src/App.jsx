
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './App.css'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import News from './components/News'

const queryClient = new QueryClient

function App() {
  return (


    <QueryClientProvider client={queryClient}>
<News />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>


  )
}


export default App
