'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { Sound } from '../lib/supabase'

interface FavoritesContextType {
  favorites: string[]
  toggleFavorite: (soundId: string) => void
  isFavorite: (soundId: string) => boolean
  getFavoriteSounds: (allSounds: Sound[]) => Sound[]
  favoriteCount: number
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined)

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Load favorites from localStorage
    const savedFavorites = localStorage.getItem('favorites')
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites))
    }
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) {
      // Save favorites to localStorage
      localStorage.setItem('favorites', JSON.stringify(favorites))
    }
  }, [favorites, mounted])

  const toggleFavorite = (soundId: string) => {
    setFavorites(prev => {
      if (prev.includes(soundId)) {
        return prev.filter(id => id !== soundId)
      } else {
        return [...prev, soundId]
      }
    })
  }

  const isFavorite = (soundId: string) => {
    return favorites.includes(soundId)
  }

  const getFavoriteSounds = (allSounds: Sound[]) => {
    return allSounds.filter(sound => favorites.includes(sound.id))
  }

  const favoriteCount = favorites.length

  if (!mounted) {
    return (
      <FavoritesContext.Provider value={{
        favorites: [],
        toggleFavorite: () => {},
        isFavorite: () => false,
        getFavoriteSounds: () => [],
        favoriteCount: 0
      }}>
        {children}
      </FavoritesContext.Provider>
    )
  }

  return (
    <FavoritesContext.Provider value={{
      favorites,
      toggleFavorite,
      isFavorite,
      getFavoriteSounds,
      favoriteCount
    }}>
      {children}
    </FavoritesContext.Provider>
  )
}

export function useFavorites() {
  const context = useContext(FavoritesContext)
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider')
  }
  return context
}