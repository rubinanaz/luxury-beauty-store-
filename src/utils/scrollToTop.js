/** Jump to top immediately (route changes — no smooth scroll). */
export function scrollToTopInstant() {
  if (typeof window === 'undefined') return
  window.scrollTo(0, 0)
  document.documentElement.scrollTop = 0
  document.body.scrollTop = 0
}
