import { memo, useState } from 'react'
import Image from 'next/image'
import { notionImageProps, photoSizes } from '@/lib/notion/image-loader'

// A Notion cover can be missing or expired. Keep its place in the collection.
function Photo ({ src, title, priority = false, variant = 'card', index = 0, onLoad, onError, retryKey = 0 }) {
  const [result, setResult] = useState(null)
  const current = result?.src === src && result?.retryKey === retryKey ? result : null

  if (!src || current?.failed) {
    return (
      <span className="photo-placeholder" role="img" aria-label={title}>
        <span className="photo-placeholder-number">{String(index + 1).padStart(2, '0')}</span>
        <span>{current?.failed ? '图片暂时无法加载' : title}</span>
      </span>
    )
  }

  const notion = notionImageProps(src, variant)
  // The browser can finish a server-rendered image before React attaches
  // event listeners. Reconcile both early successes and failures on mount.
  const checkInitialLoad = image => {
    if (!image?.complete || current) return
    const failed = !image.naturalWidth
    setResult({ src, retryKey, failed })
    if (failed) onError?.()
    else onLoad?.()
  }
  const common = {
    loading: priority ? 'eager' : 'lazy',
    fetchPriority: priority ? 'high' : undefined,
    draggable: false,
    onLoad: event => { setResult({ src, retryKey, failed: false }); onLoad?.(event) },
    onError: event => { setResult({ src, retryKey, failed: true }); onError?.(event) }
  }

  return (
    <>
      {!current && <span className="photo-loading" aria-hidden="true" />}
      {notion
        // Notion already resizes these images. Let React emit a single preload.
        // eslint-disable-next-line @next/next/no-img-element
        ? <img key={`${src}:${retryKey}`} ref={checkInitialLoad} className="notion-photo" alt={title} decoding="async" {...common} {...notion} />
        : <Image key={`${src}:${retryKey}`} src={src} alt={title} fill sizes={photoSizes[variant]} {...common} />}
    </>
  )
}

export default memo(Photo)
