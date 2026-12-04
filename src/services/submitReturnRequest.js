import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { CONTACT_EMAIL } from '../config/contactInfo'
import { db, isFirebaseConfigured } from '../firebase/config'

const REQUEST_TYPES = new Set(['return', 'refund', 'exchange', 'damaged', 'other'])

/**
 * Persists a return/refund inquiry to `returnRequests` when Firestore rules allow.
 * Falls back to mailto if the project is not configured or the write fails.
 */
export async function submitReturnRequest({
  name,
  email,
  phone,
  orderId,
  reason,
  requestType,
  userId = null,
}) {
  const trimmed = {
    name: name.trim(),
    email: email.trim(),
    phone: (phone || '').trim().slice(0, 39),
    orderId: orderId.trim(),
    reason: reason.trim(),
    requestType: REQUEST_TYPES.has(String(requestType || '').toLowerCase())
      ? String(requestType).toLowerCase()
      : 'return',
  }

  const payload = {
    name: trimmed.name,
    email: trimmed.email,
    orderId: trimmed.orderId,
    reason: trimmed.reason,
    requestType: trimmed.requestType,
    createdAt: serverTimestamp(),
    source: 'return-refund-page',
    status: 'open',
  }
  if (trimmed.phone) {
    payload.phone = trimmed.phone
  }
  if (userId) {
    payload.userId = userId
  }

  if (db && isFirebaseConfigured) {
    try {
      await addDoc(collection(db, 'returnRequests'), payload)
      return { channel: 'firestore' }
    } catch (err) {
      console.warn('[return-request] Firestore write failed, using mailto fallback', err)
    }
  }

  openReturnMailto(trimmed, userId)
  return { channel: 'mailto' }
}

function openReturnMailto({ name, email, phone, orderId, reason, requestType }, userId) {
  const subj = `Luxury Beauty — ${requestType} request (Order ${orderId})`
  const lines = [
    'Return / refund request (website form fallback)',
    '',
    `Name: ${name}`,
    `Email: ${email}`,
    phone ? `Phone: ${phone}` : null,
    `Order ID: ${orderId}`,
    `Type: ${requestType}`,
    userId ? `Account UID: ${userId}` : null,
    '',
    'Details:',
    reason,
  ].filter(Boolean)
  const body = lines.join('\n')
  const url = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`
  window.location.assign(url)
}
