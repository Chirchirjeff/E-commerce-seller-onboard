'use client'

/*
 * CoverCropDialog — lets the seller frame their cover photo to the standard
 * 3:1 banner before it is uploaded. Drag to move, slider to zoom. The result
 * is drawn to a canvas and handed back as a JPEG, so the stored image already
 * has the exact shape the storefront shows.
 */

import * as React from 'react'
import { ZoomIn, ZoomOut } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { COVER_ASPECT, COVER_MIN_WIDTH, COVER_WIDTH } from '@/lib/shop-cover'

const MAX_ZOOM = 4

interface CoverCropDialogProps {
  /** A decoded image to crop, or null when the dialog is closed. */
  image: HTMLImageElement | null
  onCancel: () => void
  onCropped: (blob: Blob) => void
}

interface Frame {
  /** Centre of the visible area, in the image's own pixels. */
  cx: number
  cy: number
  zoom: number
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** The part of the image inside the 3:1 frame, in the image's own pixels. */
function visibleArea(image: HTMLImageElement, frame: Frame) {
  const iw = image.naturalWidth
  const ih = image.naturalHeight
  // At zoom 1 the image just covers the frame; the visible area is the
  // largest 3:1 rectangle that fits in the image, shrunk by the zoom.
  const fullWidth = Math.min(iw, ih * COVER_ASPECT)
  const width = fullWidth / frame.zoom
  const height = width / COVER_ASPECT
  const x = clamp(frame.cx - width / 2, 0, iw - width)
  const y = clamp(frame.cy - height / 2, 0, ih - height)
  return { x, y, width, height }
}

export function CoverCropDialog({ image, onCancel, onCropped }: CoverCropDialogProps) {
  const [frame, setFrame] = React.useState<Frame>({ cx: 0, cy: 0, zoom: 1 })
  const [frameFor, setFrameFor] = React.useState<HTMLImageElement | null>(null)
  const [saving, setSaving] = React.useState(false)
  const boxRef = React.useRef<HTMLDivElement>(null)
  const drag = React.useRef<{ pointerId: number; x: number; y: number } | null>(null)

  // Start each new image centred and fully zoomed out.
  if (image && frameFor !== image) {
    setFrameFor(image)
    setFrame({ cx: image.naturalWidth / 2, cy: image.naturalHeight / 2, zoom: 1 })
    setSaving(false)
  }

  if (!image) return null

  const area = visibleArea(image, frame)
  const tooSmall = area.width < COVER_MIN_WIDTH

  const moveBy = (dxImage: number, dyImage: number) => {
    setFrame((f) => {
      const a = visibleArea(image, f)
      return {
        ...f,
        cx: clamp(a.x + a.width / 2 + dxImage, a.width / 2, image.naturalWidth - a.width / 2),
        cy: clamp(a.y + a.height / 2 + dyImage, a.height / 2, image.naturalHeight - a.height / 2),
      }
    })
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { pointerId: e.pointerId, x: e.clientX, y: e.clientY }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = drag.current
    const box = boxRef.current
    if (!start || start.pointerId !== e.pointerId || !box) return
    // Screen pixels → image pixels: the frame's width shows `area.width` image pixels.
    const perPixel = area.width / box.clientWidth
    moveBy(-(e.clientX - start.x) * perPixel, -(e.clientY - start.y) * perPixel)
    drag.current = { pointerId: e.pointerId, x: e.clientX, y: e.clientY }
  }

  const onPointerUp = () => {
    drag.current = null
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = area.width / 20
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    const move = moves[e.key]
    if (!move) return
    e.preventDefault()
    moveBy(move[0], move[1])
  }

  const setZoom = (zoom: number) => setFrame((f) => ({ ...f, zoom: clamp(zoom, 1, MAX_ZOOM) }))

  const handleSave = () => {
    setSaving(true)
    // Never enlarge: a small photo is saved at its own size, not blown up.
    const outWidth = Math.round(Math.min(COVER_WIDTH, area.width))
    const outHeight = Math.round(outWidth / COVER_ASPECT)
    const canvas = document.createElement('canvas')
    canvas.width = outWidth
    canvas.height = outHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      setSaving(false)
      return
    }
    // JPEG has no transparency: give see-through PNGs a white background.
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, outWidth, outHeight)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, outWidth, outHeight)
    canvas.toBlob(
      (blob) => {
        setSaving(false)
        if (blob) onCropped(blob)
      },
      'image/jpeg',
      0.9,
    )
  }

  // Place the whole image so that `area` fills the frame exactly.
  const imageStyle: React.CSSProperties = {
    width: `${(image.naturalWidth / area.width) * 100}%`,
    left: `${(-area.x / area.width) * 100}%`,
    top: `${(-area.y / area.height) * 100}%`,
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !saving && onCancel()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Position your cover photo</DialogTitle>
          <DialogDescription>
            Drag the photo to choose the part buyers will see, and zoom in if you need to. The
            frame below is exactly what appears at the top of your shop.
          </DialogDescription>
        </DialogHeader>

        <div
          ref={boxRef}
          role="application"
          tabIndex={0}
          aria-label="Cover photo position. Drag, or use the arrow keys, to move the photo."
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          className="relative w-full cursor-grab touch-none select-none overflow-hidden rounded-lg border bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
          style={{ aspectRatio: `${COVER_ASPECT} / 1` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image.src}
            alt=""
            draggable={false}
            className="pointer-events-none absolute max-w-none"
            style={imageStyle}
          />
        </div>

        <div className="flex items-center gap-3">
          <ZoomOut className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            type="range"
            min={1}
            max={MAX_ZOOM}
            step={0.01}
            value={frame.zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label="Zoom"
            className="h-2 w-full cursor-pointer accent-primary"
          />
          <ZoomIn className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </div>

        {tooSmall && (
          <p className="text-sm text-amber-600 dark:text-amber-400" role="status">
            This selection is only {Math.round(area.width)} px wide, so it may look blurry on large
            screens. Zoom out, or use a photo at least {COVER_MIN_WIDTH} px wide.
          </p>
        )}

        <DialogFooter className="gap-2 sm:space-x-0">
          <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Use this photo'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
