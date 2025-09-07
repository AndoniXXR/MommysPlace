import type { Metadata, Viewport } from 'next'
import './globals.css'
import { AuthProvider } from '@/contexts/AuthContext'

export const metadata: Metadata = {
  title: "Mommy's Place",
  description: 'Find the best content from your favorite galleries, games, anime, and more!',
  generator: 'Next.js',
  manifest: '/manifest.json',
  keywords: ['gallery', 'anime', 'gaming', 'art', 'content', 'search'],
  authors: [
    { name: 'Mommy\'s Place Team' }
  ],
  creator: 'Mommy\'s Place Team',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('http://localhost:3000'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    siteName: 'Mommy\'s Place',
    title: {
      default: 'Mommy\'s Place',
      template: '%s - Mommy\'s Place',
    },
    description: 'Find the best content from your favorite galleries, games, anime, and more!',
  },
  twitter: {
    card: 'summary',
    title: {
      default: 'Mommy\'s Place',
      template: '%s - Mommy\'s Place',
    },
    description: 'Find the best content from your favorite galleries, games, anime, and more!',
  },
  appleWebApp: {
    statusBarStyle: 'default',
    title: 'Mommy\'s Place',
    startupImage: [
      {
        url: '/mommy.png',
        media: '(device-width: 320px) and (device-height: 568px) and (-webkit-device-pixel-ratio: 2)',
      },
    ],
  },
  other: {
    'mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-capable': 'yes',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#6366f1' },
    { media: '(prefers-color-scheme: dark)', color: '#6366f1' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/mommy.png" />
        <link rel="apple-touch-icon" href="/mommy.png" />
      </head>
      <body className="min-h-screen bg-gradient-to-b from-dark-bg to-dark-accent">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}