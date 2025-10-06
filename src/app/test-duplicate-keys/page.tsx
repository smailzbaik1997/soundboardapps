'use client'

export const runtime = "edge";

import { useState, useEffect } from 'react'
import { Sound } from '../../../lib/supabase'
import UnifiedSoundGrid from '../../../components/UnifiedSoundGrid'
import { deduplicateSounds, mergeSounds } from '../../../lib/soundUtils'

export default function TestDuplicateKeys() {
  const [sounds, setSounds] = useState<Sound[]>([])
  const [status, setStatus] = useState('')

  // Create test sounds with some duplicates
  const createTestSounds = (): Sound[] => {
    const baseSounds: Sound[] = [
      {
        id: '1',
        name: 'Sound 1',
        audio_url: '/sounds/1.mp3',
        play_count: 10,
        created_at: '2023-01-01T00:00:00Z'
      },
      {
        id: '2',
        name: 'Sound 2',
        audio_url: '/sounds/2.mp3',
        play_count: 20,
        created_at: '2023-01-02T00:00:00Z'
      },
      {
        id: '3',
        name: 'Sound 3',
        audio_url: '/sounds/3.mp3',
        play_count: 30,
        created_at: '2023-01-03T00:00:00Z'
      }
    ]

    // Add some duplicates
    const duplicateSounds: Sound[] = [
      {
        id: '1', // Duplicate ID
        name: 'Sound 1 Duplicate',
        audio_url: '/sounds/1-dup.mp3',
        play_count: 15,
        created_at: '2023-01-04T00:00:00Z'
      },
      {
        id: '4',
        name: 'Sound 4',
        audio_url: '/sounds/4.mp3',
        play_count: 40,
        created_at: '2023-01-05T00:00:00Z'
      },
      {
        id: '2', // Another duplicate ID
        name: 'Sound 2 Duplicate',
        audio_url: '/sounds/2-dup.mp3',
        play_count: 25,
        created_at: '2023-01-06T00:00:00Z'
      }
    ]

    return [...baseSounds, ...duplicateSounds]
  }

  useEffect(() => {
    // Test deduplication
    const testSounds = createTestSounds()
    const deduplicated = deduplicateSounds(testSounds)
    
    setStatus(`Original: ${testSounds.length} sounds, Deduplicated: ${deduplicated.length} sounds`)
    setSounds(deduplicated)
  }, [])

  const handleAddMoreSounds = () => {
    const newSounds: Sound[] = [
      {
        id: '5',
        name: 'Sound 5',
        audio_url: '/sounds/5.mp3',
        play_count: 50,
        created_at: '2023-01-07T00:00:00Z'
      },
      {
        id: '1', // Duplicate of existing sound
        name: 'Sound 1 Again',
        audio_url: '/sounds/1-again.mp3',
        play_count: 12,
        created_at: '2023-01-08T00:00:00Z'
      },
      {
        id: '6',
        name: 'Sound 6',
        audio_url: '/sounds/6.mp3',
        play_count: 60,
        created_at: '2023-01-09T00:00:00Z'
      }
    ]
    
    setSounds(prevSounds => mergeSounds(prevSounds, newSounds))
    setStatus(prev => `${prev}, After merge: ${mergeSounds(sounds, newSounds).length} sounds`)
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black p-8">
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Duplicate Keys Test</h1>
      
      <div className="mb-6 p-4 bg-blue-100 dark:bg-blue-900 rounded-lg">
        <p className="text-blue-800 dark:text-blue-200">{status}</p>
      </div>
      
      <button 
        onClick={handleAddMoreSounds}
        className="mb-6 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
      >
        Add More Sounds (with duplicates)
      </button>
      
      <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Sound Grid</h2>
        <UnifiedSoundGrid sounds={sounds} />
      </div>
      
      <div className="mt-8 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Sound IDs in State:</h3>
        <ul className="list-disc pl-5 text-gray-800 dark:text-gray-200">
          {sounds.map(sound => (
            <li key={sound.id}>{sound.id}: {sound.name}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}