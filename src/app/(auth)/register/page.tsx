/*
 * Register Page - Seller Registration
 * New sellers can register and get verified by admin
 */

'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { Label } from '@/components/ui/label'
import { apiClient, getFriendlyError } from '@/lib/api-client'
import { PhoneInput, validateKenyanPhone } from '@/components/ui/phone-input'
import { cn } from '@/lib/utils'
import { LegalAcceptanceCheckbox } from '@/components/legal/legal-acceptance-checkbox'
import { buildLegalAcceptance } from '@/lib/legal'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'

function handleGoogleSignIn() {
  window.location.href = `${API_URL}/auth/google?app=seller`
}

export default function RegisterPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = React.useState(false)
  const [acceptedTerms, setAcceptedTerms] = React.useState(false)
  const [termsError, setTermsError] = React.useState<string | null>(null)
  const [error, setError] = React.useState('')
  const [success, setSuccess] = React.useState(false)
  const [formData, setFormData] = React.useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '+254',
  })

  React.useEffect(() => {
    const token = sessionStorage.getItem('access_token')
    if (token) {
      router.replace('/dashboard')
    }
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setSuccess(false)

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      setIsLoading(false)
      return
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters')
      setIsLoading(false)
      return
    }

    const phoneError = validateKenyanPhone(formData.phone)
    if (phoneError) {
      setError(phoneError)
      setIsLoading(false)
      return
    }

    if (!acceptedTerms) {
      setTermsError('Please tick the box to accept the Seller Agreement and terms.')
      setIsLoading(false)
      return
    }

    try {
      const response = await apiClient.post('/auth/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        role: 'seller', // This would be handled by backend
        legal: buildLegalAcceptance('SELLER_ONBOARDING'),
      })

      setSuccess(true)
      setIsLoading(false)
      
      // Redirect to verification page after 3 seconds
      setTimeout(() => {
        router.push('/verify')
      }, 3000)
    } catch (err: any) {
      setError(getFriendlyError(err, 'Registration failed. Please try again.', 'register'))
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <div className="w-full">
        <Card className="w-full border-0 bg-transparent shadow-none hover:shadow-none">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-success/10 text-success">
                <CheckCircle2 className="h-10 w-10" />
              </div>
            </div>
            <CardTitle className="font-serif text-3xl font-semibold tracking-tight">Registration Successful!</CardTitle>
            <CardDescription>
              Your account has been created. Complete your KYC verification to
              activate your seller account and access the dashboard.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button className="w-full" onClick={() => router.push('/login')}>
              Go to Login
            </Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  return (
    <div className="w-full">

      <Card className="w-full border-0 bg-transparent shadow-none hover:shadow-none">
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
          <CardTitle className="font-serif text-3xl font-semibold tracking-tight">Create Account</CardTitle>
          <CardDescription>
            Register as a seller and start selling
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <PhoneInput
                id="phone"
                value={formData.phone}
                onChange={(e164) => setFormData({ ...formData, phone: e164 })}
                disabled={isLoading}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <PasswordInput
                id="password"
                autoComplete="new-password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                minLength={8}
                disabled={isLoading}
              />
              <p className="text-xs text-muted-foreground">Must be at least 8 characters</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <PasswordInput
                id="confirmPassword"
                autoComplete="new-password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                required
                disabled={isLoading}
              />
            </div>

            <LegalAcceptanceCheckbox
              id="register-terms"
              checked={acceptedTerms}
              disabled={isLoading}
              onChange={(value) => { setAcceptedTerms(value); setTermsError(null) }}
              error={termsError}
            />

            {error && (
              <div className="rounded-md bg-red-500/10 p-3 text-sm text-red-500 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                {error}
              </div>
            )}
          </CardContent>

          <CardFooter className="flex flex-col space-y-4">
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                'Create Account'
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
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Sign up with Google
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              If you sign up with Google, you will be asked to accept the{' '}
              <Link href="/legal/seller-agreement" target="_blank" className="text-primary hover:underline">Seller Agreement</Link>{' '}
              before you continue.
            </p>

            <p className="text-sm text-center text-muted-foreground">
              Already have an account?{' '}
              <Link href="/login" className="text-primary hover:underline">
                Sign in
              </Link>
            </p>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <AlertCircle className="h-3 w-3" />
              <span>KYC verification is required before you can access the seller dashboard</span>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}