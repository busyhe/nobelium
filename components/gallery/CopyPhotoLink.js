import { useEffect, useRef, useState } from 'react'
import { photoUrl } from '@/lib/urls'

export default function CopyPhotoLink ({ index }) {
  const [feedback, setFeedback] = useState(null)
  const fallback = useRef(null)

  useEffect(() => {
    if (feedback?.link) fallback.current?.select()
    if (!feedback?.copied) return
    const timer = setTimeout(() => setFeedback(null), 1800)
    return () => clearTimeout(timer)
  }, [feedback])

  async function copy () {
    const link = photoUrl(window.location.href, index)
    try {
      await navigator.clipboard.writeText(link)
      setFeedback({ index, copied: true })
    } catch {
      setFeedback({ index, link })
    }
  }

  const current = feedback?.index === index ? feedback : null
  return (
    <>
      <button type="button" className="viewer-copy text-link" aria-label="复制当前照片链接" onClick={copy}>
        <span aria-live="polite">{current?.copied ? 'Copied ✓' : 'Copy link'}</span>
      </button>
      {current?.link && <input ref={fallback} readOnly aria-label="手动复制照片链接" className="viewer-copy-url" value={current.link} onFocus={event => event.target.select()} onBlur={() => setFeedback(null)} />}
    </>
  )
}
