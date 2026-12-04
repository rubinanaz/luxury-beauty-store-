import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, Eye, Pencil, Plus, Trash2, X } from 'lucide-react'
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore'
import { ImagePlus } from 'lucide-react'
import { BLOG_CATEGORY_FILTERS } from '../../data/blogSeed'
import { db, storage } from '../../firebase/config'
import { blogCoverErrorMessage, saveBlogCoverImage } from '../../utils/saveBlogCoverImage'

const BLOG_CATEGORIES = BLOG_CATEGORY_FILTERS.filter((c) => c !== 'All')

const toMillis = (t) => {
  if (!t) return 0
  if (typeof t === 'number') return t
  if (typeof t === 'object' && typeof t.seconds === 'number') return t.seconds * 1000
  if (typeof t.toMillis === 'function') return t.toMillis()
  return 0
}

const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'post'

const formatDate = (t) => {
  const ms = toMillis(t)
  if (!ms) return '—'
  return new Date(ms).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const readMinutes = (content) => {
  const words = String(content || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

const authorLabel = (a) => {
  if (!a) return '—'
  if (typeof a === 'string') return a
  if (typeof a === 'object' && a.name) return a.name
  return '—'
}

const coverUrl = (p) => p.coverImage || p.image || ''

const DeleteModal = ({ open, title, onCancel, onConfirm, loading }) => (
  <AnimatePresence>
    {open ? (
      <motion.div
        className="fixed inset-0 z-[250] flex items-center justify-center bg-black/50 p-4 md:left-[260px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onCancel}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          onClick={(e) => e.stopPropagation()}
          className="max-w-md rounded-[20px] bg-white p-8 text-center shadow-xl"
        >
          <AlertTriangle className="mx-auto h-10 w-10 text-red-500" />
          <h2 className="mt-4 font-[family-name:var(--font-display)] text-xl text-[#2B0504]">Delete post?</h2>
          <p className="mt-2 text-sm text-[#666]">{title}</p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="rounded-xl border border-[#E8E0D8] px-5 py-2.5 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {loading ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    ) : null}
  </AnimatePresence>
)

const emptyEditor = () => ({
  title: '',
  slug: '',
  category: BLOG_CATEGORIES[0] || 'Skincare',
  content: '',
  excerpt: '',
  author: 'Luxury Beauty',
  tags: [],
  status: 'draft',
  coverImage: '',
})

const BlogManager = () => {
  const [posts, setPosts] = useState([])
  const [view, setView] = useState('list')
  const [editingId, setEditingId] = useState(null)
  const [localPostId, setLocalPostId] = useState(null)
  const [form, setForm] = useState(emptyEditor)
  const [tagInput, setTagInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploadPct, setUploadPct] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [coverError, setCoverError] = useState('')
  const [deleteId, setDeleteId] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const postId = editingId || localPostId

  useEffect(() => {
    if (!db) return undefined
    return onSnapshot(
      collection(db, 'blogPosts'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        list.sort((a, b) => toMillis(b.createdAt ?? b.updatedAt) - toMillis(a.createdAt ?? a.updatedAt))
        setPosts(list)
      },
      () => setPosts([]),
    )
  }, [])

  useEffect(() => {
    if (view !== 'editor' || editingId) return undefined
    if (!db) return undefined
    setLocalPostId(doc(collection(db, 'blogPosts')).id)
  }, [view, editingId])

  const openNew = () => {
    setEditingId(null)
    setLocalPostId(null)
    setForm(emptyEditor())
    setView('editor')
  }

  const openEdit = (p) => {
    setEditingId(p.id)
    setLocalPostId(null)
    setForm({
      title: p.title || '',
      slug: p.slug || p.id,
      category: p.category || BLOG_CATEGORIES[0],
      content: typeof p.content === 'string' ? p.content : '',
      excerpt: p.excerpt || '',
      author: authorLabel(p.author),
      tags: Array.isArray(p.tags) ? p.tags : [],
      status: p.status === 'published' ? 'published' : 'draft',
      coverImage: coverUrl(p),
    })
    setView('editor')
  }

  const backToList = () => {
    setView('list')
    setEditingId(null)
    setLocalPostId(null)
  }

  const update = useCallback((patch) => setForm((f) => ({ ...f, ...patch })), [])

  const addTag = () => {
    const t = tagInput.trim()
    if (!t || form.tags.includes(t)) return
    update({ tags: [...form.tags, t] })
    setTagInput('')
  }

  const removeTag = (t) => update({ tags: form.tags.filter((x) => x !== t) })

  const uploadCover = async (file) => {
    if (!file) return
    if (file.size > 12 * 1024 * 1024) {
      setCoverError('File is too large. Please use a photo under 12MB.')
      return
    }
    setUploading(true)
    setUploadPct(0)
    setCoverError('')
    try {
      const url = await saveBlogCoverImage(file, {
        storage,
        postId,
        onProgress: setUploadPct,
        onPreview: (previewUrl) => update({ coverImage: previewUrl }),
      })
      update({ coverImage: url })
    } catch (e) {
      console.error(e)
      setCoverError(blogCoverErrorMessage(e))
    } finally {
      setUploading(false)
      setUploadPct(0)
    }
  }

  const onCoverInput = (e) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (files[0]) void uploadCover(files[0])
  }

  const persist = async (status) => {
    if (!db || !postId) return
    setSaving(true)
    try {
      const ref = doc(db, 'blogPosts', postId)
      const snap = await getDoc(ref)
      const exists = snap.exists()
      const slug = (form.slug.trim() && slugify(form.slug)) || slugify(form.title)
      const payload = {
        title: form.title.trim(),
        slug,
        content: form.content,
        excerpt: form.excerpt.trim(),
        category: form.category,
        coverImage: form.coverImage,
        image: form.coverImage,
        author: form.author.trim() || 'Luxury Beauty',
        tags: form.tags,
        status,
        readTimeMinutes: readMinutes(form.content),
        updatedAt: serverTimestamp(),
        ...(status === 'published' ? { publishedAt: serverTimestamp() } : {}),
        ...(exists ? {} : { createdAt: serverTimestamp() }),
      }
      await setDoc(ref, payload, { merge: true })
      backToList()
    } catch (e) {
      console.error(e)
      const msg = String(e?.message || '')
      if (msg.includes('longer than') || msg.toLowerCase().includes('payload')) {
        setCoverError('Cover image is too large. Use a smaller photo and save again.')
      }
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async () => {
    if (!db || !deleteId) return
    setDeleteLoading(true)
    try {
      await deleteDoc(doc(db, 'blogPosts', deleteId))
    } catch (e) {
      console.error(e)
    } finally {
      setDeleteLoading(false)
      setDeleteId(null)
    }
  }

  const previewSlug = () => (form.slug.trim() ? slugify(form.slug) : slugify(form.title))

  const openPreview = () => {
    const slug = previewSlug()
    window.open(`${window.location.origin}/blog/${encodeURIComponent(slug)}`, '_blank', 'noopener,noreferrer')
  }

  if (view === 'editor') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-[family-name:var(--font-display)] text-2xl text-[#2B0504]">
            {editingId ? 'Edit blog post' : 'New blog post'}
          </h1>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={openPreview}
              className="inline-flex items-center gap-1.5 text-sm text-[#666] hover:text-[#B58E5F]"
            >
              <Eye size={16} /> Preview store
            </button>
            <button type="button" onClick={backToList} className="text-sm text-[#B58E5F] hover:underline">
              ← Back to posts
            </button>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,65%)_minmax(0,35%)]">
          <div className="space-y-6">
            <div>
              <label className="text-xs uppercase tracking-wide text-[#555]">Title</label>
              <input
                value={form.title}
                onChange={(e) => update({ title: e.target.value })}
                onBlur={() => {
                  if (!form.slug.trim() && form.title.trim()) update({ slug: slugify(form.title) })
                }}
                className="mt-2 w-full rounded-xl border border-[#E8E0D8] bg-white px-4 py-3 font-[family-name:var(--font-display)] text-2xl text-[#2B0504] focus:border-[#B58E5F] focus:outline-none focus:ring-4 focus:ring-[#B58E5F]/10"
                placeholder="Post title"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wide text-[#555]">Slug (URL)</label>
              <input
                value={form.slug}
                onChange={(e) => update({ slug: e.target.value })}
                className="mt-2 w-full rounded-xl border border-[#E8E0D8] bg-white px-4 py-2.5 text-sm focus:border-[#B58E5F] focus:outline-none"
                placeholder="auto-from-title"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wide text-[#555]">Category</label>
              <select
                value={form.category}
                onChange={(e) => update({ category: e.target.value })}
                className="mt-2 w-full rounded-xl border border-[#E8E0D8] bg-white px-4 py-2.5 text-sm focus:border-[#B58E5F] focus:outline-none"
              >
                {BLOG_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs uppercase tracking-wide text-[#555]">Content</label>
              <textarea
                value={form.content}
                onChange={(e) => update({ content: e.target.value })}
                className="mt-2 min-h-[500px] w-full rounded-xl border border-[#E8E0D8] bg-[#FAFAF8] p-4 font-mono text-sm leading-relaxed text-[#1A1A1A] focus:border-[#B58E5F] focus:outline-none"
                placeholder="Write in Markdown or plain text…"
              />
            </div>
          </div>

          <div className="space-y-6">
            <section className="rounded-[18px] border border-[#F0EBE3] bg-white p-5 shadow-sm">
              <h2 className="font-[family-name:var(--font-display)] text-base text-[#2B0504]">Cover image</h2>
              <p className="mt-1 text-xs text-[#888]">JPG or PNG from your laptop — size adjusts automatically.</p>

              <label
                className={`mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#2B0504] px-4 py-3 text-sm font-semibold text-[#F9F7F2] hover:bg-[#3D0A08] ${uploading || !postId ? 'pointer-events-none opacity-60' : ''}`}
              >
                <ImagePlus size={18} aria-hidden />
                {uploading ? 'Adding cover…' : 'Add cover from laptop'}
                <input
                  type="file"
                  accept="image/*,.png,.jpg,.jpeg,.webp"
                  className="sr-only"
                  disabled={uploading || !postId}
                  onChange={onCoverInput}
                />
              </label>

              {!postId ? (
                <p className="mt-2 text-center text-xs text-[#999]">Preparing editor…</p>
              ) : null}

              {uploading ? (
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-[#F4F1EC]">
                  <div className="h-full bg-[#B58E5F] transition-all" style={{ width: `${uploadPct}%` }} />
                </div>
              ) : null}

              {coverError ? (
                <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
                  {coverError}
                </p>
              ) : null}

              {form.coverImage ? (
                <img
                  src={form.coverImage}
                  alt=""
                  className="mt-4 aspect-video w-full rounded-xl border border-[#F0EBE3] object-cover"
                />
              ) : (
                <p className="mt-3 text-center text-xs text-[#999]">No cover yet — use the button above.</p>
              )}
            </section>

            <section className="rounded-[18px] border border-[#F0EBE3] bg-white p-5 shadow-sm">
              <label className="text-xs uppercase tracking-wide text-[#555]">Author</label>
              <input
                value={form.author}
                onChange={(e) => update({ author: e.target.value })}
                className="mt-2 w-full rounded-xl border border-[#E8E0D8] px-3 py-2 text-sm"
              />
            </section>

            <section className="rounded-[18px] border border-[#F0EBE3] bg-white p-5 shadow-sm">
              <label className="text-xs uppercase tracking-wide text-[#555]">Tags</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {form.tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 rounded-full border border-[#B58E5F] bg-[#B58E5F]/10 px-2 py-0.5 text-xs"
                  >
                    {t}
                    <button type="button" onClick={() => removeTag(t)} className="text-[#2B0504]">
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
              <input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addTag()
                  }
                }}
                placeholder="Tag + Enter"
                className="mt-2 w-full rounded-lg border border-[#E8E0D8] px-3 py-2 text-sm"
              />
            </section>

            <section className="rounded-[18px] border border-[#F0EBE3] bg-white p-5 shadow-sm">
              <span className="text-xs uppercase tracking-wide text-[#555]">Status</span>
              <div className="mt-3 flex gap-4">
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="blog-status"
                    checked={form.status === 'draft'}
                    onChange={() => update({ status: 'draft' })}
                    className="accent-[#B58E5F]"
                  />
                  Draft
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="blog-status"
                    checked={form.status === 'published'}
                    onChange={() => update({ status: 'published' })}
                    className="accent-[#B58E5F]"
                  />
                  Published
                </label>
              </div>
            </section>

            <section className="rounded-[18px] border border-[#F0EBE3] bg-white p-5 shadow-sm">
              <label className="text-xs uppercase tracking-wide text-[#555]">Excerpt</label>
              <textarea
                value={form.excerpt}
                onChange={(e) => update({ excerpt: e.target.value })}
                className="mt-2 min-h-[150px] w-full rounded-xl border border-[#E8E0D8] px-3 py-2 text-sm"
              />
            </section>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                disabled={saving || !postId}
                onClick={() => persist('draft')}
                className="w-full rounded-xl border border-[#2B0504] py-3 text-sm font-semibold text-[#2B0504] hover:bg-[#F4F1EC] disabled:opacity-50"
              >
                Save draft
              </button>
              <button
                type="button"
                disabled={saving || !postId}
                onClick={() => persist('published')}
                className="w-full rounded-xl bg-[#2B0504] py-3 text-sm font-semibold text-[#F9F7F2] hover:bg-[#3D0A08] disabled:opacity-50"
              >
                {saving ? 'Saving…' : 'Publish post'}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const deletePost = posts.find((p) => p.id === deleteId)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-[family-name:var(--font-display)] text-[22px] text-[#2B0504]">Blog manager</h1>
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2B0504] px-5 py-2.5 text-sm font-semibold text-[#F9F7F2] shadow-lg"
        >
          <Plus size={18} />
          New blog post
        </motion.button>
      </div>

      {!db ? (
        <p className="text-sm text-[#888]">Firebase is not configured.</p>
      ) : posts.length === 0 ? (
        <p className="rounded-[18px] border border-[#F0EBE3] bg-white p-10 text-center text-[#888]">
          No posts in <code className="text-[#2B0504]">blogPosts</code> yet. Create one to get started.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {posts.map((p) => {
            const img = coverUrl(p)
            const mins = p.readTimeMinutes ?? readMinutes(p.content)
            return (
              <article
                key={p.id}
                className="overflow-hidden rounded-[18px] border border-[#F0EBE3] bg-white shadow-[0_4px_24px_rgba(0,0,0,0.06)]"
              >
                <div className="h-[200px] overflow-hidden bg-[#F4F1EC]">
                  {img ? (
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-[#999]">No cover</div>
                  )}
                </div>
                <div className="p-5">
                  <span className="inline-block rounded-full border border-[#B58E5F] px-2.5 py-0.5 text-[11px] text-[#B58E5F]">
                    {p.category || '—'}
                  </span>
                  <h2 className="mt-3 line-clamp-2 font-[family-name:var(--font-display)] text-lg text-[#2B0504]">
                    {p.title || 'Untitled'}
                  </h2>
                  <p className="mt-2 text-xs text-[#888]">
                    {authorLabel(p.author)} · {formatDate(p.publishedAt || p.createdAt)} · {mins} min read
                  </p>
                  <span
                    className={`mt-3 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      p.status === 'published'
                        ? 'bg-[#D1FAE5] text-[#065F46]'
                        : 'bg-[#F3F4F6] text-[#374151]'
                    }`}
                  >
                    {p.status === 'published' ? 'Published' : 'Draft'}
                  </span>
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-[#F4F1EC] pt-4">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E8E0D8] px-3 py-1.5 text-xs font-semibold hover:border-[#B58E5F]"
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(p.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E8E0D8] px-3 py-1.5 text-xs font-semibold text-red-600 hover:border-red-300"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const slug = p.slug || slugify(p.title)
                        window.open(
                          `${window.location.origin}/blog/${encodeURIComponent(slug)}`,
                          '_blank',
                          'noopener,noreferrer',
                        )
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E8E0D8] px-3 py-1.5 text-xs font-semibold hover:border-[#B58E5F]"
                    >
                      <Eye size={14} /> Preview
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <DeleteModal
        open={Boolean(deleteId)}
        title={deletePost?.title || 'This post'}
        onCancel={() => !deleteLoading && setDeleteId(null)}
        onConfirm={onDelete}
        loading={deleteLoading}
      />
    </div>
  )
}

export default BlogManager
