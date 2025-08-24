import { BrowserRouter, Routes, Route } from 'react-router-dom'
import HomePage from './components/HomePage'
import AuthCallback from './components/AuthCallback'

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/auth" element={<AuthCallback />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App