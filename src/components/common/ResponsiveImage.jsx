import { useMemo, useState } from 'react'
import { SITE_URL } from '../../config/brand'

const widths = [320, 480, 768, 1024, 1440]
const fallbackImage =
  'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=900&auto=format&fit=crop'

const buildUnsplashUrl = (src, width) => {
  try {
    const base = typeof window !== 'undefined' ? window.location.origin : SITE_URL
    const url = new URL(src, base)
    if (!url.hostname.includes('unsplash.com')) return src
    url.searchParams.set('w', String(width))
    url.searchParams.set('auto', 'format')
    url.searchParams.set('fit', 'crop')
    return url.toString()
  } catch {
    return src
  }
}

/** Wide srcSet + sizing only helps Unsplash; same-origin `/uploads/` should use a single src for faster decode and fewer bogus variants. */
const useUnsplashSrcSet = (src) => {
  if (!src || src.startsWith('data:')) return false
  try {
    const base = typeof window !== 'undefined' ? window.location.origin : SITE_URL
    const url = new URL(src, base)
    return url.hostname.includes('unsplash.com')
  } catch {
    return false
  }
}

const ResponsiveImage = ({ src, alt, className, sizes = '100vw', loading = 'lazy' }) => {
  const [loaded, setLoaded] = useState(false)
  const displaySrc = src || fallbackImage
  const withSrcSet = useUnsplashSrcSet(displaySrc)

  const srcSet = useMemo(
    () =>
      withSrcSet
        ? widths.map((width) => `${buildUnsplashUrl(displaySrc, width)} ${width}w`).join(', ')
        : undefined,
    [displaySrc, withSrcSet],
  )

  const imgSrc = withSrcSet ? buildUnsplashUrl(displaySrc, 1024) : displaySrc

  return (
    <div className={`relative overflow-hidden ${className || ''}`}>
      <div
        className={`absolute inset-0 bg-[#ede3d6] transition-opacity duration-400 ${loaded ? 'opacity-0' : 'opacity-100'}`}
        aria-hidden="true"
      />
      <img
        src={imgSrc}
        srcSet={srcSet}
        sizes={withSrcSet ? sizes : undefined}
        alt={alt}
        loading={loading}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={(event) => {
          event.currentTarget.onerror = null
          event.currentTarget.src = fallbackImage
          event.currentTarget.removeAttribute('srcset')
          event.currentTarget.removeAttribute('sizes')
          setLoaded(true)
        }}
        className="h-full w-full object-cover"
      />
    </div>
  )
}

export default ResponsiveImage
