// abjelosevic.com: static files, plus /_p/* for Pocket Analytics. The
// visit counter's script and its hits go through this domain (so ad blockers
// leave them alone), and the visitor's place and network come from Cloudflare.
// Pocket Analytics keeps the IP address and network; nothing is read from or
// stored in the browser, and GPC / Do Not Track are passed on and honoured.
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    if (url.pathname === '/_p/script.js') return script(env)
    if (url.pathname === '/_p/event') return event(request, env)
    robot(request, url, env, ctx)
    return env.ASSETS.fetch(request)
  },
}

// Robots (search engines, AI assistants, link previews and scripts)
// never run the counter's script. Pocket Analytics is told
// which page each one read: the page and the robot's name, nothing else.
// People's browsers are left out here, and Analytics checks again.
// Kept in step with Pocket Analytics' robot names (internal/ua/robots.go): anything named there is sent.
const ROBOT = /bot|crawl|spider|slurp|GPT|OAI-|Claude|anthropic|Perplexity|Mistral|cohere|Diffbot|NovaAct|Omgili|img2dataset|Firecrawl|Gemini-Deep-Research|Google-|GoogleOther|GoogleAgent|Storebot-Google|facebookexternalhit|Facebot|facebookcatalog|meta-external|WhatsApp|Preview|Iframely|Embedly|opengraph|MetaInspector|vkShare|Pinterest\/0\.|Mastodon|Pleroma|Akkoma|Misskey|Bluesky|Cardyb|Yeti\/|Sogou|Qwantify|ia_archiver|Screaming Frog|SEOkicks|serpapi|SISTRIX|seobility|Seekport|SERanking|Pingdom|Better Uptime|BetterStack|PTST|GTmetrix|StatusCake|Site24x7|Datadog|NewRelic|Checkly|HetrixTools|Freshping|Feedly|FreshRSS|Miniflux|NetNewsWire|Feedbin|Inoreader|NewsBlur|curl\/|wget\/|python|aiohttp|httpx|Go-http|java\/|okhttp|axios|node-fetch|undici|httpclient|libwww|Scrapy|Ruby\/|PHP\/|Faraday|Guzzle|Postman|insomnia|uptime|monitor|lighthouse|pagespeed|headless|phantom|puppeteer|playwright|selenium|cypress|feed|rss/i
const ASSET = /\.(css|m?js|map|png|jpe?g|gif|svg|webp|avif|ico|woff2?|ttf|otf|mp4|webm|mp3|wasm|webmanifest)$/i

function robot(request, url, env, ctx) {
  const ua = request.headers.get('User-Agent') || ''
  if (request.method !== 'GET' || !env.PA_KEY || ASSET.test(url.pathname) || !(ua === '' || ROBOT.test(ua))) return
  ctx.waitUntil(
    fetch(env.PA_URL + '/api/robot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Pocket-Proxy-Key': env.PA_KEY },
      body: JSON.stringify({ d: 'abjelosevic.com', u: url.origin + url.pathname, ua }),
    }).catch(() => {}),
  )
}

async function script(env) {
  const headers = { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }
  try {
    const r = await fetch(env.PA_URL + '/js/script.js', { cf: { cacheTtl: 3600, cacheEverything: true } })
    if (r.ok) return new Response(r.body, { headers })
  } catch {}
  // the counter is away: the page works the same, nothing is counted
  return new Response('/* Pocket Analytics is not reachable */', { headers: { ...headers, 'Cache-Control': 'public, max-age=300' } })
}

async function event(request, env) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204 })
  if (request.method !== 'POST') return new Response('POST only', { status: 405 })
  const body = await request.text()
  if (body.length > 8192) return new Response('too large', { status: 413 })
  const h = request.headers
  const cf = request.cf || {}
  try {
    await fetch(env.PA_URL + '/api/event', {
      method: 'POST', body,
      headers: {
        'Content-Type': 'text/plain', 'User-Agent': h.get('User-Agent') || '', 'Accept-Language': h.get('Accept-Language') || '',
        'X-Pocket-Proxy-Key': env.PA_KEY || '', 'X-Pocket-Client-IP': h.get('CF-Connecting-IP') || '',
        'X-Pocket-Country': cf.country || '', 'X-Pocket-Region': cf.region || '', 'X-Pocket-City': cf.city || '',
        'X-Pocket-Postal': cf.postalCode || '', 'X-Pocket-Lat': cf.latitude || '', 'X-Pocket-Lon': cf.longitude || '',
        'X-Pocket-ASN': String(cf.asn || ''), 'X-Pocket-Org': cf.asOrganization || '', 'X-Pocket-Timezone': cf.timezone || '',
        'X-Pocket-Continent': cf.continent || '', 'X-Pocket-Metro': cf.metroCode || '', 'X-Pocket-Colo': cf.colo || '',
        'X-Pocket-HTTP': cf.httpProtocol || '', 'X-Pocket-TLS': cf.tlsVersion || '', 'X-Pocket-RTT': String(cf.clientTcpRtt || ''),
        'DNT': h.get('DNT') || '', 'Sec-GPC': h.get('Sec-GPC') || '',
      },
    })
  } catch {}
  return new Response('ok', { status: 202, headers: { 'Cache-Control': 'no-store' } })
}
