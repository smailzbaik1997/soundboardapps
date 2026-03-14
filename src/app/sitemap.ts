import { MetadataRoute } from 'next'
import { supabase } from '../../lib/supabase'
import { createSlug } from '../../lib/colors'

export const revalidate = 86400 // Revalidate every day (24 hours)

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://soundboardapps.com'
  
  // Static pages
  const staticPages = [
    '',
    '/how-it-works',
    '/terms',
    '/privacy',
    '/contact',
    '/soundboard'
  ].map(page => ({
    url: `${baseUrl}${page}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: page === '' ? 1 : 0.8
  }))

  // Fetch categories
  const categoryPages = []
  try {
    const { data: categories, error } = await supabase
      .from('categories')
      .select('slug, created_at')

    if (!error && categories) {
      categoryPages.push(...categories.map(category => ({
        url: `${baseUrl}/category/${category.slug}`,
        lastModified: category.created_at ? new Date(category.created_at) : new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.7
      })))
    }
  } catch (error) {
    console.error('Error fetching categories for sitemap:', error)
  }

  // Fetch sounds
  const soundPages = []
  try {
    const { data: sounds, error } = await supabase
      .from('sounds')
      .select('name, created_at')

    if (!error && sounds) {
      soundPages.push(
        ...sounds.map((sound) => {
          // Use the sound name for the URL instead of ID and point to /sounds/
          const slug = createSlug(sound.name)
          return {
            url: `${baseUrl}/sounds/${slug}`,
            lastModified: sound.created_at
              ? new Date(sound.created_at)
              : new Date(),
            changeFrequency: 'monthly' as const,
            priority: 0.5,
          }
        })
      )
    }
  } catch (error) {
    console.error('Error fetching sounds for sitemap:', error)
  }

  return [
    ...staticPages,
    ...categoryPages,
    ...soundPages
  ]
}