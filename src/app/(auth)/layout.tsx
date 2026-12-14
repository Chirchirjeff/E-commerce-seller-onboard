/*
 * Auth Layout - sign in, register, password reset and KYC pages.
 * Form on the left, a photograph on the right (desktop only).
 */

import Image from 'next/image'
import Link from 'next/link'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between px-6 py-5 sm:px-10">
          <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground">
            &larr; Quzaurban for sellers
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 pb-12 sm:px-10">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>

      <aside className="relative hidden lg:block" aria-hidden="true">
        <Image
          src="/images/market-stall.jpg"
          alt=""
          fill
          sizes="55vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-white">
          <p className="max-w-md font-serif text-3xl leading-snug">
            Your stall, open to buyers in every county.
          </p>
          <p className="mt-3 max-w-sm text-sm text-white/80">
            List what you sell, share your shop link, and get paid by M-Pesa.
          </p>
          <p className="mt-10 text-xs text-white/60">
            Nairobi City Market. Photo: Stowe14 / Wikimedia Commons, CC BY 4.0
          </p>
        </div>
      </aside>
    </div>
  )
}
