import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'

// The input is synchronous. Only settled text enters browser history. A null
// draft follows the URL, including hydration, Back and shared search links.
export function useArchiveSearch () {
  const router = useRouter()
  const [draft, setDraft] = useState(null)
  const composing = useRef(false)
  const pending = useRef(null)
  const timer = useRef(null)
  const fromUrl = typeof router.query.q === 'string' ? router.query.q : ''

  useEffect(() => {
    const cancel = (_url, { shallow } = {}) => {
      if (shallow) return
      clearTimeout(timer.current)
      pending.current = null
    }
    router.events.on('routeChangeStart', cancel)
    return () => {
      cancel()
      router.events.off('routeChangeStart', cancel)
    }
  }, [router.events])

  const flush = useCallback(async () => {
    clearTimeout(timer.current)
    const entry = pending.current
    if (!entry) return
    if (entry.request) return entry.request
    const query = { ...router.query }
    if (entry.value) query.q = entry.value
    else delete query.q
    entry.request = router.replace({ pathname: router.pathname, query }, undefined, { shallow: true, scroll: false })
    try {
      const applied = await entry.request
      if (applied && entry === pending.current) {
        pending.current = null
        setDraft(null)
      }
    } catch {
      // Leave the typed text in place if a shallow update was interrupted.
      entry.request = null
    }
  }, [router])

  const change = value => {
    setDraft(value)
    clearTimeout(timer.current)
    pending.current = { value }
    if (!composing.current) timer.current = setTimeout(flush, 220)
  }

  // A quick click should still return to the filtered list after closing.
  const onNavigate = useCallback((event, href) => {
    if (!pending.current) return
    event.preventDefault()
    flush().then(() => router.push(href)).catch(() => {})
  }, [flush, router])

  return {
    value: draft ?? fromUrl,
    onNavigate,
    clear: () => change(''),
    input: {
      onChange: event => change(event.target.value),
      onCompositionStart: () => { composing.current = true; clearTimeout(timer.current) },
      onCompositionEnd: event => { composing.current = false; change(event.currentTarget.value) },
      onKeyDown: event => { if (!composing.current && event.key === 'Enter') flush() }
    }
  }
}
