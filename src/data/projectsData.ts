export interface Project {
  slug: string
  id: string
  title: string
  category: string
  tag: 'branding' | 'brochure' | 'logo'
  year: string
  client: string
  img: string
  services: string[]
  summary: string
  challenge: string
  solution: string
  gallery: string[]
  results: string[]
}

export const CATEGORIES = [
  { label: 'All Projects', value: 'all' },
  { label: 'Branding', value: 'branding' },
  { label: 'Brochure', value: 'brochure' },
  { label: 'Logo', value: 'logo' },
] as const

export const PROJECTS: Project[] = [
  {
    slug: 'fresh-republic',
    id: '01',
    title: 'Fresh Republic',
    category: 'Branding',
    tag: 'branding',
    year: '2024',
    client: 'Fresh Republic Co.',
    img: '/work-1.png',
    services: ['Brand Strategy', 'Visual Identity', 'Packaging Design', 'Brand Guidelines'],
    summary: 'A vibrant organic brand identity system designed to communicate natural purity and modern health aesthetics across print and digital.',
    challenge: 'Fresh Republic needed a unified identity that set them apart in a crowded organic wellness market dominated by generic green branding.',
    solution: 'We established a distinct color language, custom typography, and tactile packaging materials that drove 40% higher retail shelf recognition.',
    gallery: ['/work-1.png', '/work-2.png', '/office.png'],
    results: ['+140% Online Sales', '40% Shelf Recognition', '12 Retail Partners'],
  },
  {
    slug: 'kova-fitness',
    id: '02',
    title: 'Kova Performance',
    category: 'Branding',
    tag: 'branding',
    year: '2024',
    client: 'Kova Performance Labs',
    img: '/work-2.png',
    services: ['Brand Architecture', 'Motion System', 'App Interface', 'Merchandise'],
    summary: 'High-performance brand identity and dynamic digital experience for an elite athletic recovery and fitness network.',
    challenge: 'Creating an intense yet sophisticated visual language suitable for elite athletes and premium commercial gym spaces.',
    solution: 'Designed a bold monochrome design language paired with electric accent colors, custom iconography, and high-impact physical apparel.',
    gallery: ['/work-2.png', '/work-3.png', '/work-6.png'],
    results: ['25k Active Members', '3 New Flagship Hubs', '2.5x Mobile Engagement'],
  },
  {
    slug: 'noor-tech-logo',
    id: '03',
    title: 'Noor Tech Mark',
    category: 'Logo',
    tag: 'logo',
    year: '2023',
    client: 'Noor Technologies',
    img: '/work-4.png',
    services: ['Logo Design', 'Iconography', 'Vector Systems', 'Brand Symbol'],
    summary: 'Geometric logo mark and minimal vector brand system created for a next-generation AI enterprise startup.',
    challenge: 'Synthesizing complex machine intelligence concepts into a clean, memorable, scalable vector symbol.',
    solution: 'We developed an elegant geometric logo mark featuring light rays and precision angles, crafted to work seamlessly from favicon size to billboard scale.',
    gallery: ['/work-4.png', '/work-1.png', '/work-5.png'],
    results: ['Series-A Funded', 'Global Patent Registered', '500k+ App Installs'],
  },
  {
    slug: 'bloom-brochure',
    id: '04',
    title: 'Bloom Cosmetics Catalog',
    category: 'Brochure',
    tag: 'brochure',
    year: '2024',
    client: 'Bloom Cosmetics Ltd.',
    img: '/work-5.png',
    services: ['Brochure Design', 'Print Editorial', 'Paper Craft', 'Art Direction'],
    summary: 'Luxury tactile print brochure and product catalog crafted for international fashion & beauty showcases.',
    challenge: 'Designing a tactile print catalog that captures the delicate textures, fragrances, and luxury aesthetic of Bloom skincare line.',
    solution: 'Utilized foil stamping, soft-touch matte papers, exposed thread binding, and minimalist typography to deliver an unforgettable unboxing experience.',
    gallery: ['/work-5.png', '/work-3.png', '/work-2.png'],
    results: ['Distribution in 14 Countries', 'Best Print Design Award', '100% Client Satisfaction'],
  },
  {
    slug: 'arko-hotels',
    id: '05',
    title: 'Arko Luxury Hotels',
    category: 'Branding',
    tag: 'branding',
    year: '2023',
    client: 'Arko Hospitality Group',
    img: '/work-3.png',
    services: ['Hospitality Branding', 'Wayfinding', 'Print Collateral', 'Digital UX'],
    summary: 'Refined brand identity and environmental graphic design for a boutique luxury resort chain in Bali and Dubai.',
    challenge: 'Blending regional cultural heritage with modern minimalist luxury to create a warm, memorable guest experience.',
    solution: 'Crafted custom brass insignias, organic linen collateral, bespoke stationery, and an intuitive guest booking platform.',
    gallery: ['/work-3.png', '/work-6.png', '/office.png'],
    results: ['98% Hotel Occupancy', '5-Star Rating Average', 'Featured in Vogue Living'],
  },
  {
    slug: 'vega-architectural-folio',
    id: '06',
    title: 'Vega Architectural Folio',
    category: 'Brochure',
    tag: 'brochure',
    year: '2023',
    client: 'Vega Studio Paris',
    img: '/work-6.png',
    services: ['Editorial Brochure', 'Grid Systems', 'Print Production', 'Photography Curation'],
    summary: 'Large-format architectural monograph and hardcover project portfolio for high-end residential architects.',
    challenge: 'Displaying ultra-detailed architectural renders and blueprints in a sleek, museum-quality printed book format.',
    solution: 'Created an oversized lay-flat hardcover book with custom Swiss binding, architectural grid layouts, and metallic silver ink accents.',
    gallery: ['/work-6.png', '/work-4.png', '/work-1.png'],
    results: ['$12M Contract Secured', 'ArchDaily Featured', 'Exhibited in Milan Design Week'],
  },
  {
    slug: 'apex-capital-logo',
    id: '07',
    title: 'Apex Capital Monogram',
    category: 'Logo',
    tag: 'logo',
    year: '2024',
    client: 'Apex Capital Partners',
    img: '/work-1.png',
    services: ['Logo Symbol', 'Monogram', 'Brand Guidelines', 'Vector Asset Library'],
    summary: 'Timeless monogram logo design and corporate symbol for a global venture capital firm.',
    challenge: 'Reflecting stability, upward growth, and trust without resorting to cliché financial arrows or bar charts.',
    solution: 'Designed an interlocking monogram symbol representing precision and partnership, built on a golden ratio construction grid.',
    gallery: ['/work-1.png', '/work-5.png', '/work-3.png'],
    results: ['Managing $200M AUM', 'Global Brand Recognition', '100% Positive Client Review'],
  },
  {
    slug: 'aura-design-brochure',
    id: '08',
    title: 'Aura Interiors Lookbook',
    category: 'Brochure',
    tag: 'brochure',
    year: '2024',
    client: 'Aura Home Design',
    img: '/work-3.png',
    services: ['Brochure Design', 'Catalog Layout', 'Product Photography', 'Print Packaging'],
    summary: 'Seasonal interior decor brochure showcasing sustainable furniture collections and lighting systems.',
    challenge: 'Presenting over 80 furniture pieces in a clean, uncluttered layout that inspires interior designers and homeowners.',
    solution: 'Organized content into clean 12-column grid spreads with high-contrast typography, moodboard photography, and embedded QR codes.',
    gallery: ['/work-3.png', '/work-2.png', '/office.png'],
    results: ['3.4x Catalog Orders', 'Design Annual Gold Medal', 'Used by 1,200 Interior Designers'],
  },
]
