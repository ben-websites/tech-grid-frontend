import { useEffect } from 'react'

function setMetaTag(attr, key, content) {
  if (!content || typeof document === 'undefined') return
  let el = document.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

export function usePageMeta({ title, description, image, productSchema = null }) {
  useEffect(() => {
    if (title) document.title = title
    if (description) {
      setMetaTag('name', 'description', description)
      setMetaTag('property', 'og:description', description)
    }
    if (title) setMetaTag('property', 'og:title', title)
    if (image) setMetaTag('property', 'og:image', image)

    let scriptEl = document.getElementById('tg-jsonld-product')
    if (productSchema) {
      if (!scriptEl) {
        scriptEl = document.createElement('script')
        scriptEl.id = 'tg-jsonld-product'
        scriptEl.type = 'application/ld+json'
        document.head.appendChild(scriptEl)
      }
      scriptEl.textContent = JSON.stringify(productSchema)
    } else if (scriptEl) {
      scriptEl.remove()
    }

    return () => {
      const existing = document.getElementById('tg-jsonld-product')
      if (existing && productSchema) existing.remove()
    }
  }, [title, description, image, productSchema])
}
