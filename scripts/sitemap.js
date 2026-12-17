'use strict'

const { url } = hexo.config
const home = new URL(url.replace(/\/?$/, '/'))
const declaration = '<?xml version="1.0" encoding="UTF-8"?>'
const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }
const xml = text => String(text)
  .replace(/[^\t\n\r\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, '')
  .replace(/[&<>"']/g, char => entities[char])

function absolute(path) {
  // Keep directory URLs consistent with the canonical links.
  const route = path.replace(/^\/+/, '').replace(/(^|\/)index\.html$/, '$1')
  return new URL('./' + route, home).href
}

function visible(page) {
  return page.published !== false && !page.hidden && !page.noindex && !(page.date > Date.now())
}

hexo.extend.generator.register('robots', () => ({
  path: 'robots.txt',
  data: `User-agent: *\nAllow: /\n\nSitemap: ${absolute('sitemap.xml')}\n`
}))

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
