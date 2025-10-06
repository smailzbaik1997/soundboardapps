'use client'

import React from 'react'
import ClientOnly from './ClientOnly'

export default function SkeletonSoundButton() {
  return (
    <ClientOnly>
      <div className="sound-button card rounded-2xl overflow-hidden animate-pulse">
        <div className="p-6">
          {/* Play button skeleton */}
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-gray-200 dark:bg-gray-700" />
          </div>
          
          {/* Title skeleton */}
          <div className="mb-2">
            <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mx-auto mb-2" />
            <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mx-auto" />
          </div>
          
          {/* Description skeleton */}
          <div className="mb-3">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2" />
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6 mx-auto" />
          </div>
          
          {/* Stats skeleton */}
          <div className="flex justify-center items-center text-xs">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
          </div>
        </div>
        
        {/* Action buttons skeleton */}
        <div className="px-4 pb-4 flex gap-2 justify-center">
          <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700" />
          <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700" />
          <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700" />
        </div>
      </div>
    </ClientOnly>
  )
}