import { generateSoundPageMetadata } from './metadata'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return generateSoundPageMetadata(id)
}
