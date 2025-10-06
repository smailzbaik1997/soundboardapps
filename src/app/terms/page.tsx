'use client'

export const runtime = "edge";

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 md:p-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Terms of Service</h1>
          
          <div className="prose prose-lg dark:prose-invert max-w-none">
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-8 mb-4">1. Acceptance of Terms</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              By accessing or using SoundBoardApps, you agree to be bound by these Terms of Service and all applicable laws and regulations. 
              If you do not agree with any of these terms, you are prohibited from using or accessing this site.
            </p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-8 mb-4">2. Use License</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Permission is granted to temporarily download one copy of materials (information or software) on SoundBoardApps for personal, 
              non-commercial transitory viewing only. This is the grant of a license, not a transfer of title.
            </p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-8 mb-4">3. User Responsibilities</h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-600 dark:text-gray-300 mb-4">
              <li>You must be at least 13 years old to use this service</li>
              <li>You are responsible for maintaining the confidentiality of your account</li>
              <li>You agree not to upload or share any content that is illegal, harmful, or infringes on others' rights</li>
              <li>You must not attempt to interfere with the proper working of the service</li>
            </ul>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-8 mb-4">4. Content Ownership</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              All sounds and content uploaded to SoundBoardApps remain the property of their respective owners. 
              By uploading content, you grant SoundBoardApps a worldwide, non-exclusive, royalty-free license to use, 
              reproduce, and distribute your content for the operation of the service.
            </p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-8 mb-4">5. Disclaimer</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              The materials on SoundBoardApps are provided on an 'as is' basis. 
              SoundBoardApps makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties 
              including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, 
              or non-infringement of intellectual property or other violation of rights.
            </p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-8 mb-4">6. Limitations</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              In no event shall SoundBoardApps or its suppliers be liable for any damages whatsoever 
              (including, without limitation, damages for loss of data or profit, or due to business interruption) 
              arising out of the use or inability to use the materials on SoundBoardApps.
            </p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-8 mb-4">7. Changes to Terms</h2>
            <p className="text-gray-600 dark:text-gray-300">
              SoundBoardApps may revise these terms of service at any time without notice. 
              By using this website you are agreeing to be bound by the then current version of these terms of service.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}