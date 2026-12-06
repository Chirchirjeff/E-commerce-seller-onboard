/**
 * Client-side upload validation helpers — seller-onboard app.
 *
 * These checks run before any network request is made.  They are a UX
 * convenience layer, not a security gate — the backend enforces all the same
 * rules (magic-byte check, sharp re-encode, UUID rename, size cap) on every
 * upload regardless of what the client sends.
 *
 * Size limits mirror the backend SIZE_LIMITS constants in
 * src/lib/image-sanitizer.ts so errors show before the round-trip.
 */

/** Maximum bytes for product / shop branding images (8 MB). */
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024

/** Maximum bytes for KYC document files — images and PDFs (8 MB). */
export const MAX_KYC_BYTES = 8 * 1024 * 1024

/** MIME types the server accepts for images. */
export const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
])

/** MIME types the server accepts for KYC documents. */
export const ALLOWED_KYC_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
  'application/pdf',
])

/** Human-readable format list for error messages. */
export const IMAGE_FORMAT_LABEL = 'JPG, PNG, WebP or HEIC'
export const KYC_FORMAT_LABEL   = 'JPG, PNG, WebP, HEIC or PDF'

export interface ValidationError {
  message: string
}

/**
 * Validate a single image file before upload.
 * Returns a ValidationError if the file should be rejected, or null if it
 * is acceptable to send.
 *
 * HEIC files from iOS often arrive with an empty MIME type or
 * 'application/octet-stream' — the extension check handles that case.
 */
export function validateImageFile(
  file: File,
  maxBytes: number = MAX_IMAGE_BYTES,
): ValidationError | null {
  const type = resolveType(file)

  if (!ALLOWED_IMAGE_TYPES.has(type)) {
    return {
      message: `"${file.name}" is not a supported format. Use ${IMAGE_FORMAT_LABEL}.`,
    }
  }

  if (file.size === 0) {
    return { message: `"${file.name}" is empty. Choose a valid image file.` }
  }

  if (file.size > maxBytes) {
    const limitMb = (maxBytes / (1024 * 1024)).toFixed(0)
    const fileMb  = (file.size / (1024 * 1024)).toFixed(1)
    return {
      message: `"${file.name}" is ${fileMb} MB — over the ${limitMb} MB limit.`,
    }
  }

  return null
}

/**
 * Validate a KYC document file (image or PDF) before upload.
 */
export function validateKycFile(file: File): ValidationError | null {
  const type = resolveType(file)

  if (!ALLOWED_KYC_TYPES.has(type)) {
    return {
      message: `"${file.name}" is not a supported format. Use ${KYC_FORMAT_LABEL}.`,
    }
  }

  if (file.size === 0) {
    return { message: `"${file.name}" is empty. Choose a valid file.` }
  }

  if (file.size > MAX_KYC_BYTES) {
    const limitMb = (MAX_KYC_BYTES / (1024 * 1024)).toFixed(0)
    const fileMb  = (file.size / (1024 * 1024)).toFixed(1)
    return {
      message: `"${file.name}" is ${fileMb} MB — over the ${limitMb} MB limit.`,
    }
  }

  return null
}

/**
 * Resolve the MIME type of a file.
 * Falls back to extension inference for HEIC/HEIF, which iOS often reports
 * as empty or 'application/octet-stream'.
 */
function resolveType(file: File): string {
  if (file.type && file.type !== 'application/octet-stream') return file.type
  const ext = file.name.split('.').pop()?.toLowerCase()
  if (ext === 'heic') return 'image/heic'
  if (ext === 'heif') return 'image/heif'
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg'
  if (ext === 'png') return 'image/png'
  if (ext === 'webp') return 'image/webp'
  if (ext === 'pdf') return 'application/pdf'
  return file.type ?? ''
}
