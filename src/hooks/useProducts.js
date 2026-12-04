import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../firebase/config'
import { mergeStoreCatalog } from '../utils/mergeStoreCatalog'
import { normalizeStoreProduct } from '../utils/normalizeStoreProduct'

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
      query(collection(db, 'publicProducts'), where('status', '==', 'active')),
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
