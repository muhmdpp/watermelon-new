import { PROJECTS } from './data/projectsData'
import { SERVICES, everyService, findService, WHATSAPP_NUMBER } from './data/servicesData'
import { ADDRESS, AREAS, findArea } from './data/areasData'
import { blogPosts } from './content/blogs'

export const SITE = 'https://www.watermelonbranding.in'
const NAME = 'Watermelon Branding'
const ORG_ID = `${SITE}/#organization`

export interface Seo {
  title: string
  description: string
  path: string
  image: string
  type: 'website' | 'article'
  jsonLd: object[]
  noindex?: boolean
}

const url = (path: string) => (path === '/' ? `${SITE}/` : SITE + path)

/** Some articles use a picture from another site */
const full = (src: string) => (src.startsWith('http') ? src : SITE + src)

const short = (text: string, max = 158) =>
  text.length <= max ? text : `${text.slice(0, text.lastIndexOf(' ', max - 1)).replace(/[\s,.;:—-]+$/, '')}…`

/** Google cuts titles off at about 60 characters, so long ones get the short brand name */
const titled = (text: string) => `${text} | ${text.length > 45 ? 'Watermelon' : NAME}`

const organization = {
  '@type': ['Organization', 'ProfessionalService'],
  '@id': ORG_ID,
  name: NAME,
  url: `${SITE}/`,
  logo: `${SITE}/logo-full-dark.png`,
  image: `${SITE}/og.png`,
  slogan: 'Fresh to the core.',
  description: 'Watermelon Branding is a branding and design agency offering brand strategy, logo and identity design, print and editorial design, websites, digital marketing and design systems.',
  foundingDate: '2020',
  email: 'hello@watermelonbranding.in',
  telephone: `+${WHATSAPP_NUMBER}`,
  address: {
    '@type': 'PostalAddress',
    addressLocality: `${ADDRESS.locality}, ${ADDRESS.district}`,
    addressRegion: ADDRESS.region,
    postalCode: ADDRESS.postcode,
    addressCountry: 'IN',
  },
  areaServed: ['India', 'United Arab Emirates', 'Qatar', 'Malaysia', 'China'].map((name) => ({ '@type': 'Country', name })),
  knowsAbout: SERVICES.flatMap((s) => s.items.map((i) => i.name)),
  sameAs: [
    'https://www.instagram.com/watermelonbranding.in',
    'https://www.behance.net/watermelonbranding',
    'https://www.linkedin.com/company/90711949/',
  ],
}

const trail = (...steps: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'] as [string, string], ...steps].map(([name, path], i) => ({
    '@type': 'ListItem', position: i + 1, name, item: url(path),
  })),
})

const faqPage = (faqs: { question: string; answer: string }[]) => ({
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer },
  })),
})

const page = (path: string, title: string, description: string, jsonLd: object[] = [], more: Partial<Seo> = {}): Seo => ({
  path, title, description, image: '/og.png', type: 'website', jsonLd: [organization, ...jsonLd], ...more,
})

/** Search title, description and structured data for a page */
export function seoFor(pathname: string): Seo {
  const path = pathname.replace(/\/+$/, '') || '/'
  const [, section, slug] = path.split('/')

  if (path === '/') {
    return page('/', `${NAME} | Branding & Logo Design Agency in Kerala`,
      'Branding agency in Kerala, India for logo design, brand identity, brochures, websites and marketing, with clients in the UAE, Qatar and Malaysia.',
      [{ '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: NAME, publisher: { '@id': ORG_ID } }])
  }

  if (path === '/services') {
    return page(path, `Branding, Design, Web & Marketing Services | ${NAME}`,
      'Brand strategy, logo and identity design, print and editorial design, web design and development, digital marketing and design systems from one team.',
      [trail(['Services', path]), {
        '@type': 'ItemList',
        itemListElement: SERVICES.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.title, url: url(`/services/${s.slug}`) })),
      }])
  }

  const service = section === 'services' && findService(slug)
  if (service) {
    return page(path, service.metaTitle, service.metaDescription, [
      trail(['Services', '/services'], [service.title, path]),
      {
        '@type': 'Service',
        '@id': `${url(path)}#service`,
        name: service.title,
        serviceType: service.title,
        url: url(path),
        description: service.metaDescription,
        provider: { '@id': ORG_ID },
        areaServed: organization.areaServed,
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: `${service.title} services`,
          itemListElement: everyService(service).map((i) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: i.name, description: i.text, url: `${url(path)}#${i.id}` },
          })),
        },
      },
      faqPage(service.faqs),
    ])
  }

  const area = !slug && findArea(section)
  if (area) {
    return page(path, area.metaTitle, area.metaDescription, [
      trail([area.title, path]),
      {
        '@type': 'Service', '@id': `${url(path)}#service`, name: area.title, serviceType: 'Branding and logo design',
        url: url(path), description: area.metaDescription, provider: { '@id': ORG_ID },
        areaServed: area.places.map((name) => ({ '@type': 'Place', name })),
      },
      faqPage(area.faqs),
    ])
  }

  if (path === '/portfolio') {
    return page(path, `Branding, Logo & Brochure Design Portfolio | ${NAME}`,
      'Logos, brand identities, brochures, annual reports and applications by Watermelon Branding for clients in India, the UAE, Qatar and Malaysia.',
      [trail(['Portfolio', path])])
  }

  const project = section === 'portfolio' && PROJECTS.find((p) => p.slug === slug)
  if (project) {
    return page(path, titled(project.title), short(project.summary), [
      trail(['Portfolio', '/portfolio'], [project.title, path]),
      {
        '@type': 'CreativeWork', name: project.title, url: url(path), description: project.summary,
        image: SITE + project.img, creator: { '@id': ORG_ID }, keywords: project.services.join(', '),
      },
    ], { image: project.img, type: 'article' })
  }

  if (path === '/journal') {
    return page(path, `Branding & Design Journal | ${NAME}`,
      'Guides on branding, logo design, print, bilingual identity and web design from the team at Watermelon Branding.',
      [trail(['Journal', path])])
  }

  const post = section === 'journal' && blogPosts.find((p) => p.slug === slug)
  if (post) {
    const date = new Date(`${post.day} ${post.monthYear} UTC`)
    return page(path, titled(post.searchTitle ?? post.title), short(post.metaDescription), [
      trail(['Journal', '/journal'], [post.title, path]),
      {
        '@type': 'BlogPosting', headline: post.title, description: post.metaDescription, url: url(path),
        image: full(post.image), author: { '@id': ORG_ID }, publisher: { '@id': ORG_ID },
        ...(Number.isNaN(date.getTime()) ? {} : { datePublished: date.toISOString().slice(0, 10), dateModified: date.toISOString().slice(0, 10) }),
      },
      ...(post.faqs.length ? [faqPage(post.faqs)] : []),
    ], { image: post.image, type: 'article' })
  }

  if (path === '/privacy') {
    return page(path, titled('Privacy Policy'), 'What the Watermelon Branding website collects when you visit or write to us, how it is used, and how to turn it off.', [trail(['Privacy Policy', path])])
  }

  return page(path, `Page not found | ${NAME}`, 'This page does not exist.', [], { noindex: true })
}

/** When an article came out, for the sitemap */
export const dateOf = (path: string) => {
  const post = blogPosts.find((p) => path === `/journal/${p.slug}`)
  return post && new Date(`${post.day} ${post.monthYear} UTC`).toISOString().slice(0, 10)
}

/** Every page that should be saved as readable HTML and listed in the sitemap */
export const allPaths = () => [
  '/', '/services', ...SERVICES.map((s) => `/services/${s.slug}`),
  ...AREAS.map((a) => `/${a.slug}`),
  '/portfolio', ...PROJECTS.map((p) => `/portfolio/${p.slug}`),
  '/journal', ...blogPosts.map((p) => `/journal/${p.slug}`),
  '/privacy',
]

/** The tags as data, so the browser and the build write exactly the same ones */
export function headTags(seo: Seo): { tag: 'meta' | 'link'; attrs: Record<string, string> }[] {
  const meta = (key: 'name' | 'property', id: string, content: string) => ({ tag: 'meta' as const, attrs: { [key]: id, content } })
  return [
    meta('name', 'description', seo.description),
    ...(seo.noindex ? [meta('name', 'robots', 'noindex')] : [{ tag: 'link' as const, attrs: { rel: 'canonical', href: url(seo.path) } }]),
    meta('property', 'og:type', seo.type),
    meta('property', 'og:site_name', NAME),
    meta('property', 'og:title', seo.title),
    meta('property', 'og:description', seo.description),
    meta('property', 'og:url', url(seo.path)),
    meta('property', 'og:image', full(seo.image)),
    meta('name', 'twitter:card', 'summary_large_image'),
  ]
}

export const jsonLdText = (seo: Seo) =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': seo.jsonLd }).replace(/</g, '\\u003c')

/** A plain summary of the business for AI assistants, served at /llms.txt */
export const llmsText = () => [
  `# ${NAME}`, '', `> ${organization.description} Founded in 2020 and based in ${ADDRESS.locality}, ${ADDRESS.district}, ${ADDRESS.region}, India. Clients in India, the UAE, Qatar, Malaysia and China.`, '',
  `Contact: ${organization.email}, WhatsApp ${organization.telephone}`, '',
  '## Services', '',
  ...SERVICES.flatMap((s) => [
    `- [${s.title}](${url(`/services/${s.slug}`)}): ${everyService(s).map((i) => i.name).join(', ')}`,
  ]), '',
  '## Where we work', '', ...AREAS.map((a) => `- [${a.title}](${url(`/${a.slug}`)}): ${a.tagline}`), '',
  '## Selected work', '', ...PROJECTS.map((p) => `- [${p.client}](${url(`/portfolio/${p.slug}`)}): ${p.services.join(', ')}`), '',
  '## Journal', '', ...blogPosts.map((p) => `- [${p.title}](${url(`/journal/${p.slug}`)})`), '',
].join('\n')
