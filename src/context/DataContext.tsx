import React, { createContext, useContext, useState, useEffect } from 'react'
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
    image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=600&h=800"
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
  // Project Actions
  addProject: (project: Project) => void
  updateProject: (project: Project) => void
  deleteProject: (slug: string) => void
  // Testimonial Actions
  addTestimonial: (item: Omit<TestimonialItem, 'id'>) => void
  updateTestimonial: (item: TestimonialItem) => void
  deleteTestimonial: (id: number) => void
  // Blog Actions
  addBlogPost: (post: Omit<BlogPost, 'id'>) => void
  updateBlogPost: (post: BlogPost) => void
  deleteBlogPost: (id: string) => void
  // Reset Data
  resetToDefaults: () => void
}

const DataContext = createContext<DataContextType | undefined>(undefined)

const STORAGE_KEYS = {
  PROJECTS: 'wm_projects_data',
  TESTIMONIALS: 'wm_testimonials_data',
  BLOGS: 'wm_blogs_data',
}

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PROJECTS)
    return saved ? JSON.parse(saved) : PROJECTS
  })

  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TESTIMONIALS)
    return saved ? JSON.parse(saved) : initialTestimonials
  })

  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BLOGS)
    return saved ? JSON.parse(saved) : initialBlogPosts
  })

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects))
  }, [projects])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TESTIMONIALS, JSON.stringify(testimonials))
  }, [testimonials])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BLOGS, JSON.stringify(blogPosts))
  }, [blogPosts])

  // Project Actions
  const addProject = (project: Project) => {
    setProjects(prev => [project, ...prev])
  }

  const updateProject = (updated: Project) => {
    setProjects(prev => prev.map(p => p.slug === updated.slug ? updated : p))
  }

  const deleteProject = (slug: string) => {
    setProjects(prev => prev.filter(p => p.slug !== slug))
  }

  // Testimonial Actions
  const addTestimonial = (item: Omit<TestimonialItem, 'id'>) => {
    const newId = testimonials.length > 0 ? Math.max(...testimonials.map(t => t.id)) + 1 : 1
    setTestimonials(prev => [...prev, { ...item, id: newId }])
  }

  const updateTestimonial = (updated: TestimonialItem) => {
    setTestimonials(prev => prev.map(t => t.id === updated.id ? updated : t))
  }

  const deleteTestimonial = (id: number) => {
    setTestimonials(prev => prev.filter(t => t.id !== id))
  }

  // Blog Actions
  const addBlogPost = (post: Omit<BlogPost, 'id'>) => {
    const newId = String(blogPosts.length + 1).padStart(2, '0')
    setBlogPosts(prev => [{ ...post, id: newId }, ...prev])
  }

  const updateBlogPost = (updated: BlogPost) => {
    setBlogPosts(prev => prev.map(b => b.id === updated.id ? updated : b))
  }

  const deleteBlogPost = (id: string) => {
    setBlogPosts(prev => prev.filter(b => b.id !== id))
  }

  const resetToDefaults = () => {
    localStorage.removeItem(STORAGE_KEYS.PROJECTS)
    localStorage.removeItem(STORAGE_KEYS.TESTIMONIALS)
    localStorage.removeItem(STORAGE_KEYS.BLOGS)
    setProjects(PROJECTS)
    setTestimonials(initialTestimonials)
    setBlogPosts(initialBlogPosts)
  }

  return (
    <DataContext.Provider
      value={{
        projects,
        testimonials,
        blogPosts,
        addProject,
        updateProject,
        deleteProject,
        addTestimonial,
        updateTestimonial,
        deleteTestimonial,
        addBlogPost,
        updateBlogPost,
        deleteBlogPost,
        resetToDefaults,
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
