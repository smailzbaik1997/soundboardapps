import { supabase } from '../../../lib/supabase'
import { createSlug } from '../../../lib/colors'
import { MetadataRoute } from 'next'

export const revalidate = 86400 // Revalidate every day (24 hours)

export async function GET(): Promise<Response> {
  const baseUrl = 'https://soundboardapps.com'
  
  // Fetch sounds (limit to 50,000 as per sitemap guidelines)
  const soundPages: MetadataRoute.Sitemap = []
  
  try {
    const { data: sounds, error } = await supabase
      .from('sounds')
      .select('name, created_at')

    console.log('Sitemap - Sounds query result:', { sounds, error, count: sounds?.length })

    if (!error && sounds) {
      soundPages.push(
        ...sounds.map((sound) => {
          const slug = createSlug(sound.name)
          return {
            url: `${baseUrl}/sounds/${slug}`,
            lastModified: sound.created_at
              ? new Date(sound.created_at)
              : new Date(),
            changeFrequency: 'monthly' as const,
            priority: 0.6,
          }
        })
      )
    }
  } catch (error) {
    console.error('Error fetching sounds for sitemap:', error)
  }

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${soundPages.map(page => {
    const lastMod = page.lastModified ? new Date(page.lastModified).toISOString() : new Date().toISOString()
    return `  <url>
    <loc>${page.url}</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>${page.changeFrequency}</changefreq>
    <priority>${page.priority}</priority>
  </url>`
  }).join('\n')}
</urlset>`

  return new Response(sitemap, {
    headers: {
      'Content-Type': 'application/xml',
    },
  })
}
