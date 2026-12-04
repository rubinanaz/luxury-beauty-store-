import { useEffect, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../firebase/config'
import { mergeStoreCatalog } from '../utils/mergeStoreCatalog'
import { isStorefrontProduct, normalizeStoreProduct } from '../utils/normalizeStoreProduct'

const useProducts = () => {
  const [products, setProducts] = useState([])
  const [catalogReady, setCatalogReady] = useState(() => !db || !isFirebaseConfigured)

  useEffect(() => {
    if (!db || !isFirebaseConfigured) {
      setProducts(mergeStoreCatalog([]))
      setCatalogReady(true)
      return undefined
    }

    return onSnapshot(
      collection(db, 'products'),
      (snap) => {
        const fromDb = snap.docs.map((docSnap) =>
          normalizeStoreProduct(docSnap.id, docSnap.data()),
        )
        setProducts(mergeStoreCatalog(fromDb))
        setCatalogReady(true)
      },
      () => {
        setProducts(mergeStoreCatalog([]))
        setCatalogReady(true)
      },
    )
  }, [])

  return {
    products,
    catalogReady,
    loading: !catalogReady,
  }
}

export default useProducts
