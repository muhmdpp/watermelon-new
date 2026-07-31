export interface BlogPost {
  id: string
  title: string
  day: string
  monthYear: string
  weekday: string
  category: string
  image: string
  link?: string
}

export const blogPosts: BlogPost[] = [
  {
    id: '01',
    title: 'Deeksharambh 2026 - INAUGURATION',
    day: '12',
    monthYear: 'July 2026',
    weekday: 'Sunday',
    category: 'Academic',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=800&h=600'
  },
  {
    id: '02',
    title: 'Deeksharambh 2026 - A Celebration Of Culture And New Beginnings',
    day: '12',
    monthYear: 'July 2026',
    weekday: 'Sunday',
    category: 'Cultural',
    image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=800&h=600'
  },
  {
    id: '03',
    title: 'An Initiative for AI-ready Brands & Enterprise Systems',
    day: '09',
    monthYear: 'July 2026',
    weekday: 'Thursday',
    category: 'Academic',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=800&h=600'
  },
  {
    id: '04',
    title: 'HYACON 1 Recommendations Presented to Executive Board',
    day: '18',
    monthYear: 'June 2026',
    weekday: 'Thursday',
    category: 'Special Events',
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=800&h=600'
  }
]
