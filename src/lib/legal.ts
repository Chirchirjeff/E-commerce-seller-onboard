import { requiredLegalDocuments } from '@/content/legal/documents'

export type LegalAcceptanceContext = 'SELLER_ONBOARDING' | 'REACCEPTANCE'

export interface LegalAcceptancePayload {
  documents: Array<{ key: string; version: string }>
  context: LegalAcceptanceContext
  channel: 'seller-web'
}

/**
 * The `legal` object sent once the seller has ticked the acceptance box. It
 * names the exact versions shown, so the server keeps a record of what was
 * agreed to and when.
 */
export function buildLegalAcceptance(context: LegalAcceptanceContext): LegalAcceptancePayload {
  return {
    documents: requiredLegalDocuments('seller').map((doc) => ({ key: doc.key, version: doc.version })),
    context,
    channel: 'seller-web',
  }
}
