'use client'

export const runtime = "edge";

import { useState, useEffect } from 'react'
import { supabase } from '../../../lib/supabase'

export default function TestSupabasePage() {
  const [sounds, setSounds] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        
        // Test fetching categories
        const { data: categoriesData, error: categoriesError } = await supabase
          .from('categories')
          .select('*')
          .order('name', { ascending: true })

        if (categoriesError) {
          throw new Error(`Categories error: ${categoriesError.message}`)
        }

        setCategories(categoriesData || [])
        
        // Test fetching sounds
        const { data: soundsData, error: soundsError } = await supabase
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
          .order('created_at', { ascending: false })
          .limit(10)

        if (soundsError) {
          throw new Error(`Sounds error: ${soundsError.message}`)
        }

        setSounds(soundsData || [])
        setLoading(false)
      } catch (err) {
        console.error('Error fetching data:', err)
        setError(err instanceof Error ? err.message : 'Unknown error')
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
        <h1 className="text-2xl font-bold mb-4">Testing Supabase Connection</h1>
        <p>Loading data...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
        <h1 className="text-2xl font-bold mb-4">Testing Supabase Connection</h1>
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p className="font-bold">Error</p>
          <p>{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <h1 className="text-2xl font-bold mb-4">Testing Supabase Connection</h1>
      
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-2">Categories ({categories.length})</h2>
        {categories.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((category) => (
              <div key={category.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                <h3 className="font-bold">{category.name}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Slug: {category.slug}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">ID: {category.id}</p>
                {category.icon && <p className="text-2xl">{category.icon}</p>}
              </div>
            ))}
          </div>
        ) : (
          <p>No categories found</p>
        )}
      </div>
      
      <div>
        <h2 className="text-xl font-semibold mb-2">Sounds ({sounds.length})</h2>
        {sounds.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sounds.map((sound) => (
              <div key={sound.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                <h3 className="font-bold">{sound.name}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">ID: {sound.id}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Category: {sound.categories?.name || 'None'}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Play count: {sound.play_count}</p>
              </div>
            ))}
          </div>
        ) : (
          <p>No sounds found</p>
        )}
      </div>
    </div>
  )
}