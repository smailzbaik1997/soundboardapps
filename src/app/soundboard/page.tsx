'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import ClientOnly from '../../../components/ClientOnly'
import Footer from '../../../components/Footer'
import SoundButton from '../../../components/SoundButton'
import { Sound } from '../../../lib/supabase'
import { useSoundboard } from '../../../contexts/SoundboardContext'
import { deduplicateSounds } from '../../../lib/soundUtils'
import { fetchWithCache } from '../../../lib/cache'

export default function SoundboardPage() {
  const [sounds, setSounds] = useState<Sound[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const { soundboardSounds } = useSoundboard()

  const fetchSounds = useCallback(async () => {
    try {
      const soundIds = soundboardSounds
      if (!soundIds || soundIds.length === 0) {
        setSounds([])
        return
      }

      const params = new URLSearchParams()
      soundIds.forEach((id) => params.append('ids', id))

      const response = await fetchWithCache(
        `/api/sounds?${params.toString()}`,
        { method: 'GET' },
        5 * 60 * 1000
      )

      if (response.ok) {
        const data = await response.json()
        setSounds(deduplicateSounds(data))
      }
    } catch (error) {
      console.error('Failed to fetch sounds:', error)
    }
  }, [soundboardSounds])

  useEffect(() => {
    setIsLoading(true)
    fetchSounds().finally(() => setIsLoading(false))
  }, [fetchSounds])

  const handleSoundPlay = async (sound: Sound) => {
    try {
      await fetch(`/api/sounds/${sound.id}`, { method: 'PATCH' })
    } catch (error) {
      console.error('Failed to update play count:', error)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-white mb-2">My Soundboard</h1>
        <p className="text-slate-400 mb-8">{sounds.length} sounds</p>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : sounds.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-slate-400 mb-4">Your soundboard is empty</p>
            <Link href="/" className="text-indigo-400 hover:text-indigo-300">
              Add sounds →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {sounds.map((sound) => (
              <SoundButton key={sound.id} sound={sound} onPlay={handleSoundPlay} isInSoundboardView />
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
