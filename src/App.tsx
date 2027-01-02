import { lazy, Suspense } from 'react'
import './index.css'
import { BrowserRouter as Router, Navigate, Routes, Route } from 'react-router-dom'
import { DataProvider } from './context/DataContext'
import HomePage from './pages/HomePage'
import WorksPage from './pages/WorksPage'
import PortfolioDetailPage from './pages/PortfolioDetailPage'
import BlogListPage from './pages/BlogListPage'
import BlogDetailPage from './pages/BlogDetailPage'
import ServicesPage from './pages/ServicesPage'
import ServicePage from './pages/ServicePage'
import AreaPage from './pages/AreaPage'
import { AREAS } from './data/areasData'
import PrivacyPage from './pages/PrivacyPage'
import NotFoundPage from './pages/NotFoundPage'
import ScrollToTop from './components/ScrollToTop'
import PageHead from './components/PageHead'

// Loaded only when the test page is opened, so the site itself stays light
const WindowPrototype = lazy(() => import('./pages/prototype/WindowPrototype'))

/** Everything inside the router, so the build can also render it to plain HTML */
export function AppRoutes() {
  return (
    <DataProvider>
      <PageHead />
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/portfolio" element={<WorksPage />} />
        <Route path="/portfolio/:slug" element={<PortfolioDetailPage />} />
        <Route path="/works" element={<WorksPage />} />
        <Route path="/works/:slug" element={<PortfolioDetailPage />} />
        {AREAS.map((a) => <Route key={a.slug} path={`/${a.slug}`} element={<AreaPage area={a} />} />)}
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/services/:slug" element={<ServicePage />} />
        <Route path="/journal" element={<BlogListPage />} />
        <Route path="/journal/:slug" element={<BlogDetailPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/prototype/room" element={<Navigate to="/" replace />} />
        <Route path="/prototype/window" element={<Suspense fallback={null}><WindowPrototype /></Suspense>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </DataProvider>
  )
}

function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  )
}


export default App
