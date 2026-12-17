'use strict'

const fs = require('node:fs')
const path = require('node:path')

// Inline the instrument only on its own page, so the mallet and body can move independently.
hexo.extend.filter.register('after_render:html', (html, { page }) => {
  if (page.type !== 'play' || !html.includes('data-woodblock')) return html
  const instrument = fs.readFileSync(path.join(hexo.source_dir, 'img/play/muyu.svg'), 'utf8')
  return html.replace('<span data-woodblock></span>', () => instrument)
}, 30)
