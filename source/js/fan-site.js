(() => {
  'use strict'

  // Bind after the theme's default lightbox. Delegation also covers PJAX visits.
  document.addEventListener('DOMContentLoaded', () => {
    window.Fancybox?.bind('.fan-arcana a', {
      Hash: false,
      Carousel: { Lazyload: { preload: 0 }, Thumbs: { showOnStart: false } }
    })
  })

  async function copy(address) {
    const url = new URL(address, location.origin).href
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      const field = document.createElement('textarea')
      field.value = url
      field.style.cssText = 'position:fixed;top:0;opacity:0'
      document.body.append(field)
      field.select()
      let copied = false
      try { copied = document.execCommand('copy') } catch {} finally { field.remove() }
      if (!copied) return window.prompt('请手动复制链接', url)
    }
    anzhiyu.snackbarShow('链接已复制')
  }

  function closeQR() {
    const panel = document.querySelector('#fan-qr:not([hidden])')
    if (!panel) return
    panel.hidden = true
    document.querySelector('[aria-controls="fan-qr"]').setAttribute('aria-expanded', 'false')
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[aria-controls="fan-qr"]')
    const panel = document.getElementById('fan-qr')
    if (button && panel.hidden) {
      const image = panel.querySelector('img')
      if (!image.hasAttribute('src')) image.src = image.dataset.qr
      button.setAttribute('aria-expanded', 'true')
      panel.hidden = false
      panel.scrollIntoView({ block: 'nearest' })
    } else if (!panel?.contains(event.target)) {
      closeQR()
    }
    const action = event.target.closest('[data-copy]')
    if (action) copy(action.dataset.copy)
  })

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeQR()
  })
})()
