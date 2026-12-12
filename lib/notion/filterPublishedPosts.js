// Pages, feed and sitemap must agree even for multi-select or scheduled records.
export default function filterPublishedPosts ({ posts, includePages = false, now = Date.now() }) {
  return (posts || []).filter(post => {
    const type = post?.type?.[0]
    return (type === 'Post' || (includePages && type === 'Page')) &&
      post.title && post.slug && post.status?.[0] === 'Published' &&
      Number.isFinite(post.date) && post.date <= now
  })
}
