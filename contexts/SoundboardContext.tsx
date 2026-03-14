'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { Sound } from '../lib/supabase'

interface SoundboardContextType {
  soundboardSounds: string[]
  addToSoundboard: (soundId: string) => void
  removeFromSoundboard: (soundId: string) => void
  isInSoundboard: (soundId: string) => boolean
  getSoundboardSounds: (allSounds: Sound[]) => Sound[]
  soundboardCount: number
}

const SoundboardContext = createContext<SoundboardContextType | undefined>(undefined)

export function SoundboardProvider({ children }: { children: React.ReactNode }) {
  const [soundboardSounds, setSoundboardSounds] = useState<string[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Load soundboard from localStorage
    const savedSoundboard = localStorage.getItem('soundboard')
    if (savedSoundboard) {
      setSoundboardSounds(JSON.parse(savedSoundboard))
    }
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) {
      // Save soundboard to localStorage
      localStorage.setItem('soundboard', JSON.stringify(soundboardSounds))
    }
  }, [soundboardSounds, mounted])

  const addToSoundboard = (soundId: string) => {
    setSoundboardSounds(prev => {
      if (!prev.includes(soundId)) {
        return [...prev, soundId]
      }
      return prev
    })
  }

  const removeFromSoundboard = (soundId: string) => {
    setSoundboardSounds(prev => prev.filter(id => id !== soundId))
  }

  const isInSoundboard = (soundId: string) => {
    return soundboardSounds.includes(soundId)
  }

  const getSoundboardSounds = (allSounds: Sound[]) => {
    return allSounds.filter(sound => soundboardSounds.includes(sound.id))
  }

  const soundboardCount = soundboardSounds.length

  if (!mounted) {
    return (
      <SoundboardContext.Provider value={{
        soundboardSounds: [],
        addToSoundboard: () => {},
        removeFromSoundboard: () => {},
        isInSoundboard: () => false,
        getSoundboardSounds: () => [],
        soundboardCount: 0
      }}>
        {children}
      </SoundboardContext.Provider>
    )
  }

  return (
    <SoundboardContext.Provider value={{
      soundboardSounds,
      addToSoundboard,
      removeFromSoundboard,
      isInSoundboard,
      getSoundboardSounds,
      soundboardCount
    }}>
      {children}
    </SoundboardContext.Provider>
  )
}

export function useSoundboard() {
  const context = useContext(SoundboardContext)
  if (context === undefined) {
    throw new Error('useSoundboard must be used within a SoundboardProvider')
  }
  return context
}