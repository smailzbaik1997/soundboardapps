import { generateCategoryMetadata } from './metadata'

export const runtime = "edge";

// Export metadata function for Next.js
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return generateCategoryMetadata(slug)
}