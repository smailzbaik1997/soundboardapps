'use client'

import React, { useState, useContext, useCallback, useRef, useMemo, useEffect, createContext } from 'react'
import { Play, Pause, MoreVertical, Heart, Plus, Check, X } from 'lucide-react'
import { Sound } from '../lib/supabase'
import { getSoundColor, createSlug } from '../lib/colors'
import { useFavorites } from '../contexts/FavoritesContext'
import { useSoundboard } from '../contexts/SoundboardContext'
import ClientOnly from './ClientOnly'
import { useRouter } from 'next/navigation'

// Global audio context to manage currently playing sound
const AudioPlayingContext = createContext<{
  playingId: string | null
  setPlayingId: (id: string | null) => void
}>({
  playingId: null,
  setPlayingId: () => {}
})

const SoundboardViewContext = React.createContext(false)

interface SoundButtonProps {
  sound: Sound
  onPlay?: (sound: Sound) => void
  isInSoundboardView?: boolean
}

export function SoundboardViewProvider({ children, isInSoundboardView }: { children: React.ReactNode, isInSoundboardView: boolean }) {
  return (
    <SoundboardViewContext.Provider value={isInSoundboardView}>
      {children}
    </SoundboardViewContext.Provider>
  )
}

export function AudioPlayingProvider({ children }: { children: React.ReactNode }) {
  const [playingId, setPlayingId] = useState<string | null>(null)
  
  return (
    <AudioPlayingContext.Provider value={{ playingId, setPlayingId }}>
      {children}
    </AudioPlayingContext.Provider>
  )
}

export function useAudioPlaying() {
  return useContext(AudioPlayingContext)
}

// Preload cache
const preloadCache = new Map<string, HTMLAudioElement>()
const MAX_PRELOAD = 10

function preloadSound(url: string) {
  if (preloadCache.has(url) || preloadCache.size >= MAX_PRELOAD) return
  
  const audio = new Audio()
  audio.preload = 'auto'
  audio.src = url
  audio.load()
  preloadCache.set(url, audio)
}

function getPreloadedAudio(url: string): HTMLAudioElement | null {
  const cached = preloadCache.get(url)
  if (cached) {
    cached.currentTime = 0
    return cached
  }
  return null
}

export default function SoundButton({ sound, onPlay, isInSoundboardView: propIsInSoundboardView }: SoundButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const router = useRouter()
  const { toggleFavorite, isFavorite } = useFavorites()
  const { addToSoundboard, removeFromSoundboard, isInSoundboard } = useSoundboard()
  const { playingId, setPlayingId } = useAudioPlaying()
  const contextIsInSoundboardView = useContext(SoundboardViewContext)
  const buttonRef = useRef<HTMLDivElement>(null)
  
  const isInSoundboardView = propIsInSoundboardView !== undefined ? propIsInSoundboardView : contextIsInSoundboardView
  
  const soundColor = useMemo(() => getSoundColor(sound.id), [sound.id])
  const isLiked = useMemo(() => isFavorite(sound.id), [isFavorite, sound.id])
  const isInBoard = useMemo(() => isInSoundboard(sound.id), [isInSoundboard, sound.id])
  const isThisPlaying = playingId === sound.id

  // Preload on hover
  useEffect(() => {
    if (isHovered && sound.audio_url) {
      preloadSound(sound.audio_url)
    }
  }, [isHovered, sound.audio_url])

  // Preload when in viewport
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && sound.audio_url) {
          preloadSound(sound.audio_url)
        }
      },
      { threshold: 0.1 }
    )

    if (buttonRef.current) {
      observer.observe(buttonRef.current)
    }

    return () => observer.disconnect()
  }, [sound.audio_url])

  // Stop this sound if another sound starts playing
  useEffect(() => {
    if (playingId && playingId !== sound.id && audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
      setIsPlaying(false)
    }
  }, [playingId, sound.id])

  const handlePlay = useCallback(async () => {
    try {
      // If this sound is already playing, stop it
      if (isPlaying) {
        if (audioRef.current) {
          audioRef.current.pause()
          audioRef.current = null
        }
        setIsPlaying(false)
        setPlayingId(null)
        return
      }

      // Stop any currently playing sound first
      if (playingId && playingId !== sound.id) {
        // The useEffect above will handle stopping the previous sound
      }

      // Set this as the playing sound
      setPlayingId(sound.id)

      // Try to get preloaded audio first
      let audio = getPreloadedAudio(sound.audio_url)
      
      if (audio) {
        audioRef.current = audio
      } else {
        audio = new Audio()
        audio.src = sound.audio_url
        audioRef.current = audio
      }

      audio.addEventListener('ended', () => {
        setIsPlaying(false)
        setPlayingId(null)
        audioRef.current = null
      })
      audio.addEventListener('error', () => {
        setIsPlaying(false)
        setPlayingId(null)
        audioRef.current = null
      })

      await audio.play()
      setIsPlaying(true)
      onPlay?.(sound)
    } catch (error) {
      console.error('Error playing sound:', error)
      setIsPlaying(false)
      setPlayingId(null)
      audioRef.current = null
    }
  }, [isPlaying, playingId, sound, onPlay, setPlayingId])

  const handleAddToSoundboard = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    addToSoundboard(sound.id)
  }, [addToSoundboard, sound.id])

  const handleRemoveFromSoundboard = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    removeFromSoundboard(sound.id)
  }, [removeFromSoundboard, sound.id])

  const handleToggleFavorite = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    toggleFavorite(sound.id)
  }, [toggleFavorite, sound.id])

  const handleOpenDetails = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    const slug = createSlug(sound.name)
    router.push(`/sounds/${slug}`)
  }, [router, sound.name])

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [])

  return (
    <ClientOnly>
      <div 
        ref={buttonRef}
        className="relative group cursor-pointer rounded-xl border border-slate-700 bg-slate-900 hover:border-slate-600 transition-all duration-200 hover:-translate-y-1"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div 
          className="cursor-pointer p-4" 
          onClick={handlePlay}
          onKeyPress={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              handlePlay()
            }
          }}
          tabIndex={0}
          role="button"
          aria-label={`Play ${sound.name} sound`}
        >
          <div className="flex justify-center mb-3">
            <div
              className={`flex items-center justify-center w-14 h-14 rounded-xl text-white ${soundColor.bg} ${soundColor.hover}`}
            >
              {isThisPlaying ? (
                <Pause className="w-7 h-7" />
              ) : (
                <Play className="w-7 h-7 ml-1" />
              )}
            </div>
          </div>

          <div className="text-center">
            <h3 className="text-sm font-medium mb-1 line-clamp-2 text-white">
              {sound.name}
            </h3>
            
            {sound.description && (
              <p className="text-xs text-slate-400 line-clamp-2 mb-2">
                {sound.description}
              </p>
            )}
            
            <div className="text-xs text-slate-500">
              {sound.play_count} plays
            </div>
          </div>
        </div>
        
        <div className="px-3 pb-3 flex gap-2 justify-center">
          {isInSoundboardView ? (
            <button
              onClick={handleRemoveFromSoundboard}
              className="p-2 rounded-lg bg-rose-900/50 text-rose-400 hover:bg-rose-900/70 transition-colors"
              title="Remove from Soundboard"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleAddToSoundboard}
              className={`p-2 rounded-lg transition-colors ${
                isInBoard
                  ? 'bg-emerald-900/50 text-emerald-400'
                  : 'bg-slate-800 text-slate-400 hover:bg-emerald-900/50 hover:text-emerald-400'
              }`}
            >
              {isInBoard ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </button>
          )}
          
          <button
            onClick={handleToggleFavorite}
            className={`p-2 rounded-lg transition-colors ${
              isLiked
                ? 'bg-rose-900/50 text-rose-400'
                : 'bg-slate-800 text-slate-400 hover:bg-rose-900/50 hover:text-rose-400'
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
          </button>
          
          <button
            onClick={handleOpenDetails}
            className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 transition-colors"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </div>
    </ClientOnly>
  )
}
