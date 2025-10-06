'use client'

import { useState } from 'react'
import { X, Download, Share, Code, Copy, Check } from 'lucide-react'
import { Sound } from '../lib/supabase'
import { generateEmbedCode, generateShareLink, openSoundUrl } from '../lib/colors'
import ClientOnly from './ClientOnly'

interface SoundActionsModalProps {
  sound: Sound
  isOpen: boolean
  onClose: () => void
}

export default function SoundActionsModal({ sound, isOpen, onClose }: SoundActionsModalProps) {
  const [copiedItem, setCopiedItem] = useState<string | null>(null)
  const [isOpening, setIsOpening] = useState(false)
  const [openError, setOpenError] = useState<string | null>(null)

  if (!isOpen) return null

  // Always use the new domain for share links and embed codes
  const baseUrl = 'https://soundboardapps.com'
  // Use the new share link generation with sound name
  const shareLink = generateShareLink(sound.id, sound.name, baseUrl)
  const embedCode = generateEmbedCode(sound.id, sound.name, baseUrl)

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedItem(type)
      setTimeout(() => setCopiedItem(null), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const handleOpenUrl = async () => {
    setIsOpening(true)
    setOpenError(null)
    try {
      openSoundUrl(sound.audio_url)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to open audio file. Please try again.'
      setOpenError(errorMessage)
      // Clear error message after 5 seconds
      setTimeout(() => setOpenError(null), 5000)
    } finally {
      setIsOpening(false)
    }
  }

  return (
    <ClientOnly>
      <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
        <div className="card max-w-md w-full p-6 rounded-2xl shadow-2xl" style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)' }}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold" style={{ color: 'var(--foreground)' }}>Share "{sound.name}"</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="space-y-6">
            {/* Open URL / Download */}
            <div className="card p-4 rounded-xl">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--foreground)' }}>
                <Download className="w-4 h-4 text-primary" />
                Open/Download
              </h3>
              <button
                onClick={handleOpenUrl}
                disabled={isOpening}
                className="w-full btn btn-primary"
              >
                {isOpening ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Opening...
                  </div>
                ) : 'Open Audio File'}
              </button>
              <p className="text-xs mt-2 text-gray-600 dark:text-gray-400">
                This will open the audio file in a new tab where you can play or download it.
              </p>
              {openError && (
                <div className="mt-3 text-sm p-3 rounded-lg bg-error/10 text-error">
                  {openError}
                </div>
              )}
            </div>

            {/* Share Link */}
            <div className="card p-4 rounded-xl">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--foreground)' }}>
                <Share className="w-4 h-4 text-primary" />
                Share Link
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={shareLink}
                  readOnly
                  className="flex-1 px-3 py-2.5 border rounded-lg text-sm"
                  style={{ 
                    backgroundColor: 'var(--background)', 
                    color: 'var(--foreground)',
                    borderColor: 'var(--border)'
                  }}
                />
                <button
                  onClick={() => copyToClipboard(shareLink, 'link')}
                  className="btn btn-primary btn-sm"
                >
                  {copiedItem === 'link' ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-xs mt-2 text-gray-600 dark:text-gray-400">
                This link uses the sound name instead of ID for better readability.
              </p>
            </div>

            {/* Embed Code */}
            <div className="card p-4 rounded-xl">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--foreground)' }}>
                <Code className="w-4 h-4 text-primary" />
                Embed on Website
              </h3>
              <div className="space-y-3">
                <textarea
                  value={embedCode}
                  readOnly
                  rows={4}
                  className="w-full px-3 py-2.5 border rounded-lg text-sm font-mono resize-none"
                  style={{ 
                    backgroundColor: 'var(--background)', 
                    color: 'var(--foreground)',
                    borderColor: 'var(--border)'
                  }}
                />
                <button
                  onClick={() => copyToClipboard(embedCode, 'embed')}
                  className="w-full btn btn-primary flex items-center justify-center gap-2"
                >
                  {copiedItem === 'embed' ? (
                    <>
                      <Check className="w-4 h-4" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy Embed Code
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Sound Info */}
            <div className="pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
              <div className="text-sm space-y-2" style={{ color: 'var(--foreground)' }}>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Plays:</span>
                  <span className="font-medium">{sound.play_count}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Created:</span>
                  <span className="font-medium">{new Date(sound.created_at).toLocaleDateString()}</span>
                </div>
                {sound.file_size && (
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Size:</span>
                    <span className="font-medium">{(sound.file_size / 1024 / 1024).toFixed(2)} MB</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ClientOnly>
  )
}