import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

// Fonts are imported via @import in CSS to allow offline builds
const cormorant = {
  variable: 'font-serif',
}

const inter = {
  variable: 'font-sans',
}

export const metadata: Metadata = {
  title: 'Gnaazh Studio | Premium Photography & Videography',
  description: 'Capturing Timeless Moments - Premium photography and videography for weddings, events, portraits, brands, and cinematic stories.',
  keywords: ['photography', 'videography', 'wedding photography', 'cinematic', 'studio', 'Gnaazh Studio'],
  authors: [{ name: 'Gnaazh Studio' }],
  icons: {
    icon: '/gnaazh-logo.png',
    apple: '/gnaazh-logo.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable} bg-background`}>
      <body className="font-serif antialiased min-h-screen">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
