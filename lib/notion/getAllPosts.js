import { config as BLOG } from '@/lib/server/config'

import { idToUuid, getBlockValue } from 'notion-utils'
import dayjs from '@/lib/dayjs'
import { AsyncCache } from '@/lib/server/async-cache'
import { withBuildSnapshot } from '@/lib/server/build-snapshot'
import { toPostSummary } from '@/lib/content/models'
import api from '@/lib/server/notion-api'
import getAllPageIds from './getAllPageIds'
import getPageProperties from './getPageProperties'
import filterPublishedPosts from './filterPublishedPosts'

const postsCache = new AsyncCache({ maxEntries: 1, ttl: Number(process.env.NOTION_CACHE_TTL_MS || 60_000) })

/** @param {{ includePages?: boolean }} options */
export async function getAllPosts ({ includePages = false } = {}) {
  const data = await postsCache.get('posts', () => withBuildSnapshot('posts', loadAllPosts))
  return getPublishedPosts(data, includePages).map(toPostSummary)
}

async function loadAllPosts () {
  const id = idToUuid(process.env.NOTION_PAGE_ID)

  // Surface a failed collection query instead of publishing an empty gallery.
  const response = await api.getPage(id, { throwOnCollectionErrors: true })

  const collection = getBlockValue(Object.values(response.collection)[0])
  const block = response.block
  const schema = collection?.schema

  const rawMetadata = getBlockValue(block[id])

  // Check Type
  if (
    rawMetadata?.type !== 'collection_view_page' &&
    rawMetadata?.type !== 'collection_view'
  ) {
    throw new Error('The configured Notion page is not a database')
  }

  // Construct Data
  const collectionId = Object.keys(response.collection)[0]
  const pageIds = getAllPageIds({
    collectionQuery: response.collection_query,
    collectionId,
    block: response.block,
  })
  const data = []
  for (let i = 0; i < pageIds.length; i++) {
    const id = pageIds[i]
    const properties = getPageProperties(id, response.block, schema)

    // Add fullwidth to properties
    const blockValue = getBlockValue(response.block[id])
    properties.fullWidth = blockValue?.format?.page_full_width ?? false
    // Convert date (with timezone) to unix milliseconds timestamp
    properties.date = (
      properties.date?.start_date
        ? dayjs.tz(properties.date.start_date, BLOG.timezone)
        : dayjs(blockValue?.created_time)
    ).valueOf()

    data.push(properties)
  }

  return data
}

function getPublishedPosts (data, includePages) {
  const buildTime = process.env.NOTION_BUILD_CACHE_DIR && process.env.NOTION_BUILD_AT
  const posts = filterPublishedPosts({ posts: data, includePages, now: buildTime ? Number(buildTime) : Date.now() })

  // Sort by date
  if (BLOG.sortByDate) {
    posts.sort((a, b) => b.date - a.date)
  }
  return posts
}
