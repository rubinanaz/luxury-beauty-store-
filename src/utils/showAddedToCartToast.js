const TOAST_ID = 'mv-added-cart-toast'

/** Top-right gold toast (~2s). Call once per user click (not inside store). */
export function showAddedToCartToast() {
  document.getElementById(TOAST_ID)?.remove()
  const el = document.createElement('div')
  el.id = TOAST_ID
  el.setAttribute('role', 'status')
  el.textContent = 'Added to cart! 🛒'
  Object.assign(el.style, {
    position: 'fixed',
    top: '20px',
    right: '20px',
    zIndex: '99999',
    padding: '12px 18px',
    borderRadius: '12px',
    backgroundColor: '#B58E5F',
    color: '#F9F7F2',
    fontSize: '14px',
    fontFamily: 'system-ui, sans-serif',
    boxShadow: '0 8px 24px rgba(43,5,4,0.18)',
  })
  document.body.appendChild(el)
  window.setTimeout(() => el.remove(), 2000)
}
