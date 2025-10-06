'use client'

export const runtime = "edge";

import { generateCategoryMetadata } from './metadata'
import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { Heart, Music } from 'lucide-react'
import SearchBar from '../../../../components/SearchBar'
import CategoryFilter from '../../../../components/CategoryFilter'
import ThemeToggle from '../../../../components/ThemeToggle'
import ClientOnly from '../../../../components/ClientOnly'
import Footer from '../../../../components/Footer'
import { Sound, Category } from '../../../../lib/supabase'
import { useFavorites } from '../../../../contexts/FavoritesContext'
import { useSoundboard } from '../../../../contexts/SoundboardContext'
import { deduplicateSounds, mergeSounds } from '../../../../lib/soundUtils'
import { debounce } from '../../../../lib/performanceUtils'
import SEOContent from '../../../../components/SEOContent'
import { usePagination } from '../../../../hooks/usePagination'
import SoundButton from '../../../../components/SoundButton'

interface CategoryPageProps {
  params: Promise<{
    slug: string
  }>
}

// Remove the generateMetadata export from the client component

export default function CategoryPage({ params }: CategoryPageProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredSounds, setFilteredSounds] = useState<Sound[]>([])
  const [showFavorites, setShowFavorites] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const { getFavoriteSounds, favoriteCount } = useFavorites()
  const { soundboardCount } = useSoundboard()
  
  // Get the slug from params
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
  
  // Fetch sounds implementation for pagination hook - properly memoized
  const fetchSoundsImplementation = useCallback(async (page = 0, append = false) => {
    if (!slug) return [];
    
    try {
      const searchParams = new URLSearchParams()
      searchParams.append('limit', '50')
      searchParams.append('offset', (page * 50).toString())
      
      if (searchTerm) {
        searchParams.append('search', searchTerm)
      }
      
      const response = await fetch(`/api/categories/${slug}/sounds?${searchParams.toString()}`)
      if (response.ok) {
        const data = await response.json()
        
        // Ensure we have unique sounds before updating state
        const uniqueData = deduplicateSounds(data);
        return uniqueData;
      }
    } catch (error) {
      console.error('Failed to fetch sounds:', error)
    }
    return [];
  }, [slug, searchTerm]);

  // Use pagination hook with properly memoized fetch function
  const {
    sounds,
    setSounds,
    currentPage,
    setCurrentPage,
    hasMoreSounds,
    setHasMoreSounds,
    isLoadingMore,
    setIsLoadingMore,
    loadMoreSounds
  } = usePagination({
    fetchSounds: fetchSoundsImplementation,
    soundsPerPage: 50
  });

  // Update sounds when we get new data from pagination hook
  useEffect(() => {
    setIsLoading(false);
    setIsLoadingMore(false);
  }, [sounds, setIsLoading, setIsLoadingMore]);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories')
        if (response.ok) {
          const data = await response.json()
          setCategories(data)
          
          // Find current category
          const category = data.find((cat: Category) => cat.slug === slug)
          setCurrentCategory(category || null)
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error)
      }
    }
    
    if (slug) {
      fetchCategories()
    }
  }, [slug])

  // Filter sounds based on search term and favorites
  useEffect(() => {
    let filtered = showFavorites ? getFavoriteSounds(sounds) : sounds
    
    if (searchTerm.trim() !== '') {
      filtered = filtered.filter(sound =>
        sound.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sound.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sound.categories?.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    
    setFilteredSounds(filtered)
  }, [sounds, searchTerm, showFavorites, getFavoriteSounds])

  // Reset pagination when search term or slug changes
  useEffect(() => {
    setCurrentPage(0);
    setHasMoreSounds(true);
    setSounds([]); // Clear existing sounds
    
    // Fetch first page
    const fetchFirstPage = async () => {
      setIsLoading(true);
      const data = await fetchSoundsImplementation(0, false);
      setSounds(data);
      setHasMoreSounds(data.length === 50);
      setIsLoading(false);
      
      // Pre-fetch the next page
      if (data.length === 50) {
        // Call prefetch directly to avoid circular dependency
        try {
          const data = await fetchSoundsImplementation(1, false);
          // We don't need to store this data, it's just for prefetching
        } catch (error) {
          console.error('Failed to prefetch sounds:', error);
        }
      }
    };
    
    if (slug) {
      fetchFirstPage();
    }
  }, [slug, searchTerm, fetchSoundsImplementation, setCurrentPage, setHasMoreSounds, setSounds, setIsLoading]);

  // Infinite scroll effect with debouncing
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight - 1000 // Load when 1000px from bottom
      ) {
        loadMoreSounds()
      }
    }

    // Debounce scroll events
    const debouncedScroll = debounce(handleScroll, 200)

    window.addEventListener('scroll', debouncedScroll)
    return () => window.removeEventListener('scroll', debouncedScroll)
  }, [loadMoreSounds])

  // Handle sound play (increment play count)
  const handleSoundPlay = async (sound: Sound) => {
    try {
      await fetch(`/api/sounds/${sound.id}`, {
        method: 'PATCH'
      })
      // Update local state with the updated sound
      setSounds(prevSounds => {
        const updatedSound = { ...sound, play_count: sound.play_count + 1 };
        return prevSounds.map(s => s.id === sound.id ? updatedSound : s);
      });
    } catch (error) {
      console.error('Failed to update play count:', error)
    }
  }

  // SEO Content for different categories
  const getSEOContent = () => {
    if (!currentCategory) return { title: '', description: '' }
    
    const baseTitle = `${currentCategory.name} Soundboard - Instant Sound Buttons`
    const baseDescription = `The best ${currentCategory.name.toLowerCase()} soundboard with instant sound buttons. Play funny sounds, viral memes, and sound effects instantly. Free, unblocked sound board with 400+ sound buttons.`
    
    switch (currentCategory.slug) {
      case 'memes':
        return {
          title: 'Meme Soundboard - 1000+ Instant Sound Buttons & Funny Sounds',
          description: 'The ultimate meme soundboard with 1000+ instant sound buttons! Play viral memes, sound effects, and instant buttons. Free, unblocked sound board with 400+ sound buttons and growing!'
        }
      case 'games':
        return {
          title: 'Gaming Soundboard - Instant Sound Buttons for Gamers',
          description: 'The best gaming soundboard with instant sound buttons for gamers. Play funny sounds, game quotes, and sound effects instantly. Free, unblocked sound board with 400+ sound buttons.'
        }
      case 'anime-manga':
        return {
          title: 'Anime Soundboard - Instant Sound Buttons & Voice Lines',
          description: 'The ultimate anime soundboard with instant sound buttons and voice lines. Play funny sounds, character quotes, and sound effects instantly. Free, unblocked sound board with 400+ sound buttons.'
        }
      case 'sound-effects':
        return {
          title: 'Sound Effects Library - Instant Sound Buttons',
          description: 'The best sound effects library with instant sound buttons. Play funny sounds, movie quotes, and sound effects instantly. Free, unblocked sound board with 400+ sound buttons.'
        }
      case 'viral':
        return {
          title: 'Viral Soundboard - Instant Sound Buttons & Trends',
          description: 'The ultimate viral soundboard with instant sound buttons and trending sounds. Play funny sounds, TikTok trends, and sound effects instantly. Free, unblocked sound board with 400+ sound buttons.'
        }
      default:
        return {
          title: baseTitle,
          description: baseDescription
        }
    }
  }

  const seoContent = getSEOContent()

  return (
    <div className="min-h-screen bg-white dark:bg-black transition-colors duration-200">
      {/* Category Header */}
      <section className="bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 text-center">
          <div className="mb-6">
            <h2 className="text-3xl md:text-5xl font-bold mb-3 text-white">
              {currentCategory ? `${currentCategory.icon} ${currentCategory.name} Soundboard` : 'Category Soundboard'}
            </h2>
            <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto">
              {seoContent.description}
            </p>
          </div>
          
          {/* Modern Centered Search Bar */}
          <div className="max-w-2xl mx-auto">
            <ClientOnly>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={`Search ${currentCategory?.name.toLowerCase() || 'category'} sounds...`}
                  className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-900 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent transition-all duration-300 shadow-lg"
                />
              </div>
            </ClientOnly>
          </div>
          
          {/* Category Stats */}
          <div className="mt-6 flex justify-center gap-6 text-gray-300">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-white">{sounds.length} Sounds</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
              <span className="text-white">Updated Daily</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="text-gray-500 mt-4">Loading sounds...</p>
          </div>
        ) : (
          <>
            {/* Stats and Current View */}
            <div className="mb-8">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    {currentCategory?.name || 'Category'} Sounds
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    {filteredSounds.length} sound{filteredSounds.length !== 1 ? 's' : ''} found
                    {searchTerm && ` for "${searchTerm}"`}
                  </p>
                </div>
                
                {/* Quick Search */}
                <div className="flex items-center gap-2">
                  <ClientOnly>
                    <div className="relative">
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Quick search..."
                        className="pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-black text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                  </ClientOnly>
                </div>
              </div>
            </div>

            {/* Simple Grid for Category Page - Responsive grid: 1 sound per row on mobile, 5 on desktop */}
            <ClientOnly>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
                {filteredSounds.map((sound) => (
                  <SoundButton 
                    key={sound.id} 
                    sound={sound} 
                    onPlay={handleSoundPlay}
                  />
                ))}
              </div>
            </ClientOnly>
            
            {/* Load More Indicator */}
            {isLoadingMore && (
              <div className="flex justify-center py-8">
                <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
                  <span>Loading more sounds...</span>
                </div>
              </div>
            )}
            
            {/* Load More Button */}
            {!isLoadingMore && hasMoreSounds && filteredSounds.length > 0 && searchTerm.trim() === '' && (
              <div className="flex justify-center py-8">
                <button
                  onClick={loadMoreSounds}
                  className="bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  Load More Sounds
                </button>
              </div>
            )}
            
            {/* End of Results */}
            {!hasMoreSounds && !isLoadingMore && filteredSounds.length > 0 && (
              <div className="text-center py-8">
                <p className="text-gray-500 dark:text-gray-400">You've reached the end! 🎉</p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                  {filteredSounds.length} sounds loaded
                </p>
              </div>
            )}
            
            {/* SEO Content Section */}
            {!isLoading && currentCategory && (
              <SEOContent 
                title={`The Ultimate ${currentCategory.name} Soundboard Experience`}
                description={`The best ${currentCategory.name.toLowerCase()} soundboard with instant sound buttons and funny sounds. Play viral memes, sound effects, and instant buttons. Free, unblocked sound board with 400+ sound buttons and growing!`}
                features={[
                  {
                    title: `${currentCategory.name} Instant Sound Buttons`,
                    description: `Our ${currentCategory.name.toLowerCase()} soundboard features over 400 instant sound buttons with funny sounds, viral memes, and sound effects. Play instant buttons with a single click for endless entertainment. Perfect for pranks, content creation, and fun!`
                  },
                  {
                    title: `Unblocked ${currentCategory.name} Sound Board`,
                    description: `Access our unblocked ${currentCategory.name.toLowerCase()} sound board from anywhere! Works in schools, offices, and public networks. Our sound button clicker is mobile-friendly and requires no downloads. Free alternative to MyInstants with better performance.`
                  }
                ]}
                benefits={[
                  { title: "1000+", description: "Sounds" },
                  { title: "Instant", description: "Play" },
                  { title: "All", description: "Categories" },
                  { title: "100%", description: "Free" }
                ]}
              />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  )
}