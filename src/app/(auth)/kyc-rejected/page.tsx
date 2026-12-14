/*
 * KYC Rejected Page - Shown when KYC is rejected
 */

'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { AlertCircle, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { KYCGuard } from '@/components/auth/KYCGuard'

function KYCRejectedContent() {
  const router = useRouter()

  return (
    <Card className="border-0 bg-transparent shadow-none hover:shadow-none">
      <CardHeader className="space-y-1 text-center">
        <div className="flex justify-center mb-4">
          <Image
            src="/brand/QU_logo_light_mode.svg"
            alt="Quzaurban"
            width={120}
            height={48}
            className="block dark:hidden h-12 w-auto"
            priority
          />
          <Image
            src="/brand/QU_logo_dark_mode.svg"
            alt="Quzaurban"
            width={120}
            height={48}
            className="hidden dark:block h-12 w-auto"
            priority
          />
        </div>
        <CardTitle className="font-serif text-3xl font-semibold tracking-tight text-destructive">
          Verification Rejected
        </CardTitle>
        <CardDescription>
          Your KYC verification was not approved
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="p-4 bg-destructive/10 rounded-lg">
          <p className="text-sm text-destructive">
            Please check your email for the reason and resubmit with the correct documents.
          </p>
        </div>

        <Button
          className="w-full"
          onClick={() => router.push('/kyc-verification')}
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Resubmit KYC
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Need help? Contact our support team.
        </p>
      </CardContent>
    </Card>
  )
}

export default function KYCRejectedPage() {
  return (
    <KYCGuard expectedStatus="REJECTED">
      <KYCRejectedContent />
    </KYCGuard>
  )
}