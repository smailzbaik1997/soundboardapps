'use client'

import React from 'react'

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  color?: string
}

export default function LoadingSpinner({ 
  size = 'md',
  color = 'var(--primary)'
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  }

  return (
    <div className="flex items-center justify-center">
      <div 
        className={`${sizeClasses[size]} rounded-full border-2 border-t-transparent animate-spin`}
        style={{ 
          borderColor: color,
          borderTopColor: 'transparent'
        }}
      ></div>
    </div>
  )
}