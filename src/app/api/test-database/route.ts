import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '../../../../lib/supabase'

export async function GET(request: NextRequest) {
  try {
    // Test connection by fetching table info
    const { data: categories, error: categoriesError } = await supabase
      .from('categories')
      .select('*')
      .limit(5)

    if (categoriesError) {
      return NextResponse.json({ 
        success: false, 
        error: `Categories error: ${categoriesError.message}`,
        categories: null
      })
    }

    const { data: sounds, error: soundsError } = await supabase
      .from('sounds')
      .select('count', { count: 'exact', head: true })

    if (soundsError) {
      return NextResponse.json({ 
        success: false, 
        error: `Sounds error: ${soundsError.message}`,
        sounds: null
      })
    }

    return NextResponse.json({
      success: true,
      categories: categories || [],
      soundsCount: sounds?.[0]?.count || 0
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}