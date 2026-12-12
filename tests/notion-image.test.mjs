import test from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import notionImage from '../pages/api/notion-image.js'

const request = { method: 'GET', query: { src: 'https://app.notion.com/image/cover?table=block', width: '480' } }
const maxBytes = 20 * 1024 * 1024

class ResponseRecorder extends EventEmitter {
  headers = new Headers()
  setHeader (name, value) { this.headers.set(name, value) }
  status (code) { this.code = code; return this }
  send (data) { this.data = data; this.end() }
  end () { this.writableEnded = true }
  json (body) { this.send(body) }
}

async function run (t, fetch, req = request) {
  const res = new ResponseRecorder()
  t.mock.method(globalThis, 'fetch', fetch)
  await notionImage(req, res)
  assert.equal(res.listenerCount('close'), 0)
  if (res.code !== 200) assert.equal(res.headers.get('cache-control'), 'no-store')
  return res
}

test('proxy rejects invalid widths, origins and methods before requesting any photo', async t => {
  for (const query of [{ ...request.query, width: '0' }, { ...request.query, src: 'https://example.com/cover' }]) {
    const res = await run(t, assert.fail, { ...request, query })
    assert.equal(res.code, 400)
  }
  const res = await run(t, assert.fail, { ...request, method: 'POST' })
  assert.equal(res.code, 405)
})

test('proxy follows a public CDN redirect and caches complete images with the requested width', async t => {
  let calls = 0
  const res = await run(t, async (url, options) => {
    assert.equal(options.redirect, 'manual')
    if (!calls++) {
      assert.equal(url.searchParams.get('width'), '480')
      assert.equal(url.searchParams.get('table'), 'block')
      return Response.redirect('https://img.notionusercontent.com/picture.jpg')
    }
    assert.equal(url.hostname, 'img.notionusercontent.com')
    return new Response('image', { headers: { 'content-type': 'image/jpeg', 'content-length': '5' } })
  })
  assert.equal(calls, 2)
  assert.equal(res.code, 200)
  assert.equal(res.data.toString(), 'image')
  assert.equal(res.headers.get('content-type'), 'image/jpeg')
  assert.match(res.headers.get('cache-control'), /s-maxage=86400/)
})

test('proxy accepts chunked or decoded images without assuming the encoded length', async t => {
  for (const headers of [{}, { 'content-encoding': 'gzip', 'content-length': '2' }]) {
    const res = await run(t, async () => new Response('decoded', { headers: { ...headers, 'content-type': 'image/png' } }))
    assert.equal(res.code, 200)
    assert.equal(res.data.toString(), 'decoded')
  }
})

test('proxy rejects a known oversize image before reading it', async t => {
  let cancelled = false
  const response = {
    ok: true, status: 200,
    headers: new Headers({ 'content-type': 'image/jpeg', 'content-length': String(maxBytes + 1) }),
    body: { cancel () { cancelled = true } }
  }
  const res = await run(t, async () => response)
  assert.equal(cancelled, true)
  assert.equal(res.code, 502)
  assert.equal(res.data, undefined)
})

test('proxy enforces the byte limit on chunked transfers and cancels the body', async t => {
  let cancelled = false
  const chunk = new Uint8Array(1024 * 1024)
  const body = new ReadableStream({
    pull (controller) { controller.enqueue(chunk) },
    cancel () { cancelled = true }
  })
  const res = await run(t, async () => new Response(body, { headers: { 'content-type': 'image/png' } }))
  assert.equal(res.code, 502)
  assert.equal(cancelled, true)
})

test('proxy keeps timeouts, missing photos, truncated bodies and unexpected responses out of cache', async t => {
  const examples = [
    [504, () => { throw new DOMException('timeout', 'TimeoutError') }],
    [404, () => new Response(null, { status: 404 })],
    [502, () => Response.redirect('https://example.com/cover')],
    [502, () => new Response('not an image')],
    [502, () => new Response('short', { headers: { 'content-type': 'image/jpeg', 'content-length': '100' } })]
  ]
  for (const [expected, fetch] of examples) {
    const res = await run(t, fetch)
    assert.equal(res.code, expected)
    assert.equal(res.data, undefined)
  }
})

test('closing the response cancels the upstream transfer without writing an error to a closed socket', async t => {
  const res = new ResponseRecorder()
  let signal
  t.mock.method(globalThis, 'fetch', (_url, options) => {
    signal = options.signal
    return new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason)))
  })
  const pending = notionImage(request, res)
  res.emit('close')
  await pending
  assert.equal(signal.aborted, true)
  assert.equal(res.code, undefined)
  assert.equal(res.listenerCount('close'), 0)
})
