import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '../../../../../../lib/supabase'

// Define the correct type for Next.js 15
interface RouteHandlerContext {
  params: Promise<{ slug: string }>
}

// Use the standard Next.js 15 API route signature
export async function GET(request: NextRequest, context: RouteHandlerContext) {
  try {
    // Await the params as required in Next.js 15
    const { params } = context;
    const resolvedParams = await params;
    
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    // First, get the category by slug
    const { data: category, error: categoryError } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', resolvedParams.slug)
      .single()

    if (categoryError || !category) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    }

    // Then fetch sounds for this category
    let query = supabase
      .from('sounds')
      .select(`
        *,
        categories (
          id,
          name,
          slug,
          color,
          icon
        )
      `)
      .eq('category_id', category.id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`)
    }

    const { data, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}