import { doc, setDoc } from 'firebase/firestore'
import { getDownloadURL, ref as storageRef, uploadBytesResumable } from 'firebase/storage'
import { compressImageFile } from './compressImageFile'
import { isImageFile } from './isImageFile'

/** Single admin avatar — keep small for Firestore. */
const PROFILE_MAX_BYTES = 180_000

/**
 * Save admin profile photo from laptop: instant preview, then cloud or embedded image.
 */
export async function saveAdminProfilePhoto(file, { db, storage, authUser, profile = {}, onProgress, onPreview }) {
  if (!file || !isImageFile(file)) {
    throw new Error('NOT_AN_IMAGE')
  }
  if (!db) {
    throw new Error('NO_DB')
  }

  const preview = URL.createObjectURL(file)
  onPreview?.(preview)

  let photoURL = preview

  try {
    if (storage && authUser) {
      try {
        const ref = storageRef(storage, `admins/profile-${authUser.uid}.jpg`)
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
        photoURL = await getDownloadURL(ref)
      } catch {
        photoURL = await compressImageFile(file, {
          maxWidth: 800,
          maxHeight: 800,
          maxBytes: PROFILE_MAX_BYTES,
        })
      }
    } else {
      photoURL = await compressImageFile(file, {
        maxWidth: 800,
        maxHeight: 800,
        maxBytes: PROFILE_MAX_BYTES,
      })
    }

    await setDoc(
      doc(db, 'adminSettings', 'profile'),
      {
        displayName: profile.displayName?.trim() || authUser?.displayName || 'Admin',
        phone: profile.phone ?? '',
        bio: profile.bio ?? '',
        photoURL,
        updatedAt: Date.now(),
      },
      { merge: true },
    )

    onPreview?.(photoURL)
    return photoURL
  } finally {
    URL.revokeObjectURL(preview)
  }
}

export function profilePhotoErrorMessage(err) {
  if (err?.message === 'NOT_AN_IMAGE') return 'Please choose a JPG or PNG photo.'
  if (err?.message === 'NO_DB') return 'Database is not ready. Refresh and try again.'
  if (err?.message === 'CANNOT_READ_IMAGE') return 'Could not open that photo. Try JPG format.'
  if (err?.message === 'IMAGE_TOO_LARGE') return 'Photo is too large. Try a smaller image.'
  return 'Could not save photo. Try again.'
}
