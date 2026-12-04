import { useMemo, useState, useEffect } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../firebase/config'
import { blogPosts as fallbackPosts } from '../data/blogSeed'

const toMillis = (v) => {
  if (v == null) return 0
  if (typeof v.toMillis === 'function') return v.toMillis()
  if (v instanceof Date) return v.getTime()
  if (typeof v === 'number') return v
  if (typeof v === 'string') {
    const t = Date.parse(v)
    return Number.isNaN(t) ? 0 : t
  }
  return 0
}

const coerceReadMinutes = (data) => {
  const n = data.readTimeMinutes
  if (typeof n === 'number' && !Number.isNaN(n)) return n
  const s = data.readTime
  if (typeof s === 'string') {
    const parsed = parseInt(s, 10)
    if (!Number.isNaN(parsed)) return parsed
  }
  if (typeof s === 'number' && !Number.isNaN(s)) return s
  return 5
}

const bodyFromPlainContent = (content) => {
  const c = typeof content === 'string' ? content.trim() : ''
  if (!c) return []
  return c
    .split(/\n\n+/)
    .map((t) => t.replace(/\n/g, ' ').trim())
    .filter(Boolean)
    .map((text) => ({ type: 'p', text }))
}

const normalizeAuthor = (author) => {
  if (author && typeof author === 'object' && author.name) return author
  if (typeof author === 'string' && author.trim())
    return { name: author.trim(), role: 'Editorial' }
  return { name: 'Luxury Beauty', role: 'Editorial' }
}

const normalizeDoc = (docSnap) => {
  const data = docSnap.data()
  const cover = data.coverImage || data.image || ''
  const publishedAt = toMillis(data.publishedAt) || toMillis(data.createdAt) || Date.now()
  const body =
    Array.isArray(data.body) && data.body.length ? data.body : bodyFromPlainContent(data.content)
  return {
    id: docSnap.id,
    slug: data.slug || docSnap.id,
    title: data.title || '',
    excerpt: data.excerpt || '',
    category: data.category || 'Skincare',
    author: normalizeAuthor(data.author),
    publishedAt,
    readTimeMinutes: coerceReadMinutes(data),
    image: cover,
    coverImage: cover,
    imageAlt: data.imageAlt || data.title || '',
    featured: Boolean(data.featured),
    trending: Boolean(data.trending),
    editorsPick: Boolean(data.editorsPick),
    ritualStory: Boolean(data.ritualStory),
    pullQuote: data.pullQuote,
    tags: Array.isArray(data.tags) ? data.tags : [],
    relatedProductIds: Array.isArray(data.relatedProductIds) ? data.relatedProductIds : [],
    body,
  }
}

const sortByPublished = (a, b) => b.publishedAt - a.publishedAt

const useBlogs = () => {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [fromFirestore, setFromFirestore] = useState(false)

  useEffect(() => {
    if (!db || !isFirebaseConfigured) {
      setPosts([...fallbackPosts].sort(sortByPublished))
      setFromFirestore(false)
      setLoading(false)
      return undefined
    }

    const q = query(collection(db, 'blogPosts'), where('status', '==', 'published'))
    return onSnapshot(
      q,
      (snap) => {
        const rows = snap.docs.map(normalizeDoc).sort(sortByPublished)
        if (rows.length) {
          setPosts(rows)
          setFromFirestore(true)
        } else {
          setPosts([...fallbackPosts].sort(sortByPublished))
          setFromFirestore(false)
        }
        setLoading(false)
      },
      () => {
        setPosts([...fallbackPosts].sort(sortByPublished))
        setFromFirestore(false)
        setLoading(false)
      },
    )
  }, [])

  const value = useMemo(() => {
    const featured =
      posts.find((p) => p.featured) || [...posts].sort(sortByPublished)[0] || null
    const trending = posts.filter((p) => p.trending).length
      ? posts.filter((p) => p.trending)
      : posts.slice(0, 5)
    const editorsPicks = posts.filter((p) => p.editorsPick)
    const ritualStories = posts.filter((p) => p.ritualStory)

    return {
      posts,
      loading,
      fromFirestore,
      featured,
      trending,
      editorsPicks,
      ritualStories,
      refetch: () => {},
    }
  }, [posts, loading, fromFirestore])

  return value
}

export const filterPostsByCategory = (list, categoryLabel) => {
  if (!categoryLabel || categoryLabel === 'All') return list
  return list.filter((p) => p.category === categoryLabel)
}

export const searchPosts = (list, q) => {
  const needle = (q || '').trim().toLowerCase()
  if (!needle) return list
  return list.filter((p) => {
    const hay = `${p.title} ${p.excerpt} ${(p.tags || []).join(' ')}`.toLowerCase()
    return hay.includes(needle)
  })
}

export default useBlogs
