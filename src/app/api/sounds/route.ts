import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '../../../../lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const category = searchParams.get('category')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    // Add cache control headers for better performance
    const headers = {
      'Cache-Control': 'public, max-age=1800, stale-while-revalidate=3600', // Cache for 30 minutes, serve stale for 1 hour
      'Content-Type': 'application/json',
    }

    let query = supabase
      .from('sounds')
      .select(`
        id,
        name,
        description,
        audio_url,
        play_count,
        created_at,
        categories (
          id,
          name,
          slug,
          color,
          icon
        )
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`)
    }

    if (category && category !== 'all') {
      // First, get the category ID from the slug
      const { data: categoryData, error: categoryError } = await supabase
        .from('categories')
        .select('id')
        .eq('slug', category)
        .single()
      
      if (categoryError) {
        console.error('Category fetch error:', categoryError)
      } else if (categoryData) {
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, description, audio_url, file_size, duration, category_id } = body

    if (!name || !audio_url) {
      return NextResponse.json(
        { error: 'Name and audio_url are required' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('sounds')
      .insert({
        name,
        description,
        audio_url,
        file_size,
        duration,
        category_id,
        play_count: 0
      })
      .select(`
        id,
        name,
        description,
        audio_url,
        play_count,
        created_at,
        categories (
          id,
          name,
          slug,
          color,
          icon
        )
      `)
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Clear cache when new sound is added
    const headers = {
      'Cache-Control': 'no-cache',
      'Content-Type': 'application/json',
    }

    return NextResponse.json(data, { status: 201, headers })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Add PATCH method for updating play count
export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { params } = context;
    const { id } = await params;
    const body = await request.json()
    const { play_count } = body

    // Validate input
    if (play_count === undefined) {
      return NextResponse.json(
        { error: 'play_count is required' },
        { status: 400 }
      )
    }

    // Update play count
    const { data, error } = await supabase
      .from('sounds')
      .update({ play_count })
      .eq('id', id)
      .select('id, play_count')
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Return updated data with cache control
    const headers = {
      'Cache-Control': 'no-cache', // Don't cache updates
      'Content-Type': 'application/json',
    }

    return NextResponse.json(data, { headers })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500, headers: { 'Cache-Control': 'no-cache' } }
    )
  }
}