// The same sizes and candidates drive both markup and adjacent-slide prefetch.
export const photoSizes = {
  card: '(max-width: 680px) 44vw, (max-width: 1000px) 30vw, 24vw',
  grid: '(max-width: 679px) 20vw, (max-aspect-ratio: 1.35) 10vw, 7vw',
  full: '(max-width: 679px) 100vw, 60vw',
  thumb: '(max-width: 679px) and (orientation: landscape) 12.5vw, (max-width: 679px) 10vw, 4.2vw',
  viewer: '(max-width: 679px) 100vw, 70vw',
  cover: '(max-width: 680px) 90vw, 85vw',
  large: '100vw'
}

const widths = {
  card: [192, 320, 480, 768, 1200],
  grid: [96, 160, 256, 384, 640],
  thumb: [48, 96, 160, 256, 384],
  large: [384, 640, 960, 1280, 1920, 2560, 3840]
}

export function notionImageProps (src, variant) {
  if (!/^https:\/\/app\.notion\.com\/(image|images|icons)\//.test(src)) return null
  const candidates = widths[variant] || widths.large
  const base = `/api/notion-image?src=${encodeURIComponent(src)}&width=`
  return {
    sizes: photoSizes[variant],
    srcSet: candidates.map(width => `${base}${width} ${width}w`).join(', '),
    src: base + Math.min(candidates.at(-1), 1920)
  }
}
