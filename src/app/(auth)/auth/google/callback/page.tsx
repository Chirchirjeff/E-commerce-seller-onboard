/*
 * Google OAuth Callback — Seller Onboard App
 *
 * The backend redirects here after completing the OAuth flow:
 *   GET /auth/google/callback?token=<jwt>
 *
 * This page stores the token and hands off to /verify, which checks KYC
 * status and routes the seller to the right page (dashboard, kyc-pending, …).
 * On error it redirects to /login with a message in the query string.
 */

'use client'

import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Loader2, Store } from 'lucide-react'
import { clearAuthSession } from '@/lib/api-client'

function GoogleCallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const token = searchParams.get('token')
    const error = searchParams.get('error')

    if (error || !token) {
      // Google denied access or the backend returned an error.
      router.replace(`/login?error=${encodeURIComponent(error ?? 'google_failed')}`)
      return
    }

    // Clear any stale session before storing the new one — same pattern as
    // the email/password login in login/page.tsx.
    clearAuthSession()
    sessionStorage.setItem('access_token', token)
    document.cookie = `access_token=${token}; path=/; SameSite=Lax;${window.location.protocol === 'https:' ? ' Secure;' : ''}`

    // /verify checks KYC status and routes the seller appropriately.
    router.replace('/verify')
  }, [router, searchParams])

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted text-foreground">
        <Store className="h-8 w-8" />
      </div>
      <div className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <span className="text-sm">Signing you in with Google…</span>
      </div>
    </div>
  )
}

import { Suspense } from 'react'

export default function GoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center gap-3 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <span className="text-sm">Loading…</span>
        </div>
      }
    >
      <GoogleCallbackContent />
    </Suspense>
  )
}
