import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '../../../../../lib/supabase'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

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