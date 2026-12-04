import { useEffect, useState } from 'react'
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../firebase/config'
import { normalizeFirestoreReview, REVIEW_STATUSES } from '../utils/productReviewUtils'

/** Approved reviews for a product (storefront). */
export function useApprovedProductReviews(productId) {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(Boolean(productId && isFirebaseConfigured))

  useEffect(() => {
    if (!db || !isFirebaseConfigured || !productId) {
      setReviews([])
      setLoading(false)
      return undefined
    }

    setLoading(true)
    const q = query(
      collection(db, 'productReviews'),
      where('productId', '==', String(productId)),
      where('status', '==', REVIEW_STATUSES.APPROVED),
    )

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map(normalizeFirestoreReview)
        list.sort((a, b) => {
          const ta = a.createdAt?.seconds ?? 0
          const tb = b.createdAt?.seconds ?? 0
          return tb - ta
        })
        setReviews(list)
        setLoading(false)
      },
      (err) => {
        console.warn('[reviews] approved snapshot failed', err)
        setReviews([])
        setLoading(false)
      },
    )

    return () => unsub()
  }, [productId])

  return { reviews, loading }
}

/** Current user's review doc for one product (any status). */
export function useMyProductReview(productId, userId) {
  const [review, setReview] = useState(null)
  const [loading, setLoading] = useState(Boolean(productId && userId))

  useEffect(() => {
    if (!db || !isFirebaseConfigured || !productId || !userId) {
      setReview(null)
      setLoading(false)
      return undefined
    }

    const ref = doc(db, 'productReviews', `${String(productId)}_${String(userId)}`)
    const unsub = onSnapshot(
      ref,
      (snap) => {
        setReview(snap.exists() ? { id: snap.id, ...snap.data() } : null)
        setLoading(false)
      },
      () => {
        setReview(null)
        setLoading(false)
      },
    )

    return () => unsub()
  }, [productId, userId])

  return { review, loading }
}

/** Admin: reviews filtered by status (or all). */
export function useAdminProductReviews(statusFilter = 'pending') {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!db || !isFirebaseConfigured) {
      setReviews([])
      setLoading(false)
      setError('')
      return undefined
    }

    setLoading(true)
    setError('')

    const sortNewest = (list) =>
      [...list].sort((a, b) => {
        const ta = a.createdAt?.seconds ?? 0
        const tb = b.createdAt?.seconds ?? 0
        return tb - ta
      })

    const applySnapshot = (snap) => {
      let list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }))
      if (statusFilter !== 'all') {
        list = list.filter((r) => r.status === statusFilter)
      }
      setReviews(sortNewest(list))
      setLoading(false)
      setError('')
    }

    let q
    if (statusFilter === 'all') {
      q = query(collection(db, 'productReviews'), orderBy('createdAt', 'desc'))
    } else {
      q = query(
        collection(db, 'productReviews'),
        where('status', '==', statusFilter),
        orderBy('createdAt', 'desc'),
      )
    }

    let unsubFallback = () => {}

    const unsubPrimary = onSnapshot(
      q,
      applySnapshot,
      (err) => {
        console.warn('[reviews] admin indexed query failed, using fallback', err)
        unsubFallback = onSnapshot(
          collection(db, 'productReviews'),
          applySnapshot,
          (fallbackErr) => {
            console.error('[reviews] admin fallback failed', fallbackErr)
            setReviews([])
            setLoading(false)
            setError('Could not load reviews. Check Firestore rules or refresh.')
          },
        )
      },
    )

    return () => {
      unsubPrimary()
      unsubFallback()
    }
  }, [statusFilter])

  return { reviews, loading, error }
}

/** Pending count for admin sidebar badge. */
export function usePendingReviewCount() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!db || !isFirebaseConfigured) return undefined
    const q = query(
      collection(db, 'productReviews'),
      where('status', '==', REVIEW_STATUSES.PENDING),
    )
    const unsub = onSnapshot(q, (snap) => setCount(snap.size), () => setCount(0))
    return () => unsub()
  }, [])

  return count
}
