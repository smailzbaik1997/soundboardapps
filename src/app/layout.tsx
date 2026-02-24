import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { ThemeProvider } from "../../contexts/ThemeContext";
import { FavoritesProvider } from "../../contexts/FavoritesContext";
import { SoundboardProvider } from "../../contexts/SoundboardContext";
import StructuredData from "../../components/StructuredData";
import Header from "../../components/Header";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "SoundBoardApps - Meme Soundboard | 1000+ Instant Sound Buttons & Funny Sounds",
  description: "The ultimate meme soundboard with 1000+ instant sound buttons! Play funny sounds, sound effects, and viral memes. Unblocked sound buttons for instant entertainment. Free sound board with instant buttons.",
  keywords: "meme soundboard, instant sound buttons, instant buttons funny sounds, sound buttons 2, sound buttons unblocked, sound board, sound buttons meme, sound button clicker, myinstants, 400 sound buttons, funny sound effects, viral sounds, meme sounds, instant sounds, soundboard online, free sound buttons",
  openGraph: {
    title: "SoundBoardApps - Free Meme Soundboard | Instant Sound Buttons",
    description: "Play 1000+ instant sound buttons! The best meme soundboard with funny sounds, viral memes, and sound effects. Unblocked and free to use.",
    type: "website",
    url: "https://soundboardapps.com",
    siteName: "SoundBoardApps",
    images: [{
      url: "/og-image.jpg",
      width: 1200,
      height: 630,
      alt: "SoundBoardApps - Meme Soundboard with Instant Sound Buttons"
    }]
  },
  twitter: {
    card: "summary_large_image",
    title: "SoundBoardApps - Meme Soundboard | 1000+ Instant Sound Buttons",
    description: "The ultimate meme soundboard with instant sound buttons and funny sounds. Free and unblocked!",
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
        <meta name="google-adsense-account" content="ca-pub-9180603353200395">
        <meta name="google-site-verification" content="wlxvNfbuydH8mISN10J9KosZFS4pImWHkxtQBx15um8" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
        <link rel="apple-touch-icon" sizes="192x192" href="/icon-192x192.png" />
        <link rel="apple-touch-icon" sizes="512x512" href="/icon-512x512.png" />
        <StructuredData />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  if (!theme) {
                    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                  }
                  document.documentElement.classList.remove('light', 'dark');
                  document.documentElement.classList.add(theme);
                } catch (e) {}
              })();
            `,
          }}
        />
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
        className={`${poppins.variable} antialiased min-h-screen flex flex-col`}
        suppressHydrationWarning
      >
        <FavoritesProvider>
          <SoundboardProvider>
            <ThemeProvider>
              <div className="flex flex-col min-h-screen">
                <Header />
                {children}
              </div>
            </ThemeProvider>
          </SoundboardProvider>
        </FavoritesProvider>
        {/* Register service worker for offline support */}
        <script src="/register-sw.js" defer />
      </body>
    </html>
  );
}
