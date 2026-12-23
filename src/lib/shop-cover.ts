/**
 * The shop cover photo standard, shared by the cropper and the previews.
 *
 * Every cover is stored at one shape (3:1) so the storefront can show it
 * edge to edge at that same shape on every screen: what the seller frames in
 * the cropper is exactly what buyers see.
 */

/** Width ÷ height of a shop cover. */
export const COVER_ASPECT = 3

/** Size covers are saved at. Sharp on a full-width desktop banner, still a small file. */
export const COVER_WIDTH = 1800
export const COVER_HEIGHT = COVER_WIDTH / COVER_ASPECT

/** Below this width the cover looks soft on desktop; the cropper warns about it. */
export const COVER_MIN_WIDTH = 1200

export const COVER_SIZE_LABEL = `${COVER_WIDTH} × ${COVER_HEIGHT} px`
