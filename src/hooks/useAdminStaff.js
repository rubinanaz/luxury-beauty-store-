import { useEffect, useState } from 'react'
import useAdminAuth from './useAdminAuth'

/**
 * Whether the signed-in admin has `mvAdmin` on their ID token (required for Storage uploads).
 */
const useAdminStaff = () => {
  const { user, loading: authLoading } = useAdminAuth()
  const [staffReady, setStaffReady] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    if (authLoading) return undefined
    if (!user) {
      setStaffReady(false)
      setChecking(false)
      return undefined
    }

    let cancelled = false
    setChecking(true)
    ;(async () => {
      try {
        const { claims } = await user.getIdTokenResult(true)
        if (!cancelled) setStaffReady(claims?.mvAdmin === true)
      } catch {
        if (!cancelled) setStaffReady(false)
      } finally {
        if (!cancelled) setChecking(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [user, authLoading])

  return { staffReady, checking: authLoading || checking }
}

export default useAdminStaff
