import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export default function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    // Disable browser automatic scroll restoration on reload/refresh
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }

    // Instantly scroll window to top
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    const handleReset = () => {
      window.scrollTo(0, 0)
    }

    window.addEventListener('beforeunload', handleReset)
    window.addEventListener('load', handleReset)

    return () => {
      window.removeEventListener('beforeunload', handleReset)
      window.removeEventListener('load', handleReset)
    }
  }, [])

  return null
}

