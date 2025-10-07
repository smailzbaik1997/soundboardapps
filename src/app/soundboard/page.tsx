'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Heart, Plus, Check, X } from 'lucide-react'
import SearchBar from '../../../components/SearchBar'
import CategoryFilter from '../../../components/CategoryFilter'
import ThemeToggle from '../../../components/ThemeToggle'
import ClientOnly from '../../../components/ClientOnly'
import Footer from '../../../components/Footer'
import SoundButton from '../../../components/SoundButton'
import { Sound, Category } from '../../../lib/supabase'
import { useFavorites } from '../../../contexts/FavoritesContext'
import { useSoundboard } from '../../../contexts/SoundboardContext'
import { deduplicateSounds, mergeSounds } from '../../../lib/soundUtils'
import { debounce } from '../../../lib/performanceUtils'
import SEOContent from '../../../components/SEOContent'
import { usePagination } from '../../../hooks/usePagination'

export default function SoundboardPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [filteredSounds, setFilteredSounds] = useState<Sound[]>([])
  const [showFavorites, setShowFavorites] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const { getFavoriteSounds, favoriteCount } = useFavorites()
  const { getSoundboardSounds, soundboardCount, soundboardSounds } = useSoundboard()
  
  // Fetch soundboard sounds implementation - fetch only sounds that are in the soundboard
  const fetchSoundboardSoundsImplementation = useCallback(async (page = 0, append = false) => {
    try {
      // Get the sound IDs that are in the soundboard
      const soundIds = soundboardSounds;
      
      // If no sounds in soundboard, return empty array
      if (soundIds.length === 0) {
        return [];
      }
      
      // For soundboard page, we want to fetch all soundboard sounds
      // We'll fetch them in batches to avoid overwhelming the API
      const batchSize = 50;
      const start = page * batchSize;
      const end = Math.min(start + batchSize, soundIds.length);
      const batchIds = soundIds.slice(start, end);
      
      // If no IDs in this batch, return empty array
      if (batchIds.length === 0) {
        return [];
      }
      
      // Create query parameters for the sound IDs
      const params = new URLSearchParams();
      batchIds.forEach(id => params.append('ids', id));
      
      // Also add search term if present
      if (searchTerm) {
        params.append('search', searchTerm);
      }
      
      const response = await fetch(`/api/sounds?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        
        // Ensure we have unique sounds before updating state
        const uniqueData = deduplicateSounds(data);
        return uniqueData;
      }
    } catch (error) {
      console.error('Failed to fetch soundboard sounds:', error);
    }
    return [];
  }, [soundboardSounds, searchTerm]);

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
    fetchSounds: fetchSoundboardSoundsImplementation,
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
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error)
      }
    }
    fetchCategories()
  }, [])

  // Filter sounds for soundboard
  useEffect(() => {
    if (sounds.length > 0) {
      let soundboardSounds = [...sounds]; // Start with fetched sounds
      
      // Filter by search term
      if (searchTerm.trim() !== '') {
        soundboardSounds = soundboardSounds.filter((sound: Sound) =>
          sound.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          sound.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          sound.categories?.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      }
      
      // Filter by category if not 'all'
      if (selectedCategory !== 'all') {
        soundboardSounds = soundboardSounds.filter((sound: Sound) => 
          sound.categories?.slug === selectedCategory
        )
      }
      
      // Filter by favorites if showFavorites is true
      if (showFavorites) {
        soundboardSounds = getFavoriteSounds(soundboardSounds)
      }
      
      setFilteredSounds(soundboardSounds)
    } else if (soundboardSounds.length === 0) {
      // If no sounds in soundboard, show empty state
      setFilteredSounds([])
    }
  }, [sounds, searchTerm, selectedCategory, showFavorites, getFavoriteSounds, soundboardSounds.length])

  // Reset pagination when search term or soundboard changes
  useEffect(() => {
    setCurrentPage(0);
    setHasMoreSounds(true);
    setSounds([]); // Clear existing sounds
    
    // Fetch first page
    const fetchFirstPage = async () => {
      setIsLoading(true);
      const data = await fetchSoundboardSoundsImplementation(0, false);
      setSounds(data);
      setHasMoreSounds(data.length === 50);
      setIsLoading(false);
    };
    
    fetchFirstPage();
  }, [searchTerm, fetchSoundboardSoundsImplementation, setCurrentPage, setHasMoreSounds, setSounds, setIsLoading, soundboardSounds.length]);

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
      console.error('Failed to update play count:', error);
    }
  }

  return (
    <div className="min-h-screen transition-colors duration-200" style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)' }}>
      {/* Soundboard Header */}
      <section className="bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 text-center">
          <div className="mb-6">
            <h2 className="text-3xl md:text-5xl font-bold mb-3 text-white">
              My Custom Soundboard
            </h2>
            <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto">
              Your personal collection of {soundboardCount} favorite sounds. Play them anytime, anywhere!
            </p>
          </div>
          
          {/* Modern Centered Search Bar */}
          <div className="max-w-2xl mx-auto mb-8">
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
                placeholder="Search your soundboard..."
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-900 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent transition-all duration-300 shadow-lg"
              />
            </div>
          </div>
          
          {/* Soundboard Stats */}
          <div className="flex justify-center gap-8 text-gray-300">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-white">{soundboardCount} Sounds</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
              <span className="text-white">Personal Collection</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="text-gray-500 mt-4">Loading your soundboard...</p>
          </div>
        ) : (
          <>
            {/* Stats and Current View */}
            <div className="mb-8">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    {showFavorites ? 'Your Favorite Sounds' : 'Your Soundboard'}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    {filteredSounds.length} sound{filteredSounds.length !== 1 ? 's' : ''} found
                    {searchTerm && ` for "${searchTerm}"`}
                  </p>
                </div>
                
                {/* Quick Search */}
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Quick search..."
                      className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Empty State */}
            {filteredSounds.length === 0 && !isLoading && (
              <div className="text-center py-12">
                <div className="mx-auto w-24 h-24 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-6">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                  </svg>
                </div>
                <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">Your soundboard is empty</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6">
                  {soundboardCount === 0 
                    ? "Add sounds to your soundboard by clicking the + button on any sound." 
                    : "No sounds match your current filters."}
                </p>
                <Link 
                  href="/" 
                  className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Browse Sounds
                </Link>
              </div>
            )}

            {/* Simple Grid for Soundboard Page - Responsive grid: 1 sound per row on mobile, 5 on desktop */}
            {filteredSounds.length > 0 && (
              <ClientOnly>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
                  {filteredSounds.map((sound) => (
                    <SoundButton 
                      key={sound.id} 
                      sound={sound} 
                      onPlay={handleSoundPlay}
                      isInSoundboardView={true}
                    />
                  ))}
                </div>
              </ClientOnly>
            )}
            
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
            <SEOContent 
              title="Create Your Perfect Soundboard"
              description="Build your own custom soundboard with your favorite sounds, memes, and audio clips. Easily access and play your most-used sounds with a single click. Perfect for content creators, gamers, and anyone who loves funny sounds!"
              features={[
                {
                  title: "Personalized Sound Collection",
                  description: "Build your own custom soundboard with your favorite sounds, memes, and audio clips. Easily access and play your most-used sounds with a single click. Perfect for content creators, gamers, and anyone who loves funny sounds!"
                },
                {
                  title: "Easy to Use Sound Board",
                  description: "Our personal soundboard works on any device. Save your favorite sounds from any category and organize them in one place. No downloads required, just instant playback whenever you need it."
                }
              ]}
              benefits={[
                { title: "Personal Collection", description: "Save only sounds you love" },
                { title: "Instant Access", description: "Play any sound with one click" },
                { title: "Always Available", description: "Access from any device" }
              ]}
              showLinks={false}
            />
          </>
        )}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  )
}