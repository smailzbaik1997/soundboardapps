import { MetadataRoute } from 'next'
import { supabase } from '../../lib/supabase'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://soundboardapps.com'
  
  // Static pages
  const staticPages = [
    '',
    '/how-it-works',
    '/terms',
    '/privacy',
    '/contact',
    '/soundboard',
    '/test-supabase'
  ].map(page => ({
    url: `${baseUrl}${page}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: page === '' ? 1 : 0.8
  }))

  // Fetch categories
  const { data: categories } = await supabase
    .from('categories')
    .select('slug, updated_at')

  const categoryPages = categories?.map(category => ({
    url: `${baseUrl}/category/${category.slug}`,
    lastModified: category.updated_at ? new Date(category.updated_at) : new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.7
  })) || []

  // Fetch sounds
  const { data: sounds } = await supabase
    .from('sounds')
    .select('id, name, updated_at')

  const soundPages = sounds?.map(sound => {
    // Use the sound name for the URL instead of ID
    const encodedName = encodeURIComponent(sound.name);
    return {
      url: `${baseUrl}/sound/${encodedName}`,
      lastModified: sound.updated_at ? new Date(sound.updated_at) : new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.5
    }
  }) || []

  return [
    ...staticPages,
    ...categoryPages,
    ...soundPages
  ]
}