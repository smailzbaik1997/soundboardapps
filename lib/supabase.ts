import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Sound = {
  id: string
  name: string
  description?: string
  audio_url: string
  play_count: number
  created_at: string
  file_size?: number
  duration?: number
  category_id?: string
  categories?: Category
  tags?: string[]
  keywords?: string
}

export type Category = {
  id: string
  name: string
  slug: string
  description?: string
  icon?: string
  color: string
  created_at: string
  meta_title?: string
  meta_description?: string
  keywords?: string
  og_image?: string
}