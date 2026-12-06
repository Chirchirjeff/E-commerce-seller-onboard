/*
 * Login Page - Seller Authentication
 *
 * Two-step flow:
 *   1. Credentials  → POST /auth/login          → { otpRequired: true, email }
 *   2. 6-digit OTP  → POST /auth/login/verify   → { access_token }
 *
 * The OTP step follows the same pattern as forgot-password: a single
 * <input> that auto-submits on the 6th digit, with a 60-second resend
 * cooldown and a "use a different email" escape hatch.
 */

'use client'

import * as React from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Loader2, CheckCircle2, Clock, MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { Label } from '@/components/ui/label'
import { apiClient, getFriendlyError, clearAuthSession } from '@/lib/api-client'
import { cn } from '@/lib/utils'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'
const CODE_LENGTH = 6
const RESEND_COOLDOWN_SECONDS = 60

/** Redirects the browser to begin Google OAuth for the seller app. */
function handleGoogleSignIn() {
  window.location.href = `${API_URL}/auth/google?app=seller`
}

export default function LoginPage() {
  // useSearchParams() needs a Suspense boundary so the page can still be prerendered.
  return (
    <React.Suspense fallback={null}>
      <LoginFlow />
    </React.Suspense>
  )
}

type Step = 'credentials' | 'otp'

function LoginFlow() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const justReset = searchParams.get('reset') === '1'

  // ── step state ──────────────────────────────────────────────────────────
  const [step, setStep] = React.useState<Step>('credentials')
  const [email, setEmail] = React.useState(() => searchParams.get('email') ?? '')
  const [password, setPassword] = React.useState('')
  const [otp, setOtp] = React.useState('')

  // ── UI state ────────────────────────────────────────────────────────────
  const [isLoading, setIsLoading] = React.useState(false)
  const [isResending, setIsResending] = React.useState(false)
  const [error, setError] = React.useState('')
  const [notice, setNotice] = React.useState('')
  /** Server-side lockout countdown in seconds (UX only; enforcement is server-side). */
  const [lockoutSeconds, setLockoutSeconds] = React.useState(0)

  // Resend cooldown: timestamp (ms) after which "Resend code" is enabled again.
  const [resendAvailableAt, setResendAvailableAt] = React.useState(0)
  const [now, setNow] = React.useState(() => Date.now())
  const secondsLeft = Math.max(0, Math.ceil((resendAvailableAt - now) / 1000))

  React.useEffect(() => {
    const token = sessionStorage.getItem('access_token')
    if (token) router.replace('/verify')
  }, [router])

  // Resend cooldown ticker
  React.useEffect(() => {
    if (resendAvailableAt <= Date.now()) return
    const id = window.setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (t >= resendAvailableAt) window.clearInterval(id)
    }, 1000)
    return () => window.clearInterval(id)
  }, [resendAvailableAt])

  // Lockout countdown ticker — clears the error message at zero
  React.useEffect(() => {
    if (lockoutSeconds <= 0) return
    const id = setInterval(() => {
      setLockoutSeconds((s) => {
        if (s <= 1) { clearInterval(id); setError(''); return 0 }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [lockoutSeconds])

  const isLocked = lockoutSeconds > 0
  const normalizedEmail = email.trim().toLowerCase()

  // ── Step 1: submit credentials ──────────────────────────────────────────
  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLocked) return
    setIsLoading(true)
    setError('')

    try {
      await apiClient.post('/auth/login', {
        email: normalizedEmail,
        password,
      })
      // Backend returns { otpRequired: true, email } — start the OTP step
      const t = Date.now()
      setNow(t)
      setResendAvailableAt(t + RESEND_COOLDOWN_SECONDS * 1000)
      setOtp('')
      setStep('otp')
    } catch (err: any) {
      const data = err.response?.data
      if (typeof data?.retryAfterSeconds === 'number' && data.retryAfterSeconds > 0) {
        setLockoutSeconds(data.retryAfterSeconds)
      } else if (err.response?.status === 429) {
        const retryHeader = Number(err.response?.headers?.['retry-after'])
        setLockoutSeconds(retryHeader > 0 ? retryHeader : 60)
      }
      setError(getFriendlyError(err, 'Incorrect email or password.'))
    } finally {
      setIsLoading(false)
    }
  }

  // ── Step 2: verify OTP ──────────────────────────────────────────────────
  const verifyOtp = async (value: string) => {
    if (value.length !== CODE_LENGTH || isLoading) return
    setIsLoading(true)
    setError('')
    setNotice('')

    try {
      const response = await apiClient.post('/auth/login/verify', {
        email: normalizedEmail,
        code: value,
      })

      const token = response.data?.access_token
      if (token) {
        clearAuthSession()
        sessionStorage.setItem('access_token', token)
        document.cookie = `access_token=${token}; path=/; SameSite=Lax;`
        router.replace('/verify')
      } else {
        setError('Unable to sign in. Please try again.')
        setIsLoading(false)
      }
    } catch (err) {
      setError(getFriendlyError(err, 'The sign-in code is invalid or expired.'))
      setOtp('')
      setIsLoading(false)
    }
  }

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH)
    setOtp(digits)
    if (error) setError('')
    if (digits.length === CODE_LENGTH) void verifyOtp(digits)
  }

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    void verifyOtp(otp)
  }

  // ── Resend OTP ──────────────────────────────────────────────────────────
  const handleResend = async () => {
    if (secondsLeft > 0 || isResending) return
    setIsResending(true)
    setError('')
    setNotice('')
    try {
      await apiClient.post('/auth/login', { email: normalizedEmail, password })
      const t = Date.now()
      setNow(t)
      setResendAvailableAt(t + RESEND_COOLDOWN_SECONDS * 1000)
      setOtp('')
      setNotice(`A new code was sent to ${normalizedEmail}.`)
    } catch (err) {
      setError(getFriendlyError(err, 'Could not resend the code. Please try again.'))
    } finally {
      setIsResending(false)
    }
  }

  const handleUseDifferentEmail = () => {
    setStep('credentials')
    setOtp('')
    setError('')
    setNotice('')
    setResendAvailableAt(0)
  }

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
      </div>

      <Card className="w-full max-w-md relative z-10 shadow-2xl border-primary/10">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-5">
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

          {step === 'otp' ? (
            <>
              <div className="flex justify-center mb-2">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20">
                  <MailCheck className="h-7 w-7" />
                </div>
              </div>
              <CardTitle className="text-2xl font-bold tracking-tight">Check your email</CardTitle>
              <CardDescription className="break-words">
                Enter the 6-digit code sent to <strong>{normalizedEmail}</strong>
              </CardDescription>
            </>
          ) : (
            <>
              <CardTitle className="text-2xl font-bold tracking-tight">Welcome Back</CardTitle>
              <CardDescription>Sign in to manage your shop</CardDescription>
            </>
          )}
        </CardHeader>

        {/* ── Step 1: credentials ── */}
        {step === 'credentials' && (
          <form onSubmit={handleCredentialsSubmit}>
            <CardContent className="space-y-4">
              {justReset && !error && (
                <div role="status" className="flex items-start gap-2 rounded-md bg-green-500/10 p-3 text-sm text-green-600 dark:text-green-400">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" />
                  Password changed. Sign in with your new password.
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={cn(error && !isLocked && 'border-red-500')}
                  required
                  autoComplete="email"
                  autoFocus={!justReset || !email}
                  disabled={isLoading || isLocked}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    href={normalizedEmail ? `/forgot-password?email=${encodeURIComponent(normalizedEmail)}` : '/forgot-password'}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <PasswordInput
                  id="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={cn(error && !isLocked && 'border-red-500')}
                  required
                  autoFocus={justReset && !!email}
                  disabled={isLoading || isLocked}
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className={cn(
                    'rounded-md p-3 text-sm flex items-start gap-2',
                    isLocked
                      ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                      : 'bg-red-500/10 text-red-500',
                  )}
                >
                  {isLocked && <Clock className="h-4 w-4 mt-0.5 flex-shrink-0" aria-hidden="true" />}
                  <div>
                    <p>{error}</p>
                    {isLocked && (
                      <p className="mt-1 font-semibold tabular-nums">
                        Retry in {lockoutSeconds >= 60
                          ? `${Math.floor(lockoutSeconds / 60)} min ${lockoutSeconds % 60} sec`
                          : `${lockoutSeconds} sec`}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </CardContent>

            <CardFooter className="flex flex-col space-y-4">
              <Button type="submit" className="w-full" disabled={isLoading || isLocked}>
                {isLoading ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending code…</>
                ) : isLocked ? (
                  <><Clock className="mr-2 h-4 w-4" />Locked — {lockoutSeconds}s</>
                ) : (
                  'Continue'
                )}
              </Button>

              <div className="relative w-full">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">or</span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full gap-2"
                onClick={handleGoogleSignIn}
                disabled={isLoading}
              >
                {/* Google "G" SVG */}
                <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Continue with Google
              </Button>

              <p className="text-sm text-center text-muted-foreground">
                Don&apos;t have an account?{' '}
                <Link href="/register" className="text-primary hover:underline">
                  Register here
                </Link>
              </p>
            </CardFooter>
          </form>
        )}

        {/* ── Step 2: OTP ── */}
        {step === 'otp' && (
          <form onSubmit={handleOtpSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp">Sign-in code</Label>
                <Input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="one-time-code"
                  maxLength={CODE_LENGTH}
                  value={otp}
                  onChange={handleOtpChange}
                  className={cn(
                    'text-center text-lg font-semibold tracking-[0.5em]',
                    error && 'border-red-500',
                  )}
                  aria-describedby="otp-help"
                  required
                  autoFocus
                  disabled={isLoading}
                />
                <p id="otp-help" className="text-xs text-muted-foreground">
                  The code expires in 10 minutes. Check your spam folder if you can&apos;t find it.
                </p>
              </div>

              {notice && !error && (
                <div role="status" className="rounded-md bg-primary/10 p-3 text-sm text-primary">
                  {notice}
                </div>
              )}
              {error && (
                <div role="alert" className="rounded-md bg-red-500/10 p-3 text-sm text-red-500">
                  {error}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={secondsLeft > 0 || isResending || isLoading}
                  className="text-primary hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
                >
                  {isResending
                    ? 'Sending…'
                    : secondsLeft > 0
                      ? `Resend code in ${secondsLeft}s`
                      : 'Resend code'}
                </button>
                <button
                  type="button"
                  onClick={handleUseDifferentEmail}
                  disabled={isLoading}
                  className="text-muted-foreground hover:text-primary transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Use a different email
                </button>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col space-y-4">
              <Button
                type="submit"
                className="w-full"
                disabled={isLoading || otp.length !== CODE_LENGTH}
              >
                {isLoading ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Verifying…</>
                ) : (
                  'Verify & sign in'
                )}
              </Button>
            </CardFooter>
          </form>
        )}
      </Card>
    </div>
  )
}
