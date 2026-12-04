/** Human-readable payment method for storefront + admin (persisted `paymentMethod` id). */
export function paymentMethodLabel(key) {
  const k = String(key || 'test').toLowerCase()
  if (k === 'test') return 'Test payment'
  if (k === 'jazzcash') return 'JazzCash'
  if (k === 'easypaisa') return 'EasyPaisa'
  if (k === 'cod') return 'Cash on Delivery'
  return k ? k : 'Test payment'
}
