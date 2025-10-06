'use client'

export const runtime = "edge";

import React, { useState } from 'react'
import Link from 'next/link'
import { Sound } from '../../../lib/supabase'
import SoundButton from '../../../components/SoundButton'
import EnhancedSoundButton from '../../../components/EnhancedSoundButton'
import ClientOnly from '../../../components/ClientOnly'

export default function SoundButtonComparison() {
  // Mock sound data for demonstration
  const mockSound: Sound = {
    id: 'demo-1',
    name: 'Demo Sound',
    audio_url: '/sounds/demo.mp3',
    play_count: 1240,
    created_at: '2023-01-15T10:30:00Z',
    description: 'This is a demo sound for comparison',
    file_size: 1024000,
    duration: 3.5
  }

  const handleSoundPlay = (sound: Sound) => {
    console.log('Playing sound:', sound.name)
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black transition-colors duration-300">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">Sound Button Comparison</h1>
            <p className="text-xl max-w-3xl mx-auto">
              Compare the original sound buttons with the enhanced version
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8 text-center">
          <Link 
            href="/" 
            className="inline-block px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors mb-8"
          >
            Back to Home
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Original Sound Button */}
          <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-center mb-6 text-gray-900 dark:text-white">
              Original Sound Button
            </h2>
            <div className="flex justify-center">
              <div className="w-64">
                <SoundButton 
                  sound={mockSound} 
                  onPlay={handleSoundPlay}
                />
              </div>
            </div>
            <div className="mt-6 text-gray-600 dark:text-gray-300">
              <h3 className="font-semibold mb-2">Features:</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Solid color backgrounds</li>
                <li>Simple hover effects</li>
                <li>Basic shadow effects</li>
                <li>Standard button design</li>
              </ul>
            </div>
          </div>

          {/* Enhanced Sound Button */}
          <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-center mb-6 text-gray-900 dark:text-white">
              Enhanced Sound Button
            </h2>
            <div className="flex justify-center">
              <div className="w-64">
                <EnhancedSoundButton 
                  sound={mockSound} 
                  onPlay={handleSoundPlay}
                />
              </div>
            </div>
            <div className="mt-6 text-gray-600 dark:text-gray-300">
              <h3 className="font-semibold mb-2">Features:</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Gradient color backgrounds</li>
                <li>Enhanced hover effects with scaling</li>
                <li>Improved shadow effects</li>
                <li>Modern rounded design</li>
                <li>Better visual feedback</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Comparison Section */}
        <section className="mt-16 bg-gray-50 dark:bg-gray-900 rounded-2xl p-8">
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-900 dark:text-white">
            Key Improvements
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center p-6 bg-white dark:bg-black rounded-xl shadow-sm">
              <div className="text-3xl mb-3">🎨</div>
              <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Vibrant Gradients</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Modern gradient backgrounds instead of solid colors
              </p>
            </div>
            
            <div className="text-center p-6 bg-white dark:bg-black rounded-xl shadow-sm">
              <div className="text-3xl mb-3">✨</div>
              <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Enhanced Effects</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Improved hover animations and scaling effects
              </p>
            </div>
            
            <div className="text-center p-6 bg-white dark:bg-black rounded-xl shadow-sm">
              <div className="text-3xl mb-3">📱</div>
              <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Better Feedback</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Clearer visual feedback for user interactions
              </p>
            </div>
            
            <div className="text-center p-6 bg-white dark:bg-black rounded-xl shadow-sm">
              <div className="text-3xl mb-3">🔧</div>
              <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Easy Integration</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Drop-in replacement with same API
              </p>
            </div>
          </div>
        </section>

        {/* Usage Instructions */}
        <section className="mt-12 bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-center mb-6 text-gray-900 dark:text-white">
            How to Use Enhanced Sound Buttons
          </h2>
          <div className="max-w-3xl mx-auto">
            <ol className="list-decimal pl-6 space-y-4 text-gray-700 dark:text-gray-300">
              <li>
                <span className="font-semibold">Import the component:</span>
                <pre className="bg-gray-800 text-gray-100 p-4 rounded-lg mt-2 text-sm overflow-x-auto">
                  import EnhancedSoundButton from '../components/EnhancedSoundButton'
                </pre>
              </li>
              <li>
                <span className="font-semibold">Use in your JSX:</span>
                <pre className="bg-gray-800 text-gray-100 p-4 rounded-lg mt-2 text-sm overflow-x-auto">
                  {`<EnhancedSoundButton 
  sound={soundData} 
  onPlay={handleSoundPlay}
/>`}
                </pre>
              </li>
              <li>
                <span className="font-semibold">Replace existing SoundButton components:</span>
                <p className="mt-2">
                  Simply replace imports and component names from <code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">SoundButton</code> to <code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">EnhancedSoundButton</code>
                </p>
              </li>
            </ol>
          </div>
        </section>
      </main>
    </div>
  )
}