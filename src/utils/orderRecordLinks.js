import { SITE_URL } from '../config/brand'
import { firebaseProjectId } from '../firebase/config'

/** Firebase Console → Firestore → single `orders/{docId}` document (needs project access). */
export function getFirestoreOrderConsoleUrl(docId) {
  const pid = String(firebaseProjectId || '').trim()
  const id = String(docId || '').trim()
  if (!pid || !id) return ''
  const pathTail = ['orders', id].map((s) => encodeURIComponent(s)).join('~2F')
  return `https://console.firebase.google.com/project/${encodeURIComponent(pid)}/firestore/databases/-default-/data/~2F${pathTail}`
}

/** Store admin orders screen with this order pre-opened (requires admin login). */
export function getAdminOrderDeepLink(docId) {
  const id = String(docId || '').trim()
  if (!id) return ''
  const base = String(SITE_URL || '').replace(/\/$/, '')
  return `${base}/admin/orders?doc=${encodeURIComponent(id)}`
}
