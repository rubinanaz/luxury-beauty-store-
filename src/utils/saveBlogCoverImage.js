import { getDownloadURL, ref as storageRef, uploadBytesResumable } from 'firebase/storage'
import { compressImageFile } from './compressImageFile'
import { isImageFile } from './isImageFile'

const COVER_MAX_BYTES = 320_000

/**
 * Blog cover from laptop: instant preview, then Firebase Storage or compressed data URL.
 */
export async function saveBlogCoverImage(file, { storage, postId, onProgress, onPreview }) {
  if (!isImageFile(file)) {
    throw new Error('NOT_AN_IMAGE')
  }

  const preview = URL.createObjectURL(file)
  onPreview?.(preview)

  try {
    let coverUrl = preview

    if (storage && postId) {
      try {
        const name = `cover-${Date.now()}-${file.name.replace(/\s+/g, '-')}`
        const ref = storageRef(storage, `blog/${postId}/${name}`)
        const task = uploadBytesResumable(ref, file)
        await new Promise((resolve, reject) => {
          task.on(
            'state_changed',
            (snap) => {
              const pct = Math.round((snap.bytesTransferred / snap.totalBytes) * 100)
              onProgress?.(pct)
            },
            reject,
            resolve,
          )
        })
        coverUrl = await getDownloadURL(ref)
      } catch {
        coverUrl = await compressImageFile(file, {
          maxWidth: 1400,
          maxHeight: 900,
          maxBytes: COVER_MAX_BYTES,
        })
      }
    } else {
      coverUrl = await compressImageFile(file, {
        maxWidth: 1400,
        maxHeight: 900,
        maxBytes: COVER_MAX_BYTES,
      })
    }

    onPreview?.(coverUrl)
    return coverUrl
  } finally {
    URL.revokeObjectURL(preview)
  }
}

export function blogCoverErrorMessage(err) {
  if (err?.message === 'NOT_AN_IMAGE') return 'Please choose a JPG or PNG cover photo.'
  if (err?.message === 'CANNOT_READ_IMAGE') return 'Could not open that image. Try JPG format.'
  if (err?.message === 'IMAGE_TOO_LARGE') return 'Image is too large. Try a smaller photo.'
  return 'Could not add cover image. Try again.'
}
