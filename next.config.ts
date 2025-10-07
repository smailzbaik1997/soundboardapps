import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable React Server Components
  reactStrictMode: true,
  
  // Configure Turbopack root to avoid workspace warnings
  turbopack: {
    root: '.',
  },
  
  // Enable standalone output for proper Next.js build
  output: 'standalone',
  
  // Optimize images
  images: {
    // Add your image domains here if you use external images
    domains: [],
    // Optimize image formats
    formats: ['image/avif', 'image/webp'],
  },
  
  // Enable compression
  compress: true,
  
  // Optimize font loading
  experimental: {
    optimizeCss: true,
  },
  
  // Configure caching headers for static assets
  async headers() {
    return [
      {
        source: '/_next/static/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/fonts/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default nextConfig;