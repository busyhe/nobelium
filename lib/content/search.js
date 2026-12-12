export function buildSearchIndex (posts) {
  return posts.map(post => ({
    post,
    text: [post.title, post.summary, ...(post.tags || [])].filter(Boolean).join(' ').toLowerCase()
  }))
}

export function searchPosts (index, value) {
  const needle = value.trim().toLowerCase()
  return index.filter(entry => entry.text.includes(needle)).map(entry => entry.post)
}
