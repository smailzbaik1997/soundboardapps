import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '../../../../../../lib/supabase'

// Define the correct type for Next.js 15
interface RouteHandlerContext {
  params: Promise<{ slug: string }>
}

// Use the standard Next.js 15 API route signature
export async function GET(request: NextRequest, context: RouteHandlerContext) {
  try {
    const { params } = context
    const resolvedParams = await params

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    // Fetch sounds for this category in a single joined query using the slug
    let query = supabase
      .from('sounds')
      .select(
        `
        id,
        name,
        description,
        audio_url,
        play_count,
        created_at,
        category_id,
        categories!inner (
          id,
          name,
          slug,
          color,
          icon
        )
      `
      )
      .eq('categories.slug', resolvedParams.slug)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`)
    }

    const { data, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // If no sounds, still respond quickly with empty array
    return NextResponse.json(data ?? [])
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}