'use client'

import { useState, useEffect } from 'react'
import { Play, Pause } from 'lucide-react'
import { Sound } from '../../../../lib/supabase'
import { getSoundColor, parseSlug } from '../../../../lib/colors'

interface EmbedPageProps {
  params: Promise<{ id: string }>
}

export default function EmbedPage({ params }: EmbedPageProps) {
  const [sound, setSound] = useState<Sound | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null)

  useEffect(() => {
    const fetchSound = async () => {
      try {
        // Unwrap params properly for Next.js 15
        const { id } = await params
        
        // Try to fetch by ID first, then by name if that fails
        let response = await fetch(`/api/sound/${id}`)
        if (!response.ok) {
          // If ID fetch fails, try fetching by name using parseSlug
          const decodedName = parseSlug(id)
          response = await fetch(`/api/sounds?search=${encodeURIComponent(decodedName)}&limit=1`)
          if (response.ok) {
            const data = await response.json()
            if (data && data.length > 0) {
              setSound(data[0])
            } else {
              setError('Sound not found')
            }
          } else {
            setError('Sound not found')
          }
        } else {
          const data = await response.json()
          setSound(data)
        }
      } catch (err) {
        setError('Failed to load sound')
      } finally {
        setLoading(false)
      }
    }

    fetchSound()
  }, [params])

  const handlePlay = async () => {
    if (!sound) return

    try {
      if (isPlaying && audio) {
        audio.pause()
        setIsPlaying(false)
        return
      }

      if (audio) {
        audio.currentTime = 0
      } else {
        const newAudio = new Audio(sound.audio_url)
        newAudio.addEventListener('ended', () => setIsPlaying(false))
        newAudio.addEventListener('error', () => setIsPlaying(false))
        setAudio(newAudio)
        await newAudio.play()
      }

      if (!isPlaying) {
        await audio?.play()
        setIsPlaying(true)
        
        // Increment play count
        // Unwrap params properly for Next.js 15
        const { id } = await params
        fetch(`/api/sounds/${sound.id}`, { method: 'PATCH' }).catch(console.error)
      }
    } catch (error) {
      console.error('Error playing sound:', error)
      setIsPlaying(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (error || !sound) {
    return (
      <div className="flex items-center justify-center h-full text-red-500">
        {error || 'Sound not found'}
      </div>
    )
  }

  const soundColor = getSoundColor(sound.id)

  return (
    <div className="p-4 h-full bg-[var(--background)] flex items-center justify-center">
      <div
        className={`rounded-2xl border border-slate-200 bg-white/95 shadow-sm shadow-slate-200/80 w-full max-w-xs p-4 transition-all duration-200 dark:border-white/10 dark:bg-slate-950/95 dark:shadow-slate-950/60 ${
          isPlaying ? `ring-2 ${soundColor.ring}` : ''
        }`}
      >
        <div className="text-center mb-3">
          <h3 className="font-semibold text-slate-900 dark:text-slate-50 text-sm truncate">
            {sound.name}
          </h3>
          {sound.description && (
            <p className="text-slate-600 dark:text-slate-300 text-xs mt-1 line-clamp-2">
              {sound.description}
            </p>
          )}
        </div>
        
        <div className="flex justify-center mb-3">
          <button
            onClick={handlePlay}
            className={`flex items-center justify-center w-16 h-16 rounded-full transition-all duration-200 text-white ${
              soundColor.bg
            } ${
              soundColor.hover
            }`}
          >
            {isPlaying ? (
              <Pause className="w-8 h-8" />
            ) : (
              <Play className="w-8 h-8 ml-1" />
            )}
          </button>
        </div>
        
        <div className="text-center">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center justify-center gap-1">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/>
              </svg>
              {sound.play_count} plays
            </span>
          </div>
          <div className="text-xs text-slate-400 mt-1">
            Powered by SoundBoardApps
          </div>
        </div>
      </div>
    </div>
  )
}