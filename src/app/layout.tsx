/*
 * Root Layout - App-wide configuration
 * Sets up theme provider, fonts, and global styles
 */

import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import localFont from 'next/font/local'
import './globals.css'
import { ThemeProvider } from '@/components/ui/theme-provider'
import { Providers } from './providers'

const inter = Inter({ subsets: ['latin'] })

// Self-hosted (no network needed at build time). Used for headings on the
// marketing and sign-in pages via the `font-serif` utility.
const sourceSerif = localFont({
  src: './fonts/SourceSerif4.woff2',
  weight: '400 700',
  display: 'swap',
  variable: '--font-serif',
  adjustFontFallback: 'Times New Roman',
})

export const metadata: Metadata = {
  title: {
    default: 'Quzaurban Seller Hub',
    template: '%s | Quzaurban Seller Hub',
  },
  description: 'Manage your Quzaurban shop — products, orders, analytics and payouts in one place.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'https://sellers.quzaurban.com'),
  icons: {
    icon: '/icon.png',
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} ${sourceSerif.variable}`} suppressHydrationWarning>
        <ThemeProvider>
          <Providers>
            {children}
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  )
}