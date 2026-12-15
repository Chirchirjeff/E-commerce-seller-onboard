import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LEGAL_DOCUMENTS, getLegalDocument } from '@/content/legal/documents'

export const dynamicParams = false

export function generateStaticParams() {
  return LEGAL_DOCUMENTS.map((doc) => ({ slug: doc.key }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const doc = getLegalDocument(slug)
  return doc ? { title: doc.title, description: doc.summary } : {}
}

export default async function LegalDocumentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const doc = getLegalDocument(slug)
  if (!doc) notFound()

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <nav className="text-sm">
        <Link href="/legal" className="text-primary hover:underline">All terms and policies</Link>
      </nav>
      <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight">{doc.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Version {doc.version}</p>

      {doc.headings.length > 3 && (
        <details className="mt-6 rounded-lg border bg-card p-4 text-sm">
          <summary className="cursor-pointer font-medium">Contents</summary>
          <ol className="mt-3 space-y-1.5">
            {doc.headings.map((heading) => (
              <li key={heading.id}>
                <a href={`#${heading.id}`} className="text-muted-foreground hover:text-foreground hover:underline">{heading.text}</a>
              </li>
            ))}
          </ol>
        </details>
      )}

      {/* The HTML is generated at build time from our own reviewed Markdown
          (legal/scripts/sync-legal.mjs), which escapes all text. */}
      <article className="legal-prose mt-8" dangerouslySetInnerHTML={{ __html: doc.html }} />
    </div>
  )
}
