import { useEffect } from 'react'

const ensureMetaDescription = () => {
  let el = document.querySelector('meta[name="description"]')
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('name', 'description')
    document.head.appendChild(el)
  }
  return el
}

export const usePageSeo = (title, description) => {
  useEffect(() => {
    if (title) document.title = title
    if (description) {
      ensureMetaDescription().setAttribute('content', description)
    }
  }, [title, description])
}
