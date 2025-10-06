'use client'

import { useMemo } from 'react'
import { Sound } from '../lib/supabase'
import SoundButton from './SoundButton'
import EnhancedSoundButton from './EnhancedSoundButton'
import ClientOnly from './ClientOnly'
import { deduplicateSounds } from '../lib/soundUtils'

interface UnifiedSoundGridProps {
  sounds: Sound[]
  onSoundPlay?: (sound: Sound) => void
  isInSoundboardView?: boolean
  useEnhancedDesign?: boolean
}

export default function UnifiedSoundGrid({ 
  sounds, 
  onSoundPlay, 
  isInSoundboardView = false,
  useEnhancedDesign = false
}: UnifiedSoundGridProps) {
  // Ensure we have unique sounds before rendering
  const uniqueSounds = useMemo(() => deduplicateSounds(sounds), [sounds]);

  if (uniqueSounds.length === 0) {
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

  const SoundComponent = useEnhancedDesign ? EnhancedSoundButton : SoundButton;

  return (
    <ClientOnly>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
        {uniqueSounds.map((sound) => (
          <SoundComponent 
            key={sound.id} 
            sound={sound} 
            onPlay={onSoundPlay}
            isInSoundboardView={isInSoundboardView}
          />
        ))}
      </div>
    </ClientOnly>
  )
}
