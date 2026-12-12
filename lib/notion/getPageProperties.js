import { getTextContent, getDateValue, getBlockValue, defaultMapImageUrl } from 'notion-utils'

const INDEX_FIELDS = new Set(['title', 'slug', 'summary', 'date', 'tags', 'type', 'status'])

// Parse only fields used by the public index or the publication predicate.
// In particular a person property must never trigger a per-author network read.
export default function getPageProperties (id, block, schema) {
  const page = getBlockValue(block?.[id])
  const properties = { id }
  const cover = page?.format?.page_cover
  if (cover) properties.page_cover = defaultMapImageUrl(cover, page)

  for (const [key, raw] of Object.entries(page?.properties || {})) {
    const field = schema?.[key]
    if (!INDEX_FIELDS.has(field?.name) || field.type === 'person') continue
    if (field.type === 'date') {
      const date = getDateValue(raw)
      if (date?.start_date) properties[field.name] = { start_date: date.start_date }
      continue
    }
    const text = getTextContent(raw)
    if (['select', 'multi_select', 'status'].includes(field.type)) {
      if (text) properties[field.name] = text.split(',')
    } else properties[field.name] = text
  }
  return properties
}
