import { useEffect, useRef, useState } from 'react'
import { getIdTokenResult, onIdTokenChanged } from 'firebase/auth'
import { auth } from '../firebase/config'

const useAdminAuth = () => {
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(Boolean(auth))
  const requestId = useRef(0)

  useEffect(() => {
    if (!auth) return undefined

    let active = true
    const unsubscribe = onIdTokenChanged(auth, async (firebaseUser) => {
      const currentRequestId = ++requestId.current
      setUser(firebaseUser ?? null)
      setIsAdmin(false)
      setLoading(Boolean(firebaseUser))

      if (!firebaseUser) {
        setLoading(false)
        return
      }

      try {
        const tokenResult = await getIdTokenResult(firebaseUser)
        if (active && currentRequestId === requestId.current) {
          setIsAdmin(tokenResult.claims.mvAdmin === true)
        }
      } catch (error) {
        console.error('Failed to verify admin authorization:', error)
        if (active && currentRequestId === requestId.current) {
          setIsAdmin(false)
        }
      } finally {
        if (active && currentRequestId === requestId.current) {
          setLoading(false)
        }
      }
    })

    return () => {
      active = false
      requestId.current += 1
      unsubscribe()
    }
  }, [])

  return { user, isAdmin, loading }
}

export default useAdminAuth
