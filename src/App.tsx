import './App.css'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CarouselProvider } from './contexts/CarouselContext'
import AdminDashboardPage from './pages/AdminDashboardPage'
import HomePage from './pages/HomePage'
import InformationsPage from './pages/InformationsPage'

function App() {
  return (
    <CarouselProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/informations" element={<InformationsPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
        </Routes>
      </BrowserRouter>
    </CarouselProvider>
  )
}

export default App
