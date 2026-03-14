import { supabase } from '../../../../lib/supabase'

export async function generateCategoryMetadata(slug: string) {
  const { data: category, error } = await supabase
    .from('categories')
    .select('name, description, slug, meta_title, meta_description, keywords, og_image')
    .eq('slug', slug)
    .single()

  if (error || !category) {
    return {
      title: 'Category Not Found - SoundBoardApps',
      description: 'The requested category could not be found.',
    }
  }

  const getDefaultSEO = () => {
    const baseTitle = `${category.name} Soundboard - Instant Sound Buttons`
    const baseDescription = `The best ${category.name.toLowerCase()} soundboard with instant sound buttons. Play funny sounds, viral memes, and sound effects instantly. Free, unblocked sound board with 400+ sound buttons.`
    
    switch (category.slug) {
      case 'memes':
        return {
          title: 'Meme Soundboard - 1000+ Instant Sound Buttons & Funny Sounds',
          description: 'The ultimate meme soundboard with 1000+ instant sound buttons! Play viral memes, sound effects, and instant buttons. Free, unblocked sound board with 400+ sound buttons and growing!'
        }
      case 'games':
        return {
          title: 'Gaming Soundboard - Instant Sound Buttons for Gamers',
          description: 'The best gaming soundboard with instant sound buttons for gamers. Play funny sounds, game quotes, and sound effects instantly. Free, unblocked sound board with 400+ sound buttons.'
        }
      case 'anime-manga':
        return {
          title: 'Anime Soundboard - Instant Sound Buttons & Voice Lines',
          description: 'The ultimate anime soundboard with instant sound buttons and voice lines. Play funny sounds, character quotes, and sound effects instantly. Free, unblocked sound board with 400+ sound buttons.'
        }
      case 'sound-effects':
        return {
          title: 'Sound Effects Library - Instant Sound Buttons',
          description: 'The best sound effects library with instant sound buttons. Play funny sounds, movie quotes, and sound effects instantly. Free, unblocked sound board with 400+ sound buttons.'
        }
      case 'viral':
        return {
          title: 'Viral Soundboard - Instant Sound Buttons & Trends',
          description: 'The ultimate viral soundboard with instant sound buttons and trending sounds. Play funny sounds, TikTok trends, and sound effects instantly. Free, unblocked sound board with 400+ sound buttons.'
        }
      default:
        return {
          title: baseTitle,
          description: baseDescription
        }
    }
  }

  const defaultSEO = getDefaultSEO()
  
  const title = category.meta_title || defaultSEO.title
  const description = category.meta_description || defaultSEO.description
  const keywords = category.keywords || `${category.name} soundboard, ${category.name} sounds, instant sound buttons, ${category.name} sound effects, funny ${category.name} sounds, unblocked ${category.name} sounds, 400+ ${category.name} sounds`
  const ogImage = category.og_image || '/og-image.jpg'
  const url = `https://soundboardapps.com/category/${category.slug}`

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": title,
    "description": description,
    "url": url,
    "publisher": {
      "@type": "Organization",
      "name": "SoundBoardApps",
      "url": "https://soundboardapps.com"
    },
    "mainEntity": {
      "@type": "ItemList",
      "name": `${category.name} Sounds`,
      "description": description
    }
  }

  return {
    title,
    description,
    keywords,
    openGraph: {
      title,
      description,
      type: 'website',
      url,
      siteName: 'SoundBoardApps',
      images: [{
        url: ogImage,
        width: 1200,
        height: 630,
        alt: `SoundBoardApps - ${category.name} Soundboard with Instant Sound Buttons`
      }]
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage]
    },
    alternates: {
      canonical: url,
    },
    other: {
      'schema:collection': JSON.stringify(structuredData),
    },
  }
}
