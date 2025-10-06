'use client'

import { useState } from 'react'
import { Search, X, Filter } from 'lucide-react'
import { Category } from '../lib/supabase'
import ClientOnly from './ClientOnly'

interface EnhancedSearchProps {
  value: string
  onChange: (value: string) => void
  categories: Category[]
  selectedCategory: string
  onCategoryChange: (category: string) => void
  placeholder?: string
  showFilters?: boolean
}

const popularEmojis = ['😂', '🎮', '🎵', '🔥', '💀', '🎯', '⚡', '🚀', '👑', '💎']
const quickFilters = [
  { label: 'Recent', value: 'recent' },
  { label: 'Popular', value: 'popular' },
  { label: 'Trending', value: 'trending' }
]

export default function EnhancedSearch({
  value,
  onChange,
  categories,
  selectedCategory,
  onCategoryChange,
  placeholder = "Search sounds, memes, effects...",
  showFilters = true
}: EnhancedSearchProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [sortBy, setSortBy] = useState('recent')

  const handleEmojiClick = (emoji: string) => {
    onChange(value + emoji)
  }

  const clearSearch = () => {
    onChange('')
    setIsExpanded(false)
  }

  return (
    <ClientOnly>
      <div className="relative w-full max-w-2xl mx-auto">
        {/* Main Search Input */}
        <div className="relative bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-white/30">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setIsExpanded(true)}
            placeholder={placeholder}
            className="block w-full pl-12 pr-20 py-4 text-lg border-0 rounded-2xl leading-5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 bg-transparent text-gray-900 placeholder-gray-500"
          />
          <div className="absolute inset-y-0 right-0 flex items-center gap-2 pr-4">
            {value && (
              <button
                onClick={clearSearch}
                className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full hover:bg-white/50 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            {showFilters && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full hover:bg-white/50 transition-colors"
              >
                <Filter className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Expanded Search Options */}
        {isExpanded && (
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 z-10" 
              onClick={() => setIsExpanded(false)}
            />
            
            {/* Search Dropdown */}
            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-black rounded-2xl shadow-2xl z-20 p-4 border border-gray-200 dark:border-gray-700">
              {/* Popular Emojis */}
              <div className="mb-4">
                <h4 className="text-sm font-semibold mb-3 text-gray-900 dark:text-white">Quick Add Emojis</h4>
                <div className="flex flex-wrap gap-2">
                  {popularEmojis.map((emoji, index) => (
                    <button
                      key={emoji}
                      onClick={() => handleEmojiClick(emoji)}
                      className="p-2 text-lg hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-all duration-200 bg-white dark:bg-black text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Categories */}
              <div className="mb-4">
                <h4 className="text-sm font-semibold mb-3 text-gray-900 dark:text-white">Quick Categories</h4>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      onCategoryChange('all')
                      setIsExpanded(false)
                    }}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                      selectedCategory === 'all'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                    }`}
                  >
                    All
                  </button>
                  {categories.slice(0, 8).map((category) => (
                    <button
                      key={category.id}
                      onClick={() => {
                        onCategoryChange(category.slug)
                        setIsExpanded(false)
                      }}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-1 ${
                        selectedCategory === category.slug
                          ? 'text-white shadow-sm'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                      }`}
                      style={{
                        backgroundColor: selectedCategory === category.slug ? category.color : undefined
                      }}
                    >
                      <span>{category.icon}</span>
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Filters */}
              <div>
                <h4 className="text-sm font-semibold mb-3 text-gray-900 dark:text-white">Sort By</h4>
                <div className="flex flex-wrap gap-2">
                  {quickFilters.map((filter) => (
                    <button
                      key={filter.value}
                      onClick={() => setSortBy(filter.value)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                        sortBy === filter.value
                          ? 'bg-blue-500 text-white shadow-sm'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </ClientOnly>
  )
}