'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Heart, Music, ChevronDown } from 'lucide-react'
import { useFavorites } from '../contexts/FavoritesContext'
import { useSoundboard } from '../contexts/SoundboardContext'
import ThemeToggle from './ThemeToggle'
import ClientOnly from './ClientOnly'
import { Category } from '../lib/supabase'
import { fetchWithCache } from '../lib/cache'

export default function Header() {
  const [categories, setCategories] = useState<Category[]>([])
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false)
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

  return (
    <nav className="bg-white dark:bg-black border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50 transition-colors duration-300 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              <Link href="/" className="hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
                SoundBoardApps
              </Link>
            </h1>
          </div>

          {/* Center - Categories Dropdown and Theme Toggle */}
          <div className="hidden md:flex items-center gap-3">
            {/* Categories Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
              >
                <span>Categories</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isCategoriesOpen ? 'rotate-180' : ''}`} />
              </button>

              {isCategoriesOpen && (
                <>
                  {/* Backdrop to close dropdown when clicking outside */}
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setIsCategoriesOpen(false)}
                  />
                  
                  {/* Dropdown Menu - Desktop positioning */}
                  <div className="absolute top-full left-0 mt-2 w-64 border rounded-xl shadow-xl z-20 max-h-96 overflow-y-auto bg-white dark:bg-black border-gray-200 dark:border-gray-700">
                    {categories.map((category) => (
                      <Link
                        key={category.id}
                        href={`/category/${category.slug}`}
                        className="block w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-3 rounded-lg mx-2"
                        onClick={() => setIsCategoriesOpen(false)}
                      >
                        <span className="text-lg">{category.icon}</span>
                        <div className="flex-1">
                          <div className="font-medium">{category.name}</div>
                          {category.description && (
                            <div className="text-sm text-gray-500 dark:text-gray-400 truncate">{category.description}</div>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
            <ClientOnly>
              <ThemeToggle />
            </ClientOnly>
          </div>

          {/* Right - Favorites and Soundboard */}
          <div className="flex items-center gap-2">
            <ClientOnly>
              {favoriteCount > 0 && (
                <Link 
                  href="/favorites"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800/50 shadow-sm"
                >
                  <Heart className="w-4 h-4 fill-current" />
                  <span className="hidden sm:inline">Favorites ({favoriteCount})</span>
                  <span className="sm:hidden">{favoriteCount}</span>
                </Link>
              )}
              
              {soundboardCount > 0 && (
                <Link 
                  href="/soundboard"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 bg-blue-500 text-white hover:bg-blue-600 dark:hover:bg-blue-700 shadow-sm"
                >
                  <Music className="w-4 h-4" />
                  <span className="hidden sm:inline">My Soundboard ({soundboardCount})</span>
                  <span className="sm:hidden">{soundboardCount}</span>
                </Link>
              )}
            </ClientOnly>
          </div>
        </div>

        {/* Mobile Categories Row */}
        <div className="md:hidden pb-4">
          <div className="flex items-center justify-between mb-3">
            <div className="relative">
              <button
                onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
              >
                <span>Categories</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isCategoriesOpen ? 'rotate-180' : ''}`} />
              </button>

              {isCategoriesOpen && (
                <>
                  {/* Backdrop to close dropdown when clicking outside */}
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setIsCategoriesOpen(false)}
                  />
                  
                  {/* Dropdown Menu - Mobile positioning */}
                  <div className="absolute top-full left-0 right-0 mt-2 border rounded-xl shadow-xl z-20 max-h-60 overflow-y-auto bg-white dark:bg-black border-gray-200 dark:border-gray-700">
                    {categories.map((category) => (
                      <Link
                        key={category.id}
                        href={`/category/${category.slug}`}
                        className="block w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-3"
                        onClick={() => setIsCategoriesOpen(false)}
                      >
                        <span className="text-lg">{category.icon}</span>
                        <div className="flex-1">
                          <div className="font-medium">{category.name}</div>
                          {category.description && (
                            <div className="text-sm text-gray-500 dark:text-gray-400 truncate">{category.description}</div>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
            <ClientOnly>
              <ThemeToggle />
            </ClientOnly>
          </div>
          
          {/* Mobile Soundboard Button */}
          <ClientOnly>
            <div className="flex gap-2">
              {favoriteCount > 0 && (
                <Link 
                  href="/favorites"
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800/50"
                >
                  <Heart className="w-4 h-4 fill-current" />
                  Favorites ({favoriteCount})
                </Link>
              )}
              
              {soundboardCount > 0 && (
                <Link 
                  href="/soundboard"
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 bg-blue-500 text-white hover:bg-blue-600 dark:hover:bg-blue-700"
                >
                  <Music className="w-4 h-4" />
                  Board ({soundboardCount})
                </Link>
              )}
            </div>
          </ClientOnly>
        </div>
      </div>
    </nav>
  )
}