// Runs after `vite build`. Saves every page as real HTML, so search engines and AI
// assistants can read it without running JavaScript. Also writes the sitemap, robots.txt and llms.txt.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'

const DIST = path.resolve('dist')
const TEMP = path.resolve('node_modules/.prerender')

await build({
  logLevel: 'error',
  ssr: { noExternal: true },
  build: { ssr: 'src/entry-server.tsx', outDir: TEMP, emptyOutDir: true, copyPublicDir: false },
})
const site = await import(pathToFileURL(path.join(TEMP, 'entry-server.js')).href)

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
// The styles go inside each page, so phones can draw it without waiting for a second file
const page = (await readFile(path.join(DIST, 'index.html'), 'utf8')).replace(/\s*<meta name="description"[^>]*>/, '')
const [link, sheet] = page.match(/<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/)
const styles = await readFile(path.join(DIST, sheet), 'utf8')
const template = page.replace(link, () => `<style>${styles}</style>`)

// The home page asks for the 3D room as soon as the script has arrived, before it has run.
// Not when WindowHero would show the still picture
const room = JSON.parse(await readFile('src/components/home/room.json', 'utf8'))
const files = [0, 1].map((n) => ['mesh.bin', ...Object.values(room.files).map((f) => f[n])])
const early = `<script>(function(){var c=navigator.connection||{};if(matchMedia('(prefers-reduced-motion: reduce)').matches||c.saveData||/2g/.test(c.effectiveType||''))return;var m=document.createElement('link');m.rel='modulepreload';m.crossOrigin='';m.href=document.querySelector('script[type=module]').src;m.onload=function(){${JSON.stringify(files)}[matchMedia('(max-width: 900px)').matches?1:0].forEach(function(f){var l=document.createElement('link');l.rel='preload';l.as='fetch';l.crossOrigin='';l.fetchPriority='low';l.href='/room/'+f;document.head.append(l)})};document.head.append(m)})()</script>`

const save = async (file, route) => {
  const seo = site.seoFor(route)
  const head = [
    ...site.headTags(seo).map(({ tag, attrs }) => `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ')} data-seo />`),
    `<script type="application/ld+json" data-seo>${site.jsonLdText(seo)}</script>`,
  ].join('\n    ')
  const body = site.render(route)
  if (!body.includes('<h1') && !seo.noindex) throw new Error(`${route} has no main heading`)
  const html = template
    .replace(/<title>[^]*?<\/title>/, () => `<title>${esc(seo.title)}</title>\n    ${head}`)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)
    .replace('</head>', () => `${route === '/' ? `  ${early}\n  ` : ''}</head>`)
  await mkdir(path.dirname(path.join(DIST, file)), { recursive: true })
  await writeFile(path.join(DIST, file), html)
}

const routes = site.allPaths()
for (const route of routes) await save(path.join(route.slice(1), 'index.html'), route)
await save('404.html', '/404')

await writeFile(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${site.SITE}${r}</loc>${site.dateOf(r) ? `<lastmod>${site.dateOf(r)}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`)
await writeFile(path.join(DIST, 'robots.txt'), `# Search engines and AI assistants are welcome to read everything\nUser-agent: *\nAllow: /\n\nSitemap: ${site.SITE}/sitemap.xml\n`)
await writeFile(path.join(DIST, 'llms.txt'), site.llmsText())
await rm(TEMP, { recursive: true, force: true })
console.log(`${routes.length} pages saved as readable HTML`)
