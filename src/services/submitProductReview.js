import {
  collection,
  deleteField,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../firebase/config'
import {
  REVIEW_STATUSES,
  defaultReviewAvatar,
  reviewDocId,
} from '../utils/productReviewUtils'

async function userHasPurchasedProduct(userId, productId) {
  if (!db || !userId || !productId) return false
  try {
    const snap = await getDocs(query(collection(db, 'orders'), where('userId', '==', userId)))
    for (const orderDoc of snap.docs) {
      const items = orderDoc.data().items || []
      if (
        items.some(
          (item) => String(item.productId || item.id) === String(productId),
        )
      ) {
        return true
      }
    }
  } catch (err) {
    console.warn('[reviews] verified purchase check failed', err)
  }
  return false
}

/**
 * Submit or resubmit a product review (pending until admin approves).
 */
export async function submitProductReview({
  productId,
  productTitle,
  user,
  rating,
  title,
  text,
}) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Reviews are unavailable right now. Please try again later.')
  }
  if (!user?.uid) {
    throw new Error('Please sign in to write a review.')
  }
  if (!productId) {
    throw new Error('Product not found.')
  }

  const stars = Math.round(Number(rating))
  if (stars < 1 || stars > 5) {
    throw new Error('Please select a star rating from 1 to 5.')
  }

  const trimmedTitle = String(title || '').trim()
  const trimmedText = String(text || '').trim()
  if (trimmedTitle.length < 3) {
    throw new Error('Please add a short review title (at least 3 characters).')
  }
  if (trimmedText.length < 20) {
    throw new Error('Please write a bit more detail (at least 20 characters).')
  }

  const docId = reviewDocId(productId, user.uid)
  const ref = doc(db, 'productReviews', docId)
  const existing = await getDoc(ref)

  if (existing.exists()) {
    const status = existing.data()?.status
    if (status === REVIEW_STATUSES.PENDING) {
      throw new Error('Your review is already waiting for approval.')
    }
    if (status === REVIEW_STATUSES.APPROVED) {
      throw new Error('You have already reviewed this product.')
    }
  }

  const userName =
    user.displayName?.trim() ||
    user.email?.split('@')[0] ||
    'Customer'

  const verified = await userHasPurchasedProduct(user.uid, productId)
  const isResubmit = existing.exists() && existing.data()?.status === REVIEW_STATUSES.REJECTED

  const payload = {
    productId: String(productId),
    productTitle: String(productTitle || '').trim(),
    userId: user.uid,
    userEmail: user.email || '',
    userName,
    avatar: user.photoURL || defaultReviewAvatar(userName),
    rating: stars,
    title: trimmedTitle,
    text: trimmedText,
    verified,
    hasPhoto: false,
    status: REVIEW_STATUSES.PENDING,
    updatedAt: serverTimestamp(),
    approvedAt: deleteField(),
    approvedBy: deleteField(),
    rejectedAt: deleteField(),
    rejectedBy: deleteField(),
    rejectionNote: deleteField(),
  }

  if (!existing.exists()) {
    payload.helpful = 0
    payload.createdAt = serverTimestamp()
  } else if (isResubmit) {
    payload.helpful = existing.data()?.helpful ?? 0
  }

  await setDoc(ref, payload, { merge: true })

  return { id: docId, status: REVIEW_STATUSES.PENDING }
}
