'use client'

import Link from 'next/link'
import React from 'react'

interface SEOContentProps {
  title: string
  description: string
  features: {
    title: string
    description: string
  }[]
  benefits: {
    title: string
    description: string
  }[]
  showLinks?: boolean
}

export default function SEOContent({ 
  title, 
  description, 
  features, 
  benefits,
  showLinks = true
}: SEOContentProps) {
  return (
    <section className="mt-16 py-12 bg-white dark:bg-black rounded-xl border border-gray-200 dark:border-gray-700">
      <div className="max-w-4xl mx-auto px-6">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6 text-center">
          {title}
        </h2>
        
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {features.map((feature, index) => (
            <div key={index} className="p-6 bg-gray-50 dark:bg-gray-900 rounded-xl">
              <h3 className="text-xl font-semibold mb-3 flex items-center gap-2 text-gray-900 dark:text-white">
                <span className="text-blue-500">{index === 0 ? '🔊' : '🎮'}</span>
                {feature.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
        
        <div className="text-center p-8 bg-gray-50 dark:bg-gray-900 rounded-xl">
          <h3 className="text-xl font-semibold mb-6 text-gray-900 dark:text-white">
            😂 Why Choose Our Sound Buttons?
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {benefits.map((benefit, index) => (
              <div 
                key={index} 
                className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl"
              >
                <div className="font-bold text-lg text-blue-600 dark:text-blue-400">
                  {benefit.title}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300">
                  {benefit.description}
                </div>
              </div>
            ))}
          </div>
          
          {/* Additional Information Links */}
          {showLinks && (
            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Learn more about our platform and policies:
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/how-it-works" className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium">
                  How It Works
                </Link>
                <Link href="/terms" className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium">
                  Terms of Service
                </Link>
                <Link href="/privacy" className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium">
                  Privacy Policy
                </Link>
                <Link href="/contact" className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium">
                  Contact Us
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}