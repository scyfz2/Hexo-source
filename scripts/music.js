'use strict'

// Preserve the theme's CDN choices, but don't start the player behind a closed menu.
// Keep the original loader on pages that explicitly embed other Meting players.
hexo.extend.filter.register('after_render:html', html => {
  if (!html.includes('id="nav-music"') || html.split('<meting-js ').length !== 2) return html
  return html.replace(
    /<link rel="stylesheet" href="([^"]+\/APlayer\.min\.css)"[^>]*><script src="([^"]+\/APlayer\.min\.js)"><\/script><script src="[^"]+\/Meting2\.min\.js"><\/script>/,
    '<script defer src="/js/fan-music.js" data-css="$1" data-js="$2"></script>'
  )
}, 25)
