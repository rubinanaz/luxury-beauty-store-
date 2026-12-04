import { doc, increment, updateDoc } from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../firebase/config'
import { helpfulStorageKey } from '../utils/productReviewUtils'

export async function markReviewHelpful(reviewId) {
  if (!reviewId || String(reviewId).startsWith('r')) {
    return { ok: false, reason: 'seed' }
  }
  if (!isFirebaseConfigured || !db) {
    return { ok: false, reason: 'offline' }
  }

  const key = helpfulStorageKey(reviewId)
  if (typeof window !== 'undefined' && localStorage.getItem(key)) {
    return { ok: false, reason: 'already' }
  }

  await updateDoc(doc(db, 'productReviews', reviewId), {
    helpful: increment(1),
  })

  if (typeof window !== 'undefined') {
    localStorage.setItem(key, '1')
  }

  return { ok: true }
}
