// Color utilities for sound buttons
export const soundColors = [
  { bg: 'bg-red-500', hover: 'hover:bg-red-600', ring: 'ring-red-300' },
  { bg: 'bg-blue-500', hover: 'hover:bg-blue-600', ring: 'ring-blue-300' },
  { bg: 'bg-green-500', hover: 'hover:bg-green-600', ring: 'ring-green-300' },
  { bg: 'bg-yellow-500', hover: 'hover:bg-yellow-600', ring: 'ring-yellow-300' },
  { bg: 'bg-purple-500', hover: 'hover:bg-purple-600', ring: 'ring-purple-300' },
  { bg: 'bg-pink-500', hover: 'hover:bg-pink-600', ring: 'ring-pink-300' },
  { bg: 'bg-indigo-500', hover: 'hover:bg-indigo-600', ring: 'ring-indigo-300' },
  { bg: 'bg-orange-500', hover: 'hover:bg-orange-600', ring: 'ring-orange-300' },
  { bg: 'bg-teal-500', hover: 'hover:bg-teal-600', ring: 'ring-teal-300' },
  { bg: 'bg-cyan-500', hover: 'hover:bg-cyan-600', ring: 'ring-cyan-300' },
  { bg: 'bg-lime-500', hover: 'hover:bg-lime-600', ring: 'ring-lime-300' },
  { bg: 'bg-emerald-500', hover: 'hover:bg-emerald-600', ring: 'ring-emerald-300' },
  { bg: 'bg-rose-500', hover: 'hover:bg-rose-600', ring: 'ring-rose-300' },
  { bg: 'bg-violet-500', hover: 'hover:bg-violet-600', ring: 'ring-violet-300' },
  { bg: 'bg-amber-500', hover: 'hover:bg-amber-600', ring: 'ring-amber-300' },
  { bg: 'bg-sky-500', hover: 'hover:bg-sky-600', ring: 'ring-sky-300' },
]

// Generate a consistent color for a sound based on its ID
export function getSoundColor(soundId: string) {
  // Create a simple hash from the sound ID
  let hash = 0
  for (let i = 0; i < soundId.length; i++) {
    const char = soundId.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  
  // Use absolute value to ensure positive index
  const index = Math.abs(hash) % soundColors.length
  return soundColors[index]
}

// Helper to create a clean, readable slug from a sound name (e.g. "Oh right" -> "Oh-right")
export function createSlug(name: string): string {
  if (!name) return ''
  // Replace spaces with hyphens, but keep special characters encoded if needed
  // We're mostly just replacing spaces with hyphens for readability as requested
  return encodeURIComponent(name.replace(/ /g, '-'))
}

// Helper to reverse the slug back to a potential name (e.g. "Oh-right" -> "Oh right")
export function parseSlug(slug: string): string {
  if (!slug) return ''
  return decodeURIComponent(slug).replace(/-/g, ' ')
}

// Generate iframe embed code
export function generateEmbedCode(soundId: string, soundName: string, baseUrl: string) {
  // Use sound name for URL instead of ID
  const slug = createSlug(soundName);
  // Always use the new domain for embed codes
  const embedUrl = `https://soundboardapps.com/embed/${slug}`
  return `<iframe src="${embedUrl}" width="300" height="150" frameborder="0" title="${soundName} - SoundBoardApps"></iframe>`
}

// Generate shareable link using sound name instead of ID
export function generateShareLink(soundId: string, soundName: string, baseUrl: string) {
  // Use sound name for URL instead of ID
  const slug = createSlug(soundName);
  // Always use the new domain for share links and use the /sounds/ route
  return `https://soundboardapps.com/sounds/${slug}`
}

// Open audio URL directly in a new tab for download/playback
export function openSoundUrl(audioUrl: string) {
  try {
    // Validate URL
    if (!audioUrl) {
      throw new Error('Invalid audio URL')
    }
    
    // Open URL in new tab
    window.open(audioUrl, '_blank')
  } catch (error) {
    console.error('Failed to open URL:', error)
    throw new Error(`Failed to open audio file: ${(error as Error).message}`)
  }
}