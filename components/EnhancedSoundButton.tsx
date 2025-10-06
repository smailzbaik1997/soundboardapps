'use client'

import React, { useState, useContext, useCallback, useRef, useMemo } from 'react'
import { Play, Pause, MoreVertical, Heart, Plus, Check, X } from 'lucide-react'
import { Sound } from '../lib/supabase'
import { useFavorites } from '../contexts/FavoritesContext'
import { useSoundboard } from '../contexts/SoundboardContext'
import ClientOnly from './ClientOnly'
import SoundActionsModal from './SoundActionsModal'

// Create a context to detect if we're in the soundboard view
const SoundboardViewContext = React.createContext(false)

interface EnhancedSoundButtonProps {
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

// Create a global audio pool to reuse audio elements
const audioPool: HTMLAudioElement[] = [];

// Function to get an audio element from the pool
function getAudioElement(): HTMLAudioElement {
  if (audioPool.length > 0) {
    return audioPool.pop()!;
  }
  return new Audio();
}

// Function to return an audio element to the pool
function releaseAudioElement(audio: HTMLAudioElement) {
  audio.pause();
  audio.currentTime = 0;
  audioPool.push(audio);
}

// Enhanced color palette with more vibrant and modern colors
const enhancedColors = [
  { bg: 'bg-gradient-to-br from-red-500 to-orange-500', text: 'text-white', ring: 'ring-red-300' },
  { bg: 'bg-gradient-to-br from-blue-500 to-indigo-600', text: 'text-white', ring: 'ring-blue-300' },
  { bg: 'bg-gradient-to-br from-green-500 to-emerald-600', text: 'text-white', ring: 'ring-green-300' },
  { bg: 'bg-gradient-to-br from-yellow-400 to-orange-500', text: 'text-gray-900', ring: 'ring-yellow-300' },
  { bg: 'bg-gradient-to-br from-purple-500 to-fuchsia-600', text: 'text-white', ring: 'ring-purple-300' },
  { bg: 'bg-gradient-to-br from-pink-500 to-rose-600', text: 'text-white', ring: 'ring-pink-300' },
  { bg: 'bg-gradient-to-br from-indigo-500 to-violet-600', text: 'text-white', ring: 'ring-indigo-300' },
  { bg: 'bg-gradient-to-br from-orange-500 to-amber-500', text: 'text-gray-900', ring: 'ring-orange-300' },
  { bg: 'bg-gradient-to-br from-teal-500 to-cyan-600', text: 'text-white', ring: 'ring-teal-300' },
  { bg: 'bg-gradient-to-br from-cyan-500 to-sky-600', text: 'text-gray-900', ring: 'ring-cyan-300' },
  { bg: 'bg-gradient-to-br from-lime-500 to-green-600', text: 'text-gray-900', ring: 'ring-lime-300' },
  { bg: 'bg-gradient-to-br from-emerald-500 to-teal-600', text: 'text-white', ring: 'ring-emerald-300' },
  { bg: 'bg-gradient-to-br from-rose-500 to-pink-600', text: 'text-white', ring: 'ring-rose-300' },
  { bg: 'bg-gradient-to-br from-violet-500 to-purple-600', text: 'text-white', ring: 'ring-violet-300' },
  { bg: 'bg-gradient-to-br from-amber-400 to-yellow-500', text: 'text-gray-900', ring: 'ring-amber-300' },
  { bg: 'bg-gradient-to-br from-sky-500 to-blue-600', text: 'text-white', ring: 'ring-sky-300' },
]

// Generate a consistent enhanced color for a sound based on its ID
function getEnhancedSoundColor(soundId: string) {
  // Create a simple hash from the sound ID
  let hash = 0
  for (let i = 0; i < soundId.length; i++) {
    const char = soundId.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  
  // Use absolute value to ensure positive index
  const index = Math.abs(hash) % enhancedColors.length
  return enhancedColors[index]
}

export default function EnhancedSoundButton({ sound, onPlay, isInSoundboardView: propIsInSoundboardView }: EnhancedSoundButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [showActionsModal, setShowActionsModal] = useState(false)
  const { toggleFavorite, isFavorite } = useFavorites()
  const { addToSoundboard, removeFromSoundboard, isInSoundboard } = useSoundboard()
  const contextIsInSoundboardView = useContext(SoundboardViewContext)
  
  // Use prop value if provided, otherwise use context value
  const isInSoundboardView = propIsInSoundboardView !== undefined ? propIsInSoundboardView : contextIsInSoundboardView
  
  // Memoize enhanced sound color to prevent recalculation
  const soundColor = useMemo(() => getEnhancedSoundColor(sound.id), [sound.id])
  const isLiked = useMemo(() => isFavorite(sound.id), [isFavorite, sound.id])
  const isInBoard = useMemo(() => isInSoundboard(sound.id), [isInSoundboard, sound.id])

  // Memoize handlers to prevent unnecessary re-renders
  const handlePlay = useCallback(async () => {
    try {
      if (isPlaying && audioRef.current) {
        audioRef.current.pause()
        setIsPlaying(false)
        releaseAudioElement(audioRef.current)
        audioRef.current = null
        return
      }

      if (audioRef.current) {
        audioRef.current.currentTime = 0
      } else {
        const newAudio = getAudioElement()
        newAudio.src = sound.audio_url
        newAudio.addEventListener('ended', () => {
          setIsPlaying(false)
          releaseAudioElement(newAudio)
          audioRef.current = null
        })
        newAudio.addEventListener('error', () => {
          setIsPlaying(false)
          releaseAudioElement(newAudio)
          audioRef.current = null
        })
        audioRef.current = newAudio
        await newAudio.play()
      }

      if (!isPlaying && audioRef.current) {
        await audioRef.current.play()
        setIsPlaying(true)
        onPlay?.(sound)
      }
    } catch (error) {
      console.error('Error playing sound:', error)
      setIsPlaying(false)
      if (audioRef.current) {
        releaseAudioElement(audioRef.current)
        audioRef.current = null
      }
    }
  }, [isPlaying, sound, onPlay])

  const handleAddToSoundboard = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    addToSoundboard(sound.id);
  }, [addToSoundboard, sound.id]);

  const handleRemoveFromSoundboard = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    removeFromSoundboard(sound.id);
  }, [removeFromSoundboard, sound.id]);

  const handleToggleFavorite = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(sound.id);
  }, [toggleFavorite, sound.id]);

  const handleShowActionsModal = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setShowActionsModal(true);
  }, []);

  // Clean up audio on unmount
  React.useEffect(() => {
    return () => {
      if (audioRef.current) {
        releaseAudioElement(audioRef.current);
      }
    };
  }, []);

  return (
    <ClientOnly>
      <>
        <div className={`sound-button card relative group cursor-pointer overflow-hidden rounded-2xl transition-all duration-300 hover:shadow-xl ${
          isPlaying ? `pulse ring-4 ${soundColor.ring} ring-opacity-30` : ''
        }`}
        style={{ 
          backgroundColor: 'var(--background)', 
          color: 'var(--foreground)',
          borderColor: 'var(--border)'
        }}>
          {/* Main Clickable Area */}
          <div 
            className="cursor-pointer p-6" 
            onClick={handlePlay}
            onKeyPress={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                handlePlay();
              }
            }}
            tabIndex={0}
            role="button"
            aria-label={`Play ${sound.name} sound`}
          >
            {/* Play Button - Large and Centered with enhanced design */}
            <div className="flex justify-center mb-4">
              <div
                className={`flex items-center justify-center w-20 h-20 md:w-24 md:h-24 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 ${soundColor.bg} ${soundColor.text}`}
              >
                {isPlaying ? (
                  <Pause className="w-10 h-10 md:w-12 md:h-12" />
                ) : (
                  <Play className="w-10 h-10 md:w-12 md:h-12 ml-1" />
                )}
              </div>
            </div>

            {/* Content */}
            <div className="text-center">
              <h3 className="text-lg md:text-xl font-bold mb-2 line-clamp-2 leading-tight" style={{ color: 'var(--foreground)' }}>{sound.name}</h3>
              
              {sound.description && (
                <p className="text-sm mb-3 line-clamp-2 leading-relaxed text-gray-600 dark:text-gray-300">{sound.description}</p>
              )}
              
              {/* Stats */}
              <div className="flex justify-center items-center text-xs text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
                    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/>
                  </svg>
                  {sound.play_count} plays
                </span>
                <span className="mx-2">•</span>
                <span>{new Date(sound.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
          
          {/* Action Buttons - Positioned under the sound button with enhanced design */}
          <div className="px-4 pb-4 flex gap-2 justify-center">
            {/* Soundboard Action Button (Add/Remove) - Enhanced size and design */}
            <ClientOnly>
              {isInSoundboardView ? (
                // Remove from Soundboard Button (when in soundboard view)
                <button
                  onClick={handleRemoveFromSoundboard}
                  className="p-3 rounded-full transition-all duration-200 bg-gradient-to-br from-red-500 to-orange-500 text-white hover:from-red-600 hover:to-orange-600 shadow-md hover:shadow-lg"
                  title="Remove from Soundboard"
                  aria-label="Remove from Soundboard"
                >
                  <X className="w-5 h-5" />
                </button>
              ) : (
                // Add to Soundboard Button (when not in soundboard view)
                <button
                  onClick={handleAddToSoundboard}
                  className={`p-3 rounded-full transition-all duration-200 shadow-md hover:shadow-lg ${
                    isInBoard 
                      ? 'bg-gradient-to-br from-green-500 to-emerald-600 text-white scale-110' 
                      : 'bg-gray-100 text-gray-400 hover:bg-gradient-to-br hover:from-blue-500 hover:to-indigo-600 hover:text-white dark:bg-gray-700 dark:hover:from-purple-500 dark:hover:to-fuchsia-600'
                  }`}
                  aria-label={isInBoard ? "In soundboard" : "Add to soundboard"}
                >
                  {isInBoard ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <Plus className="w-5 h-5" />
                  )}
                </button>
              )}
            </ClientOnly>
            
            {/* Favorite Button - Enhanced size and design */}
            <ClientOnly>
              <button
                onClick={handleToggleFavorite}
                className={`p-3 rounded-full transition-all duration-200 shadow-md hover:shadow-lg ${
                  isLiked 
                    ? 'bg-gradient-to-br from-red-500 to-rose-600 text-white scale-110' 
                    : 'bg-gray-100 text-gray-400 hover:bg-gradient-to-br hover:from-red-500 hover:to-orange-500 hover:text-white dark:bg-gray-700 dark:hover:from-pink-500 dark:hover:to-rose-600'
                }`}
                aria-label={isLiked ? "Remove from favorites" : "Add to favorites"}
              >
                <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
              </button>
            </ClientOnly>
            
            {/* More Actions Button - Enhanced size and design */}
            <button
              onClick={handleShowActionsModal}
              className="p-3 rounded-full transition-all duration-200 bg-gray-100 text-gray-400 hover:bg-gradient-to-br hover:from-gray-500 hover:to-gray-700 hover:text-white shadow-md hover:shadow-lg dark:bg-gray-700 dark:hover:from-gray-600 dark:hover:to-gray-800"
              aria-label="More actions"
            >
              <MoreVertical className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Actions Modal */}
        <SoundActionsModal
          sound={sound}
          isOpen={showActionsModal}
          onClose={() => setShowActionsModal(false)}
        />
      </>
    </ClientOnly>
  )
}