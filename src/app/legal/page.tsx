import type { Metadata } from 'next'
import Link from 'next/link'
import { LEGAL_CATEGORIES, LEGAL_DOCUMENTS, LEGAL_STATUS } from '@/content/legal/documents'

export const metadata: Metadata = {
  title: 'Seller agreement, terms and policies',
  description: 'The agreement, terms and policies that apply to selling on Quzaurban.',
}

export default function LegalIndexPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <nav className="text-sm"><Link href="/" className="text-primary hover:underline">Quzaurban for sellers</Link></nav>
      <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight">Seller agreement, terms and policies</h1>
      <p className="mt-2 text-muted-foreground">
        These documents set out how selling on Quzaurban works, what we do with personal data, and the rights and
        responsibilities of sellers and buyers.
      </p>
      {LEGAL_STATUS === 'DRAFT' && (
        <p className="mt-4 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
          These documents are drafts awaiting legal review and are not yet in force.
        </p>
      )}
      {LEGAL_CATEGORIES.map((category) => {
        const documents = LEGAL_DOCUMENTS.filter((doc) => doc.category === category.id)
        if (documents.length === 0) return null
        return (
          <section key={category.id} className="mt-10">
            <h2 className="text-lg font-semibold">{category.title}</h2>
            <ul className="mt-3 divide-y rounded-lg border bg-card">
              {documents.map((doc) => (
                <li key={doc.key}>
                  <Link href={`/legal/${doc.key}`} className="block px-5 py-4 hover:bg-accent/60">
                    <span className="block font-medium">{doc.title}</span>
                    {doc.summary && <span className="mt-0.5 block text-sm text-muted-foreground">{doc.summary}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
