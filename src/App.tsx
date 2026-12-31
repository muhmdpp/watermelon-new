import { lazy, Suspense } from 'react'
import './index.css'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { DataProvider } from './context/DataContext'
import HomePage from './pages/HomePage'
import WorksPage from './pages/WorksPage'
import PortfolioDetailPage from './pages/PortfolioDetailPage'
import BlogListPage from './pages/BlogListPage'
import BlogDetailPage from './pages/BlogDetailPage'
import ScrollToTop from './components/ScrollToTop'

// Loaded only when the test page is opened, so the site itself stays light
const WindowPrototype = lazy(() => import('./pages/prototype/WindowPrototype'))

function App() {
  return (
    <DataProvider>
      <Router>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/portfolio" element={<WorksPage />} />
          <Route path="/portfolio/:slug" element={<PortfolioDetailPage />} />
          <Route path="/works" element={<WorksPage />} />
          <Route path="/works/:slug" element={<PortfolioDetailPage />} />
          <Route path="/journal" element={<BlogListPage />} />
          <Route path="/journal/:slug" element={<BlogDetailPage />} />
          <Route path="/prototype/room" element={<HomePage windowHero />} />
          <Route path="/prototype/window" element={<Suspense fallback={null}><WindowPrototype /></Suspense>} />
        </Routes>
      </Router>
    </DataProvider>
  )
}


export default App
