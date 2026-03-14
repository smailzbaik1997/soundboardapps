import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '../../../../../lib/supabase'

// Define the correct type for Next.js 15
interface RouteHandlerContext {
  params: Promise<{ id: string }>
}

export async function GET(
  request: NextRequest,
  context: RouteHandlerContext
) {
  try {
    const { params } = context;
    const { id } = await params;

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

    // Check if the ID is a UUID (contains hyphens) or a name
    if (id.includes('-')) {
      // It's likely a UUID, search by ID
      query = query.eq('id', id)
    } else {
      // It's likely a name, search by name (URL-decoded)
      const decodedName = decodeURIComponent(id)
      query = query.eq('name', decodedName)
    }

    const { data: sound, error } = await query.single()

    if (error || !sound) {
      return NextResponse.json({ error: 'Sound not found' }, { status: 404 })
    }

    return NextResponse.json(sound)
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}