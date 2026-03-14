'use client'

import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { Sound, Category } from '../lib/supabase'
import { fetchWithCache } from '../lib/cache'
import SoundButton from './SoundButton'
import ClientOnly from './ClientOnly'

interface CategorySectionProps {
  category: Category
}

export default function CategorySection({ category }: CategorySectionProps) {
  const [sounds, setSounds] = useState<Sound[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fetchSounds = async () => {
      try {
        setIsLoading(true)
        const response = await fetchWithCache(
          `/api/categories/${category.slug}/sounds?limit=15&offset=0`,
          { method: 'GET' },
          5 * 60 * 1000
        )
        if (response.ok) {
          const data = await response.json()
          setSounds(data)
          
          // Preload first 3 sounds
          data.slice(0, 3).forEach((sound: Sound) => {
            if (sound.audio_url) {
              const audio = new Audio()
              audio.preload = 'auto'
              audio.src = sound.audio_url
              audio.load()
            }
          })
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
        <div className="mb-10" ref={sectionRef}>
          <h2 className="text-xl font-semibold text-white flex items-center gap-2 mb-4">
            <span>{category.icon}</span>
            {category.name}
          </h2>
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      </ClientOnly>
    )
  }

  if (sounds.length === 0) {
    return (
      <ClientOnly>
        <div className="mb-10">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <span>{category.icon}</span>
              <span>{category.name}</span>
            </h2>
            <Link 
              href={`/category/${category.slug}`}
              className="text-sm text-indigo-400 hover:text-indigo-300"
            >
              See more →
            </Link>
          </div>
          <div className="text-center py-8 rounded-lg border border-slate-800 bg-slate-900">
            <p className="text-slate-500">No sounds available</p>
          </div>
        </div>
      </ClientOnly>
    )
  }

  return (
    <ClientOnly>
      <div className="mb-10">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <span>{category.icon}</span>
            <span>{category.name}</span>
          </h2>
          <Link 
            href={`/category/${category.slug}`}
            className="text-sm text-indigo-400 hover:text-indigo-300"
          >
            See more →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {sounds.map((sound) => (
            <SoundButton key={sound.id} sound={sound} />
          ))}
        </div>
      </div>
    </ClientOnly>
  )
}
