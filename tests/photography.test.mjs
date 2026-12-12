import assert from 'node:assert/strict'
import test from 'node:test'
import { toGalleryItem } from '../lib/content/models.js'
import { buildSearchIndex, searchPosts } from '../lib/content/search.js'
import { notionImageProps, photoSizes } from '../lib/notion/image-loader.js'
import { photoUrl } from '../lib/urls.js'

test('wall props preserve routes, categories and cover but drop unused detail fields', () => {
  const item = { id: 'a', slug: 'trip', title: 'Trip', tags: ['海'], page_cover: 'cover' }
  assert.deepEqual(toGalleryItem({ ...item, summary: 'text', date: 1, type: ['Post'], fullWidth: true }), item)
  assert.deepEqual(toGalleryItem({ id: 'b', slug: 'test', title: 'Test' }),
    { id: 'b', slug: 'test', title: 'Test', page_cover: null, tags: [] })
})

test('search keeps every matching item, preserves order and indexes titles, descriptions and tags', () => {
  const posts = Array.from({ length: 100 }, (_, i) => ({ title: `Trip ${i}`, tags: ['城市'], summary: i === 42 ? '厦门' : undefined }))
  const index = buildSearchIndex(posts)
  for (const text of [' TRIP ', '城市', '']) assert.deepEqual(searchPosts(index, text), posts)
  assert.deepEqual(searchPosts(index, '厦门'), [posts[42]])
  assert.deepEqual(searchPosts(index, 'no results'), [])
})

test('photo links use the visible slide, preserving encoded routes without stale query or hash', () => {
  const href = 'https://example.com/photos/trip%20to%20X?photo=2&q=term#old'
  assert.equal(photoUrl(href, 0), 'https://example.com/photos/trip%20to%20X?photo=1')
  assert.equal(photoUrl(href, 67), 'https://example.com/photos/trip%20to%20X?photo=68')
})

test('Notion candidates share same-origin URLs, use a bounded width ladder and preserve the nested URL', () => {
  const src = 'https://app.notion.com/image/https%3A%2F%2Fexample.com%2Fphoto.jpg?table=block&id=abc'
  for (const variant of Object.keys(photoSizes)) {
    const result = notionImageProps(src, variant)
    const list = result.srcSet.split(', ')
    assert.equal(result.sizes, photoSizes[variant])
    assert.ok(list.length <= (['card', 'grid', 'thumb'].includes(variant) ? 5 : 7))
    assert.ok(list.some(entry => entry.startsWith(result.src + ' ')))
    let previous = 0
    for (const entry of list) {
      const [path, descriptor] = entry.split(' ')
      const url = new URL(path, 'https://example.com')
      const width = Number(url.searchParams.get('width'))
      assert.equal(url.pathname, '/api/notion-image')
      assert.equal(url.searchParams.get('src'), src)
      assert.equal(descriptor, width + 'w')
      assert.ok(width > previous && width <= 3840)
      previous = width
    }
  }
  assert.equal(notionImageProps('https://images.unsplash.com/test', 'card'), null)
})
