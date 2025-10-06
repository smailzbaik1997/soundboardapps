'use client'

export const runtime = "edge";

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 md:p-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Privacy Policy</h1>
          
          <div className="prose prose-lg dark:prose-invert max-w-none">
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-8 mb-4">1. Information We Collect</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              We collect information you provide directly to us when you use our services. 
              This includes information you provide when uploading sounds, creating accounts, or contacting us.
            </p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-8 mb-4">2. How We Use Information</h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-600 dark:text-gray-300 mb-4">
              <li>To provide, maintain, and improve our services</li>
              <li>To understand how users interact with our platform</li>
              <li>To communicate with you about our services</li>
              <li>To detect, prevent, and address technical issues</li>
            </ul>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-8 mb-4">3. Information Sharing</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              We do not sell, trade, or otherwise transfer your personally identifiable information to outside parties. 
              This does not include trusted third parties who assist us in operating our website, conducting our business, 
              or servicing you, so long as those parties agree to keep this information confidential.
            </p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-8 mb-4">4. Cookies and Tracking</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              We may use cookies and similar tracking technologies to track activity on our service and hold certain information. 
              You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent.
            </p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-8 mb-4">5. Data Security</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              We implement appropriate security measures to protect against unauthorized access, alteration, 
              disclosure, or destruction of your personal information. However, no method of transmission over the Internet 
              or method of electronic storage is 100% secure.
            </p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-8 mb-4">6. Children's Privacy</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Our service does not address anyone under the age of 13. We do not knowingly collect personally 
              identifiable information from children under 13. If we discover that a child under 13 has provided 
              us with personal information, we immediately delete that information from our servers.
            </p>

            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-8 mb-4">7. Changes to Privacy Policy</h2>
            <p className="text-gray-600 dark:text-gray-300">
              We may update our Privacy Policy from time to time. We will notify you of any changes by posting 
              the new Privacy Policy on this page and updating the "Last updated" date.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}