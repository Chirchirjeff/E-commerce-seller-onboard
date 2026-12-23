'use client'

import React, { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Upload, X, Loader2 } from 'lucide-react'
import { apiClient } from '@/lib/api-client'
import { CoverPhotoPreview } from '@/components/shop/cover-photo-preview'
import { CoverCropDialog } from '@/components/shop/cover-crop-dialog'
import {
  validateImageFile,
  MAX_IMAGE_BYTES,
  IMAGE_FORMAT_LABEL,
  ALLOWED_IMAGE_TYPES,
} from '@/lib/upload-validation'

interface ImageUploadFieldProps {
  label: string
  value?: string
  onChange: (url: string) => void
  disabled?: boolean
  /**
   * Maximum file size in bytes.
   * Defaults to MAX_IMAGE_BYTES (8 MB) — matches the backend SIZE_LIMITS.IMAGE
   * cap so the client rejects oversized files before the network round-trip.
   */
  maxSize?: number
  /**
   * Accepted MIME types for the file input's `accept` attribute and
   * client-side type check.  Defaults to the full ALLOWED_IMAGE_TYPES set.
   */
  acceptedFormats?: string[]
  /** Optional helper text shown under the field (e.g. recommended dimensions). */
  description?: React.ReactNode
  /**
   * 'square' (default) thumbnail, or 'cover' — a 3:1 banner preview matching
   * the storefront. Cover images are cropped to that shape before upload.
   */
  previewVariant?: 'square' | 'cover'
}

export default function ImageUploadField({
  label,
  value,
  onChange,
  disabled = false,
  maxSize = MAX_IMAGE_BYTES,
  acceptedFormats = [...ALLOWED_IMAGE_TYPES],
  description,
  previewVariant = 'square',
}: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [preview, setPreview] = useState(value)
  // Cover photos only: the picked image waiting to be framed in the cropper.
  const [imageToCrop, setImageToCrop] = useState<HTMLImageElement | null>(null)

  const uploadFile = async (file: File): Promise<string> => {
    // Client-side guard: catches wrong type and oversized files instantly
    // without a network round-trip.  The server re-validates everything.
    const validationError = validateImageFile(file, maxSize)
    if (validationError) throw new Error(validationError.message)

    const form = new FormData()
    form.append('files', file)
    const { data } = await apiClient.post<{ files: string[] }>('/uploads', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data.files[0]
  }

  const uploadAndShow = async (file: File) => {
    setError(null)
    setUploading(true)

    try {
      // Show local preview immediately
      const previewUrl = URL.createObjectURL(file)
      setPreview(previewUrl)

      // Upload to server
      const remoteUrl = await uploadFile(file)
      onChange(remoteUrl)
      setPreview(remoteUrl)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
      setPreview(value)
    } finally {
      setUploading(false)
    }
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    // Reset so the same file can be re-selected after an error or a cancelled crop
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (!file) return

    if (previewVariant === 'cover') {
      const validationError = validateImageFile(file, maxSize)
      if (validationError) {
        setError(validationError.message)
        return
      }
      setError(null)
      // Open the cropper so the cover is saved at the storefront's 3:1 shape.
      const image = new Image()
      image.onload = () => setImageToCrop(image)
      // The browser cannot display this format (e.g. HEIC outside Safari), so
      // it cannot be cropped here: upload it as it is.
      image.onerror = () => {
        URL.revokeObjectURL(image.src)
        void uploadAndShow(file)
      }
      image.src = URL.createObjectURL(file)
      return
    }

    await uploadAndShow(file)
  }

  const closeCropper = () => {
    if (imageToCrop) URL.revokeObjectURL(imageToCrop.src)
    setImageToCrop(null)
  }

  const handleCropped = (blob: Blob) => {
    closeCropper()
    void uploadAndShow(new File([blob], 'shop-cover.jpg', { type: 'image/jpeg' }))
  }

  const handleRemove = () => {
    setPreview(undefined)
    onChange('')
    setError(null)
  }

  const limitMb = Math.round(maxSize / 1024 / 1024)
  // Build the `accept` string from the prop — always include common extensions
  // for HEIC so iOS file pickers show the option.
  const acceptAttr = [
    ...acceptedFormats,
    ...(acceptedFormats.some((t) => t.includes('heic') || t.includes('heif'))
      ? ['.heic', '.heif']
      : []),
  ].join(',')

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">{label}</label>

      <div className="flex flex-col gap-4">
        {preview && previewVariant === 'cover' && (
          <CoverPhotoPreview src={preview} alt="Preview">
            {!uploading && (
              <button
                type="button"
                onClick={handleRemove}
                disabled={disabled}
                aria-label="Remove image"
                className="absolute top-1 right-1 z-10 p-1 rounded-full bg-red-500 hover:bg-red-600 disabled:opacity-50"
              >
                <X className="h-4 w-4 text-white" />
              </button>
            )}
          </CoverPhotoPreview>
        )}

        {preview && previewVariant === 'square' && (
          <div className="relative h-32 w-32 rounded-lg border overflow-hidden bg-muted">
            <img
              src={preview}
              alt="Preview"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
              crossOrigin="anonymous"
              onError={(e) => {
                console.error('Image failed to load:', preview)
                const img = e.target as HTMLImageElement
                img.style.display = 'none'
              }}
            />
            {!uploading && (
              <button
                type="button"
                onClick={handleRemove}
                disabled={disabled}
                className="absolute top-1 right-1 p-1 rounded-full bg-red-500 hover:bg-red-600 disabled:opacity-50"
              >
                <X className="h-4 w-4 text-white" />
              </button>
            )}
          </div>
        )}

        <div className="flex gap-2 items-start">
          <input
            ref={fileInputRef}
            type="file"
            accept={acceptAttr}
            onChange={handleFileChange}
            disabled={disabled || uploading}
            className="hidden"
          />

          <Button
            type="button"
            variant="outline"
            disabled={disabled || uploading}
            onClick={() => fileInputRef.current?.click()}
            className="gap-2"
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                {preview ? 'Change' : 'Upload'} Image
              </>
            )}
          </Button>
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}
        <p className="text-xs text-muted-foreground">
          {limitMb} MB max • {IMAGE_FORMAT_LABEL}
        </p>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>

      <CoverCropDialog image={imageToCrop} onCancel={closeCropper} onCropped={handleCropped} />
    </div>
  )
}
