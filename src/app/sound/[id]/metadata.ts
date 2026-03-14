import { supabase } from '../../../../lib/supabase'
import { createSlug, parseSlug } from '../../../../lib/colors'

export async function generateSoundPageMetadata(idOrName: string) {
  let query = supabase
    .from('sounds')
    .select('id, name, description, created_at')

  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  
  if (uuidRegex.test(idOrName)) {
    query = query.eq('id', idOrName)
  } else {
    const decodedName = parseSlug(idOrName)
    query = query.eq('name', decodedName)
  }

  const { data: sound, error } = await query.single()

  if (error || !sound) {
    return {
      title: 'Sound Not Found - SoundBoardApps',
      alternates: {
        canonical: 'https://soundboardapps.com/sound/' + idOrName,
      }
    }
  }

  const slug = createSlug(sound.name)
  const canonicalUrl = `https://soundboardapps.com/sounds/${slug}`

  return {
    title: `${sound.name} - Meme Sound Button | SoundBoardApps`,
    description: sound.description || `Play the "${sound.name}" meme sound instantly on SoundBoardApps.`,
    alternates: {
      canonical: canonicalUrl,
    }
  }
}
