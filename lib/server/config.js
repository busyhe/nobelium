const config = require('../../blog.config')

function pick (source, fields) {
  return Object.fromEntries(fields.filter(field => source?.[field] !== undefined).map(field => [field, source[field]]))
}

function providerConfig (settings, fields) {
  const provider = settings?.provider
  if (!Object.hasOwn(fields, provider)) return { provider: '' }
  const key = `${provider}Config`
  return { provider, [key]: pick(settings[key], fields[provider]) }
}

// Shared by server-rendered pages and /api/config. Keep unknown options and
// inactive providers server-side, including credentials added in the future.
function buildClientConfig (source) {
  return {
    ...pick(source, [
      'title', 'author', 'link', 'description', 'lang', 'timezone', 'appearance',
      'font', 'path', 'since', 'showAbout', 'ogImageGenerateURL', 'socialLink', 'profileLink'
    ]),
    seo: pick(source.seo, ['keywords', 'googleSiteVerification']),
    analytics: providerConfig(source.analytics, {
      ga: ['measurementId'],
      ackee: ['tracker', 'dataAckeeServer', 'domainId']
    }),
    comment: providerConfig(source.comment, {
      gitalk: ['repo', 'owner', 'admin', 'clientID', 'proxy', 'distractionFreeMode'],
      utterances: ['repo'],
      cusdis: ['appId', 'host', 'scriptSrc']
    })
  }
}

module.exports = { config, buildClientConfig, clientConfig: buildClientConfig(config) }
