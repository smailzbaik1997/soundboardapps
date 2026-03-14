import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { FavoritesProvider } from "../../contexts/FavoritesContext";
import { SoundboardProvider } from "../../contexts/SoundboardContext";
import { AudioPlayingProvider } from "../../components/SoundButton";
import StructuredData from "../../components/StructuredData";
import Header from "../../components/Header";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "SoundBoardApps - Meme Sound Board | Discord Soundboard & Funny Sounds",
  description: "The ultimate meme sound board and discord soundboard with 1000+ instant buttons! Play funny sounds, meme sound effects, and the best funny soundboard clips. Free sound board unblocked.",
  keywords: "meme sound board, discord soundboard, meme sound effects, funny soundboard, funny sounds, meme soundboard, instant sound buttons, sound board, sound button clicker, myinstants, viral sounds, free sound buttons",
  openGraph: {
    title: "SoundBoardApps - Meme Sound Board | Discord Soundboard",
    description: "Play 1000+ instant sound buttons! The best meme sound board and discord soundboard with funny sounds, meme sound effects, and viral clips. Unblocked and free to use.",
    type: "website",
    url: "https://soundboardapps.com",
    siteName: "SoundBoardApps",
    images: [{
      url: "/og-image.jpg",
      width: 1200,
      height: 630,
      alt: "SoundBoardApps - Meme Sound Board and Discord Soundboard"
    }]
  },
  twitter: {
    card: "summary_large_image",
    title: "SoundBoardApps - Meme Sound Board | Discord Soundboard",
    description: "The ultimate meme sound board and discord soundboard with instant sound buttons. Free and unblocked!",
    images: ["/og-image.jpg"]
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || 'your-google-verification-code',
  },
  alternates: {
    canonical: 'https://soundboardapps.com',
  },
  // Add manifest for PWA support
  manifest: '/manifest.json',
  // Add other performance metadata
  other: {
    "google-site-verification": process.env.GOOGLE_SITE_VERIFICATION || "your-google-verification-code",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="google-site-verification" content="wlxvNfbuydH8mISN10J9KosZFS4pImWHkxtQBx15um8" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
        <link rel="apple-touch-icon" sizes="192x192" href="/icon-192x192.png" />
        <link rel="apple-touch-icon" sizes="512x512" href="/icon-512x512.png" />
        <StructuredData />
        {/* Google Analytics */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-207GKZ7X9J"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-207GKZ7X9J');
            `,
          }}
        />
        {/* Preload critical resources */}
        <link rel="preload" href="/fonts/poppins-latin-400-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/poppins-latin-500-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/poppins-latin-700-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body
        className={`${poppins.variable} antialiased min-h-screen flex flex-col bg-slate-950 text-white`}
        suppressHydrationWarning
      >
        <FavoritesProvider>
          <SoundboardProvider>
            <AudioPlayingProvider>
              <div className="flex flex-col min-h-screen">
                <Header />
                {children}
              </div>
            </AudioPlayingProvider>
          </SoundboardProvider>
        </FavoritesProvider>
        {/* Register service worker for offline support */}
        <script src="/register-sw.js" defer />
      </body>
    </html>
  );
}
