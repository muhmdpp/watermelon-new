import React, { createContext, useContext } from 'react'
import { PROJECTS, type Project } from '../data/projectsData'
import { blogPosts as initialBlogPosts, type BlogPost } from '../content/blogs'

export interface TestimonialItem {
  id: number
  quote: string
  subtext: string
  name: string
  role: string
  image: string
}

const initialTestimonials: TestimonialItem[] = [
  {
    id: 1,
    quote: "Working with Watermelon Branding Agency to create our language learning firm's logo was an absolute pleasure.",
    subtext: "Their deep understanding of our vision, remarkable attention to detail, and seamless collaboration made the entire process enjoyable.",
    name: "Husna Mumthas",
    role: "Founder, WonderBee Malayalam Learning",
    image: "/testimonial-1.jpg"
  },
  {
    id: 2,
    quote: "Working with Watermelon Branding Agency on FM Group of Companies' logo and brand identity was a fantastic experience.",
    subtext: "Their creativity, attention to detail, and understanding of our vision brought our brand to life beautifully and exceeded expectations.",
    name: "Fayis Faizal",
    role: "Founder & CEO, FM Group of companies",
    image: "/testimonial-3.jpg"
  },
  {
    id: 3,
    quote: "I approached Watermelon to create a logo and branding materials for my new venture, and the process was seamless.",
    subtext: "With minimal effort in describing my needs, they quickly delivered a creative idea and developed an exceptional logo for my travel company.",
    name: "Ahammad Ali",
    role: "Founder, Orama Holidays",
    image: "/testimonial-2.jpg"
  }
]

interface DataContextType {
  projects: Project[]
  testimonials: TestimonialItem[]
  blogPosts: BlogPost[]
}

const DataContext = createContext<DataContextType | undefined>(undefined)

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <DataContext.Provider
      value={{
        projects: PROJECTS,
        testimonials: initialTestimonials,
        blogPosts: initialBlogPosts,
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

export const useDataContext = () => {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error('useDataContext must be used within a DataProvider')
  }
  return context
}
