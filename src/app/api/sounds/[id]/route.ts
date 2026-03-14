import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '../../../../../lib/supabase'

// Define the correct type for Next.js 15
interface RouteHandlerContext {
  params: Promise<{ id: string }>
}

export async function PATCH(
  request: NextRequest,
  context: RouteHandlerContext
) {
  try {
    const { params } = context;
    const { id } = await params;

    // First get current play count
    const { data: currentData } = await supabase
      .from('sounds')
      .select('play_count')
      .eq('id', id)
      .single()

    const newPlayCount = (currentData?.play_count || 0) + 1

    // Update with new play count
    const { data, error } = await supabase
      .from('sounds')
      .update({ play_count: newPlayCount })
      .eq('id', id)
      .select()
      .single()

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

export async function DELETE(
  request: NextRequest,
  context: RouteHandlerContext
) {
  try {
    const { params } = context;
    const { id } = await params;

    const { error } = await supabase
      .from('sounds')
      .delete()
      .eq('id', id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}