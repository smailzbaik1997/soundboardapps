'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Sound } from '../lib/supabase'
import SoundButton from './SoundButton'
import SkeletonSoundButton from './SkeletonSoundButton'
import ClientOnly from './ClientOnly'
import { getItemHeight, calculateVisibleItems, isInViewport } from '../lib/performanceUtils'

interface VirtualizedSoundGridProps {
  sounds: Sound[]
  onSoundPlay?: (sound: Sound) => void
  isInSoundboardView?: boolean
  isLoading?: boolean
  hasNextPage?: boolean
  onLoadMore?: () => void
}

export default function VirtualizedSoundGrid({
  sounds,
  onSoundPlay,
  isInSoundboardView = false,
  isLoading = false,
  hasNextPage = false,
  onLoadMore
}: VirtualizedSoundGridProps) {
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: 0 })
  const containerRef = useRef<HTMLDivElement>(null)
  const itemHeight = getItemHeight()
  const buffer = 5

  // Calculate visible range based on scroll position
  const updateVisibleRange = useCallback(() => {
    if (!containerRef.current) return
    
    const container = containerRef.current
    const scrollTop = container.scrollTop
    const containerHeight = container.clientHeight
    
    const start = Math.max(0, Math.floor(scrollTop / itemHeight) - buffer)
    const end = Math.min(
      sounds.length,
      start + calculateVisibleItems(containerHeight, itemHeight, buffer)
    )
    
    setVisibleRange({ start, end })
  }, [sounds.length, itemHeight])

  // Handle scroll events
  const handleScroll = useCallback(() => {
    updateVisibleRange()
    
    // Check if we need to load more
    if (onLoadMore && hasNextPage && containerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = containerRef.current
      if (scrollHeight - scrollTop - clientHeight < 500) { // 500px from bottom
        onLoadMore()
      }
    }
  }, [updateVisibleRange, onLoadMore, hasNextPage])

  // Initialize and update on resize
  useEffect(() => {
    updateVisibleRange()
    
    const handleResize = () => updateVisibleRange()
    window.addEventListener('resize', handleResize)
    
    return () => window.removeEventListener('resize', handleResize)
  }, [updateVisibleRange])

  // Update when sounds change
  useEffect(() => {
    updateVisibleRange()
  }, [sounds, updateVisibleRange])

  // Set up scroll listener
  useEffect(() => {
    const container = containerRef.current
    if (container) {
      container.addEventListener('scroll', handleScroll)
      return () => container.removeEventListener('scroll', handleScroll)
    }
  }, [handleScroll])

  if (sounds.length === 0 && !isLoading) {
    return (
      <ClientOnly>
        <div className="text-center py-16 card rounded-2xl p-12">
          <div className="text-5xl mb-4">🔊</div>
          <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--foreground)' }}>No sounds found</h3>
          <p className="text-gray-600 dark:text-gray-400">Try adjusting your search or filter criteria</p>
        </div>
      </ClientOnly>
    )
  }

  // Calculate total height for the container
  const totalHeight = sounds.length * itemHeight
  const { start, end } = visibleRange
  const visibleSounds = sounds.slice(start, end)
  
  // Create skeleton items if loading
  const skeletonItems = isLoading ? Array(10).fill(0) : []

  return (
    <ClientOnly>
      <div 
        ref={containerRef}
        className="grid grid-cols-5 gap-5 h-[calc(100vh-200px)] overflow-y-auto"
        style={{ maxHeight: 'calc(100vh - 200px)' }}
      >
        <div style={{ height: totalHeight, position: 'relative' }}>
          {visibleSounds.map((sound, index) => (
            <div 
              key={sound.id} 
              style={{ 
                position: 'absolute', 
                top: (start + index) * itemHeight,
                left: 0,
                right: 0,
                height: itemHeight
              }}
            >
              <SoundButton 
                sound={sound} 
                onPlay={onSoundPlay}
                isInSoundboardView={isInSoundboardView}
              />
            </div>
          ))}
          
          {/* Skeleton loading items */}
          {skeletonItems.map((_, index) => (
            <div 
              key={`skeleton-${index}`} 
              style={{ 
                position: 'absolute', 
                top: (sounds.length + index) * itemHeight,
                left: 0,
                right: 0,
                height: itemHeight
              }}
            >
              <SkeletonSoundButton />
            </div>
          ))}
        </div>
      </div>
    </ClientOnly>
  )
}