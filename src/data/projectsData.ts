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
    slug: 'orama-travel-brochure',
    id: '01',
    title: 'Travel Brochure Design',
    category: 'Brochure',
    tag: 'brochure',
    year: '2024',
    client: 'Orama Holidays',
    img: '/orama-travel-brochure.jpg',
    services: ['Brochure Design', 'Travel Editorial', 'Print Layout', 'Destination Showcase'],
    summary: 'A captivating travel brochure and catalog layout designed for Orama Holidays to showcase destination packages.',
    challenge: 'Organizing multi-day tour itineraries, destination imagery, and booking information into a cohesive, visually appealing brochure.',
    solution: 'Crafted a modern grid structure with high-contrast destination photography, clean day-by-day schedules, and elegant typography.',
    gallery: ['/orama-travel-brochure.jpg'],
    results: ['+85% Brochure Inquiries', '100% Client Satisfaction', 'Enhanced Destination Appeal'],
  },
  {
    slug: 'kerala-audit-report',
    id: '02',
    title: 'Annual Report Brochure',
    category: 'Brochure',
    tag: 'brochure',
    year: '2024',
    client: 'Kerala State Audit Dept',
    img: '/kerala-audit-report.jpg',
    services: ['Annual Report Design', 'Data Visualization', 'Editorial Layout', 'Government Publication'],
    summary: 'Official annual report brochure created for the Kerala State Audit Department with clear data hierarchy and structured layouts.',
    challenge: 'Synthesizing complex audit data, statistical tables, and government compliance documentation into an authoritative, readable print format.',
    solution: 'Developed clean information design hierarchies, bespoke charts, formal typography grids, and structured tables reflecting official credibility.',
    gallery: ['/kerala-audit-report.jpg'],
    results: ['Official Government Release', 'Clear Data Communication', 'Timely Print Production'],
  },
]


