'use client'

export const runtime = "edge";

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 md:p-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">How SoundBoardApps Works</h1>
          
          <div className="prose prose-lg dark:prose-invert max-w-none">
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              SoundBoardApps is the ultimate meme soundboard with instant sound buttons and funny sounds. 
              Here's how you can get started and make the most of our platform.
            </p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-8 mb-4">Finding Sounds</h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-600 dark:text-gray-300 mb-6">
              <li>Browse through our categorized sound library</li>
              <li>Use the search bar to find specific sounds</li>
              <li>Filter by categories like Memes, Games, Anime, and more</li>
              <li>Bookmark your favorite sounds for quick access</li>
            </ul>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-8 mb-4">Playing Sounds</h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-600 dark:text-gray-300 mb-6">
              <li>Click any sound button to play it instantly</li>
              <li>No downloads or installations required</li>
              <li>Works on all devices - desktop, tablet, and mobile</li>
              <li>Share sounds directly with friends using the share button</li>
            </ul>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-8 mb-4">Uploading Sounds</h2>
            <ol className="list-decimal pl-6 space-y-2 text-gray-600 dark:text-gray-300 mb-6">
              <li>Click the "Upload" button in the navigation bar</li>
              <li>Select your audio file (MP3, WAV, or similar formats)</li>
              <li>Add a descriptive name and category</li>
              <li>Submit your sound to make it available to the community</li>
            </ol>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-8 mb-4">Sharing Sounds</h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-600 dark:text-gray-300 mb-6">
              <li>Use the share button on any sound to get a direct link</li>
              <li>Embed sounds on your website or blog using our embed code</li>
              <li>Share on social media platforms</li>
              <li>Bookmark sounds to your favorites for easy access later</li>
            </ul>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-8 mb-4">Tips for Best Experience</h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-600 dark:text-gray-300">
              <li>Use headphones for the best audio experience</li>
              <li>Bookmark frequently used sounds for quick access</li>
              <li>Check back regularly for new sounds added daily</li>
              <li>Report any broken or inappropriate sounds to our team</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  )
}