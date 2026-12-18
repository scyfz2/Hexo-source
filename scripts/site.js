'use strict'

const qrcode = require('qrcode-generator')
const asset = require('../lib/asset')
const searchScript = asset('js/fan-search.js')
const strip = hexo.extend.helper.get('strip_html')
const escape = text => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const absolute = path => new URL(path, hexo.config.url).href
const route = page => page.path.replace(/(^|\/)index\.html$/, '$1')

// AnZhiYu merges arrays by index. Discard the unused sample project and QR codes.
hexo.extend.filter.register('before_generate', () => {
  const config = hexo.theme.config
  config.nav.menu = hexo.config.theme_config.nav.menu
  config.site_verification = []
  config.reward.QR_code = []
}, 5)

function plainText(html) {
  return strip(html
    .replace(/<td class="gutter">[\s\S]*?<\/td>/g, '')
    .replace(/<\/(?:p|li|td|h[1-6]|div)>|<br\s*\/?>/gi, ' '))
    .replace(/&(amp|lt|gt|quot|apos|nbsp|emsp|#39|#x2F);/gi, (_, key) =>
      ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'", '#x2f': '/' })[key.toLowerCase()] || ' ')
    .replace(/\s+/g, ' ').trim()
}

function searchLabels(page) {
  const labels = [page.categories, page.tags].flatMap(group => group?.map(item => item.name) || [])
  if (page.type === 'album') labels.push('图库')
  if (page.type === 'play' && Array.isArray(page.keywords)) labels.push(...page.keywords)
  return [...new Set(labels)]
}

hexo.extend.generator.register('site-search', locals => {
  const articles = locals.posts.sort('-date').toArray()
  const pages = locals.pages.toArray().filter(page => page.description || page.content)
  const data = [...articles, ...pages].filter(page =>
    page.title && !page.noindex && !page.hidden && page.published !== false &&
    page.search !== false && !(page.date > Date.now())
  ).map(page => ({
    title: page.title.trim(),
    path: new URL(absolute(route(page))).pathname,
    labels: searchLabels(page),
    text: plainText(page.type === 'play' ? page.description : page.content || page.description || '')
  }))
  return { path: 'search.json', data: JSON.stringify(data) }
})

// Encode the canonical address once per article. Navigation and comment hashes
// must never affect the URL shared by a reader.
hexo.extend.generator.register('share-qr', locals => locals.posts.toArray().map(post => {
  const qr = qrcode(0, 'M')
  qr.addData(absolute(route(post)))
  qr.make()
  return { path: route(post) + 'share.svg', data: qr.createSvgTag(5, 20) }
}))

function shareTools(post) {
  const url = absolute(route(post))
  const title = post.title.trim()
  const pic = post.cover ? absolute(post.cover) : ''
  const link = (name, endpoint, args) =>
    `<a target="_blank" rel="noopener noreferrer" href="${escape(endpoint + '?' + new URLSearchParams(args))}">${name}</a>`
  return `<div class="fan-share" aria-label="分享文章" role="group">
    <button id="post-share-url" type="button" data-copy="${escape(url)}">复制链接</button>
    <button type="button" aria-controls="fan-qr" aria-expanded="false">微信扫码</button>
    ${link('微博', 'https://service.weibo.com/share/share.php', { title, url, pic })}
    ${link('QQ', 'https://connect.qq.com/widget/shareqq/index.html', { title, url, pics: pic })}
    ${link('X', 'https://twitter.com/intent/tweet', { text: title, url })}
    ${link('Facebook', 'https://www.facebook.com/sharer/sharer.php', { u: url })}
  </div>
  <div id="fan-qr" hidden><img class="nolazyload" data-qr="${escape(new URL(url).pathname)}share.svg" width="220" height="220" alt="本文二维码"><span>打开微信扫一扫，或长按识别二维码</span></div>`
}

// PJAX keeps the document head across visits. Keep share metadata in sync too.
const selectors = ['link[rel="canonical"]', 'meta[name="description"]',
  ...['image', 'title', 'url', 'type', 'site_name', 'description'].map(name => 'meta[property="og:' + name + '"]')]

hexo.extend.filter.register('after_render:html', (html, { page }) => {
  html = html
    .replace('src="/js/fan-search.js"', 'src="' + searchScript + '"')
    .replace(/<div class="console-card-group-reward"><ul class="reward-all console-card"><\/ul><\/div>/, '')
    .replace('<script src="https://cdn.cbd.int/qrcodejs@1.0.0/qrcode.min.js"></script>', '')
    .replace('class="site-page social-icon search"', 'class="site-page social-icon search" aria-label="站内搜索" aria-haspopup="dialog"')
    .replace(/(<meta property="og:url" content="[^"]*\/)index\.html">/, '$1">')
    .replace('let pjaxSelectors = [', 'let pjaxSelectors = [' + selectors.map(value => JSON.stringify(value)).join(',') + ',')
    .replace(/<a class="banner-button" onclick="pjax\.loadUrl\(&quot;(\/[^&]+)&quot;\)"(?: data-pjax-state)?>/g,
      '<a class="banner-button" href="$1">')
    .replace(/<div class="card" onclick="pjax\.loadUrl\(&quot;(\/[^&]+)&quot;\)">(<img [^>]*><div class="card__content">.*?<\/div>)<\/div>/g,
      '<a class="card" href="$1">$2</a>')
  if (page.noindex) html = html.replace('</head>', '<meta name="robots" content="noindex"></head>')
  if (!page.__post) return html
  return html
    .replace(/<a class="post-copyright-title"><span onclick="rm\.copyPageUrl\([^"]*\)">(.*?)<\/span><\/a>/,
      `<button type="button" class="post-copyright-title" data-copy="${escape(absolute(route(page)))}" title="复制文章链接"><span>$1</span></button>`)
    .replace('<div class="post-copyright__notice">', () => shareTools(page) + '<div class="post-copyright__notice">')
}, 30)

hexo.extend.injector.register('head_end', '<link rel="stylesheet" href="' + asset('css/fan.css') + '">')
hexo.extend.injector.register('body_end', '<script defer src="' + asset('js/fan-site.js') + '"></script>')
