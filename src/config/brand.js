/** Storefront brand — used for logo alt text and copyright where the wordmark was removed. */
export const SITE_BRAND_NAME = 'Luxury Beauty'

/** Primary dark maroon — buttons, active nav, wishlist heart fill. */
export const THEME_DARK = '#2b0504'

/** Tailwind classes for a filled wishlist heart (theme dark, not red). */
export const WISHLIST_HEART_ACTIVE_CLASS = 'fill-[#2b0504] text-[#2b0504]'

/** Tailwind classes for wishlist toggle buttons in active state. */
export const WISHLIST_BTN_ACTIVE_CLASS = 'border-[#2b0504] bg-[#f6ede6] text-[#2b0504]'

/** Live storefront URL (Firebase Hosting `rubinaluxurybeauty` site). */
export const SITE_URL = 'https://rubinaluxurybeauty.web.app'

/** Old hosting sites — redirect to SITE_URL if user lands on these. */
export const LEGACY_STORE_URLS = ['https://luxurybeauty.web.app', 'https://luxury-beauty-1b105.web.app']

/** Store link for admin / emails — same host as admin when live, else SITE_URL. */
export function getStorefrontUrl() {
  if (typeof window !== 'undefined') {
    const { origin, hostname } = window.location
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
      return origin
    }
  }
  return SITE_URL
}

/** Cache-busted when logo file changes (see `vite.config.js` → `__LOGO_VERSION__`). */
export const LOGO_URL = `/uploads/logo.png?v=${__LOGO_VERSION__}`

/** Rubina — admin login & sidebar default photo (`public/uploads/rubina-founder.png`). */
export const ADMIN_PROFILE_IMAGE = '/uploads/rubina-founder.png'

/** Native pixels of `public/uploads/logo.png` (1024×1024 square). Keeps layout ratio 1:1. */
export const LOGO_INTRINSIC_WIDTH = 1024
export const LOGO_INTRINSIC_HEIGHT = 1024
export const LOGO_ASPECT_RATIO = LOGO_INTRINSIC_WIDTH / LOGO_INTRINSIC_HEIGHT
