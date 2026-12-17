'use strict'

const { url, title, description, author, language } = hexo.config
const home = new URL(url.replace(/\/?$/, '/'))
const stripHTML = hexo.extend.helper.get('strip_html')
const declaration = '<?xml version="1.0" encoding="UTF-8"?>'
const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }
const xml = text => String(text)
  .replace(/[^\t\n\r\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, '')
  .replace(/[&<>"']/g, char => entities[char])

function absolute(path) {
  // Both feeds and the sitemap use the directory form of Hexo's canonical URLs.
  const route = path.replace(/^\/+/, '').replace(/(^|\/)index\.html$/, '$1')
  return new URL('./' + route, home).href
}

function summary(post) {
  // Prefer the article's prose over generated headings, tables of contents and code.
  const paragraphs = post.content.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi)
  const source = post.description || post.excerpt || paragraphs?.join(' ') || post.content
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', emsp: ' ', ensp: ' ' }
  const text = stripHTML(source.replace(/<br\s*\/?>/gi, ' '))
    .replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (match, key) => {
      if (!key.startsWith('#')) return named[key] || match
      const code = Number(key.slice(1).replace(/^x/i, '0x'))
      return code <= 0x10ffff ? String.fromCodePoint(code) : match
    })
    .replace(/\s+/g, ' ').trim()
  const chars = Array.from(text || post.title)
  return chars.length > 160 ? chars.slice(0, 160).join('') + '…' : chars.join('')
}

const rssURL = absolute('rss.xml')
const atomURL = absolute('atom.xml')
hexo.extend.injector.register('head_end',
  `<link rel="alternate" type="application/rss+xml" title="${xml(title)} RSS" href="${xml(rssURL)}">` +
  `<link rel="alternate" type="application/atom+xml" title="${xml(title)} Atom" href="${xml(atomURL)}">`)

function visible(page) {
  return page.published !== false && !page.hidden && !page.noindex && !(page.date > Date.now())
}

hexo.extend.generator.register('subscriptions', locals => {
  const entries = locals.posts.sort('-date').toArray()
    .filter(post => visible(post) && post.feed !== false)
    .map(post => ({
      link: xml(absolute(post.path)),
      title: xml(post.title),
      summary: xml(summary(post)),
      published: post.date.toDate(),
      updated: new Date(Math.max(+post.date, +post.updated || 0))
    }))
  const latest = entries.length ? new Date(Math.max(...entries.map(entry => +entry.updated))) : new Date()
  const rss = `${declaration}
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(title)}</title>
    <link>${xml(home)}</link>
    <description>${xml(description || title)}</description>
    <language>${xml(language)}</language>
    <lastBuildDate>${latest.toUTCString()}</lastBuildDate>
    <atom:link href="${xml(rssURL)}" rel="self" type="application/rss+xml"/>
${entries.map(entry => `    <item>
      <title>${entry.title}</title>
      <link>${entry.link}</link>
      <guid isPermaLink="true">${entry.link}</guid>
      <pubDate>${entry.published.toUTCString()}</pubDate>
      <description>${entry.summary}</description>
    </item>`).join('\n')}
  </channel>
</rss>
`
  const atom = `${declaration}
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${xml(language)}">
  <title>${xml(title)}</title>
  <id>${xml(home)}</id>
  <author><name>${xml(author || title)}</name></author>
  <updated>${latest.toISOString()}</updated>
  <link rel="self" href="${xml(atomURL)}" type="application/atom+xml"/>
  <link rel="alternate" href="${xml(home)}"/>
${entries.map(entry => `  <entry>
    <title>${entry.title}</title>
    <id>${entry.link}</id>
    <link rel="alternate" href="${entry.link}"/>
    <published>${entry.published.toISOString()}</published>
    <updated>${entry.updated.toISOString()}</updated>
    <summary>${entry.summary}</summary>
  </entry>`).join('\n')}
</feed>
`
  return [
    { path: 'rss.xml', data: rss },
    { path: 'atom.xml', data: atom },
    { path: 'robots.txt', data: `User-agent: *\nAllow: /\n\nSitemap: ${absolute('sitemap.xml')}\n` }
  ]
})

// Wait until all generators have registered their routes, including archive pagination.
hexo.extend.filter.register('after_generate', () => {
  const excluded = new Set(['404.html', '404/index.html'])
  for (const type of ['pages', 'posts']) {
    hexo.locals.get(type).forEach(page => {
      if (!visible(page) || page.sitemap === false) excluded.add(hexo.route.format(page.path))
    })
  }
  const links = hexo.route.list()
    .filter(path => path.endsWith('.html') && !excluded.has(path))
    .map(absolute).sort()
  hexo.route.set('sitemap.xml', `${declaration}
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${links.map(link => `  <url><loc>${xml(link)}</loc></url>`).join('\n')}
</urlset>
`)
})
