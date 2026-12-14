'use client'

import * as React from 'react'
import { ThemeProvider as NextThemesProvider } from 'next-themes'

/**
 * ThemeProvider wraps next-themes (light / dark / system).
 *
 * The seller's accent colour is deliberately NOT applied here: it is personal
 * to a signed-in seller's dashboard, so the dashboard layout applies it via
 * useSellerAccent(). Public pages always use the brand colour.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  )
}
