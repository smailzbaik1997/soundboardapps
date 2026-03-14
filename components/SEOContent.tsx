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
    <section className="mt-16 py-12 rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm dark:bg-slate-950/60 dark:border-white/10">
      <div className="max-w-4xl mx-auto px-6">
        <h2 className="text-2xl md:text-3xl font-semibold text-slate-900 dark:text-slate-50 mb-3 text-center">
          {title}
        </h2>
        <p className="text-center text-sm text-slate-500 dark:text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
          {description}
        </p>
        
        <div className="grid md:grid-cols-2 gap-5 mb-8">
          {features.map((feature, index) => (
            <div key={index} className="p-6 rounded-2xl border border-slate-200 bg-slate-50/80 dark:bg-slate-900/60 dark:border-white/10">
              <h3 className="text-base font-semibold mb-2 flex items-center gap-2 text-slate-900 dark:text-slate-50">
                <span>{index === 0 ? '🔊' : '🎮'}</span>
                {feature.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
        
        <div className="text-center p-8 rounded-2xl border border-slate-200 bg-slate-50/60 dark:bg-slate-900/40 dark:border-white/10">
          <h3 className="text-base font-semibold mb-5 text-slate-900 dark:text-slate-50">
            😂 Why Choose Our Sound Board?
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {benefits.map((benefit, index) => (
              <div 
                key={index} 
                className="p-4 rounded-2xl border border-cyan-200/60 bg-cyan-50/60 dark:bg-cyan-500/10 dark:border-cyan-400/20"
              >
                <div className="font-bold text-lg text-cyan-600 dark:text-cyan-400">
                  {benefit.title}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {benefit.description}
                </div>
              </div>
            ))}
          </div>
          
          {/* Additional Information Links */}
          {showLinks && (
            <div className="pt-5 border-t border-slate-200 dark:border-white/10">
              <div className="flex flex-wrap justify-center gap-5">
                <Link href="/how-it-works" className="text-sm text-cyan-600 hover:text-cyan-500 dark:text-cyan-400 dark:hover:text-cyan-300 font-medium transition-colors">
                  How It Works
                </Link>
                <Link href="/terms" className="text-sm text-cyan-600 hover:text-cyan-500 dark:text-cyan-400 dark:hover:text-cyan-300 font-medium transition-colors">
                  Terms of Service
                </Link>
                <Link href="/privacy" className="text-sm text-cyan-600 hover:text-cyan-500 dark:text-cyan-400 dark:hover:text-cyan-300 font-medium transition-colors">
                  Privacy Policy
                </Link>
                <Link href="/contact" className="text-sm text-cyan-600 hover:text-cyan-500 dark:text-cyan-400 dark:hover:text-cyan-300 font-medium transition-colors">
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