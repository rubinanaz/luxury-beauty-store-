import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import { collection, onSnapshot } from 'firebase/firestore'
import DataTable from '../../components/admin/DataTable'
import { db } from '../../firebase/config'
import {
  deleteProductWithProjection,
  updateProductWithProjection,
} from '../../services/productProjectionWrites'
import { productDisplayImage } from '../../utils/productDisplayImage'

const PAGE_SIZE = 10

const CATEGORY_FILTERS = [
  'All',
  'Skincare',
  'Makeup',
  'Lips',
  'Eyes',
  'Face',
  'Fragrance',
  'Haircare',
]

const STATUS_FILTERS = ['All', 'Active', 'Draft', 'Out of Stock', 'Best sellers']

const toMillis = (t) => {
  if (!t) return 0
  if (typeof t === 'number') return t
  if (typeof t === 'object' && typeof t.seconds === 'number') return t.seconds * 1000
  if (typeof t.toMillis === 'function') return t.toMillis()
  return 0
}

const productName = (p) => p.name || p.title || 'Untitled'

const PLACEHOLDER_IMG = '/uploads/Lipstick.jpg'

const skuFor = (p) => p.sku || `SKU-${String(p.id).slice(0, 6).toUpperCase()}`

const stockNum = (p) => {
  const n = Number(p.stock)
  return Number.isFinite(n) ? n : null
}

const matchesCategoryFilter = (productCat, filter) => {
  if (filter === 'All') return true
  const c = String(productCat || '').toLowerCase()
  if (filter === 'Lips') return c === 'lips' || c === 'lipsticks'
  return c === filter.toLowerCase()
}

const matchesStatusFilter = (p, filter) => {
  const status = String(p.status || 'active').toLowerCase()
  const stock = stockNum(p)
  const out = stock !== null ? stock <= 0 : false
  if (filter === 'All') return true
  if (filter === 'Draft') return status === 'draft'
  if (filter === 'Out of Stock') return out
  if (filter === 'Active') return status !== 'draft' && !out
  if (filter === 'Best sellers') return Boolean(p.isBestSeller)
  return true
}

const saleDisplay = (p) => {
  const price = Number(p.price) || 0
  const salePrice = Number(p.salePrice)
  const onSale =
    p.isOnSale ||
    (Number.isFinite(salePrice) && salePrice > 0 && salePrice < price) ||
    Boolean(p.sale && String(p.sale).trim())
  const effectiveSale = Number.isFinite(salePrice) && salePrice > 0 && salePrice < price ? salePrice : null
  return { price, onSale, salePrice: effectiveSale }
}

const ConfirmDeleteModal = ({ open, title, onCancel, onConfirm, loading }) => (
  <AnimatePresence>
    {open ? (
      <motion.div
        className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onCancel}
        role="presentation"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-title"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-md rounded-[20px] bg-white p-8 text-center shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
            <AlertTriangle className="h-8 w-8 text-red-500" aria-hidden />
          </div>
          <h2 id="confirm-delete-title" className="font-[family-name:var(--font-display)] text-xl text-[#2B0504]">
            Are you sure?
          </h2>
          <p className="mt-2 text-sm text-[#666]">{title}</p>
          <p className="mt-1 text-sm text-[#991B1B]">This action cannot be undone.</p>
          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              className="rounded-xl border border-[#E8E0D8] px-6 py-3 text-sm font-medium text-[#2B0504] hover:bg-[#FAFAF8]"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="button"
              className="rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              onClick={onConfirm}
              disabled={loading}
            >
              {loading ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    ) : null}
  </AnimatePresence>
)

const Products = () => {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [rows, setRows] = useState([])
  const [search, setSearch] = useState(() => searchParams.get('q') || '')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(() => new Set())
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [bulkDelete, setBulkDelete] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)

  useEffect(() => {
    setSearch(searchParams.get('q') || '')
  }, [searchParams])

  const setSearchQuery = useCallback(
    (value) => {
      setSearch(value)
      const next = new URLSearchParams(searchParams)
      const trimmed = value.trim()
      if (trimmed) next.set('q', trimmed)
      else next.delete('q')
      setSearchParams(next, { replace: true })
    },
    [searchParams, setSearchParams],
  )

  useEffect(() => {
    if (!db) return undefined
    const unsub = onSnapshot(
      collection(db, 'products'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        list.sort((a, b) => toMillis(b.createdAt ?? b.updatedAt) - toMillis(a.createdAt ?? a.updatedAt))
        setRows(list)
      },
      () => setRows([]),
    )
    return () => unsub()
  }, [])

  const searchActive = search.trim().length > 0

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rows.filter((p) => {
      if (q) {
        const blob = [
          productName(p),
          skuFor(p),
          p.category,
          p.brand,
          p.id,
          p.description,
          ...(Array.isArray(p.tags) ? p.tags : []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        return blob.includes(q)
      }
      if (!matchesCategoryFilter(p.category, categoryFilter)) return false
      if (!matchesStatusFilter(p, statusFilter)) return false
      return true
    })
  }, [rows, search, categoryFilter, statusFilter])

  useEffect(() => {
    setPage(1)
  }, [search, categoryFilter, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))

  useEffect(() => {
    setPage((p) => Math.min(p, totalPages))
  }, [totalPages])

  const safePage = Math.min(page, totalPages)
  const pageSlice = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, safePage])

  const toggleSelect = (id) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleSelectAllPage = () => {
    const ids = pageSlice.map((p) => p.id)
    const allOnPage = ids.every((id) => selected.has(id))
    setSelected((prev) => {
      const next = new Set(prev)
      if (allOnPage) ids.forEach((id) => next.delete(id))
      else ids.forEach((id) => next.add(id))
      return next
    })
  }

  const clearSelection = () => setSelected(new Set())

  const setActiveStatus = async (product, nextActive) => {
    if (!db) return
    const next = nextActive ? 'active' : 'draft'
    try {
      await updateProductWithProjection(product.id, {
        status: next,
        updatedAt: Date.now(),
      })
    } catch (e) {
      console.error(e)
    }
  }

  const removeFromBestSellers = async (product) => {
    if (!db) return
    try {
      await updateProductWithProjection(product.id, {
        isBestSeller: false,
        updatedAt: Date.now(),
      })
    } catch (e) {
      console.error(e)
    }
  }

  const runDelete = async (ids) => {
    if (!db || !ids.length) return
    setDeleteLoading(true)
    try {
      await Promise.all(ids.map(deleteProductWithProjection))
    } catch (e) {
      console.error(e)
    } finally {
      setDeleteLoading(false)
      setDeleteTarget(null)
      setBulkDelete(false)
      clearSelection()
    }
  }

  const onConfirmDelete = () => {
    if (bulkDelete) {
      runDelete([...selected])
      return
    }
    if (deleteTarget) runDelete([deleteTarget.id])
  }

  const exportCsv = useCallback(() => {
    const list = selected.size
      ? filtered.filter((p) => selected.has(p.id))
      : filtered
    const header = ['id', 'name', 'sku', 'category', 'price', 'salePrice', 'stock', 'status']
    const lines = [
      header.join(','),
      ...list.map((p) => {
        const { price, salePrice } = saleDisplay(p)
        const vals = [
          p.id,
          `"${String(productName(p)).replace(/"/g, '""')}"`,
          skuFor(p),
          p.category || '',
          price,
          salePrice ?? '',
          stockNum(p) ?? '',
          p.status || 'active',
        ]
        return vals.join(',')
      }),
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `maison-verelle-products-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }, [filtered, selected])

  const showFrom = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1
  const showTo = Math.min(filtered.length, safePage * PAGE_SIZE)

  const pageButtons = useMemo(() => {
    const buttons = []
    const maxBtn = 5
    let start = Math.max(1, safePage - 2)
    let end = Math.min(totalPages, start + maxBtn - 1)
    start = Math.max(1, end - maxBtn + 1)
    for (let i = start; i <= end; i += 1) buttons.push(i)
    return buttons
  }, [safePage, totalPages])

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-baseline gap-2">
          <h1 className="font-[family-name:var(--font-display)] text-[22px] text-[#2B0504]">Products</h1>
          <span className="rounded-full bg-[#F4F1EC] px-2.5 py-0.5 text-sm font-medium text-[#666]">
            ({filtered.length})
          </span>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          <form
            className="flex min-w-[200px] flex-1 items-center gap-2 rounded-[20px] bg-[#F4F1EC] px-3 py-2 focus-within:ring-1 focus-within:ring-[#B58E5F] sm:max-w-[280px]"
            onSubmit={(e) => e.preventDefault()}
            role="search"
          >
            <Search size={16} className="shrink-0 text-[#B58E5F]" aria-hidden />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, SKU, category…"
              className="min-w-0 flex-1 border-0 bg-transparent text-[13px] text-[#1A1A1A] placeholder:text-[#999] focus:outline-none"
              aria-label="Search products"
            />
            {searchActive ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium text-[#666] hover:bg-white/80"
              >
                Clear
              </button>
            ) : null}
          </form>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-[#E8E0D8] bg-white px-3 py-2 text-[13px] text-[#2B0504] focus:border-[#B58E5F] focus:outline-none focus:ring-2 focus:ring-[#B58E5F]/20"
          >
            {CATEGORY_FILTERS.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All categories' : c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[#E8E0D8] bg-white px-3 py-2 text-[13px] text-[#2B0504] focus:border-[#B58E5F] focus:outline-none focus:ring-2 focus:ring-[#B58E5F]/20"
          >
            {STATUS_FILTERS.map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All statuses' : s}
              </option>
            ))}
          </select>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/admin/products/add')}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2B0504] px-5 py-2.5 text-[13px] font-medium tracking-wide text-[#F9F7F2] shadow-[0_8px_24px_rgba(43,5,4,0.25)] hover:shadow-[0_10px_28px_rgba(43,5,4,0.35)]"
          >
            <Plus size={18} strokeWidth={2} />
            Add Product
          </motion.button>
        </div>
      </div>

      {searchActive ? (
        <p className="rounded-xl border border-[#B58E5F]/30 bg-[#B58E5F]/10 px-4 py-2 text-sm text-[#2B0504]">
          Showing <strong>{filtered.length}</strong> result{filtered.length === 1 ? '' : 's'} for &quot;
          {search.trim()}&quot; — searching all products (category filter paused).
        </p>
      ) : null}

      <DataTable tableClassName="min-w-[900px]">
            <thead>
              <tr className="bg-[#F9F7F2] text-[12px] font-medium uppercase tracking-wide text-[#888]">
                <th className="w-10 px-3 py-3.5 pl-5">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-[#D4C5B0] accent-[#B58E5F]"
                    checked={pageSlice.length > 0 && pageSlice.every((p) => selected.has(p.id))}
                    onChange={toggleSelectAllPage}
                    aria-label="Select all on this page"
                  />
                </th>
                <th className="px-3 py-3.5">Image</th>
                <th className="min-w-[200px] px-3 py-3.5">Product Name</th>
                <th className="px-3 py-3.5">Category</th>
                <th className="px-3 py-3.5">Price</th>
                <th className="px-3 py-3.5">Stock</th>
                <th className="px-3 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!db ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-sm text-[#888]">
                    Firebase is not configured.
                  </td>
                </tr>
              ) : pageSlice.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-sm text-[#888]">
                    {searchActive ? (
                      <>
                        No products found for &quot;{search.trim()}&quot;.{' '}
                        <button
                          type="button"
                          className="font-medium text-[#B58E5F] underline"
                          onClick={() => setSearchQuery('')}
                        >
                          Clear search
                        </button>
                      </>
                    ) : (
                      'No products match your filters. Try All categories / All statuses.'
                    )}
                  </td>
                </tr>
              ) : (
                pageSlice.map((p) => {
                  const { price, onSale, salePrice } = saleDisplay(p)
                  const displaySale = onSale && salePrice != null ? salePrice : onSale ? price * 0.85 : null
                  const stock = stockNum(p)
                  const isDraft = String(p.status || 'active').toLowerCase() === 'draft'
                  const activeToggle = !isDraft
                  const low = stock !== null && stock > 0 && stock < 10
                  const out = stock !== null && stock <= 0

                  return (
                    <tr key={p.id} className="border-b border-[#F4F1EC] hover:bg-[#FAFAF8]">
                      <td className="px-3 py-4 pl-5 align-middle">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-[#D4C5B0] accent-[#B58E5F]"
                          checked={selected.has(p.id)}
                          onChange={() => toggleSelect(p.id)}
                          aria-label={`Select ${productName(p)}`}
                        />
                      </td>
                      <td className="px-3 py-4 align-middle">
                        <img
                          src={productDisplayImage(p) || PLACEHOLDER_IMG}
                          alt=""
                          className="h-14 w-14 rounded-[10px] border border-[#F0EBE3] object-cover bg-[#F4F1EC]"
                          onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src = PLACEHOLDER_IMG
                          }}
                        />
                      </td>
                      <td className="max-w-[240px] px-3 py-4 align-middle">
                        <p className="truncate text-sm font-semibold text-[#1A1A1A]">{productName(p)}</p>
                        <p className="truncate text-[11px] text-[#999]">{skuFor(p)}</p>
                        {p.isBestSeller ? (
                          <span className="mt-1 inline-block rounded-full bg-[#B58E5F]/15 px-2 py-0.5 text-[10px] font-medium text-[#8A6B3F]">
                            Best seller
                          </span>
                        ) : null}
                      </td>
                      <td className="px-3 py-4 align-middle">
                        <span className="inline-block rounded-full border border-[#B58E5F] px-3 py-0.5 text-[11px] capitalize text-[#B58E5F]">
                          {p.category || '—'}
                        </span>
                      </td>
                      <td className="px-3 py-4 align-middle">
                        {onSale && displaySale != null ? (
                          <div>
                            <p className="text-sm font-bold text-[#2B0504]">
                              Rs. {Math.round(displaySale).toLocaleString('en-PK')}
                            </p>
                            <p className="text-xs text-[#999] line-through">
                              Rs. {Math.round(price).toLocaleString('en-PK')}
                            </p>
                          </div>
                        ) : (
                          <p className="text-sm font-bold text-[#2B0504]">
                            Rs. {Math.round(price).toLocaleString('en-PK')}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-4 align-middle text-sm">
                        {stock === null ? (
                          <span className="text-[#888]">—</span>
                        ) : out ? (
                          <span className="font-medium text-red-600">Out of stock</span>
                        ) : low ? (
                          <span className="flex items-center gap-1 font-medium text-amber-600">
                            <AlertTriangle size={14} aria-hidden />
                            {stock} left
                          </span>
                        ) : (
                          <span className="text-emerald-700">{stock} in stock</span>
                        )}
                      </td>
                      <td className="px-3 py-4 align-middle">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={activeToggle}
                          onClick={() => setActiveStatus(p, !activeToggle)}
                          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                            activeToggle ? 'bg-[#B58E5F]' : 'bg-[#CCC]'
                          }`}
                        >
                          <span
                            className={`pointer-events-none absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ease-out ${
                              activeToggle ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </td>
                      <td className="px-5 py-4 align-middle text-right">
                        <div className="flex flex-wrap justify-end gap-2">
                          {p.isBestSeller ? (
                            <button
                              type="button"
                              onClick={() => removeFromBestSellers(p)}
                              className="rounded-full border border-[#E8E0D8] px-2.5 py-1 text-[10px] font-medium text-[#666] hover:border-[#B58E5F] hover:text-[#B58E5F]"
                              title="Remove from homepage best sellers"
                            >
                              Unmark best seller
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => navigate(`/admin/products/edit/${p.id}`)}
                            className="grid h-8 w-8 place-items-center rounded-full border border-[#E8E0D8] text-[#666] hover:border-[#B58E5F] hover:text-[#B58E5F]"
                            aria-label="Edit product"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(p)}
                            className="grid h-8 w-8 place-items-center rounded-full border border-[#E8E0D8] text-[#666] hover:border-red-400 hover:text-red-600"
                            aria-label="Delete product"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
      </DataTable>

      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <p className="text-sm text-[#666]">
          Showing {showFrom}-{showTo} of {filtered.length} products
        </p>
        <div className="flex flex-wrap items-center justify-center gap-1">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-lg border border-[#E8E0D8] px-3 py-1.5 text-sm disabled:opacity-40"
          >
            Previous
          </button>
          {pageButtons.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setPage(n)}
              className={`min-w-[2.25rem] rounded-lg px-2 py-1.5 text-sm ${
                n === safePage ? 'bg-[#2B0504] text-[#F9F7F2]' : 'border border-transparent text-[#666] hover:bg-[#F4F1EC]'
              }`}
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-lg border border-[#E8E0D8] px-3 py-1.5 text-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      <AnimatePresence>
        {selected.size > 0 ? (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-0 left-0 right-0 z-[130] flex flex-col gap-3 border-t border-[#E8E0D8] bg-white p-4 shadow-[0_-8px_32px_rgba(0,0,0,0.08)] md:left-[260px] md:flex-row md:items-center md:justify-between md:px-8"
          >
            <p className="text-sm font-medium text-[#2B0504]">
              {selected.size} item{selected.size === 1 ? '' : 's'} selected
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setBulkDelete(true)}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Delete Selected
              </button>
              <button
                type="button"
                onClick={exportCsv}
                className="rounded-xl border border-[#2B0504] px-4 py-2 text-sm font-medium text-[#2B0504] hover:bg-[#F4F1EC]"
              >
                Export
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget) || bulkDelete}
        title={
          bulkDelete
            ? `Delete ${selected.size} selected product${selected.size === 1 ? '' : 's'}?`
            : deleteTarget
              ? `Delete “${productName(deleteTarget)}”?`
              : ''
        }
        onCancel={() => {
          if (!deleteLoading) {
            setDeleteTarget(null)
            setBulkDelete(false)
          }
        }}
        onConfirm={onConfirmDelete}
        loading={deleteLoading}
      />
    </div>
  )
}

export default Products
