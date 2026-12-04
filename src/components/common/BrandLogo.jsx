import { Link } from 'react-router-dom'
import {
  LOGO_ASPECT_RATIO,
  LOGO_INTRINSIC_HEIGHT,
  LOGO_INTRINSIC_WIDTH,
  LOGO_URL,
  SITE_BRAND_NAME,
} from '../../config/brand'

/**
 * Equal width & height — logo asset is square; never use unequal w/h on the frame.
 * @type {Record<string, string>}
 */
const SIZE_FRAMES = {
  compact: 'h-8 w-8 min-h-8 min-w-8 sm:h-9 sm:w-9 sm:min-h-9 sm:min-w-9',
  default: 'h-9 w-9 min-h-9 min-w-9 sm:h-10 sm:w-10 sm:min-h-10 sm:min-w-10',
  nav: 'h-10 w-10 min-h-10 min-w-10 sm:h-11 sm:w-11 sm:min-h-11 sm:min-w-11 md:h-12 md:w-12 md:min-h-12 md:min-w-12',
  footer: 'h-11 w-11 min-h-11 min-w-11 sm:h-12 sm:w-12 sm:min-h-12 sm:min-w-12',
  hero: 'h-14 w-14 min-h-14 min-w-14 sm:h-16 sm:w-16 sm:min-h-16 sm:min-w-16',
}

/**
 * @param {'default' | 'onDark'} variant
 * @param {'compact' | 'default' | 'nav' | 'footer' | 'hero'} [size='default']
 * @param {boolean} [visualBoost=false] — use `size="nav"` instead
 */
const BrandLogo = ({
  variant = 'default',
  size = 'default',
  visualBoost = false,
  className = '',
  imgClassName = '',
  to = '/',
  asLink = true,
}) => {
  const frameSize = visualBoost ? 'nav' : size
  const frameClass = SIZE_FRAMES[frameSize] || SIZE_FRAMES.default

  const tone =
    variant === 'onDark'
      ? 'drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)]'
      : ''

  const lift =
    frameSize === 'nav' && variant === 'default'
      ? 'drop-shadow-[0_2px_10px_rgba(43,5,4,0.16)]'
      : ''

  const framed = (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-visible p-0.5 ${frameClass} ${className}`.trim()}
      style={{ aspectRatio: LOGO_ASPECT_RATIO }}
    >
      <img
        src={LOGO_URL}
        alt={SITE_BRAND_NAME}
        width={LOGO_INTRINSIC_WIDTH}
        height={LOGO_INTRINSIC_HEIGHT}
        className={`block size-full min-h-0 min-w-0 max-h-full max-w-full object-contain object-center ${tone} ${lift} ${imgClassName}`.trim()}
        style={{ aspectRatio: LOGO_ASPECT_RATIO }}
        decoding="async"
        fetchPriority={frameSize === 'nav' ? 'high' : undefined}
      />
    </span>
  )

  if (!asLink) {
    return framed
  }

  return (
    <Link
      to={to}
      className="inline-flex shrink-0 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B58E5F]"
    >
      {framed}
    </Link>
  )
}

export default BrandLogo
