import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { scrollToTopInstant } from '../utils/scrollToTop'

const useScrollToTop = () => {
  const { pathname, search, hash, key } = useLocation()

  useLayoutEffect(() => {
    scrollToTopInstant()
  }, [pathname, search, hash, key])
}

export default useScrollToTop
