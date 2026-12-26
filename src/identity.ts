import type { Page } from './model'

const tracking =
  /^(?:utm_.+|fbclid|gclid|dclid|msclkid|twclid|gbraid|wbraid|mc_cid|mc_eid|_ga|_gl|igshid|igsh)$/i
const credential =
  /(^|[^a-z0-9])(access_token|id_token|refresh_token|auth|authorization|signature|sig|session(id)?|sid|ticket|secret|password|passwd|passcode|token|jwt|code|key|api_?key|x-amz-[^= &#]+|x-goog-[^= &#]+|oauth_[^= &#]+)\s*=/i
const signedPath =
  /\/(?:magic-?link|reset-?password|password\/reset|sign-?in|login|oauth2?|sso|auth\/callback)(?:[/?#]|$)/i
const chat = /^(?:chatgpt\.com|chat\.openai\.com)$/i
export const isChat = (host: string) => chat.test(host)

export function originFor(raw: string): string {
  const u = new URL(raw)
  // Chrome host match patterns cover all ports. The record key still includes the port.
  return u.protocol + '//' + u.hostname + '/*'
}

function scrub(params: URLSearchParams) {
  for (const name of [...params.keys()]) {
    if (tracking.test(name)) params.delete(name)
  }
  return params.toString()
}
function safeLocation(u: URL) {
  if (
    !/^https?:$/.test(u.protocol) ||
    u.username ||
    u.password ||
    u.hostname === 'chromewebstore.google.com' ||
    (u.hostname === 'chrome.google.com' && /^\/webstore(?:\/|$)/.test(u.pathname))
  )
    return false
  for (const name of u.searchParams.keys()) {
    if (
      !tracking.test(name) &&
      /(?:^auth(?:orization|key|code)?$|accesskey|api[-_]?key|token|signature|secret|password|credential|session(?:id)?|passcode|jwt|^sig$|^key$|^code$)/i.test(
        name,
      )
    )
      return false
  }
  let location = u.pathname + u.search + u.hash
  for (let i = 0; i < 3; i++) {
    if (
      credential.test(location) ||
      signedPath.test(location) ||
      /[?&#][^=&#]*(?:token|secret|api[-_]?key|signature|password|credential|sessionid)=/i.test(location)
    )
      return false
    if (!/%[a-f\d]{2}/i.test(location)) break
    try {
      location = decodeURIComponent(location)
    } catch {
      break
    }
  }
  return true
}

/** Only explicit adapters collapse distinct paths. No author-supplied canonical URLs. */
export function identify(raw: string, title = ''): Page | null {
  if (!raw || raw.length > 8192) return null
  try {
    const u = new URL(raw)
    if (!safeLocation(u)) return null
    u.search = scrub(u.searchParams)
    if (/^#!|^#.*[/?=&]/.test(u.hash)) {
      const [path, query] = u.hash.split(/\?(.*)/s)
      if (query) {
        const params = scrub(new URLSearchParams(query))
        u.hash = path + (params ? '?' + params : '')
      }
    } else u.hash = ''
    if (u.href.length > 8192) return null
    let key = u.href
    const listing =
      /^(?:www\.|m\.)?sahibinden\.com$/.test(u.hostname) &&
      /^\/ilan\/[^/]+-(\d{6,14})\/detay\/?$/i.exec(u.pathname)
    if (listing) key = u.origin + '/ilan/' + listing[1] + '/detay'
    if (chat.test(u.hostname)) {
      const conversation = /^(?:\/g\/[\w-]+(?:\/project)?)?\/c\/([\w-]+)\/?$/.exec(u.pathname)
      if (conversation) key = u.origin + '/c/' + conversation[1]
      else if (!/^\/share\/[\w-]+\/?$/.test(u.pathname)) return null
    }
    return { key, url: u.href, host: u.hostname, title: title.trim().slice(0, 300).trimEnd() || u.hostname }
  } catch {
    return null
  }
}
