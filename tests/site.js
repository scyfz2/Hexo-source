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
  const footer = html.match(/<footer\b[^>]*id="footer"[^>]*>[\s\S]*?<\/footer>/)?.[0] || ''
  assert.doesNotMatch(footer, /<a\b[^>]*href="[^"]*\/sitemap\.xml"/i, name)
  assert(!/rm\.(copyPageUrl|rightMenuCommentText)|class="[^"]*reward|\/img\/(wechatpay|alipay)\.png/.test(html), name)
  assert(html.includes('src="/js/fan-search.js?v=') && ids.has('search-button'), name)
  assert(html.includes('href="/css/fan.css?v='), name)
  const commentLoader = html.match(/<script defer src="\/js\/fan-comments\.js\?v=[^"]+" data-server="https:\/\/comment\.fan99\.online"/g)
  assert.equal(commentLoader?.length, 1, name)
  assert.equal((html.match(/data-change-avatar/g) || []).length, ids.has('waline-wrap') ? 1 : 0, name)
  assert(/data-avatars="\/js\/fan-avatars\.js\?v=[a-f0-9]{12}" data-version="[a-f0-9]{12}"/.test(html), name)
  assert.doesNotMatch(html, /waline-blog-fan99\.vercel\.app|window\.walineFn|newestCommentInit|@waline\/client@/, name)
  // Check the real lazy-loaded source as well as the placeholder.
  for (const [img] of html.matchAll(/<img\b[^>]*>/gi)) {
    for (const [, src] of img.matchAll(/\s(?:src|data-lazy-src)=\s*["']([^"']+)["']/gi)) {
      if (!src.startsWith('data:')) assert.equal(new URL(decode(src), base).origin, home.origin, name + ' → ' + src)
    }
  }
  assert(!/\/(?:rss|atom)\.xml|application\/(?:rss|atom)\+xml|class="fan-feed"/i.test(html), name)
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
  assert(ids.has('waline-wrap') && html.includes('class="waline-comment-count"'), name)
  const cover = html.match(/id="post-top-bg" src="([^"]+)"/)
  assert(cover && cover[1].startsWith('/img/'), name + ' needs a local cover')
  assert(ids.has('post-share-url') && ids.has('fan-qr'), name)
  assert(html.includes(`data-copy="${base.href}"`), name)
  const buttons = html.match(/<div class="fan-share"[^>]*>([\s\S]*?)<\/div>/)[1]
  const providers = Array.from(buttons.matchAll(/href="([^"]+)"/g), m => new URL(decode(m[1])))
  assert.equal(providers.length, 4, name)
  for (const { searchParams } of providers) {
    assert.equal(searchParams.get('url') || searchParams.get('u'), base.href, name)
    if (searchParams.has('pic')) {
      assert.equal(searchParams.get('pic'), new URL(decode(cover[1]), home).href, name)
    }
  }
}

for (const [page, control] of [['merit', 'fp-strike'], ['fortune', 'fp-save']]) {
  const { html, ids } = routes.get(page + '/')
  assert(ids.has('fan-play') && ids.has(control), page)
  assert(html.includes('href="/css/fan-play.css?v='), page)
  const start = html.indexOf('<script data-pjax id="fan-play-init">')
  assert(start > html.indexOf('id="fan-play"') && start < html.indexOf('src="/js/utils.js"'), page)
  assert.match(html, /\/js\/fan-play\.js\?v=[a-f0-9]{12}/)
  assert.match(html, /\/js\/fan-signs\.js\?v=[a-f0-9]{12}/)
  assert(read('index.html').includes('href="/' + page + '/"'), page)
}
assert(!read('index.html').includes('/css/fan-play.css'))
assert(read('index.html').includes('src="/js/fan-melon.js"'))
assert(routes.get('merit/').ids.has('mallet') && routes.get('merit/').ids.has('fish'))
assert.equal((read('fortune/index.html').match(/aria-label="选[^"]+的签"/g) || []).length, 3)
const fortune = routes.get('fortune/')
for (const id of ['fp-view', 'fp-art', 'fp-art-title', 'fp-zoom', 'fp-close']) assert(fortune.ids.has(id), id)
assert.match(fortune.html, /<button[^>]*id="fp-view"[^>]*aria-controls="fp-art"[^>]*hidden/)
assert.match(fortune.html, /<dialog id="fp-art" aria-labelledby="fp-art-title">/)
assert(!fortune.html.includes('/img/play/arcana/'))
for (const file of ['fan-play.js', 'fan-signs.js']) assert(fs.existsSync(path.join(root, 'js', file)), file)
for (const art of ['lake', 'stars', 'cyber-back', 'neon-city']) assert(read('img/play/' + art + '.svg').includes('<svg'), art)
const daily = read('dailyPhoto/index.html')
assert.match(daily, /class="album-content-img" href="\/img\/daily\//)
assert.match(daily, /class="author-content [^"]*album single" style="background: url\(\/img\/daily\//)
assert.match(read('index.html'), /<img class="g-status"[^>]*\s(?:data-lazy-src|src)=\s*"\/img\/avatar-status\.gif"/)
const album = read('cyberpunk2077/index.html')
const artKeys = new Set(Array.from(album.matchAll(/\/img\/play\/arcana\/([a-f0-9]{24})\.webp/g), m => m[1]))
assert.equal(artKeys.size, 24)
assert(!album.includes('imgdb.cn'))
assert(!/(?:src=[" ]*|url\()\/img\/play\/arcana\/[a-f0-9]{24}\.webp/.test(album))
assert.equal((album.match(/data-fancybox="arcana"/g) || []).length, artKeys.size)
for (const key of artKeys) {
  const data = fs.readFileSync(path.join(root, 'img/play/arcana', key + '.webp'))
  assert.equal(data.toString('ascii', 8, 12), 'WEBP', key)
  const thumb = '/img/play/arcana/thumb/' + key + '.webp'
  assert(album.includes('href="/img/play/arcana/' + key + '.webp"'), key)
  assert(album.includes('data-lazy-src="' + thumb + '"'), key)
  assert(fs.statSync(path.join(root, thumb)).size < data.length, key)
}
const signKeys = Array.from(read('js/fan-signs.js').matchAll(/'([a-f0-9]{24})'/g), m => m[1])
assert.equal(signKeys.length, 22)
assert.equal(new Set(signKeys).size, signKeys.length)
for (const key of signKeys) assert(artKeys.has(key), key)
for (const name of ['comments/', 'album/', 'dailyPhoto/', 'cyberpunk2077/']) {
  assert(routes.get(name).ids.has('waline-wrap'), name)
}
const comments = read('js/fan-comments.js')
assert(comments.includes("['/comments/', '/']"))
const client = comments.match(/const client = '\/(vendor\/waline\/[^']+\/)'/)[1]
for (const file of ['waline.css', 'waline.js', 'LICENSE.txt']) assert(read(client + file).length > 0, file)
const waline = read(client + 'waline.js')
assert(waline.includes('fanPortraits.avatarFor(e.comment,wh.value)'))
assert(waline.includes('fanPortraits.avatarFor(K(l))'))
assert(waline.includes('export async function openAvatar('))
assert(waline.includes('import("/js/fan-avatar-editor.js?v='))
for (const file of ['fan-avatars', 'fan-avatar-editor']) assert(read('js/' + file + '.js').length > 0)
assert(waline.includes('fanPortraits.commentText(v.comment,n.edit,l.value.token)'))
assert(waline.includes('fanPortraits.editText(n.edit)'))
assert(read('js/fan-avatar-editor.js').includes('data-next'))
// Load the self-contained browser module without changing the site's CommonJS mode.
async function checkPortraits() {
  const src = Buffer.from(read('js/fan-avatars.js')).toString('base64')
  const avatars = await import('data:text/javascript;base64,' + src)
  const { pokemon, avatarFor, editText, commentText } = avatars
  assert.equal(new Set(pokemon.map(item => item.id)).size, 16)
  const body = '你好\n\n> 引用'
  const original = avatarFor({ nick: '匿名' })
  const widget = { closest: () => null }
  for (const item of pokemon) {
    const png = fs.readFileSync(path.join(root, item.src))
    assert.equal(png.toString('ascii', 1, 4), 'PNG', item.id)
    assert.equal(png.readUInt32BE(16), png.readUInt32BE(20), item.id)
    avatars.saveChoice(widget, item)
    const guest = { nick: '匿名', orig: commentText(body) }
    assert.equal(avatarFor(guest), item.src)
    assert.equal(avatarFor({ nick: guest.nick }), original)
    assert.equal(editText(guest), body)
    assert.equal(commentText(body, guest, 'admin'), guest.orig)
    assert.equal(commentText(body, null, 'member'), body)
    assert.equal(avatarFor({ ...guest, type: 'administrator' }), '/img/avatar.jpg')
    assert.equal(avatarFor({ type: 'guest', avatar: new URL(item.src, home).href }), item.src)
  }
  assert.equal(avatarFor({ nick: '匿名', orig: '<!--fan-avatar-v1:999-->\n\n' + body }), original)
}
checkPortraits().catch(error => { console.error(error.message); process.exitCode = 1 })
const emoji = comments.match(/emoji: \['\/(vendor\/waline\/[^']+)'\]/)[1]
const preset = JSON.parse(read(emoji + '/info.json'))
for (const key of preset.items) assert(fs.existsSync(path.join(root, emoji, preset.prefix + key + '.' + preset.type)), key)
assert(read('robots.txt').includes('Sitemap: ' + new URL('sitemap.xml', home).href))
const entries = (file, pattern) => new Set(Array.from(read(file).matchAll(pattern), m => route(new URL(decode(m[1])))))
for (const file of ['rss.xml', 'atom.xml']) assert(!fs.existsSync(path.join(root, file)), file)
assert.deepEqual(entries('sitemap.xml', /<loc>([^<]+)<\/loc>/g), indexed)
const index = JSON.parse(read('search.json'))
const results = new Set(index.map(item => route(new URL(item.path, home))))
for (const name of results) assert(indexed.has(name), name)
for (const name of [...articles, 'comments/', 'about/', 'merit/', 'fortune/']) assert(results.has(name), name)
for (const [slug, terms] of [['merit', ['木鱼', '敲木鱼']], ['fortune', ['每日一签', '塔罗抽签']], ['album', ['图库']]]) {
  const page = index.find(item => item.path === '/' + slug + '/')
  for (const term of terms) assert(page.labels.some(label => label.includes(term)), term)
}
// The search generator already sorts posts by publication date, newest first.
const newest = [...results].filter(name => articles.has(name))
for (const name of articles) {
  const html = routes.get(name).html.split('class="card-widget card-recent-post">')[1]
  assert(html, name)
  const recent = Array.from(html.matchAll(/<a class="thumbnail" href="([^"]+)"/g), m => route(new URL(m[1], home)))
  assert.deepEqual(recent, newest.filter(post => post !== name).slice(0, 5), name)
}
console.log(`Checked ${routes.size} pages, ${anchors} anchors, ${articles.size} articles and ${results.size} search results.`)
