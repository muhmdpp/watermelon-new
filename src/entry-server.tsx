import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { AppRoutes } from './App'

export { allPaths, dateOf, headTags, jsonLdText, llmsText, seoFor, SITE } from './seo'

export const render = (path: string) => renderToString(<StaticRouter location={path}><AppRoutes /></StaticRouter>)
