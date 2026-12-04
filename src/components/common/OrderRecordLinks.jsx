import { FiExternalLink } from 'react-icons/fi'
import { getAdminOrderDeepLink, getFirestoreOrderConsoleUrl } from '../../utils/orderRecordLinks'

/**
 * Links to this order in Firebase Console + admin panel (staff).
 * @param {string} docId — Firestore document id under `orders`
 */
const OrderRecordLinks = ({ docId, className = '' }) => {
  const id = String(docId || '').trim()
  const consoleUrl = getFirestoreOrderConsoleUrl(id)
  const adminUrl = getAdminOrderDeepLink(id)
  if (!id) return null

  return (
    <section
      className={`rounded-xl border border-[#E8E0D8] bg-[#FAFAF8] px-4 py-3 text-left text-sm ${className}`.trim()}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#888]">Record &amp; tools</p>
      <p className="mt-2 break-all font-mono text-xs text-[#2B0504]">{id}</p>
      <p className="mt-1 text-[11px] leading-snug text-[#888]">
        Firestore document ID — save for support. Admin / Console links need the right Google account.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {consoleUrl ? (
          <a
            href={consoleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#c9a574] bg-white px-3 py-2 text-xs font-semibold text-[#2B0504] transition hover:bg-[#F9F7F2]"
          >
            Firebase Console
            <FiExternalLink className="shrink-0" aria-hidden />
          </a>
        ) : null}
        {adminUrl ? (
          <a
            href={adminUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#2B0504] bg-[#2B0504] px-3 py-2 text-xs font-semibold text-[#F9F7F2] transition hover:opacity-95"
          >
            Admin panel
            <FiExternalLink className="shrink-0" aria-hidden />
          </a>
        ) : null}
      </div>
    </section>
  )
}

export default OrderRecordLinks
