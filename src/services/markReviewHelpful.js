import { doc, runTransaction, serverTimestamp } from 'firebase/firestore'
import { auth, db, isFirebaseConfigured } from '../firebase/config'

export async function markReviewHelpful(reviewId) {
  if (!reviewId) {
    return { ok: false, reason: 'seed' }
  }
  if (!isFirebaseConfigured || !db) {
    return { ok: false, reason: 'offline' }
  }
  const userId = auth?.currentUser?.uid
  if (!userId) {
    return { ok: false, reason: 'sign-in' }
  }

  const reviewRef = doc(db, 'productReviews', reviewId)
  const voteRef = doc(db, 'productReviews', reviewId, 'helpfulVotes', userId)
  return runTransaction(db, async (transaction) => {
    const [reviewSnapshot, voteSnapshot] = await Promise.all([
      transaction.get(reviewRef),
      transaction.get(voteRef),
    ])
    if (!reviewSnapshot.exists()) {
      return { ok: false, reason: 'not-found' }
    }
    if (reviewSnapshot.data().status !== 'approved') {
      return { ok: false, reason: 'not-approved' }
    }
    if (voteSnapshot.exists()) {
      return { ok: false, reason: 'already' }
    }

    const helpful = reviewSnapshot.data().helpful
    if (!Number.isSafeInteger(helpful) || helpful < 0) {
      return { ok: false, reason: 'invalid-count' }
    }

    transaction.update(reviewRef, { helpful: helpful + 1 })
    transaction.set(voteRef, {
      userId,
      createdAt: serverTimestamp(),
    })
    return { ok: true }
  })
}
