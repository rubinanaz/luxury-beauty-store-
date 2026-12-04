import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { auth, db } from '../firebase/config'

export const toMillis = (t) => {
  if (!t) return 0
  if (typeof t === 'number') return t
  if (typeof t?.seconds === 'number') return t.seconds * 1000
  if (typeof t?.toMillis === 'function') return t.toMillis()
  return 0
}

/**
 * @param {string} statusFilter - 'open' | 'closed' | 'all'
 * @param {{ requireAuth?: boolean }} options - admin lists should pass requireAuth: true
 */
export function useConsultationRequests(statusFilter = 'open', { requireAuth = false } = {}) {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [authReady, setAuthReady] = useState(!requireAuth)

  useEffect(() => {
    if (!requireAuth) {
      setAuthReady(true)
      return undefined
    }
    if (!auth) {
      setAuthReady(false)
      setError('Firebase Auth is not configured.')
      return undefined
    }
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthReady(Boolean(user))
      if (!user) {
        setRequests([])
        setLoading(false)
        setError('Sign in to view consultation requests.')
      }
    })
    return () => unsub()
  }, [requireAuth])

  useEffect(() => {
    if (!db) {
      setRequests([])
      setLoading(false)
      setError('Firebase is not configured.')
      return undefined
    }
    if (!authReady) {
      setLoading(true)
      return undefined
    }

    setLoading(true)
    setError('')

    const base = collection(db, 'consultationRequests')
    const q =
      statusFilter === 'all'
        ? base
        : query(base, where('status', '==', statusFilter))

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
        setRequests(list)
        setLoading(false)
        setError('')
      },
      (err) => {
        console.error('[consultations] listen failed', err)
        setRequests([])
        setLoading(false)
        setError(err.message || 'Could not load consultation requests.')
      },
    )

    return () => unsub()
  }, [statusFilter, authReady])

  return { requests, loading, error }
}

export function useOpenConsultationCount() {
  const [count, setCount] = useState(0)
  const [authReady, setAuthReady] = useState(false)

  useEffect(() => {
    if (!auth) return undefined
    const unsubAuth = onAuthStateChanged(auth, (user) => setAuthReady(Boolean(user)))
    return () => unsubAuth()
  }, [])

  useEffect(() => {
    if (!db || !authReady) return undefined
    const q = query(collection(db, 'consultationRequests'), where('status', '==', 'open'))
    const unsub = onSnapshot(
      q,
      (snap) => setCount(snap.size),
      () => setCount(0),
    )
    return () => unsub()
  }, [authReady])

  return count
}
