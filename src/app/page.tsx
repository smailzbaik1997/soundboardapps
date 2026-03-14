'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import CategorySection from '../../components/CategorySection'
import ClientOnly from '../../components/ClientOnly'
import Footer from '../../components/Footer'
import { Category, Sound } from '../../lib/supabase'
import { fetchWithCache } from '../../lib/cache'
import SoundButton from '../../components/SoundButton'

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([])
  const [featuredCategories, setFeaturedCategories] = useState<Category[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Sound[]>([])
  const [isSearching, setIsSearching] = useState(false)
  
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

  useEffect(() => {
    const fetchFeaturedCategories = async () => {
      try {
        const response = await fetchWithCache('/api/categories', {
          headers: { 'Cache-Control': 'max-age=3600' },
        }, 3600000)
        
        if (response.ok) {
          const data = await response.json()
          const featured = data.filter((cat: Category) => 
            ['tiktok-trends', 'viral', 'trending', 'anime-manga'].includes(cat.slug)
          )
          if (featured.length < 5) {
            const additionalCategories = data.filter((cat: Category) => 
              !['tiktok-trends', 'viral', 'trending', 'anime-manga'].includes(cat.slug)
            )
            if (additionalCategories.length > 0) {
              featured.push(additionalCategories[0])
            }
          }
          setFeaturedCategories(featured)
        }
      } catch (error) {
        console.error('Failed to fetch featured categories:', error)
      }
    }
    
    fetchFeaturedCategories()
  }, [])

  const popularCategories = useMemo(() => {
    return categories.slice(0, 5)
  }, [categories])

  useEffect(() => {
    const preload = async () => {
      try {
        await fetchWithCache('/api/sounds?limit=50&offset=0', { method: 'GET' }, 5 * 60 * 1000)
      } catch (error) {
        console.error('Failed to preload sounds:', error)
      }
    }
    preload()
  }, [])

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchTerm.trim()) return
    
    setSearchQuery(searchTerm)
    setIsSearching(true)
    
    try {
      const response = await fetch(`/api/sounds?search=${encodeURIComponent(searchTerm)}&limit=20`)
      if (response.ok) {
        const data = await response.json()
        setSearchResults(data)
      }
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      setIsSearching(false)
    }
  }

  const clearSearch = () => {
    setSearchTerm('')
    setSearchQuery('')
    setSearchResults([])
  }

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Hero Section */}
      <section className="bg-slate-950 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-900/30 text-emerald-400 text-xs mb-4">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                1000+ sounds
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
                Meme Soundboard
              </h1>

              <p className="text-slate-400 text-lg mb-6 max-w-lg">
                Play viral meme sounds, funny effects, and instant sound buttons. 
                Works in browser - no downloads needed.
              </p>

              <ClientOnly>
                <form onSubmit={handleSearch}>
                  <div className="relative max-w-xl mb-6">
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search sounds..."
                      className="w-full px-4 py-3 pr-12 rounded-lg bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="submit"
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-white"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </button>
                  </div>
                </form>
              </ClientOnly>

              <div className="flex flex-wrap gap-2">
                {popularCategories.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/category/${cat.slug}`}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-sm hover:bg-slate-700 transition-colors"
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search Results or Featured Categories */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {searchQuery ? (
          isSearching ? (
            <div className="text-center py-12">
              <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-slate-400 mt-4">Searching...</p>
            </div>
          ) : searchResults.length > 0 ? (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold text-white">
                  Search Results ({searchResults.length})
                </h2>
                <button onClick={clearSearch} className="text-slate-400 hover:text-white">
                  Clear search
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {searchResults.map((sound) => (
                  <SoundButton key={sound.id} sound={sound} />
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-slate-400 mb-4">No sounds found for "{searchQuery}"</p>
              <button onClick={clearSearch} className="text-indigo-400 hover:text-indigo-300">
                Clear search
              </button>
            </div>
          )
        ) : (
          <section>
            <h2 className="text-2xl font-semibold text-white mb-6">Featured Categories</h2>
            {featuredCategories.map((category) => (
              <CategorySection key={category.id} category={category} />
            ))}
          </section>
        )}
      </main>

      <Footer />
    </div>
  )
}
