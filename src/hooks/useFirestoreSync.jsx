import { useEffect, useRef } from 'react'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { useAuth } from '../context/AuthContext'
import { db, isFirebaseConfigured } from '../firebase/config'
import { useShopStore } from '../store/useShopStore'

const useFirestoreSync = () => {
  const { user } = useAuth()
  const cart = useShopStore((s) => s.cart)
  const wishlist = useShopStore((s) => s.wishlist)
  const hydrateRemote = useShopStore((s) => s.hydrateRemote)
  const hasHydrated = useRef(false)

  useEffect(() => {
    const hydrate = async () => {
      if (!user || hasHydrated.current || !db || !isFirebaseConfigured) return
      try {
        const ref = doc(db, 'userCarts', user.uid)
        const snap = await getDoc(ref)
        if (snap.exists()) {
          const data = snap.data()
          hydrateRemote({
            cart: data.cart || [],
            wishlist: data.wishlist || [],
          })
        }
        hasHydrated.current = true
      } catch {
        hasHydrated.current = true
      }
    }

    hydrate()
  }, [user, hydrateRemote])

  useEffect(() => {
    if (!user || !hasHydrated.current || !db || !isFirebaseConfigured) return
    const persist = async () => {
      await setDoc(
        doc(db, 'userCarts', user.uid),
        {
          cart,
          wishlist,
          updatedAt: Date.now(),
          accountEmail: user.email || null,
          accountDisplayName: user.displayName?.trim() || null,
        },
        { merge: true },
      )
    }
    persist()
  }, [cart, wishlist, user])
}

export default useFirestoreSync
