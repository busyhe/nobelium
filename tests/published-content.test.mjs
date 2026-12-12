import test from 'node:test'
import assert from 'node:assert/strict'
import filterPublishedPosts from '../lib/notion/filterPublishedPosts.js'
import getPageProperties from '../lib/notion/getPageProperties.js'
import { getDetailProps } from '../lib/content/models.js'
import server from '../lib/server/config.js'

test('the shared publication cutoff uses the first type and status, including scheduled pages', () => {
  const post = { title: 'Published', slug: 'story', status: ['Published'], date: 100, type: ['Post', 'Page'] }
  const page = { ...post, slug: 'about', type: ['Page', 'Post'] }
  const future = { ...post, slug: 'future', date: 101 }
  const posts = [post, page, future, null, { ...post, slug: '' }, { ...post, title: '' },
    { ...post, date: null }, { ...post, type: ['Other', 'Post'] }, { ...post, status: ['Draft', 'Published'] }]
  assert.deepEqual(filterPublishedPosts({ posts, now: 100 }), [post])
  assert.deepEqual(filterPublishedPosts({ posts, now: 100, includePages: true }), [post, page])
  assert.deepEqual(filterPublishedPosts({ posts, now: 101 }), [post, future])
  assert.deepEqual(getDetailProps(post, { block: {} }, []).photos, [])
  assert.deepEqual(getDetailProps(page, { block: {} }, []).blockMap, { block: {} })
})

test('index extraction is synchronous, skips people and ignores unrelated fields', () => {
  const schema = {
    title: { type: 'title', name: 'title' },
    t: { type: 'multi_select', name: 'tags' },
    s: { type: 'status', name: 'status' },
    a: { type: 'person', name: 'author' },
    p: { type: 'text', name: 'notes' }
  }
  const properties = { title: [['旅行']], t: [['海,山']], s: [['Published']], a: [['user']], p: [['internal']] }
  const result = getPageProperties('one', { one: { value: { id: 'one', properties } } }, schema)
  assert.deepEqual(result, { id: 'one', title: '旅行', tags: ['海', '山'], status: ['Published'] })
})

test('client configuration only contains permitted public values from the active providers', () => {
  const source = {
    title: 'Photos', notionAccessToken: 'private', notionPageId: 'private',
    email: 'private', extra: 'private', seo: { keywords: ['photo'], extra: 'private' },
    analytics: { provider: 'ga', gaConfig: { measurementId: 'public', token: 'private' }, ackeeConfig: { tracker: 'private' } },
    comment: { provider: 'gitalk', gitalkConfig: { clientID: 'public', proxy: '/comments', clientSecret: 'private' } }
  }
  const result = server.buildClientConfig(source)
  assert.deepEqual(result, {
    title: 'Photos', seo: { keywords: ['photo'] },
    analytics: { provider: 'ga', gaConfig: { measurementId: 'public' } },
    comment: { provider: 'gitalk', gitalkConfig: { clientID: 'public', proxy: '/comments' } }
  })
  assert.equal(source.comment.gitalkConfig.clientSecret, 'private')
  assert.deepEqual(server.buildClientConfig({ ...source, comment: { ...source.comment, provider: '' } }).comment, { provider: '' })
  assert.equal(Object.hasOwn(server.clientConfig, 'notionPageId'), false)
})
