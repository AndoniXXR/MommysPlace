import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: "Mommy's Place",
  description: 'Find the best hentai of your favorite characters, games, anime, and more!',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-b from-dark-bg to-dark-accent">
        {children}
      </body>
    </html>
  )
}