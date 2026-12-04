import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '../../firebase/config'
import DataTable from '../../components/admin/DataTable'

const toMillis = (t) => {
  if (!t) return 0
  if (typeof t === 'number') return t
  if (typeof t === 'object' && typeof t.seconds === 'number') return t.seconds * 1000
  if (typeof t.toMillis === 'function') return t.toMillis()
  return 0
}

const formatDateTime = (t) => {
  const ms = toMillis(t) || (typeof t === 'number' ? t : 0)
  if (!ms) return '—'
  return new Date(ms).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const countLines = (cart) => (Array.isArray(cart) ? cart.length : 0)

const countItems = (cart) =>
  Array.isArray(cart) ? cart.reduce((n, it) => n + (Number(it.qty) || 0), 0) : 0

const SavedCarts = () => {
  const [rows, setRows] = useState([])
  const [drawer, setDrawer] = useState(null)

  useEffect(() => {
    if (!db) return undefined
    return onSnapshot(
      collection(db, 'userCarts'),
      (snap) => {
        const list = snap.docs.map((d) => ({
          docId: d.id,
          ...d.data(),
        }))
        list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
        setRows(list)
      },
      () => setRows([]),
    )
  }, [])

  const drawerWishlist = useMemo(
    () => (drawer && Array.isArray(drawer.wishlist) ? drawer.wishlist : []),
    [drawer],
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-[22px] text-[#2B0504]">Saved carts</h1>
        <p className="mt-2 max-w-[720px] text-sm text-[#666]">
          Signed-in shoppers sync cart & wishlist to Firestore (<code className="rounded bg-[#F9F7F2] px-1 font-mono text-[11px]">userCarts</code>
          ). Guests are not listed until they create an account and sync. Use this to see what people almost bought.
        </p>
      </div>

      <DataTable tableClassName="min-w-[900px]">
        <thead>
          <tr className="bg-[#F9F7F2] text-[12px] font-medium uppercase tracking-wide text-[#888]">
            <th className="px-4 py-3.5 pl-5">User ID</th>
            <th className="px-4 py-3.5">Account email</th>
            <th className="px-4 py-3.5">Cart lines</th>
            <th className="px-4 py-3.5">Units</th>
            <th className="px-4 py-3.5">Wishlist</th>
            <th className="px-4 py-3.5">Last updated</th>
            <th className="px-5 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {!db ? (
            <tr>
              <td colSpan={7} className="px-5 py-12 text-center text-sm text-[#888]">
                Firebase is not configured.
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-5 py-12 text-center text-sm text-[#888]">
                No synced carts yet. Cart data appears when logged-in customers add items (after first cloud sync).
              </td>
            </tr>
          ) : (
            rows.map((r) => (
              <tr key={r.docId} className="border-b border-[#F4F1EC] hover:bg-[#FAFAF8]">
                <td className="px-4 py-4 pl-5 align-middle font-mono text-[11px] text-[#2B0504]">{r.docId}</td>
                <td className="max-w-[220px] truncate px-4 py-4 align-middle text-sm text-[#666]">
                  {r.accountEmail || '—'}
                </td>
                <td className="px-4 py-4 align-middle text-sm font-medium text-[#2B0504]">{countLines(r.cart)}</td>
                <td className="px-4 py-4 align-middle text-sm text-[#666]">{countItems(r.cart)}</td>
                <td className="px-4 py-4 align-middle text-sm text-[#666]">{countLines(r.wishlist)}</td>
                <td className="px-4 py-4 align-middle text-sm text-[#888]">{formatDateTime(r.updatedAt)}</td>
                <td className="px-5 py-4 align-middle text-right">
                  <button
                    type="button"
                    onClick={() => setDrawer(r)}
                    className="rounded-full border border-[#E8E0D8] px-3 py-1.5 text-xs font-semibold text-[#2B0504] hover:border-[#B58E5F] hover:text-[#B58E5F]"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </DataTable>

      <AnimatePresence>
        {drawer ? (
          <div key={drawer.docId} className="fixed inset-0 z-[180] md:left-[260px]">
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40"
              aria-label="Close"
              onClick={() => setDrawer(null)}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="absolute bottom-0 right-0 top-0 z-[1] flex w-full max-w-[480px] flex-col bg-white shadow-[-8px_0_40px_rgba(0,0,0,0.12)]"
            >
              <header className="flex shrink-0 items-center justify-between border-b border-[#F0EBE3] px-5 py-4">
                <h2 className="font-[family-name:var(--font-display)] text-lg text-[#2B0504]">Synced bag</h2>
                <button
                  type="button"
                  onClick={() => setDrawer(null)}
                  className="rounded-lg p-2 text-[#666] hover:bg-[#F4F1EC]"
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </header>

              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
                <p className="font-mono text-[11px] text-[#888]">UID: {drawer.docId}</p>
                {drawer.accountEmail ? (
                  <p className="mt-1 text-sm text-[#2B0504]">
                    <span className="text-[#888]">Email: </span>
                    {drawer.accountEmail}
                  </p>
                ) : null}
                {drawer.accountDisplayName ? (
                  <p className="mt-1 text-sm text-[#2B0504]">
                    <span className="text-[#888]">Name: </span>
                    {drawer.accountDisplayName}
                  </p>
                ) : null}
                <p className="mt-2 text-xs text-[#888]">Updated {formatDateTime(drawer.updatedAt)}</p>

                <h3 className="mt-8 text-xs font-semibold uppercase tracking-wide text-[#888]">Cart</h3>
                {!Array.isArray(drawer.cart) || drawer.cart.length === 0 ? (
                  <p className="mt-2 text-sm text-[#888]">Empty</p>
                ) : (
                  <ul className="mt-3 space-y-3">
                    {drawer.cart.map((it, idx) => (
                      <li key={it.cartLineId || idx} className="rounded-xl border border-[#F0EBE3] px-3 py-3 text-sm">
                        <p className="font-medium text-[#2B0504]">{it.title || it.name || 'Product'}</p>
                        <p className="text-xs text-[#666]">Qty {Number(it.qty) || 1}</p>
                        {(it.selectedShade || it.selectedSize || it.selectedBundle) && (
                          <p className="mt-1 text-[11px] text-[#888]">
                            {[it.selectedShade, it.selectedSize, it.selectedBundle].filter(Boolean).join(' · ')}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}

                <h3 className="mt-8 text-xs font-semibold uppercase tracking-wide text-[#888]">Wishlist</h3>
                {drawerWishlist.length === 0 ? (
                  <p className="mt-2 text-sm text-[#888]">Empty</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {drawerWishlist.map((it, idx) => (
                      <li key={it.id || idx} className="text-sm text-[#2B0504]">
                        {it.title || it.name || it.id}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export default SavedCarts
