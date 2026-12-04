import { useLayoutEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { scrollToTopInstant } from '../../utils/scrollToTop'

/**
 * Renders the active route and scrolls to top on navigation.
 * (No exit/wait animations — they left cart/checkout pages blank after Buy Now.)
 */
const AnimatedOutlet = () => {
  const { pathname, search, key } = useLocation()

  useLayoutEffect(() => {
    scrollToTopInstant()
  }, [pathname, search, key])

  return <Outlet />
}

export default AnimatedOutlet
