import './index.css'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { DataProvider } from './context/DataContext'
import HomePage from './pages/HomePage'
import WorksPage from './pages/WorksPage'
import CaseStudyPage from './pages/CaseStudyPage'
import BlogListPage from './pages/BlogListPage'
import BlogDetailPage from './pages/BlogDetailPage'
import ScrollToTop from './components/ScrollToTop'

function App() {
  return (
    <DataProvider>
      <Router>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/works" element={<WorksPage />} />
          <Route path="/works/:slug" element={<CaseStudyPage />} />
          <Route path="/journal" element={<BlogListPage />} />
          <Route path="/journal/:slug" element={<BlogDetailPage />} />
        </Routes>
      </Router>
    </DataProvider>
  )
}


export default App
