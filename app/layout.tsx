import React from "react"
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { profile } from '@/components/desk/content'
import './globals.css'

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(profile.website),
  title: 'Peli Rax | Software Engineer',
  description: 'Software engineer in Texas. Explore my work, music, training, and an interactive 3D room.',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: profile.website,
    siteName: 'Peli Rax',
    title: 'Peli Rax | Software Engineer',
    description: 'Peli Rax',
    locale: 'en_US',
  },
  twitter: { card: 'summary', title: 'Peli Rax | Software Engineer', description: 'Peli Rax' },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = { themeColor: '#09080d', width: 'device-width', initialScale: 1 };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${geist.variable} ${geistMono.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  )
}
