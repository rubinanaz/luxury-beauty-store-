export const REVIEW_STATUSES = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
}

export function reviewDocId(productId, userId) {
  return `${String(productId)}_${String(userId)}`
}

export function defaultReviewAvatar(name) {
  const label = encodeURIComponent(String(name || 'Guest').trim() || 'Guest')
  return `https://ui-avatars.com/api/?name=${label}&background=B58E5F&color=F9F7F2&size=96`
}

export function normalizeFirestoreReview(docSnap) {
  const data = docSnap.data()
  return {
    id: docSnap.id,
    productId: data.productId,
    name: data.userName || 'Customer',
    avatar: data.avatar || defaultReviewAvatar(data.userName),
    rating: Number(data.rating) || 5,
    title: data.title || '',
    text: data.text || '',
    verified: Boolean(data.verified),
    helpful: Number(data.helpful) || 0,
    hasPhoto: Boolean(data.hasPhoto),
    status: data.status,
    createdAt: data.createdAt,
    isCustomerReview: true,
  }
}

export function reviewCreatedMs(review) {
  const t = review.createdAt
  if (!t) return 0
  if (typeof t === 'number') return t
  if (typeof t?.seconds === 'number') return t.seconds * 1000
  if (typeof t?.toMillis === 'function') return t.toMillis()
  return 0
}

/** Star distribution 5→1 as percentages for progress bars. */
export function ratingDistribution(reviews) {
  const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  const list = reviews.filter((r) => r.rating >= 1 && r.rating <= 5)
  if (!list.length) {
    return { 5: 90, 4: 72, 3: 40, 2: 18, 1: 8 }
  }
  for (const r of list) {
    const star = Math.min(5, Math.max(1, Math.round(r.rating)))
    counts[star] += 1
  }
  const total = list.length
  const pct = (star) => Math.round((counts[star] / total) * 100)
  return { 5: pct(5), 4: pct(4), 3: pct(3), 2: pct(2), 1: pct(1) }
}

export function sortReviews(list, sortKey) {
  const copy = [...list]
  if (sortKey === 'recent') {
    return copy.sort((a, b) => {
      const da = reviewCreatedMs(a)
      const db = reviewCreatedMs(b)
      if (da !== db) return db - da
      return String(b.id).localeCompare(String(a.id))
    })
  }
  if (sortKey === 'highest') {
    return copy.sort((a, b) => b.rating - a.rating || (b.helpful || 0) - (a.helpful || 0))
  }
  return copy.sort((a, b) => (b.helpful || 0) - (a.helpful || 0) || b.rating - a.rating)
}

export function helpfulStorageKey(reviewId) {
  return `mv_review_helpful_${reviewId}`
}
