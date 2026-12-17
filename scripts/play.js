'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')

function asset(name) {
  const data = fs.readFileSync(path.join(hexo.source_dir, name))
  return '/' + name + '?v=' + createHash('sha256').update(data).digest('hex').slice(0, 12)
}

// This runs immediately after the game markup, before third-party scripts.
// PJAX may also execute the same script again when it swaps in the page.
async function startGame(entry, deck) {
  const panel = document.getElementById('fan-play')
  if (!panel || panel.dataset.started) return
  panel.dataset.started = 'true'
  const session = new AbortController()
  const { signal } = session
  document.addEventListener('pjax:complete', () => {
    if (!panel.isConnected) session.abort()
  }, { signal })
  try {
    const { mount } = await import(entry)
    if (!signal.aborted && panel.isConnected) await mount(panel, signal, deck)
  } catch (error) {
    if (signal.aborted) return
    const retry = document.createElement('button')
    retry.type = 'button'
    retry.textContent = '加载遇到问题，点击重新打开'
    retry.onclick = () => location.reload()
    panel.querySelector('.fp-hint').replaceChildren(retry)
    console.error(error)
  }
}

hexo.extend.filter.register('after_render:html', (html, { page }) => {
  if (page.type !== 'play') return html
  if (html.includes('data-woodblock')) {
    const instrument = fs.readFileSync(path.join(hexo.source_dir, 'img/play/muyu.svg'), 'utf8')
    html = html.replace('<span data-woodblock></span>', () => instrument)
  }
  const entry = asset('js/fan-play.js')
  const deck = asset('js/fan-signs.js')
  const boot = `<script data-pjax id="fan-play-init">(${startGame})('${entry}', '${deck}')</script>`
  return html
    .replace('href="/css/fan-play.css"', `href="${asset('css/fan-play.css')}"`)
    .replace(/<section id="fan-play"[\s\S]*?<\/section>/, panel => panel + boot)
}, 30)
