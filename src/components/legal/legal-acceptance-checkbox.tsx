'use client'

import Link from 'next/link'
import { requiredLegalDocuments } from '@/content/legal/documents'

interface Props {
  checked: boolean
  onChange: (checked: boolean) => void
  id?: string
  disabled?: boolean
  /** Shown under the box when the form was submitted without ticking it. */
  error?: string | null
}

/**
 * "I agree" box for the Seller Agreement and General Terms. It covers the
 * contractual documents only: the Privacy Policy is linked as information,
 * and ticking the box switches on nothing optional.
 */
export function LegalAcceptanceCheckbox({ checked, onChange, id = 'legal-acceptance', disabled, error }: Props) {
  const documents = requiredLegalDocuments('seller')
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="flex items-start gap-2 text-sm">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-input accent-[hsl(var(--primary))]"
        />
        <span>
          I am 18 or older and I have read and agree to the{' '}
          {documents.map((doc, index) => (
            <span key={doc.key}>
              {index > 0 && (index === documents.length - 1 ? ' and the ' : ', the ')}
              <Link href={`/legal/${doc.key}`} target="_blank" className="font-medium text-primary hover:underline">{doc.title}</Link>
            </span>
          ))}
          , including the policies they refer to.
        </span>
      </label>
      <p className="pl-6 text-xs text-muted-foreground">
        How we use your details and verification documents is explained in our{' '}
        <Link href="/legal/privacy-policy" target="_blank" className="text-primary hover:underline">Privacy Policy</Link>.
      </p>
      {error && <p id={`${id}-error`} role="alert" className="pl-6 text-xs text-red-500">{error}</p>}
    </div>
  )
}
