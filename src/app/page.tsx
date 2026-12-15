/*
 * Landing Page - Seller Onboarding
 * Server-rendered marketing page; signed-in sellers are bounced to /verify
 * by the small <AuthRedirect /> client component.
 */

import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { AuthRedirect } from '@/components/landing/auth-redirect'
import { DashboardPreview } from '@/components/landing/dashboard-preview'

export const metadata: Metadata = {
  title: 'Sell on Quzaurban — SellerHub',
  description:
    'Open your shop on Quzaurban, get verified, and sell to customers across Kenya with M-Pesa payments, order tracking and sales analytics.',
}

const mosaic: { src: string; alt: string; cls: string; img?: string }[] = [
  {
    src: '/images/market-seller.jpg',
    alt: 'A trader sorting beans at her market stall',
    cls: 'col-span-3 row-span-3',
    img: 'object-left',
  },
  {
    src: '/images/beaded-necklaces.jpg',
    alt: 'Handmade beaded necklaces on display at Nairobi City Market',
    cls: 'col-span-2 row-span-2',
  },
  {
    src: '/images/raffia-baskets.jpg',
    alt: 'Woven raffia baskets stacked outside a workshop',
    cls: 'col-span-2 row-span-2',
  },
  {
    src: '/images/maasai-market.jpg',
    alt: 'Rows of clothing and craft stalls at a Maasai Market in Nairobi',
    cls: 'col-span-2',
  },
  {
    src: '/images/market-crafts.jpg',
    alt: 'Carved masks and painted gourds for sale',
    cls: 'col-span-1',
  },
]

const steps = [
  {
    title: 'Create your account',
    body: 'Sign up with your email and business details. It takes a couple of minutes.',
  },
  {
    title: 'Verify your identity',
    body: 'Upload your KYC documents. Our team reviews them so buyers know you’re genuine.',
  },
  {
    title: 'Set up your shop',
    body: 'Add your logo, list products, group them into collections and set your prices.',
  },
  {
    title: 'Sell and get paid',
    body: 'Customers check out with M-Pesa. You fulfil the order and track it to delivery.',
  },
]

const tools = [
  {
    title: 'Orders, start to doorstep',
    body: 'See new orders as they land and move each one from paid to processing, shipped and delivered.',
  },
  {
    title: 'Verified seller badge',
    body: 'Once your KYC is approved, your shop carries a verified badge that buyers can see.',
  },
  {
    title: 'Sales analytics',
    body: 'Revenue, orders and top products at a glance, with trends over time.',
  },
  {
    title: 'Collections and categories',
    body: 'Group products the way you would on a shelf, so buyers find things fast.',
  },
  {
    title: 'Shareable shop links',
    body: 'Share your shop on WhatsApp or Instagram and see which links bring in sales.',
  },
  {
    title: 'Notifications',
    body: 'Know right away about new orders and updates to your account.',
  },
]

const faqs = [
  {
    q: 'What do I need to register?',
    a: 'An email address, your phone number and basic business details. To be verified you’ll upload identity documents during the KYC step.',
  },
  {
    q: 'How long does verification take?',
    a: 'Our team reviews KYC submissions manually. You can follow the status from your account, and we’ll let you know once you’re approved — or what to fix if something is missing.',
  },
  {
    q: 'How do customers pay me?',
    a: 'Buyers pay through M-Pesa at checkout. Each order records its M-Pesa receipt so you can match payments to orders.',
  },
  {
    q: 'Can I manage my shop from my phone?',
    a: 'Yes. The seller dashboard works in any modern mobile browser, so you can add products and update orders on the go.',
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <AuthRedirect />

      {/* ── Notice bar ─────────────────────────────────────────────── */}
      <p className="bg-foreground px-4 py-2 text-center text-xs text-background sm:text-[13px]">
        Opening a shop on Quzaurban is free.{' '}
        <Link href="/register" className="underline underline-offset-2">
          Create your seller account
        </Link>
      </p>

      {/* ── Navigation ─────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b bg-background">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="Quzaurban for sellers — home">
            <Image
              src="/brand/QU_navbar_light_mode_black_wheels_256w.png"
              alt="Quzaurban"
              width={128}
              height={36}
              className="block h-8 w-auto dark:hidden"
              preload
            />
            <Image
              src="/brand/QU_navbar_dark_mode_white_wheels_256w.png"
              alt="Quzaurban"
              width={128}
              height={36}
              className="hidden h-8 w-auto dark:block"
              preload
            />
            <span className="hidden border-l pl-3 text-sm text-muted-foreground sm:inline">
              for sellers
            </span>
          </Link>

          <div className="hidden items-center gap-7 text-sm md:flex">
            <a href="#how-it-works" className="hover:underline hover:underline-offset-4">How it works</a>
            <a href="#features" className="hover:underline hover:underline-offset-4">What you get</a>
            <a href="#faq" className="hover:underline hover:underline-offset-4">Questions</a>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <ThemeToggle />
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/register">Open a shop</Link>
            </Button>
          </div>
        </nav>
      </header>

      <main>
        {/* ── Hero ───────────────────────────────────────────────────── */}
        <section className="relative overflow-hidden bg-[#fbf6ee] dark:bg-background">
          {/* Solid brand shapes behind the content */}
          <div aria-hidden="true" className="absolute -right-20 -top-24 h-40 w-40 rounded-full bg-primary sm:-right-24 sm:-top-28 sm:h-56 sm:w-56 lg:-right-28 lg:-top-52 lg:h-[38rem] lg:w-[38rem]" />
          <div aria-hidden="true" className="absolute -bottom-44 -left-36 h-72 w-72 rounded-full bg-[#28282d] dark:bg-muted" />
          <div aria-hidden="true" className="absolute bottom-8 left-[47%] hidden h-20 w-20 rounded-full border-[12px] border-primary/30 lg:block" />

          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:py-24">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                Quzaurban for sellers · Kenya
              </p>
              <h1 className="mt-4 font-serif text-[2.6rem] font-semibold leading-[1.05] tracking-tight sm:text-6xl">
                Sell to buyers all over Kenya,
                <span className="block text-primary">straight from your phone.</span>
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
                Put your products on Quzaurban, share your shop link, and take
                M-Pesa payments. Orders, stock and sales sit in one dashboard.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="h-12 px-7 text-base font-semibold">
                  <Link href="/register">
                    Create your seller account
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 border-2 border-foreground bg-background/70 px-7 text-base font-semibold hover:bg-foreground hover:text-background">
                  <Link href="/login">Sign in</Link>
                </Button>
              </div>

              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
                {['Free to sign up', 'Verified in-app', 'Works on any phone browser'].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            {/* Photo mosaic */}
            <div className="grid auto-rows-[4.75rem] grid-cols-5 gap-2.5 sm:auto-rows-[6.5rem] sm:gap-3">
              {mosaic.map((m, i) => (
                <div
                  key={m.src}
                  className={`relative overflow-hidden rounded-xl bg-muted shadow-[0_10px_30px_-12px_rgba(0,0,0,0.45)] ring-1 ring-black/5 ${m.cls}`}
                >
                  <Image
                    src={m.src}
                    alt={m.alt}
                    fill
                    preload={i === 0}
                    sizes="(min-width: 1024px) 340px, 60vw"
                    className={`object-cover ${m.img ?? ''}`}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── How it works ──────────────────────────────────────────── */}
        <section id="how-it-works" className="scroll-mt-20 border-b py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="max-w-xl font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              From sign-up to first sale in four steps
            </h2>

            <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map(({ title, body }, i) => (
                <li key={title} className="border-t-2 border-primary pt-5">
                  <span className="font-serif text-4xl text-primary">{i + 1}</span>
                  <h3 className="mt-3 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── What you get ──────────────────────────────────────────── */}
        <section id="features" className="scroll-mt-20 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl space-y-16 px-4 sm:space-y-24 sm:px-6">
            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
                <Image
                  src="/images/beaded-necklaces.jpg"
                  alt="Handmade beaded necklaces hanging on display at Nairobi City Market"
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div>
                <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
                  Get paid by M-Pesa, order by order
                </h2>
                <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                  Buyers pay the way they already do. Checkout sends an STK push
                  to their phone, and every order carries its M-Pesa receipt so
                  you can match payments to orders.
                </p>
                <ul className="mt-6 divide-y border-y text-sm">
                  {['STK push at checkout', 'M-Pesa receipt on every order', 'Clear payment status'].map((t) => (
                    <li key={t} className="py-3">{t}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div className="lg:order-2">
                <DashboardPreview />
              </div>
              <div>
                <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
                  One dashboard for the whole shop
                </h2>
                <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                  From your first listing to your hundredth delivery, the
                  day-to-day work stays in one place.
                </p>
              </div>
            </div>

            <dl className="grid gap-x-10 gap-y-8 border-t pt-12 sm:grid-cols-2 lg:grid-cols-3">
              {tools.map(({ title, body }) => (
                <div key={title}>
                  <dt className="font-semibold">{title}</dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── Photo band ────────────────────────────────────────────── */}
        <section className="relative">
          <div className="relative h-[22rem] sm:h-[28rem]">
            <Image
              src="/images/maasai-market.jpg"
              alt="Rows of stalls selling clothes, bags and crafts at a Maasai Market in Nairobi"
              fill
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/50" />
            <div className="absolute inset-0 mx-auto flex max-w-6xl items-end px-4 pb-10 sm:px-6 sm:pb-14">
              <p className="max-w-2xl font-serif text-3xl leading-tight text-white sm:text-5xl">
                Keep the stall. Add a shop that never closes.
              </p>
            </div>
          </div>
        </section>

        {/* ── FAQ ───────────────────────────────────────────────────── */}
        <section id="faq" className="scroll-mt-20 py-16 sm:py-24">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <div>
              <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Questions sellers ask</h2>
              <p className="mt-4 text-muted-foreground">
                Still unsure? Create your account. You can explore the setup before you list anything.
              </p>
            </div>

            <div className="divide-y border-y">
              {faqs.map(({ q, a }) => (
                <details key={q} className="group [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-medium">
                    {q}
                    <Plus className="h-5 w-5 shrink-0 transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="max-w-2xl pb-6 leading-relaxed text-muted-foreground">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Final CTA ─────────────────────────────────────────────── */}
        <section className="bg-[#28282d] text-white">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Ready to open your shop?</h2>
              <p className="mt-3 max-w-xl text-lg text-white/70">
                Join Quzaurban today and start reaching customers who are ready to buy.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Button asChild size="lg" className="h-12 px-7 text-base">
                <Link href="/register">Start selling</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 border-white/40 bg-transparent px-7 text-base text-white hover:bg-white hover:text-[#28282d]">
                <Link href="/login">Sign in</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ─────────────────────────────────────────────────── */}
      <footer className="border-t">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-10 sm:grid-cols-[1.5fr_1fr_1fr_1fr]">
            <div>
              <p className="font-semibold">Quzaurban for sellers</p>
              <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                The seller side of Quzaurban, a marketplace for shops across Kenya.
              </p>
            </div>
            <div className="text-sm">
              <p className="font-semibold">Selling</p>
              <ul className="mt-3 space-y-2 text-muted-foreground">
                <li><a href="#how-it-works" className="hover:text-foreground">How it works</a></li>
                <li><a href="#features" className="hover:text-foreground">What you get</a></li>
                <li><a href="#faq" className="hover:text-foreground">Questions</a></li>
              </ul>
            </div>
            <div className="text-sm">
              <p className="font-semibold">Account</p>
              <ul className="mt-3 space-y-2 text-muted-foreground">
                <li><Link href="/register" className="hover:text-foreground">Register</Link></li>
                <li><Link href="/login" className="hover:text-foreground">Sign in</Link></li>
              </ul>
            </div>
            <div className="text-sm">
              <p className="font-semibold">Legal</p>
              <ul className="mt-3 space-y-2 text-muted-foreground">
                <li><Link href="/legal/seller-agreement" className="hover:text-foreground">Seller Agreement</Link></li>
                <li><Link href="/legal/general-terms" className="hover:text-foreground">Terms of Use</Link></li>
                <li><Link href="/legal/privacy-policy" className="hover:text-foreground">Privacy Policy</Link></li>
                <li><Link href="/legal" className="hover:text-foreground">All policies</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t pt-6 text-xs text-muted-foreground sm:flex-row sm:justify-between">
            <p>© {new Date().getFullYear()} Quzaurban</p>
            <p>
              Photos: safaritravelplus, NkechiOnyenali (CC0); Stowe14, Aliceinthealice and AEira-WMF via Wikimedia Commons (CC BY 4.0).
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
