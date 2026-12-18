'use strict'

// Keep the theme's lightbox, but give it a separate thumbnail and full-size URL.
// Render the links before the theme's lazy-image filter runs (priority 10).
hexo.extend.filter.register('after_render:html', (html, { path }) => {
  if (path !== 'cyberpunk2077/index.html') return html
  const album = hexo.locals.get('data').album.find(item => item.path_name === '/cyberpunk2077/')
  const cards = album.album_list.flatMap(item => item.image).map((src, index) => {
    if (!/^\/img\/play\/arcana\/[a-f0-9]{24}\.webp$/.test(src)) throw new Error('Missing local album art: ' + src)
    const thumb = src.replace('/arcana/', '/arcana/thumb/')
    return `<a href="${src}" target="_blank" rel="noopener" data-no-instant data-fancybox="arcana" data-thumb-src="${thumb}" data-caption="大阿卡纳塔罗牌"><img src="${thumb}" width="360" height="720" decoding="async" alt="大阿卡纳塔罗牌 · ${index + 1}"></a>`
  })
  return html.replace(/<div class="type-gallery">[\s\S]*?<\/section>/,
    () => `<div class="type-gallery fan-arcana">${cards.join('')}</div></section>`)
}, 5)
