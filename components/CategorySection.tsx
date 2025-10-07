'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Sound, Category } from '../lib/supabase'
import SoundButton from './SoundButton'
import ClientOnly from './ClientOnly'
import LoadingSpinner from './LoadingSpinner'

interface CategorySectionProps {
  category: Category
}

export default function CategorySection({ category }: CategorySectionProps) {
  const [sounds, setSounds] = useState<Sound[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchSounds = async () => {
      try {
        setIsLoading(true)
        // Changed limit from 10 to 5 to match the requirement of 5 sounds per column
        const response = await fetch(`/api/categories/${category.slug}/sounds?limit=5&offset=0`)
        if (response.ok) {
          const data = await response.json()
          setSounds(data)
        }
      } catch (error) {
        console.error(`Failed to fetch sounds for category ${category.name}:`, error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchSounds()
  }, [category.slug])

  if (isLoading) {
    return (
      <ClientOnly>
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <span className="text-2xl">{category.icon}</span>
              {category.name}
            </h2>
          </div>
          <div className="flex justify-center py-8">
            <LoadingSpinner />
          </div>
        </div>
      </ClientOnly>
    )
  }

  // If no sounds are available, show a message
  if (sounds.length === 0) {
    return (
      <ClientOnly>
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <span className="text-2xl">{category.icon}</span>
              {category.name}
            </h2>
            <Link 
              href={`/category/${category.slug}`}
              className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium flex items-center gap-1"
            >
              See more
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
          <div className="text-center py-8 bg-gray-50 dark:bg-gray-900 rounded-xl">
            <p className="text-gray-500 dark:text-gray-400">No sounds available for this category yet.</p>
          </div>
        </div>
      </ClientOnly>
    )
  }

  return (
    <ClientOnly>
      <div className="mb-12">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <span className="text-2xl">{category.icon}</span>
            {category.name}
          </h2>
          <Link 
            href={`/category/${category.slug}`}
            className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium flex items-center gap-1"
          >
            See more
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
        {/* Simple grid for category sounds - 5 sounds in a single row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {sounds.map((sound) => (
            <SoundButton key={sound.id} sound={sound} />
          ))}
        </div>
      </div>
    </ClientOnly>
  )
}