import { auth } from '../firebase/config'

/** Human-readable message for Firebase Storage upload failures in the admin portal. */
export function uploadErrorMessage(err) {
  if (err?.message === 'MISSING_MV_ADMIN') {
    return 'Upload blocked: your account is missing admin permissions. Sign out, sign in again, or ask the owner to run: npm run admin:set-claim -- your@email.com'
  }
  if (err?.message === 'NOT_SIGNED_IN') {
    return 'You must be signed in to upload images.'
  }
  if (err?.message === 'STORAGE_NOT_CONFIGURED') {
    return 'Firebase Storage is not configured. Add VITE_FIREBASE_STORAGE_BUCKET to your environment.'
  }

  const code = err?.code || ''
  if (code === 'storage/unauthorized' || code === 'storage/unauthenticated') {
    return 'Upload denied. Sign out and sign in again after your admin account has been granted upload access (mvAdmin claim).'
  }
  if (code === 'storage/canceled') {
    return 'Upload was cancelled.'
  }
  if (code === 'storage/quota-exceeded') {
    return 'Storage quota exceeded. Free up space in Firebase Console.'
  }
  if (code === 'storage/retry-limit-exceeded') {
    return 'Upload timed out. Check your connection and try again.'
  }
  return err?.message || 'Could not upload image. Try again.'
}

/** Storage rules require custom claim `mvAdmin: true` on the signed-in admin. */
export async function assertStaffCanUpload() {
  if (!import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim()) {
    throw new Error('STORAGE_NOT_CONFIGURED')
  }
  const user = auth?.currentUser
  if (!user) {
    throw new Error('NOT_SIGNED_IN')
  }
  const { claims } = await user.getIdTokenResult(true)
  if (claims?.mvAdmin !== true) {
    throw new Error('MISSING_MV_ADMIN')
  }
}
