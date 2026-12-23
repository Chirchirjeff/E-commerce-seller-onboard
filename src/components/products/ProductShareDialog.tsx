'use client'

import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { Check, Copy, ExternalLink, Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { apiClient, getFriendlyError } from '@/lib/api-client'

// Shared product links open in the buyer storefront.
const BUYER_WEBAPP_URL = process.env.NEXT_PUBLIC_WEBAPP_URL || 'http://localhost:3000'

interface ProductLink {
  id: string
  productId: string
  token: string
  clickCount: number
  lastClickedAt?: string | null
  isActive: boolean
}

interface ProductShareDialogProps {
  product: { id: string; name: string } | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Tag the link with where it is being shared, so the visit is attributed to
 * that channel in analytics (same convention as the shop links).
 */
function withUtm(base: string, source: string) {
  const params = new URLSearchParams({
    utm_source: source,
    utm_medium: 'social',
    utm_campaign: 'seller_share',
  })
  return `${base}?${params.toString()}`
}

/**
 * Share one product.
 *
 * Each product has its own tracked link. It opens the storefront on that
 * product alone; from there the buyer can carry on into the rest of the shop.
 */
export function ProductShareDialog({ product, open, onOpenChange }: ProductShareDialogProps) {
  const [copied, setCopied] = React.useState(false)
  const productId = product?.id

  // The first request creates the link; later ones return the same link.
  const { data: link, isLoading, error, refetch } = useQuery({
    queryKey: ['product-share-link', productId],
    queryFn: async () => {
      const response = await apiClient.post<ProductLink>(`/product-links/${productId}/share`)
      return response.data
    },
    enabled: open && !!productId,
    staleTime: 30_000,
    retry: false,
  })

  const baseUrl = link ? `${BUYER_WEBAPP_URL}/link/${link.token}` : ''
  const message = product ? `Check out ${product.name} on Quzaurban` : ''

  const handleCopy = async () => {
    if (!baseUrl) return
    try {
      await navigator.clipboard.writeText(withUtm(baseUrl, 'seller_share'))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy product link:', err)
    }
  }

  const channels = baseUrl
    ? [
        {
          name: 'WhatsApp',
          className: 'bg-green-600 text-white hover:bg-green-700',
          href: `https://wa.me/?text=${encodeURIComponent(`${message}: ${withUtm(baseUrl, 'whatsapp')}`)}`,
        },
        {
          name: 'Facebook',
          className: 'border hover:bg-muted',
          href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(withUtm(baseUrl, 'facebook'))}`,
        },
        {
          name: 'X',
          className: 'border hover:bg-muted',
          href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}&url=${encodeURIComponent(withUtm(baseUrl, 'twitter'))}`,
        },
      ]
    : []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Share this product</DialogTitle>
          <DialogDescription>
            This link opens <strong className="font-medium text-foreground">{product?.name}</strong> on
            its own. Buyers can continue to the rest of your shop from there.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground" role="status">
            <Loader2 className="h-4 w-4 animate-spin" />
            Getting your link…
          </div>
        ) : error || !link ? (
          <div className="space-y-3 py-2">
            <p className="text-sm text-destructive">
              {getFriendlyError(error, 'We could not get a link for this product. Please try again.')}
            </p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        ) : (
          <div className="min-w-0 space-y-4">
            <div className="flex items-center gap-2">
              <code className="block min-w-0 flex-1 truncate rounded bg-muted p-2 font-mono text-sm">
                {baseUrl}
              </code>
              <Button size="sm" onClick={handleCopy} className="shrink-0">
                {copied ? <Check className="mr-1 h-4 w-4" /> : <Copy className="mr-1 h-4 w-4" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {channels.map((channel) => (
                <a
                  key={channel.name}
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex h-9 items-center rounded-md px-3 text-sm font-medium transition-colors ${channel.className}`}
                >
                  {channel.name}
                </a>
              ))}
              <a
                href={baseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto inline-flex h-9 items-center gap-1 px-2 text-sm text-primary hover:underline"
              >
                <ExternalLink className="h-4 w-4" />
                Preview
              </a>
            </div>

            <p className="text-xs text-muted-foreground">
              {link.clickCount} {link.clickCount === 1 ? 'click' : 'clicks'} so far
              {link.lastClickedAt &&
                ` · last opened ${new Date(link.lastClickedAt).toLocaleDateString()}`}
              . Opening the preview counts as a click.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
