'use strict'

// Check the rendered output so changes to theme partials cannot silently break
// the site's integrations. Run with npm test. No network calls or user data.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '../public')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const home = new URL(read('index.html').match(/<link rel="canonical" href="([^"]+)"/)[1])
const decode = text => text.replaceAll('&amp;', '&')
const route = url => decodeURIComponent(url.pathname).slice(1).replace(/(^|\/)index\.html$/, '$1')
const routes = new Map()

function collect(folder) {
  for (const file of fs.readdirSync(path.join(root, folder), { withFileTypes: true })) {
    const name = folder + file.name
    if (file.isDirectory()) collect(name + '/')
    else if (name.endsWith('.html')) {
      const html = read(name)
      const ids = new Set(Array.from(html.matchAll(/\sid="([^"]+)"/g), m => m[1]))
      routes.set(name.replace(/(^|\/)index\.html$/, '$1'), { html, ids })
    }
  }
}
collect('')

const articles = new Set()
const indexed = new Set()
let anchors = 0
for (const [name, { html, ids }] of routes) {
  const base = new URL(name, home)
  assert(!/rm\.(copyPageUrl|rightMenuCommentText)|class="[^"]*reward|\/img\/(wechatpay|alipay)\.png/.test(html), name)
  assert(html.includes('src="/js/fan-search.js"') && ids.has('search-button'), name)
  assert(html.includes('type="application/rss+xml"'), name)
  assert(html.includes(`<meta property="og:url" content="${base.href}">`), name)
  if (name !== '404.html' && !html.includes('name="robots" content="noindex"')) indexed.add(name)
  for (const [, value] of html.matchAll(/\s(?:href|src|data-lazy-src|data-qr|data-copy)=\s*"([^"]+)"/g)) {
    if (/^(?:javascript|mailto|data|tel):/i.test(value)) continue
    const url = new URL(decode(value), base)
    if (url.origin !== home.origin) continue
    const dest = route(url)
    const context = `${name} → ${value}`
    assert(routes.has(dest) || fs.existsSync(path.join(root, dest)), context)
    if (url.hash && routes.has(dest)) {
      anchors++
      assert(routes.get(dest).ids.has(decodeURIComponent(url.hash.slice(1))), context)
    }
  }
  if (!ids.has('post-meta')) continue
  articles.add(name)
  assert(ids.has('post-share-url') && ids.has('fan-qr'), name)
  assert(html.includes(`data-copy="${base.href}"`), name)
  const buttons = html.match(/<div class="fan-share"[^>]*>([\s\S]*?)<\/div>/)[1]
  const providers = Array.from(buttons.matchAll(/href="([^"]+)"/g), m => new URL(decode(m[1])))
  assert.equal(providers.length, 4, name)
  for (const { searchParams } of providers) {
    assert.equal(searchParams.get('url') || searchParams.get('u'), base.href, name)
    const cover = html.match(/id="post-top-bg" src="([^"]+)"/)
    if (cover && searchParams.has('pic')) {
      assert.equal(searchParams.get('pic'), new URL(decode(cover[1]), home).href, name)
    }
  }
}

assert(read('comments/index.html').includes("path: '/',"))
assert(read('robots.txt').includes('Sitemap: ' + new URL('sitemap.xml', home).href))
const entries = (file, pattern) => new Set(Array.from(read(file).matchAll(pattern), m => route(new URL(decode(m[1])))))
assert.deepEqual(entries('rss.xml', /<guid isPermaLink="true">([^<]+)<\/guid>/g), articles)
assert.deepEqual(entries('atom.xml', /<entry>\s*<title>[^<]*<\/title>\s*<id>([^<]+)<\/id>/g), articles)
assert.deepEqual(entries('sitemap.xml', /<loc>([^<]+)<\/loc>/g), indexed)
const results = new Set(JSON.parse(read('search.json')).map(item => route(new URL(item.path, home))))
for (const name of results) assert(indexed.has(name), name)
for (const name of [...articles, 'comments/', 'about/']) assert(results.has(name), name)
console.log(`Checked ${routes.size} pages, ${anchors} anchors, ${articles.size} articles and ${results.size} search results.`)
