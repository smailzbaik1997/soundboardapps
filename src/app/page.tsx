'use client'

export const runtime = "edge";

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { Heart, Music } from 'lucide-react'
import CategoryFilter from '../../components/CategoryFilter'
import ThemeToggle from '../../components/ThemeToggle'
import ClientOnly from '../../components/ClientOnly'
import Footer from '../../components/Footer'
import CategorySection from '../../components/CategorySection'
import { Category } from '../../lib/supabase'
import { useFavorites } from '../../contexts/FavoritesContext'
import { useSoundboard } from '../../contexts/SoundboardContext'
import { fetchWithCache } from '../../lib/cache'
import SEOContent from '../../components/SEOContent'

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([])
  const [featuredCategories, setFeaturedCategories] = useState<Category[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const { favoriteCount } = useFavorites()
  const { soundboardCount } = useSoundboard()
  
  // Fetch categories with caching
  useEffect(() => {
    let isMounted = true;
    
    const fetchCategories = async () => {
      try {
        const cachedCategories = sessionStorage.getItem('categories');
        if (cachedCategories) {
          const parsedCategories = JSON.parse(cachedCategories);
          if (isMounted) {
            setCategories(parsedCategories);
            return;
          }
        }
        
        const response = await fetchWithCache('/api/categories', {
          // Add cache control headers
          headers: {
            'Cache-Control': 'max-age=3600', // Cache for 1 hour
          },
        }, 3600000); // 1 hour TTL
        
        if (response.ok) {
          const data = await response.json();
          // Cache categories in sessionStorage
          sessionStorage.setItem('categories', JSON.stringify(data));
          if (isMounted) {
            setCategories(data);
          }
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      }
    };
    
    fetchCategories();
    
    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch featured categories
  useEffect(() => {
    const fetchFeaturedCategories = async () => {
      try {
        const response = await fetchWithCache('/api/categories', {
          headers: {
            'Cache-Control': 'max-age=3600',
          },
        }, 3600000);
        
        if (response.ok) {
          const data = await response.json();
          // Filter for the specific categories requested
          const featured = data.filter((cat: Category) => 
            ['tiktok-trends', 'viral', 'trending', 'anime-manga'].includes(cat.slug)
          );
          // Add a fifth category (using the first available if we have less than 4)
          if (featured.length < 5) {
            const additionalCategories = data.filter((cat: Category) => 
              !['tiktok-trends', 'viral', 'trending', 'anime-manga'].includes(cat.slug)
            );
            if (additionalCategories.length > 0) {
              featured.push(additionalCategories[0]);
            }
          }
          setFeaturedCategories(featured);
        }
      } catch (error) {
        console.error('Failed to fetch featured categories:', error);
      }
    };
    
    fetchFeaturedCategories();
  }, []);

  // Memoize popular categories to prevent unnecessary recalculations
  const popularCategories = useMemo(() => {
    return categories.slice(0, 5);
  }, [categories]);

  return (
    <div className="min-h-screen bg-white dark:bg-black transition-colors duration-300">
      {/* Hero Section with SEO Text and Search */}
      <section className="bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 text-center">
          <div className="mb-8">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-white">
              Meme Soundboard with <span className="underline decoration-2 decoration-blue-300">1000+ Sounds</span>
            </h2>
            <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              The ultimate <strong className="text-white">meme soundboard</strong> with <strong className="text-white">instant sound buttons</strong> and funny sounds! 
              Play viral memes, sound effects, and instant buttons. Free, unblocked sound board with 400+ sound buttons and growing!
            </p>
          </div>
          
          {/* Modern Centered Search Bar */}
          <div className="max-w-2xl mx-auto mb-8">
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
                  placeholder="Search meme soundboard, instant buttons, funny sounds..."
                  className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-900 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent transition-all duration-300 shadow-lg"
                />
              </div>
            </ClientOnly>
          </div>
          
          {/* Stats and Quick Info */}
          <div className="flex justify-center gap-8 text-gray-300 mb-8">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-white">1000+ Sounds</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
              <span className="text-white">Updated Daily</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
              </svg>
              <span className="text-white">14 Categories</span>
            </div>
          </div>
          
          {/* Popular Categories */}
          <div className="mt-8">
            <p className="text-gray-300 mb-4">Popular categories:</p>
            <div className="flex flex-wrap justify-center gap-3">
              {popularCategories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  className="px-4 py-2 bg-gray-900 hover:bg-gray-800 border border-gray-700 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-2 shadow-sm"
                >
                  <span>{cat.icon}</span>
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content - Only show featured categories now */}
      <main id="sounds-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Featured Categories Section */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">Featured Categories</h2>
          {featuredCategories.map((category) => (
            <CategorySection key={category.id} category={category} />
          ))}
        </section>

        {/* SEO Content Section - Always show this */}
        <SEOContent 
          title="The Ultimate Meme Soundboard Experience"
          description="The best meme soundboard with instant sound buttons and funny sounds. Play viral memes, sound effects, and instant buttons. Free, unblocked sound board with 400+ sound buttons and growing!"
          features={[
            {
              title: "Instant Sound Buttons & Funny Sounds",
              description: "Our meme soundboard features over 400 instant sound buttons with funny sounds, viral memes, and sound effects. Play instant buttons with a single click for endless entertainment. Perfect for pranks, content creation, and fun!"
            },
            {
              title: "Unblocked Sound Board Features",
              description: "Access our unblocked sound board from anywhere! Works in schools, offices, and public networks. Our sound button clicker is mobile-friendly and requires no downloads. Free alternative to MyInstants with better performance."
            }
          ]}
          benefits={[
            { title: "1000+", description: "Sounds" },
            { title: "Instant", description: "Play" },
            { title: "All", description: "Categories" },
            { title: "100%", description: "Free" }
          ]}
        />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  )
}