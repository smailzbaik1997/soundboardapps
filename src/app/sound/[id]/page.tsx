'use client'

export const runtime = "edge";

import { useState, useEffect } from 'react'
import { ArrowLeft, Download, Share, Code } from 'lucide-react'
import Link from 'next/link'
import { Sound } from '../../../../lib/supabase'
import SoundButton from '../../../../components/SoundButton'
import SoundActionsModal from '../../../../components/SoundActionsModal'

interface SoundPageProps {
  params: Promise<{ id: string }>
}

export default function SoundPage({ params }: SoundPageProps) {
  const [sound, setSound] = useState<Sound | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showActionsModal, setShowActionsModal] = useState(false)

  useEffect(() => {
    const fetchSound = async () => {
      try {
        // Unwrap params properly for Next.js 15
        const { id } = await params
        
        // Try to fetch by ID first, then by name if that fails
        let response = await fetch(`/api/sound/${id}`)
        if (!response.ok) {
          // If ID fetch fails, try fetching by name (URL-decoded)
          const decodedName = decodeURIComponent(id)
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

  const handleSoundPlay = async (sound: Sound) => {
    try {
      // Unwrap params properly for Next.js 15
      const { id } = await params
      await fetch(`/api/sounds/${sound.id}`, {
        method: 'PATCH'
      })
      setSound(prevSound => 
        prevSound ? { ...prevSound, play_count: prevSound.play_count + 1 } : null
      )
    } catch (error) {
      console.error('Failed to update play count:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (error || !sound) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Sound Not Found</h1>
          <p className="text-gray-600 mb-4">{error || 'The sound you\'re looking for doesn\'t exist.'}</p>
          <Link 
            href="/"
            className="inline-flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link 
              href="/"
              className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to SoundBoardApps
            </Link>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowActionsModal(true)}
                className="inline-flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded-md transition-colors text-sm"
              >
                <Share className="w-4 h-4" />
                Share
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{sound.name}</h1>
          {sound.description && (
            <p className="text-gray-600 text-lg">{sound.description}</p>
          )}
        </div>

        {/* Sound Player */}
        <div className="flex justify-center mb-8">
          <div className="w-full max-w-md">
            <SoundButton sound={sound} onPlay={handleSoundPlay} />
          </div>
        </div>

        {/* Sound Info */}
        <div className="bg-white rounded-lg shadow-sm p-6 max-w-md mx-auto">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Sound Information</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Plays:</span>
              <span className="font-medium">{sound.play_count}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Created:</span>
              <span className="font-medium">{new Date(sound.created_at).toLocaleDateString()}</span>
            </div>
            {sound.file_size && (
              <div className="flex justify-between">
                <span className="text-gray-600">File Size:</span>
                <span className="font-medium">{(sound.file_size / 1024 / 1024).toFixed(2)} MB</span>
              </div>
            )}
            {sound.duration && (
              <div className="flex justify-between">
                <span className="text-gray-600">Duration:</span>
                <span className="font-medium">{sound.duration.toFixed(1)}s</span>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Actions Modal */}
      {showActionsModal && (
        <SoundActionsModal
          sound={sound}
          isOpen={showActionsModal}
          onClose={() => setShowActionsModal(false)}
        />
      )}
    </div>
  )
}