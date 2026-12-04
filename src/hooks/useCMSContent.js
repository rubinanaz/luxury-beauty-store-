import { useEffect, useState } from 'react'
import { collection, getDocs } from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../firebase/config'
import {
  categories as fallbackCategories,
  testimonials as fallbackTestimonials,
} from '../data/products'

const normalize = (doc) => ({ id: doc.id, ...doc.data() })

const useCMSContent = () => {
  const [categories, setCategories] = useState(fallbackCategories)
  const [testimonials, setTestimonials] = useState(fallbackTestimonials)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      if (!db || !isFirebaseConfigured) return
      try {
        const [catSnap, testSnap] = await Promise.all([
          getDocs(collection(db, 'categories')),
          getDocs(collection(db, 'testimonials')),
        ])
        const nextCategories = catSnap.docs.map(normalize)
        const nextTestimonials = testSnap.docs.map(normalize)

        if (!mounted) return
        if (nextCategories.length) setCategories(nextCategories)
        if (nextTestimonials.length) setTestimonials(nextTestimonials)
      } catch {
        // fall back to local seed content
      }
    }

    load()
    return () => {
      mounted = false
    }
  }, [])

  return { categories, testimonials }
}

export default useCMSContent
