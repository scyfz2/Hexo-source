'use strict'

// Filter before the theme sorts and limits its recent posts. The default
// partial cache is shared across pages, so bypass it only for this widget.
const partial = hexo.extend.helper.get('partial')
hexo.extend.helper.register('partial', function (name, locals, options) {
  if (name === 'includes/widget/card_recent_post' && this.page?.__post) {
    const posts = this.site.posts.filter(post => post._id !== this.page._id)
    locals = { ...locals, site: { ...this.site, posts } }
    options = { ...options, cache: false }
  }
  return partial.call(this, name, locals, options)
})

// Let the browser discover the first card before AnZhiYu replaces src (priority 10).
hexo.extend.filter.register('after_render:html', html => {
  html = html.replace('width=device-width, initial-scale=1.0, user-scalable=no',
    'width=device-width, initial-scale=1.0')
  if (html.includes('id="post-meta"')) {
    // Keep both timestamps in the article metadata, suppress only a duplicate visible date.
    return html.replace(
      /(<time class="post-meta-date-created"[^>]*>([^<]+)<\/time>)<span class="post-meta-separator"><\/span><i [^>]+><\/i><span class="post-meta-label">[^<]+<\/span><time class="post-meta-date-updated"[^>]*>\2<\/time>/,
      '$1'
    )
  }
  if (!html.includes('id="recent-posts"')) return html

  return html.replace(
    /(<div class="post_cover [^"]+"><a [^>]+><img )class="post_bg"/,
    '$1class="post_bg nolazyload" loading="eager" fetchpriority="high"'
  )
}, 5)

hexo.extend.filter.register('template_locals', locals => {
  const { page, site } = locals
  if (!page.__post) return locals

  const cover = page.top_img || page.cover
  const color = site.data.cover_colors?.[cover]
  if (!page.main_color && /^#[0-9a-f]{6}$/i.test(color)) page.main_color = color

  return locals
})
