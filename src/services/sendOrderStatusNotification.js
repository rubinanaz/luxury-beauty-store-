import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { SITE_BRAND_NAME, SITE_URL } from '../config/brand'
import { CONTACT_EMAIL } from '../config/contactInfo'
import { db, isFirebaseConfigured } from '../firebase/config'

const STATUS_LABELS = {
  pending: 'Pending',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export function orderStatusLabel(status) {
  const key = String(status || 'pending').toLowerCase()
  return STATUS_LABELS[key] || key.charAt(0).toUpperCase() + key.slice(1)
}

function normalizePkPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '')
  if (!digits) return ''
  if (digits.startsWith('92')) return digits
  if (digits.startsWith('0')) return `92${digits.slice(1)}`
  if (digits.length === 10) return `92${digits}`
  return digits
}

function buildNotificationCopy(order, newStatus) {
  const name = String(order.customerName || 'Customer').trim() || 'Customer'
  const storeOrderId = String(order.orderId || order.id || '').trim()
  const label = orderStatusLabel(newStatus)
  const total = Number(order.total ?? order.subtotal ?? 0)
  const totalLine =
    total > 0
      ? `Order total: Rs. ${Math.round(total).toLocaleString('en-PK', { maximumFractionDigits: 0 })}\n`
      : ''

  const body = [
    `Hi ${name},`,
    '',
    `Your ${SITE_BRAND_NAME} order${storeOrderId ? ` (${storeOrderId})` : ''} status is now: ${label}.`,
    '',
    totalLine.trimEnd(),
    `Track your orders: ${SITE_URL}/my-orders`,
    '',
    `Questions? Reply to this email or contact us at ${CONTACT_EMAIL}.`,
    '',
    `— ${SITE_BRAND_NAME}`,
  ]
    .filter((line, i, arr) => !(line === '' && arr[i - 1] === ''))
    .join('\n')

  const subject = `${SITE_BRAND_NAME} — order update: ${label}${storeOrderId ? ` (${storeOrderId})` : ''}`

  return { subject, body, name, storeOrderId, label }
}

function gmailComposeToCustomer(email, subject, body) {
  const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  window.open(url, '_blank', 'noopener,noreferrer')
}

function openSmsToCustomer(phoneDigits, body) {
  const shortBody = body.length > 320 ? `${body.slice(0, 317)}…` : body
  const url = `sms:+${phoneDigits}?body=${encodeURIComponent(shortBody)}`
  window.open(url, '_blank', 'noopener,noreferrer')
}

/**
 * After admin updates order status: log to Firestore and open Gmail (email) or SMS (phone).
 * Without a backend, the admin still taps Send in Gmail / Messages — the draft is prefilled automatically.
 */
export async function sendOrderStatusNotification(order, newStatus, previousStatus) {
  const email = String(order.customerEmail || order.customerAuthEmail || '').trim()
  const phoneRaw = String(order.customerPhone || '').trim()
  const phoneDigits = normalizePkPhone(phoneRaw)
  const { subject, body, label } = buildNotificationCopy(order, newStatus)

  let channel = 'none'

  if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    gmailComposeToCustomer(email, subject, body)
    channel = 'email'
  } else if (phoneDigits.length >= 10) {
    openSmsToCustomer(phoneDigits, body)
    channel = 'sms'
  }

  if (db && isFirebaseConfigured) {
    try {
      await addDoc(collection(db, 'orderStatusNotifications'), {
        orderDocId: order.id || null,
        storeOrderId: order.orderId || null,
        customerEmail: email || null,
        customerPhone: phoneRaw || null,
        customerName: order.customerName || null,
        previousStatus: String(previousStatus || '').toLowerCase() || null,
        newStatus: String(newStatus || '').toLowerCase(),
        statusLabel: label,
        channel,
        subject,
        bodyPreview: body.slice(0, 500),
        createdAt: serverTimestamp(),
        source: 'admin-orders',
      })
    } catch (err) {
      console.warn('[order notification] Firestore log failed', err)
    }
  }

  return { channel, email, phone: phoneRaw }
}
