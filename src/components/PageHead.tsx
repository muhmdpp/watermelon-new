import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { headTags, jsonLdText, seoFor } from '../seo'

/** Keeps the title, description and structured data right as people move between pages */
export default function PageHead() {
  const { pathname } = useLocation()

  useEffect(() => {
    const seo = seoFor(pathname)
    document.title = seo.title
    document.head.querySelectorAll('meta[name="description"], [data-seo]').forEach((e) => e.remove())
    for (const { tag, attrs } of headTags(seo)) {
      const el = document.createElement(tag)
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v))
      el.dataset.seo = ''
      document.head.append(el)
    }
    const data = document.createElement('script')
    data.type = 'application/ld+json'
    data.dataset.seo = ''
    data.textContent = jsonLdText(seo)
    document.head.append(data)
  }, [pathname])

  return null
}
