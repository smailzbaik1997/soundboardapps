import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/_next/', '/private/', '/sound/'],
    },
    sitemap: 'https://soundboardapps.com/sitemap.xml',
    host: 'https://soundboardapps.com'
  }
}