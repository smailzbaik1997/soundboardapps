import { generateCategoryMetadata } from './metadata'

// Export metadata function for Next.js
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return generateCategoryMetadata(slug)
}