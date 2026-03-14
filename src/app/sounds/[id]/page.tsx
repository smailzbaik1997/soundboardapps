'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Heart, Music, Share2, Copy, Check, Code } from 'lucide-react'
import { Sound } from '../../../../lib/supabase'
import SoundButton from '../../../../components/SoundButton'
import { parseSlug, createSlug } from '../../../../lib/colors'
import { useFavorites } from '../../../../contexts/FavoritesContext'
import { useSoundboard } from '../../../../contexts/SoundboardContext'

interface SoundPageProps {
  params: Promise<{ id: string }>
}

export default function SoundByNamePage({ params }: SoundPageProps) {
  const [sound, setSound] = useState<Sound | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copiedItem, setCopiedItem] = useState<string | null>(null)
  const { toggleFavorite, isFavorite } = useFavorites()
  const { addToSoundboard, isInSoundboard } = useSoundboard()
  
  useEffect(() => {
    const fetchSound = async () => {
      try {
        const { id } = await params

        let response = await fetch(`/api/sound/${encodeURIComponent(id)}`)

        if (!response.ok) {
          const decodedName = parseSlug(id)
          response = await fetch(
            `/api/sounds?search=${encodeURIComponent(decodedName)}&limit=1`
          )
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
      await fetch(`/api/sounds/${sound.id}`, { method: 'PATCH' })
      setSound((prevSound) =>
        prevSound ? { ...prevSound, play_count: prevSound.play_count + 1 } : null
      )
    } catch (error) {
      console.error('Failed to update play count:', error)
    }
  }

  const copyToClipboard = async (text: string, item: string) => {
    await navigator.clipboard.writeText(text)
    setCopiedItem(item)
    setTimeout(() => setCopiedItem(null), 2000)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (error || !sound) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-2">Sound Not Found</h1>
          <p className="text-slate-400 mb-4">{error || "Sound doesn't exist"}</p>
          <Link href="/" className="text-indigo-400 hover:text-indigo-300">
            ← Back to Home
          </Link>
        </div>
      </div>
    )
  }

  const soundUrl = `https://soundboardapps.com/sounds/${createSlug(sound.name)}`
  const embedCode = `<iframe src="${soundUrl}/embed" width="200" height="200" frameborder="0"></iframe>`

  const isLiked = isFavorite(sound.id)
  const isInBoard = isInSoundboard(sound.id)
  const hasTags = sound.tags && sound.tags.length > 0

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>

        {/* Main Content */}
        <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 mb-6">
          {/* H1 - Sound Name */}
          <h1 className="text-3xl font-bold text-white mb-4">{sound.name}</h1>
          
          {/* H2 - Description */}
          {sound.description && (
            <h2 className="text-lg text-slate-400 mb-6">{sound.description}</h2>
          )}
          
          {/* Sound Player */}
          <div className="flex justify-center mb-6">
            <SoundButton sound={sound} onPlay={handleSoundPlay} />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center gap-3">
            <button
              onClick={() => toggleFavorite(sound.id)}
              className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                isLiked
                  ? 'bg-rose-900/50 text-rose-400'
                  : 'bg-slate-800 text-slate-400 hover:bg-rose-900/50 hover:text-rose-400'
              }`}
            >
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
              <span>{isLiked ? 'Favorited' : 'Favorite'}</span>
            </button>
            
            <button
              onClick={() => addToSoundboard(sound.id)}
              className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                isInBoard
                  ? 'bg-emerald-900/50 text-emerald-400'
                  : 'bg-slate-800 text-slate-400 hover:bg-emerald-900/50 hover:text-emerald-400'
              }`}
            >
              <Music className="w-5 h-5" />
              <span>{isInBoard ? 'In Board' : 'Add to Board'}</span>
            </button>
            
            <button
              onClick={() => copyToClipboard(soundUrl, 'share')}
              className="px-4 py-2 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 transition-colors flex items-center gap-2"
            >
              {copiedItem === 'share' ? <Check className="w-5 h-5" /> : <Share2 className="w-5 h-5" />}
              <span>{copiedItem === 'share' ? 'Copied!' : 'Share'}</span>
            </button>
          </div>

          {/* Stats */}
          <div className="mt-6 pt-6 border-t border-slate-800 text-center text-slate-500">
            {sound.play_count.toLocaleString()} plays
          </div>
        </div>

        {/* Tags & Keywords */}
        {hasTags && (
          <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 mb-6">
            <h3 className="text-lg font-semibold text-white mb-4">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {sound.tags?.map((tag, index) => (
                <Link
                  key={index}
                  href={`/?search=${encodeURIComponent(tag)}`}
                  className="px-3 py-1 rounded-full bg-slate-800 text-slate-400 text-sm hover:bg-slate-700 hover:text-white transition-colors"
                >
                  {tag}
                </Link>
              ))}
            </div>
            {sound.keywords && (
              <p className="text-sm text-slate-500 mt-4">
                Keywords: {sound.keywords}
              </p>
            )}
          </div>
        )}

        {/* Embed Code */}
        <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 mb-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Code className="w-5 h-5" />
            Embed Code
          </h3>
          <div className="relative">
            <pre className="bg-slate-950 p-4 rounded-lg text-sm text-slate-400 overflow-x-auto">
              {embedCode}
            </pre>
            <button
              onClick={() => copyToClipboard(embedCode, 'embed')}
              className="absolute top-2 right-2 p-2 rounded bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              {copiedItem === 'embed' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Share Link */}
        <div className="bg-slate-900 rounded-xl p-6 border border-slate-800">
          <h3 className="text-lg font-semibold text-white mb-4">Share this sound</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={soundUrl}
              readOnly
              className="flex-1 px-4 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-400 text-sm"
            />
            <button
              onClick={() => copyToClipboard(soundUrl, 'link')}
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-colors flex items-center gap-2"
            >
              {copiedItem === 'link' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              Copy
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
