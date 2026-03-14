import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '../../../../../lib/supabase'

// This route is optimized for fast sound fetching with aggressive caching
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category') || 'all'
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100) // Cap at 100
    const offset = parseInt(searchParams.get('offset') || '0')

    // Aggressive caching for better performance
    const headers = {
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=7200', // Cache for 1 hour, serve stale for 2 hours
      'Content-Type': 'application/json',
    }

    // Create cache key based on parameters
    const cacheKey = `sounds_${category}_${limit}_${offset}`
    
    // For category-specific requests, we can cache even longer
    if (category !== 'all') {
      headers['Cache-Control'] = 'public, max-age=7200, stale-while-revalidate=14400' // 2 hours, stale for 4 hours
    }

    let query = supabase
      .from('sounds')
      .select(`
        id,
        name,
        description,
        audio_url,
        play_count,
        created_at
      `)
      .order('play_count', { ascending: false }) // Order by popularity for better UX
      .range(offset, offset + limit - 1)

    if (category && category !== 'all') {
      // Get the category ID from the slug
      const { data: categoryData } = await supabase
        .from('categories')
        .select('id')
        .eq('slug', category)
        .single()
      
      if (categoryData) {
        query = query.eq('category_id', categoryData.id)
      }
    }

    const { data, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500, headers })
    }

    return NextResponse.json(data, { headers })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500, headers: { 'Cache-Control': 'no-cache' } }
    )
  }
}