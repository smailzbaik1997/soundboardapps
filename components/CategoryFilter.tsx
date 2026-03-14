'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Category } from '../lib/supabase'
import ClientOnly from './ClientOnly'

interface CategoryFilterProps {
  selectedCategory?: string // Make it optional
}

export default function CategoryFilter({ selectedCategory }: CategoryFilterProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [isOpen, setIsOpen] = useState(false)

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

  const selectedCategoryData = categories.find(cat => cat.slug === selectedCategory)

  return (
    <ClientOnly>
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-4 py-2.5 border rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 shadow-sm"
        >
          {selectedCategoryData ? (
            <>
              <span className="text-lg">{selectedCategoryData.icon}</span>
              <span className="font-medium">{selectedCategoryData.name}</span>
            </>
          ) : (
            <>
              <span className="text-lg">📂</span>
              <span className="font-medium">Select Category</span>
            </>
          )}
          <svg 
            className={`w-4 h-4 transition-transform duration-200 ${
              isOpen ? 'transform rotate-180' : ''
            }`} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {isOpen && (
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 z-10" 
              onClick={() => setIsOpen(false)}
            />
            
            {/* Dropdown */}
            <div className="absolute top-full left-0 mt-2 w-72 border rounded-xl shadow-xl z-20 max-h-96 overflow-y-auto bg-white dark:bg-black border-gray-200 dark:border-gray-700">
              {/* Category Options - Removed "All Categories" option */}
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/category/${category.slug}`}
                  className={`block w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-3 rounded-lg mx-2 ${
                    selectedCategory === category.slug ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : ''
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  <span className="text-lg">{category.icon}</span>
                  <div className="flex-1">
                    <div className="font-medium">{category.name}</div>
                    {category.description && (
                      <div className="text-sm text-gray-500 dark:text-gray-400 truncate">{category.description}</div>
                    )}
                  </div>
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: category.color }}
                  ></div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </ClientOnly>
  )
}