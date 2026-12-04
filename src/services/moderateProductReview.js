import { deleteField, doc, serverTimestamp, updateDoc } from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../firebase/config'
import { REVIEW_STATUSES } from '../utils/productReviewUtils'

function assertDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Database is not available. Please refresh and try again.')
  }
}

/**
 * Admin: approve a customer review (shows on product page).
 */
export async function approveProductReview(reviewId, adminEmail = '') {
  assertDb()
  if (!reviewId) throw new Error('Review not found.')

  await updateDoc(doc(db, 'productReviews', reviewId), {
    status: REVIEW_STATUSES.APPROVED,
    approvedAt: serverTimestamp(),
    approvedBy: adminEmail || 'admin',
    updatedAt: serverTimestamp(),
    rejectedAt: deleteField(),
    rejectedBy: deleteField(),
    rejectionNote: deleteField(),
  })
}

/**
 * Admin: reject a customer review (hidden from product page).
 */
export async function rejectProductReview(reviewId, { adminEmail = '', note = '' } = {}) {
  assertDb()
  if (!reviewId) throw new Error('Review not found.')

  const payload = {
    status: REVIEW_STATUSES.REJECTED,
    rejectedAt: serverTimestamp(),
    rejectedBy: adminEmail || 'admin',
    updatedAt: serverTimestamp(),
    approvedAt: deleteField(),
    approvedBy: deleteField(),
  }

  const trimmedNote = String(note || '').trim()
  if (trimmedNote) {
    payload.rejectionNote = trimmedNote
  } else {
    payload.rejectionNote = deleteField()
  }

  await updateDoc(doc(db, 'productReviews', reviewId), payload)
}
