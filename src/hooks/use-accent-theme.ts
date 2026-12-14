'use client'

/*
 * useAccentTheme — manages a seller's chosen accent colour.
 *
 * How it works:
 *   • The accent belongs to one seller's dashboard. It is stored in
 *     localStorage under `${ACCENT_STORAGE_KEY}:<seller id>`, so two sellers
 *     using the same browser each keep their own colour.
 *   • It only takes effect after sign-in: the dashboard layout calls
 *     useSellerAccent(), which sets data-accent on <html> while the dashboard
 *     is mounted and removes it again on sign-out or navigation away.
 *   • The landing page and the sign-in / register / KYC pages never set
 *     data-accent, so they always show the Quzaurban brand colour from :root.
 */

import * as React from 'react'

export type AccentName =
  | 'blue'
  | 'violet'
  | 'rose'
  | 'orange'
  | 'amber'
  | 'green'
  | 'teal'
  | 'gold'
  | 'indigo'
  | 'sky'
  | 'cyan'
  | 'emerald'
  | 'lime'
  | 'red'
  | 'pink'
  | 'fuchsia'
  | 'coral'
  | 'mocha'
  | 'slate'

// Prefix only — the seller's id is appended (see accentKey).
export const ACCENT_STORAGE_KEY = 'seller-accent-v2'
export const DEFAULT_ACCENT: AccentName = 'orange'

/** All available accents with display metadata */
export const ACCENT_PALETTES: {
  name: AccentName
  label: string
  /** A representative hex swatch colour (approximates the CSS hsl value) */
  swatch: string
  swatchDark: string
}[] = [
  { name: 'orange', label: 'Quza orange', swatch: '#cf540a', swatchDark: '#fda13f' },
  { name: 'blue',   label: 'Blue',    swatch: '#3b82f6', swatchDark: '#60a5fa' },
  { name: 'violet', label: 'Violet',  swatch: '#7c3aed', swatchDark: '#8b5cf6' },
  { name: 'rose',   label: 'Rose',    swatch: '#e11d48', swatchDark: '#fb7185' },
  { name: 'amber',  label: 'Amber',   swatch: '#f59e0b', swatchDark: '#fbbf24' },
  { name: 'green',  label: 'Green',   swatch: '#16a34a', swatchDark: '#4ade80' },
  { name: 'teal',   label: 'Teal',    swatch: '#0d9488', swatchDark: '#2dd4bf' },
  { name: 'gold',    label: 'Gold',      swatch: '#b8860b', swatchDark: '#e6b422' },
  { name: 'indigo',  label: 'Indigo',    swatch: '#4f46e5', swatchDark: '#818cf8' },
  { name: 'sky',     label: 'Sky',       swatch: '#0284c7', swatchDark: '#38bdf8' },
  { name: 'cyan',    label: 'Cyan',      swatch: '#0891b2', swatchDark: '#22d3ee' },
  { name: 'emerald', label: 'Emerald',   swatch: '#059669', swatchDark: '#34d399' },
  { name: 'lime',    label: 'Lime',      swatch: '#65a30d', swatchDark: '#a3e635' },
  { name: 'red',     label: 'Red',       swatch: '#dc2626', swatchDark: '#f87171' },
  { name: 'pink',    label: 'Pink',      swatch: '#db2777', swatchDark: '#f472b6' },
  { name: 'fuchsia', label: 'Fuchsia',   swatch: '#c026d3', swatchDark: '#e879f9' },
  { name: 'coral',   label: 'Coral',     swatch: '#e8590c', swatchDark: '#ff8a5b' },
  { name: 'mocha',   label: 'Mocha',     swatch: '#8b5e3c', swatchDark: '#c49a6c' },
  { name: 'slate',  label: 'Slate',   swatch: '#64748b', swatchDark: '#94a3b8' },
]

/**
 * Id of the signed-in seller, or null when nobody is signed in.
 * Read from the access token, falling back to the cached profile.
 */
export function getCurrentSellerId(): string | null {
  if (typeof window === 'undefined') return null
  try {
    const token = sessionStorage.getItem('access_token')
    if (!token) return null

    // The token's subject is the seller's user id and is there from the first
    // dashboard render; the cached profile is only a fallback.
    const payload = token.split('.')[1]
    if (payload) {
      const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
      const id = json?.sub ?? json?.id ?? json?.userId
      if (id) return String(id)
    }

    const raw = sessionStorage.getItem('user')
    if (raw) {
      const parsed = JSON.parse(raw)
      const id = (parsed?.user ?? parsed)?.id
      if (id) return String(id)
    }
  } catch {
    /* unreadable session — treat as signed out */
  }
  return null
}

function accentKey(sellerId: string) {
  return `${ACCENT_STORAGE_KEY}:${sellerId}`
}

/** Put an accent on the page. Only the signed-in dashboard should call this. */
export function applyAccent(name: AccentName) {
  if (typeof document === 'undefined') return
  document.documentElement.setAttribute('data-accent', name)
}

/** Back to the brand colour (public pages, signed-out state). */
export function clearAccent() {
  if (typeof document === 'undefined') return
  document.documentElement.removeAttribute('data-accent')
}

/** The signed-in seller's saved accent (default when none saved or signed out) */
export function readStoredAccent(): AccentName {
  const sellerId = getCurrentSellerId()
  if (!sellerId) return DEFAULT_ACCENT
  const stored = localStorage.getItem(accentKey(sellerId))
  return ACCENT_PALETTES.some((p) => p.name === stored)
    ? (stored as AccentName)
    : DEFAULT_ACCENT
}

/** Persist an accent for the signed-in seller and apply it */
export function saveAccent(name: AccentName) {
  const sellerId = getCurrentSellerId()
  if (!sellerId) return
  localStorage.setItem(accentKey(sellerId), name)
  applyAccent(name)
}

// ---------------------------------------------------------------------------
// React hooks
// ---------------------------------------------------------------------------

/**
 * Mount once in the dashboard layout. Applies the signed-in seller's accent
 * while the dashboard is on screen and removes it when the layout unmounts
 * (sign-out, or going back to the landing / sign-in pages).
 */
export function useSellerAccent() {
  React.useEffect(() => {
    if (!getCurrentSellerId()) return
    applyAccent(readStoredAccent())
    return clearAccent
  }, [])
}

/** For the Settings page: the current accent and a setter. */
export function useAccentTheme() {
  const [accent, setAccentState] = React.useState<AccentName>(DEFAULT_ACCENT)
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setAccentState(readStoredAccent())
    setMounted(true)
  }, [])

  function setAccent(name: AccentName) {
    saveAccent(name)
    setAccentState(name)
  }

  return { accent, setAccent, mounted, palettes: ACCENT_PALETTES }
}
