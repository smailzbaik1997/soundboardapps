import { supabase } from '../../../../lib/supabase'
import { createSlug, parseSlug } from '../../../../lib/colors'

export async function generateSoundMetadata(idOrName: string) {
  // Try to look up the sound either by ID or by name
  let query = supabase
    .from('sounds')
    .select(
      `
      id,
      name,
      description,
      audio_url,
      created_at,
      tags,
      keywords,
      categories (
        slug,
        name
      )
    `
    )

  // If it looks like a UUID, search by ID, otherwise by name
  // Note: Uuid format check regex to differentiate between hyphenated name and uuid
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  
  if (uuidRegex.test(idOrName)) {
    query = query.eq('id', idOrName)
  } else {
    // Note: decode using parseSlug in case it's a hyphenated slug
    const decodedName = parseSlug(idOrName)
    query = query.eq('name', decodedName)
  }

  const { data: sound, error } = await query.single()

  if (error || !sound) {
    return {
      title: 'Sound Not Found - SoundBoardApps',
      description: 'The requested sound could not be found.',
    }
  }

  const baseTitle = `${sound.name} - Meme Sound Button | SoundBoardApps`
  const baseDescription =
    sound.description ||
    `Play the "${sound.name}" meme sound instantly on SoundBoardApps. Free, unblocked sound button for your streams, calls, and servers.`

  const slug = createSlug(sound.name)
  const url = `https://soundboardapps.com/sounds/${slug}`

  // Supabase types can be tricky with single(), categories may come back as an array or object
  // depending on the relationship, though it's typically an object for a many-to-one
  const categoryData = sound.categories as any
  const categoryName = categoryData?.name || (Array.isArray(categoryData) && categoryData.length > 0 ? categoryData[0].name : '')

  // Build keywords from various sources
  const soundNameKeywords = `${sound.name} sound, ${sound.name} meme, ${sound.name} audio, ${sound.name} mp3`
  const categoryKeyword = categoryName ? `${categoryName.toLowerCase()} sounds, ${categoryName.toLowerCase()} meme` : ''
  const dbKeywords = sound.keywords || ''
  const dbTags = sound.tags ? sound.tags.join(', ') : ''
  
  const allKeywords = [
    soundNameKeywords,
    categoryKeyword,
    dbKeywords,
    dbTags,
    'instant sound button',
    'meme soundboard',
    'free sound button',
    'sound effects'
  ].filter(Boolean).join(', ')

  // Build structured data for AudioObject
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "AudioObject",
    "name": sound.name,
    "description": baseDescription,
    "url": sound.audio_url,
    "dateCreated": sound.created_at,
    "keywords": allKeywords,
    "author": {
      "@type": "Organization",
      "name": "SoundBoardApps",
      "url": "https://soundboardapps.com"
    },
    "category": categoryName || "Sound Effects"
  }

  return {
    title: baseTitle,
    description: baseDescription,
    keywords: allKeywords,
    openGraph: {
      title: baseTitle,
      description: baseDescription,
      type: 'website',
      url,
      siteName: 'SoundBoardApps',
      images: [
        {
          url: '/og-image.jpg',
          width: 1200,
          height: 630,
          alt: `${sound.name} - Meme Sound Button on SoundBoardApps`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: baseTitle,
      description: baseDescription,
      images: ['/og-image.jpg'],
    },
    alternates: {
      canonical: url,
    },
    other: {
      'schema:audio': JSON.stringify(structuredData),
    },
  }
}

