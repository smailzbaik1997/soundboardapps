'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Heart, Music, ChevronDown } from 'lucide-react'
import { useFavorites } from '../contexts/FavoritesContext'
import { useSoundboard } from '../contexts/SoundboardContext'
import ClientOnly from './ClientOnly'
import { Category } from '../lib/supabase'
import { fetchWithCache } from '../lib/cache'

export default function Header() {
  const [categories, setCategories] = useState<Category[]>([])
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false)
  const { favoriteCount } = useFavorites()
  const { soundboardCount } = useSoundboard()
  
  useEffect(() => {
    let isMounted = true
    
    const fetchCategories = async () => {
      try {
        const cachedCategories = sessionStorage.getItem('categories')
        if (cachedCategories) {
          const parsedCategories = JSON.parse(cachedCategories)
          if (isMounted) {
            setCategories(parsedCategories)
            return
          }
        }
        
        const response = await fetchWithCache('/api/categories', {
          headers: { 'Cache-Control': 'max-age=3600' },
        }, 3600000)
        
        if (response.ok) {
          const data = await response.json()
          sessionStorage.setItem('categories', JSON.stringify(data))
          if (isMounted) {
            setCategories(data)
          }
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error)
      }
    }
    
    fetchCategories()
    
    return () => {
      isMounted = false
    }
  }, [])

  return (
    <header className="sticky top-0 z-50 bg-slate-950 border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
              <Music className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-semibold text-white">SoundBoardApps</span>
          </Link>

          {/* Center - Categories */}
          <div className="hidden md:block">
            <div className="relative">
              <button
                onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 text-slate-200 text-sm hover:bg-slate-700 transition-colors"
              >
                <span>Categories</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${isCategoriesOpen ? 'rotate-180' : ''}`} />
              </button>

              {isCategoriesOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setIsCategoriesOpen(false)} />
                  <div className="absolute top-full left-0 mt-2 w-64 rounded-lg bg-slate-900 border border-slate-700 shadow-xl z-20 max-h-80 overflow-y-auto">
                    <div className="px-4 py-2 text-xs font-medium text-slate-500 uppercase">Categories</div>
                    {categories.map((category) => (
                      <Link
                        key={category.id}
                        href={`/category/${category.slug}`}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 transition-colors"
                        onClick={() => setIsCategoriesOpen(false)}
                      >
                        <span className="text-lg">{category.icon}</span>
                        <span className="text-sm text-slate-200">{category.name}</span>
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right - Favorites & Soundboard */}
          <div className="flex items-center gap-3">
            <ClientOnly>
              {favoriteCount > 0 && (
                <Link
                  href="/favorites"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-900/50 text-rose-200 text-sm hover:bg-rose-900/70 transition-colors"
                >
                  <Heart className="w-4 h-4" />
                  <span className="hidden sm:inline">Favorites</span>
                  <span className="sm:hidden">({favoriteCount})</span>
                </Link>
              )}

              {soundboardCount > 0 && (
                <Link
                  href="/soundboard"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-sm hover:bg-indigo-500 transition-colors"
                >
                  <Music className="w-4 h-4" />
                  <span className="hidden sm:inline">My Board</span>
                  <span className="sm:hidden">({soundboardCount})</span>
                </Link>
              )}
            </ClientOnly>
          </div>
        </div>

        {/* Mobile Categories */}
        <div className="md:hidden pb-3">
          <div className="relative">
            <button
              onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 text-slate-200 text-sm w-full justify-center"
            >
              <span>Browse Categories</span>
              <ChevronDown className={`w-4 h-4 ${isCategoriesOpen ? 'rotate-180' : ''}`} />
            </button>

            {isCategoriesOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 rounded-lg bg-slate-900 border border-slate-700 shadow-xl z-20 max-h-64 overflow-y-auto">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/category/${category.slug}`}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 transition-colors"
                    onClick={() => setIsCategoriesOpen(false)}
                  >
                    <span className="text-lg">{category.icon}</span>
                    <span className="text-sm text-slate-200">{category.name}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
