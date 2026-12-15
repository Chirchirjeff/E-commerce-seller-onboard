'use client'

import * as React from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { apiClient, clearAuthSession } from '@/lib/api-client'
import { buildLegalAcceptance } from '@/lib/legal'
import { LegalAcceptanceCheckbox } from '@/components/legal/legal-acceptance-checkbox'

interface LegalStatus {
  pending: Array<{ key: string; title: string; version: string }>
}

// Pages a signed-in seller can always reach without the prompt: the public
// pages, sign-in flow and the documents themselves.
const EXEMPT_PREFIXES = ['/legal', '/login', '/register', '/forgot-password', '/auth']

/**
 * Asks a signed-in seller to accept the current Seller Agreement and General
 * Terms when the server has no record of them doing so: accounts created with
 * Google (which skips the registration form), accounts older than the
 * agreement, and any account after a material change bumps a version.
 *
 * If the legal endpoints are unreachable the gate stays closed; it never
 * locks a seller out on its own failure.
 */
export function SellerAgreementGate() {
  const pathname = usePathname()
  const router = useRouter()
  const [pending, setPending] = React.useState<LegalStatus['pending']>([])
  const [checked, setChecked] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const exempt = pathname === '/' || EXEMPT_PREFIXES.some((prefix) => pathname?.startsWith(prefix))

  React.useEffect(() => {
    if (exempt) { setPending([]); return }
    let cancelled = false
    const token = sessionStorage.getItem('access_token')
    if (!token) { setPending([]); return }
    apiClient
      .get<LegalStatus>('/legal/acceptances/me', { params: { audience: 'seller' } })
      .then((response) => { if (!cancelled) setPending(response.data?.pending ?? []) })
      .catch(() => { if (!cancelled) setPending([]) })
    return () => { cancelled = true }
  }, [pathname, exempt])

  if (exempt || pending.length === 0) return null

  const accept = async () => {
    if (!checked) { setError('Please tick the box to continue.'); return }
    setSaving(true); setError(null)
    try {
      const response = await apiClient.post<LegalStatus>(
        '/legal/acceptances',
        buildLegalAcceptance('REACCEPTANCE'),
        { params: { audience: 'seller' } },
      )
      setPending(response.data?.pending ?? [])
    } catch {
      setError('We could not save that. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const leave = () => {
    clearAuthSession()
    setPending([])
    router.replace('/login')
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="seller-agreement-gate-title">
      <div className="w-full max-w-md rounded-lg border bg-background p-6 shadow-xl">
        <h2 id="seller-agreement-gate-title" className="font-serif text-2xl font-semibold tracking-tight">Please review the Seller Agreement</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          To keep selling on Quzaurban, please read and accept the current agreement and terms.
        </p>
        <div className="mt-4">
          <LegalAcceptanceCheckbox id="seller-agreement-gate" checked={checked} disabled={saving} onChange={(value) => { setChecked(value); setError(null) }} error={error} />
        </div>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
          <Button className="w-full sm:w-auto" onClick={accept} disabled={saving}>
            {saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</> : 'Accept and continue'}
          </Button>
          <Button variant="outline" className="w-full sm:w-auto" onClick={leave} disabled={saving}>Sign out</Button>
        </div>
      </div>
    </div>
  )
}
