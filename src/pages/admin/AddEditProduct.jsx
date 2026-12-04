import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Camera, Check, Loader2, Sparkles, Trash2, User, X } from 'lucide-react'
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore'
import ImageUpload from '../../components/admin/ImageUpload'
import { auth, db, storage } from '../../firebase/config'
import { profilePhotoErrorMessage, saveAdminProfilePhoto } from '../../utils/saveAdminProfilePhoto'
import { isImageFile } from '../../utils/isImageFile'

const CATEGORIES = [
  { value: 'skincare', label: 'Skincare' },
  { value: 'makeup', label: 'Makeup' },
  { value: 'lipsticks', label: 'Lips' },
  { value: 'eyes', label: 'Eyes' },
  { value: 'face', label: 'Face' },
  { value: 'fragrances', label: 'Fragrance' },
  { value: 'haircare', label: 'Haircare' },
]

const cardTitle = (text) => (
  <h2 className="border-b border-[#B58E5F]/40 pb-3 font-[family-name:var(--font-display)] text-base text-[#2B0504]">
    {text}
  </h2>
)

const Toggle = ({ on, onToggle, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    onClick={() => onToggle(!on)}
    className="flex w-full items-center justify-between gap-3 py-1 text-left"
  >
    <span className="text-sm text-[#2B0504]">{label}</span>
    <span
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        on ? 'bg-[#B58E5F]' : 'bg-[#CCC]'
      }`}
    >
      <span
        className={`pointer-events-none absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ease-out ${
          on ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </span>
  </button>
)

const Toast = ({ toast }) => (
  <AnimatePresence>
    {toast ? (
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 40 }}
        className={`fixed right-4 top-4 z-[300] max-w-sm rounded-xl border-l-4 bg-white px-4 py-3 text-sm shadow-lg ${
          toast.type === 'success'
            ? 'border-emerald-500'
            : toast.type === 'error'
              ? 'border-red-500'
              : 'border-[#B58E5F]'
        }`}
      >
        {toast.message}
      </motion.div>
    ) : null}
  </AnimatePresence>
)

const AddEditProduct = () => {
  const { id: routeId } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(routeId)
  const formId = useId()

  const [localProductId, setLocalProductId] = useState(null)
  const [loadingDoc, setLoadingDoc] = useState(isEdit)
  const [notFound, setNotFound] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)
  const [errors, setErrors] = useState({})
  const [tagInput, setTagInput] = useState('')
  const [adminPhoto, setAdminPhoto] = useState('')
  const [adminUploadPct, setAdminUploadPct] = useState(0)
  const [adminUploading, setAdminUploading] = useState(false)
  const [adminDone, setAdminDone] = useState(false)
  const adminFileRef = useRef(null)
  const [uploadManifest, setUploadManifest] = useState([])

  const [form, setForm] = useState({
    name: '',
    description: '',
    category: 'skincare',
    brand: 'Luxury Beauty',
    tags: [],
    price: '',
    salePrice: '',
    stock: '',
    isOnSale: false,
    lowStockThreshold: 5,
    weightGrams: '',
    freeShipping: false,
    shades: [],
    images: [],
    mainImage: '',
    status: 'active',
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
  })

  const productId = isEdit ? routeId : localProductId

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    if (isEdit || !db) return undefined
    setLocalProductId(doc(collection(db, 'products')).id)
  }, [isEdit])

  useEffect(() => {
    if (!db || !isEdit || !routeId) return undefined
    let cancelled = false
    ;(async () => {
      setLoadingDoc(true)
      try {
        const ref = doc(db, 'products', routeId)
        const snap = await getDoc(ref)
        if (cancelled) return
        if (!snap.exists()) {
          setNotFound(true)
          return
        }
        const d = snap.data()
        setForm({
          name: d.name || d.title || '',
          description: d.description || '',
          category: d.category || 'skincare',
          brand: d.brand || 'Luxury Beauty',
          tags: Array.isArray(d.tags) ? d.tags : [],
          price: d.price != null ? String(d.price) : '',
          salePrice: d.salePrice != null ? String(d.salePrice) : '',
          stock: d.stock != null ? String(d.stock) : '',
          isOnSale: Boolean(d.isOnSale),
          lowStockThreshold: d.lowStockThreshold != null ? Number(d.lowStockThreshold) : 5,
          weightGrams: d.weightGrams != null ? String(d.weightGrams) : d.weight != null ? String(d.weight) : '',
          freeShipping: Boolean(d.freeShipping),
          shades: Array.isArray(d.shades) ? d.shades : [],
          images: Array.isArray(d.images) ? d.images : d.image ? [d.image] : [],
          mainImage: d.mainImage || d.image || '',
          status: d.status === 'draft' ? 'draft' : 'active',
          isFeatured: Boolean(d.isFeatured),
          isNewArrival: Boolean(d.isNewArrival),
          isBestSeller: Boolean(d.isBestSeller),
        })
      } catch (e) {
        console.error(e)
        setNotFound(true)
      } finally {
        if (!cancelled) setLoadingDoc(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [db, isEdit, routeId])

  useEffect(() => {
    if (!db) return undefined
    return onSnapshot(
      doc(db, 'adminSettings', 'profile'),
      (snap) => {
        if (snap.exists()) setAdminPhoto(snap.data().photoURL || '')
      },
      () => {},
    )
  }, [])

  useEffect(() => {
    let cancelled = false
    fetch('/uploads/uploads-manifest.json')
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        if (!cancelled && Array.isArray(list)) setUploadManifest(list.filter((x) => typeof x === 'string'))
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const update = useCallback((patch) => {
    setForm((f) => ({ ...f, ...patch }))
  }, [])

  const patchImages = useCallback((next) => {
    setForm((f) => {
      const prev = {
        images: Array.isArray(f.images) ? f.images : [],
        mainImage: f.mainImage || '',
      }
      const patch = typeof next === 'function' ? next(prev) : next
      return {
        ...f,
        images: Array.isArray(patch.images) ? patch.images : prev.images,
        mainImage: patch.mainImage ?? prev.mainImage,
      }
    })
  }, [])

  const priceNum = Number(form.price)
  const saleNum = Number(form.salePrice)
  const discountPct =
    form.isOnSale && Number.isFinite(priceNum) && priceNum > 0 && Number.isFinite(saleNum) && saleNum < priceNum
      ? Math.round((1 - saleNum / priceNum) * 100)
      : null

  const addTag = () => {
    const t = tagInput.trim()
    if (!t || form.tags.includes(t)) return
    update({ tags: [...form.tags, t] })
    setTagInput('')
  }

  const removeTag = (t) => update({ tags: form.tags.filter((x) => x !== t) })

  const addShade = () =>
    update({ shades: [...form.shades, { name: '', color: '#B58E5F', stock: 0 }] })

  const updateShade = (i, patch) => {
    const shades = form.shades.map((s, j) => (j === i ? { ...s, ...patch } : s))
    update({ shades })
  }

  const removeShade = (i) => update({ shades: form.shades.filter((_, j) => j !== i) })

  const uploadAdminPhoto = async (file) => {
    if (!db || !file || !isImageFile(file)) {
      setToast({ type: 'error', message: 'Please choose a JPG or PNG photo.' })
      return
    }
    setAdminUploading(true)
    setAdminDone(false)
    setAdminUploadPct(0)
    try {
      const url = await saveAdminProfilePhoto(file, {
        db,
        storage,
        authUser: auth?.currentUser,
        profile: { displayName: auth?.currentUser?.displayName || 'Admin' },
        onProgress: setAdminUploadPct,
        onPreview: setAdminPhoto,
      })
      setAdminPhoto(url)
      setAdminDone(true)
      setToast({ type: 'success', message: 'Profile photo saved!' })
      setTimeout(() => setAdminDone(false), 2000)
    } catch (e) {
      console.error(e)
      setToast({ type: 'error', message: profilePhotoErrorMessage(e) })
    } finally {
      setAdminUploading(false)
      setAdminUploadPct(0)
    }
  }

  const validatePublish = () => {
    const e = {}
    if (!form.name.trim()) e.name = true
    if (!form.description.trim()) e.description = true
    if (!form.category) e.category = true
    if (!Number.isFinite(Number(form.price)) || Number(form.price) < 0) e.price = true
    if (!Number.isFinite(Number(form.stock)) || Number(form.stock) < 0) e.stock = true
    setErrors(e)
    if (Object.keys(e).length > 0) return false
    if (!form.mainImage && (!form.images || form.images.length === 0)) {
      setToast({ type: 'error', message: 'Pehle product ki photo lagayen — "Add photo from laptop" par click karein.' })
      return false
    }
    return true
  }

  const buildPayload = (statusOverride) => {
    const status = statusOverride ?? form.status
    const nm = form.name.trim()
    return {
      name: nm,
      title: nm,
      description: form.description.trim(),
      category: form.category,
      brand: form.brand.trim() || 'Luxury Beauty',
      tags: form.tags,
      price: Number(form.price) || 0,
      salePrice: form.isOnSale ? Number(form.salePrice) || 0 : Number(form.price) || 0,
      stock: Number(form.stock) || 0,
      isOnSale: form.isOnSale,
      lowStockThreshold: Number(form.lowStockThreshold) || 5,
      weightGrams: form.weightGrams === '' ? null : Number(form.weightGrams),
      freeShipping: form.freeShipping,
      shades: form.shades.filter((s) => s.name?.trim()),
      images: form.images,
      mainImage: form.mainImage || form.images[0] || '',
      image: form.mainImage || form.images[0] || '',
      status,
      isFeatured: form.isFeatured,
      isNewArrival: form.isNewArrival,
      isBestSeller: form.isBestSeller,
      updatedAt: serverTimestamp(),
    }
  }

  const saveProduct = async (statusOverride) => {
    if (!db || !productId) {
      setToast({ type: 'error', message: 'Firebase is not ready.' })
      return
    }
    setSaving(true)
    try {
      const ref = doc(db, 'products', productId)
      const exists = (await getDoc(ref)).exists()
      const payload = buildPayload(statusOverride)
      await setDoc(
        ref,
        {
          ...payload,
          ...(exists ? {} : { createdAt: serverTimestamp() }),
        },
        { merge: true },
      )
      setToast({ type: 'success', message: 'Product published successfully!' })
      navigate('/admin/products')
    } catch (e) {
      console.error(e)
      const msg = String(e?.message || '')
      if (msg.includes('longer than') || msg.toLowerCase().includes('payload')) {
        setToast({
          type: 'error',
          message: 'Product images are too large. Remove one or two photos, then publish again.',
        })
      } else {
        setToast({ type: 'error', message: 'Could not save product.' })
      }
    } finally {
      setSaving(false)
    }
  }

  const onPublish = async () => {
    if (!validatePublish()) return
    await saveProduct('active')
  }

  const onSaveDraft = async () => {
    if (!db || !productId) return
    setSaving(true)
    setErrors({})
    try {
      const ref = doc(db, 'products', productId)
      const exists = (await getDoc(ref)).exists()
      await setDoc(
        ref,
        {
          ...buildPayload('draft'),
          ...(exists ? {} : { createdAt: serverTimestamp() }),
        },
        { merge: true },
      )
      setToast({ type: 'success', message: 'Draft saved.' })
      navigate('/admin/products')
    } catch (e) {
      console.error(e)
      const msg = String(e?.message || '')
      if (msg.includes('longer than') || msg.toLowerCase().includes('payload')) {
        setToast({
          type: 'error',
          message: 'Product images are too large. Remove one or two photos, then save again.',
        })
      } else {
        setToast({ type: 'error', message: 'Could not save draft.' })
      }
    } finally {
      setSaving(false)
    }
  }

  if (notFound) {
    return (
      <div className="rounded-[18px] bg-white p-10 text-center shadow">
        <p className="text-[#2B0504]">Product not found.</p>
        <button
          type="button"
          onClick={() => navigate('/admin/products')}
          className="mt-4 text-[#B58E5F] underline"
        >
          Back to products
        </button>
      </div>
    )
  }

  if (loadingDoc) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-3 text-[#2B0504]">
        <Loader2 className="h-8 w-8 animate-spin text-[#B58E5F]" />
        <span>Loading product…</span>
      </div>
    )
  }

  return (
    <div className="relative space-y-8 pb-24">
      <Toast toast={toast} />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-[#2B0504]">
          {isEdit ? 'Edit product' : 'Add product'}
        </h1>
        <button
          type="button"
          onClick={() => navigate('/admin/products')}
          className="self-start text-sm text-[#B58E5F] hover:underline sm:self-auto"
        >
          ← Back to list
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,63%)_minmax(0,37%)]">
        <div className="space-y-6">
          <section className="rounded-[18px] bg-white p-7 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
            {cardTitle('Basic Information')}
            <div className="mt-6 space-y-5">
              <div>
                <label htmlFor={`${formId}-name`} className="text-xs tracking-wide text-[#555]">
                  Product name
                </label>
                <input
                  id={`${formId}-name`}
                  value={form.name}
                  onChange={(e) => update({ name: e.target.value })}
                  className={`mt-1 w-full rounded-xl border bg-[#FAFAFA] px-[18px] py-3.5 text-[15px] transition focus:outline-none focus:ring-4 focus:ring-[#B58E5F]/10 ${
                    errors.name ? 'border-red-400' : 'border-[#E8E0D8] focus:border-[#B58E5F]'
                  }`}
                />
              </div>
              <div>
                <label htmlFor={`${formId}-desc`} className="text-xs tracking-wide text-[#555]">
                  Description
                </label>
                <textarea
                  id={`${formId}-desc`}
                  value={form.description}
                  onChange={(e) => update({ description: e.target.value })}
                  rows={5}
                  className={`mt-1 min-h-[140px] w-full resize-y rounded-xl border bg-[#FAFAFA] px-[18px] py-3.5 text-[15px] transition focus:outline-none focus:ring-4 focus:ring-[#B58E5F]/10 ${
                    errors.description ? 'border-red-400' : 'border-[#E8E0D8] focus:border-[#B58E5F]'
                  }`}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor={`${formId}-cat`} className="text-xs tracking-wide text-[#555]">
                    Category
                  </label>
                  <select
                    id={`${formId}-cat`}
                    value={form.category}
                    onChange={(e) => update({ category: e.target.value })}
                    className={`mt-1 w-full rounded-xl border bg-[#FAFAFA] px-[18px] py-3.5 text-[15px] focus:outline-none focus:ring-4 focus:ring-[#B58E5F]/10 ${
                      errors.category ? 'border-red-400' : 'border-[#E8E0D8] focus:border-[#B58E5F]'
                    }`}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={`${formId}-brand`} className="text-xs tracking-wide text-[#555]">
                    Brand
                  </label>
                  <input
                    id={`${formId}-brand`}
                    value={form.brand}
                    onChange={(e) => update({ brand: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#E8E0D8] bg-[#FAFAFA] px-[18px] py-3.5 text-[15px] focus:border-[#B58E5F] focus:outline-none focus:ring-4 focus:ring-[#B58E5F]/10"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs tracking-wide text-[#555]">Tags</label>
                <div className="mt-1 flex flex-wrap gap-2">
                  {form.tags.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 rounded-full border border-[#B58E5F] bg-[#B58E5F]/10 px-3 py-1 text-xs text-[#2B0504]"
                    >
                      {t}
                      <button type="button" onClick={() => removeTag(t)} className="text-[#B58E5F] hover:text-[#2B0504]">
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
                  placeholder="Type tag, press Enter"
                  className="mt-2 w-full rounded-xl border border-[#E8E0D8] bg-[#FAFAFA] px-[18px] py-3 text-sm focus:border-[#B58E5F] focus:outline-none"
                />
              </div>
            </div>
          </section>

          <section className="rounded-[18px] bg-white p-7 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
            {cardTitle('Pricing')}
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div>
                <label className="text-xs text-[#555]">Original price (Rs.)</label>
                <input
                  type="number"
                  min={0}
                  value={form.price}
                  onChange={(e) => update({ price: e.target.value })}
                  className={`mt-1 w-full rounded-xl border bg-[#FAFAFA] px-3 py-3 text-sm focus:outline-none focus:ring-4 focus:ring-[#B58E5F]/10 ${
                    errors.price ? 'border-red-400' : 'border-[#E8E0D8] focus:border-[#B58E5F]'
                  }`}
                />
              </div>
              <div>
                <label className="text-xs text-[#555]">Sale price (Rs.)</label>
                <input
                  type="number"
                  min={0}
                  value={form.salePrice}
                  onChange={(e) => update({ salePrice: e.target.value })}
                  disabled={!form.isOnSale}
                  className="mt-1 w-full rounded-xl border border-[#E8E0D8] bg-[#FAFAFA] px-3 py-3 text-sm focus:border-[#B58E5F] focus:outline-none disabled:opacity-50"
                />
              </div>
              <div>
                <label className="text-xs text-[#555]">Stock quantity</label>
                <input
                  type="number"
                  min={0}
                  value={form.stock}
                  onChange={(e) => update({ stock: e.target.value })}
                  className={`mt-1 w-full rounded-xl border bg-[#FAFAFA] px-3 py-3 text-sm focus:outline-none focus:ring-4 focus:ring-[#B58E5F]/10 ${
                    errors.stock ? 'border-red-400' : 'border-[#E8E0D8] focus:border-[#B58E5F]'
                  }`}
                />
              </div>
            </div>
            <div className="mt-4 border-t border-[#F4F1EC] pt-4">
              <Toggle on={form.isOnSale} onToggle={(v) => update({ isOnSale: v })} label="Mark as on sale" />
              {discountPct != null ? (
                <p className="mt-2 text-sm italic text-[#B58E5F]">You&apos;re offering {discountPct}% off</p>
              ) : null}
            </div>
            <div className="mt-4">
              <label className="text-xs text-[#555]">Alert when stock drops below</label>
              <input
                type="number"
                min={0}
                value={form.lowStockThreshold}
                onChange={(e) => update({ lowStockThreshold: Number(e.target.value) || 0 })}
                className="mt-1 w-full max-w-[140px] rounded-xl border border-[#E8E0D8] bg-[#FAFAFA] px-3 py-2 text-sm"
              />
            </div>
          </section>

          <section className="rounded-[18px] bg-white p-7 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
            {cardTitle('Shipping')}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs text-[#555]">Weight (grams)</label>
                <input
                  type="number"
                  min={0}
                  value={form.weightGrams}
                  onChange={(e) => update({ weightGrams: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#E8E0D8] bg-[#FAFAFA] px-3 py-3 text-sm"
                />
              </div>
              <div className="flex items-end pb-1">
                <Toggle on={form.freeShipping} onToggle={(v) => update({ freeShipping: v })} label="Free shipping" />
              </div>
            </div>
          </section>

          <section className="rounded-[18px] bg-white p-7 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
            {cardTitle('Shades / variants')}
            <button
              type="button"
              onClick={addShade}
              className="mt-4 rounded-xl border border-[#B58E5F] px-4 py-2 text-sm font-medium text-[#B58E5F] hover:bg-[#B58E5F]/10"
            >
              + Add shade
            </button>
            <ul className="mt-4 space-y-3">
              {form.shades.map((s, i) => (
                <li key={i} className="flex flex-wrap items-center gap-2 rounded-xl border border-[#F0EBE3] p-3">
                  <input
                    type="color"
                    value={s.color || '#B58E5F'}
                    onChange={(e) => updateShade(i, { color: e.target.value })}
                    className="h-10 w-14 cursor-pointer rounded border-0 bg-transparent"
                  />
                  <input
                    value={s.name}
                    onChange={(e) => updateShade(i, { name: e.target.value })}
                    placeholder="Shade name"
                    className="min-w-[120px] flex-1 rounded-lg border border-[#E8E0D8] px-2 py-2 text-sm"
                  />
                  <input
                    type="number"
                    min={0}
                    value={s.stock}
                    onChange={(e) => updateShade(i, { stock: Number(e.target.value) || 0 })}
                    className="w-24 rounded-lg border border-[#E8E0D8] px-2 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => removeShade(i)}
                    className="text-red-500 hover:text-red-700"
                    aria-label="Remove shade"
                  >
                    <Trash2 size={18} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="space-y-6">
          <ImageUpload
            images={form.images}
            mainImage={form.mainImage}
            onChange={patchImages}
            onError={(msg) => setToast({ type: 'error', message: msg })}
            onUploaded={() => setToast({ type: 'success', message: 'Photo added — ab Publish kar dein.' })}
          />

          <details className="rounded-[18px] bg-white p-7 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
            <summary className="cursor-pointer list-none font-[family-name:var(--font-display)] text-base text-[#2B0504] marker:content-none [&::-webkit-details-marker]:hidden">
              <span className="border-b border-[#B58E5F]/40 pb-3">
                Optional: preset images from site folder
              </span>
            </summary>
            <p className="mt-4 text-xs text-[#888]">
              Only if you already have files in <code className="rounded bg-[#F0EBE3] px-1">public/uploads</code>.
              Otherwise use &quot;Choose files from your laptop&quot; above.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {uploadManifest.map((filename) => {
                const url = `/uploads/${filename}`
                const selected = form.mainImage === url
                return (
                  <button
                    key={filename}
                    type="button"
                    onClick={() =>
                      patchImages((prev) => ({
                        mainImage: url,
                        images: [url, ...(prev.images || []).filter((u) => u !== url)],
                      }))
                    }
                    className={`relative overflow-hidden rounded-xl border-2 bg-[#FAFAFA] p-0 transition ${
                      selected
                        ? 'border-[#B58E5F] ring-2 ring-[#B58E5F]/40'
                        : 'border-[#E8E0D8] hover:border-[#B58E5F]/60'
                    }`}
                    aria-pressed={selected}
                    aria-label={`Use ${filename} as main image`}
                  >
                    <img
                      src={url}
                      alt=""
                      className="aspect-square h-full w-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.parentElement?.remove()
                      }}
                    />
                  </button>
                )
              })}
            </div>
          </details>

          <section className="rounded-[18px] border border-[#B58E5F]/30 bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
            {cardTitle('Admin profile photo')}
            <p className="mt-1 text-xs text-[#888]">This appears in your sidebar and header</p>
            <input
              ref={adminFileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const files = Array.from(e.target.files || [])
                e.target.value = ''
                if (files[0]) void uploadAdminPhoto(files[0])
              }}
            />
            <div className="relative mx-auto mt-6 flex h-[108px] w-[108px] items-center justify-center">
              <button
                type="button"
                onClick={() => adminFileRef.current?.click()}
                className="relative z-[1] grid h-[90px] w-[90px] place-items-center overflow-hidden rounded-full border-[3px] border-[#B58E5F] bg-[#2B0504] text-white"
              >
                {adminPhoto ? (
                  <img src={adminPhoto} alt="" className="h-full w-full object-cover" />
                ) : (
                  <User size={36} strokeWidth={1.25} />
                )}
                <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/50 text-[10px] text-white opacity-0 transition hover:opacity-100">
                  <Camera size={18} />
                  Change photo
                </span>
              </button>
              {adminUploading ? (
                <div className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center">
                  <svg className="h-[100px] w-[100px] -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="44" fill="none" stroke="#F0EBE3" strokeWidth="6" />
                    <circle
                      cx="50"
                      cy="50"
                      r="44"
                      fill="none"
                      stroke="#B58E5F"
                      strokeWidth="6"
                      strokeDasharray={276}
                      strokeDashoffset={276 - (276 * adminUploadPct) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              ) : null}
              <AnimatePresence>
                {adminDone ? (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-full bg-emerald-500 text-white shadow"
                  >
                    <Check size={16} />
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </div>
          </section>

          <section className="rounded-[18px] bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
            {cardTitle('Publish settings')}
            <fieldset className="mt-4 space-y-2">
              <legend className="text-xs text-[#555]">Visibility</legend>
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="status"
                  checked={form.status === 'active'}
                  onChange={() => update({ status: 'active' })}
                  className="accent-[#B58E5F]"
                />
                Active (visible in store)
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="status"
                  checked={form.status === 'draft'}
                  onChange={() => update({ status: 'draft' })}
                  className="accent-[#B58E5F]"
                />
                Draft (hidden from store)
              </label>
            </fieldset>
            <div className="mt-6 space-y-3 border-t border-[#F4F1EC] pt-4">
              <Toggle on={form.isFeatured} onToggle={(v) => update({ isFeatured: v })} label="Featured product" />
              <Toggle on={form.isNewArrival} onToggle={(v) => update({ isNewArrival: v })} label="New arrival" />
              <Toggle on={form.isBestSeller} onToggle={(v) => update({ isBestSeller: v })} label="Best seller" />
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={onSaveDraft}
              className="mt-6 w-full rounded-xl border border-[#2B0504] py-3 text-sm font-semibold text-[#2B0504] hover:bg-[#2B0504]/5 disabled:opacity-50"
            >
              Save as draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={onPublish}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[#2B0504] to-[#4A1A19] py-3.5 text-sm font-semibold tracking-wide text-[#F9F7F2] shadow-lg hover:from-[#3D0A08] hover:to-[#5A2A28] disabled:opacity-50"
            >
              {saving ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
              Publish product
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}

export default AddEditProduct
