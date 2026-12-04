/** Shared concierge contact details (Contact page, mailto, WhatsApp). */
export const CONTACT_EMAIL = 'rubinanaz787@gmail.com'

/** Shown on site (spaces for readability; tel: uses E.164 below). */
export const CONTACT_PHONE_DISPLAY = '+92 3136241575'

/** E.164 for tel: / SMS / WhatsApp. */
export const CONTACT_PHONE_E164 = '+923136241575'

/**
 * tel: URI with E.164 (+92…) — use on every call link.
 * Required for Android/iPhone dialer and Windows Settings → TEL → Phone Link.
 */
export const CONTACT_TEL_URI = `tel:${CONTACT_PHONE_E164}`

/** Programmatic navigation — same OS dialog as clicking <a href="tel:…">. */
export function openPhoneDialer() {
  if (typeof window === 'undefined') return
  window.location.assign(CONTACT_TEL_URI)
}

const phoneDigits = CONTACT_PHONE_E164.replace(/\D/g, '')

const waPrefill = encodeURIComponent('Hi Luxury Beauty — I would love help with ')
export const CONTACT_WHATSAPP_URL = `https://wa.me/${phoneDigits}?text=${waPrefill}`

export const gmailComposeUrl = (to = CONTACT_EMAIL) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}`
