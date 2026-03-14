'use client'

import { useState, useEffect, useCallback } from 'react'
import ClientOnly from '../../../../components/ClientOnly'
import Footer from '../../../../components/Footer'
import { Sound, Category } from '../../../../lib/supabase'
import { deduplicateSounds } from '../../../../lib/soundUtils'
import SoundButton from '../../../../components/SoundButton'

interface CategoryPageProps {
  params: Promise<{
    slug: string
  }>
}

export default function CategoryPage({ params }: CategoryPageProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Sound[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [allSounds, setAllSounds] = useState<Sound[]>([])
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  
  const [slug, setSlug] = useState<string | null>(null)

  useEffect(() => {
    const getSlug = async () => {
      if (params) {
        const resolvedParams = await params
        setSlug(resolvedParams.slug)
      }
    }
    getSlug()
  }, [params])

  const fetchSounds = useCallback(async (pageNum: number, append = false) => {
    if (!slug) return
    
    try {
      const searchParams = new URLSearchParams()
      searchParams.append('limit', '20')
      searchParams.append('offset', String(pageNum * 20))
      
      const response = await fetch(`/api/categories/${slug}/sounds?${searchParams.toString()}`)
      if (response.ok) {
        const data = await response.json()
        const uniqueData = deduplicateSounds(data)
        
        if (append) {
          setAllSounds(prev => [...prev, ...uniqueData])
        } else {
          setAllSounds(uniqueData)
        }
        
        setHasMore(uniqueData.length === 20)
      }
    } catch (error) {
      console.error('Failed to fetch sounds:', error)
    }
  }, [slug])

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

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories')
        if (response.ok) {
          const data = await response.json()
          setCategories(data)
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error)
      }
    }
    
    fetchCategories()
  }, [])

  useEffect(() => {
    if (slug && categories.length > 0) {
      const category = categories.find((cat: Category) => cat.slug === slug)
      setCurrentCategory(category || null)
    }
  }, [slug, categories])

  useEffect(() => {
    if (slug && !searchQuery) {
      setIsLoading(true)
      setPage(0)
      fetchSounds(0, false).finally(() => setIsLoading(false))
    }
  }, [slug, fetchSounds, searchQuery])

  useEffect(() => {
    if (!searchQuery) {
      let filtered = allSounds
      
      if (searchTerm.trim() !== '') {
        filtered = filtered.filter(sound =>
          sound.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      }
    }
  }, [allSounds, searchTerm, searchQuery])

  const handleLoadMore = () => {
    setLoadingMore(true)
    const nextPage = page + 1
    setPage(nextPage)
    fetchSounds(nextPage, true).finally(() => setLoadingMore(false))
  }

  const handleSoundPlay = async (sound: Sound) => {
    try {
      await fetch(`/api/sounds/${sound.id}`, { method: 'PATCH' })
    } catch (error) {
      console.error('Failed to update play count:', error)
    }
  }

  const seoTitle = currentCategory?.meta_title || `${currentCategory?.name || 'Category'} Soundboard`
  const seoDescription = currentCategory?.meta_description || `Browse ${currentCategory?.name || 'category'} sounds. Play viral meme sounds and funny effects.`

  return (
    <div className="min-h-screen bg-slate-950">
      <section className="bg-slate-950 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl font-bold text-white mb-2">
            {currentCategory ? `${currentCategory.icon} ${currentCategory.name}` : 'Category'}
          </h1>
          <p className="text-slate-400 mb-2">{seoDescription}</p>
          {currentCategory?.keywords && (
            <p className="text-xs text-slate-500 mb-4">{currentCategory.keywords}</p>
          )}
          
          <form onSubmit={handleSearch} className="max-w-md mx-auto">
            <div className="relative">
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
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {/* Search Results */}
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
                  <SoundButton key={sound.id} sound={sound} onPlay={handleSoundPlay} />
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
          /* Regular Category Sounds */
          <>
            {isLoading ? (
              <div className="text-center py-12">
                <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-slate-400 mt-4">Loading sounds...</p>
              </div>
            ) : (
              <>
                <p className="text-slate-400 mb-4">{allSounds.length} sounds</p>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {allSounds.map((sound) => (
                    <SoundButton key={sound.id} sound={sound} onPlay={handleSoundPlay} />
                  ))}
                </div>
                
                {loadingMore && (
                  <div className="flex justify-center py-8">
                    <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
                
                {!loadingMore && hasMore && allSounds.length > 0 && (
                  <div className="flex justify-center py-8">
                    <button
                      onClick={handleLoadMore}
                      className="px-6 py-3 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-colors"
                    >
                      Load More
                    </button>
                  </div>
                )}
                
                {!hasMore && allSounds.length > 0 && (
                  <p className="text-center text-slate-500 py-8">End of results</p>
                )}
              </>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  )
}
