'use client'

export const runtime = "edge";

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Sound } from '../../../lib/supabase'
import UnifiedSoundGrid from '../../../components/UnifiedSoundGrid'
import ClientOnly from '../../../components/ClientOnly'
import LoadingSpinner from '../../../components/LoadingSpinner'

export default function EnhancedDemoPage() {
  const [sounds, setSounds] = useState<Sound[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Mock sound data for demonstration
  const mockSounds: Sound[] = [
    {
      id: '1',
      name: 'Laugh Track',
      audio_url: '/sounds/laugh.mp3',
      play_count: 1240,
      created_at: '2023-01-15T10:30:00Z',
      description: 'Classic laugh track for comedy shows',
      file_size: 1024000,
      duration: 3.5
    },
    {
      id: '2',
      name: 'Applause',
      audio_url: '/sounds/applause.mp3',
      play_count: 890,
      created_at: '2023-02-20T14:45:00Z',
      description: 'Audience applause for presentations',
      file_size: 2048000,
      duration: 5.2
    },
    {
      id: '3',
      name: 'Drum Roll',
      audio_url: '/sounds/drumroll.mp3',
      play_count: 2100,
      created_at: '2023-03-10T09:15:00Z',
      description: 'Suspense building drum roll effect',
      file_size: 1536000,
      duration: 4.8
    },
    {
      id: '4',
      name: 'Booing',
      audio_url: '/sounds/booing.mp3',
      play_count: 560,
      created_at: '2023-04-05T16:20:00Z',
      description: 'Audience booing sound effect',
      file_size: 1280000,
      duration: 2.9
    },
    {
      id: '5',
      name: 'Bell Ring',
      audio_url: '/sounds/bell.mp3',
      play_count: 3400,
      created_at: '2023-05-12T11:30:00Z',
      description: 'Clear bell ringing sound',
      file_size: 512000,
      duration: 1.2
    }
  ]

  useEffect(() => {
    // Simulate API call
    const fetchSounds = async () => {
      setIsLoading(true)
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      setSounds(mockSounds)
      setIsLoading(false)
    }

    fetchSounds()
  }, [])

  const handleSoundPlay = (sound: Sound) => {
    console.log('Playing sound:', sound.name)
    // In a real app, this would update the play count
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black transition-colors duration-300">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">Enhanced Sound Buttons Demo</h1>
            <p className="text-xl max-w-3xl mx-auto">
              Modern, vibrant sound buttons with gradient colors and improved design
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Sound Collection
            </h2>
            <Link 
              href="/" 
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-16">
            <LoadingSpinner size="lg" />
            <p className="text-gray-500 dark:text-gray-400 mt-4">Loading sounds...</p>
          </div>
        ) : (
          <UnifiedSoundGrid 
            sounds={sounds} 
            onSoundPlay={handleSoundPlay}
            useEnhancedDesign={true}
          />
        )}

        {/* Features Section */}
        <section className="mt-16 bg-gray-50 dark:bg-gray-900 rounded-2xl p-8">
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-900 dark:text-white">
            Enhanced Features
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6 bg-white dark:bg-black rounded-xl shadow-sm">
              <div className="text-4xl mb-4">🎨</div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Vibrant Gradients</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Modern gradient color scheme that makes each sound button visually distinct and appealing.
              </p>
            </div>
            
            <div className="text-center p-6 bg-white dark:bg-black rounded-xl shadow-sm">
              <div className="text-4xl mb-4">✨</div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Enhanced Interactions</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Improved hover effects, shadows, and animations for a more engaging user experience.
              </p>
            </div>
            
            <div className="text-center p-6 bg-white dark:bg-black rounded-xl shadow-sm">
              <div className="text-4xl mb-4">📱</div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Responsive Design</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Fully responsive layout that works beautifully on all device sizes.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}