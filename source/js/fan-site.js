(() => {
  'use strict'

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

// Load the games only when entering a play page, including PJAX navigation.
;(() => {
  let session
  async function enter() {
    session?.abort()
    const panel = document.getElementById('fan-play')
    if (!panel) return
    session = new AbortController()
    const { signal } = session
    try {
      const { mount } = await import('/js/fan-play.js')
      if (!signal.aborted && panel.isConnected) await mount(panel, signal)
    } catch (error) {
      if (signal.aborted) return
      const hint = panel.querySelector('.fp-hint')
      const retry = document.createElement('button')
      retry.type = 'button'
      retry.textContent = '加载遇到问题，点击重新打开'
      retry.onclick = () => location.reload()
      hint.replaceChildren(retry)
      console.error(error)
    }
  }
  document.addEventListener('pjax:complete', enter)
  enter()
})()
