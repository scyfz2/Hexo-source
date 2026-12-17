(() => {
  'use strict'

  // Only one pending action may target the asynchronously mounted Waline widget.
  let cancel
  function waitForWaline(selector, action) {
    cancel?.()
    const root = document.getElementById('waline-wrap')
    if (!root) return
    const check = () => {
      const element = root.querySelector(selector)
      if (!element) return
      cancel()
      action(element)
    }
    const observer = new MutationObserver(check)
    const timeout = setTimeout(() => {
      cancel()
      anzhiyu.snackbarShow('暂时无法定位，请在评论区查看')
    }, 12000)
    cancel = () => {
      clearTimeout(timeout)
      observer.disconnect()
      cancel = null
    }
    observer.observe(root, { childList: true, subtree: true })
    check()
  }

  function locateComment() {
    cancel?.()
    document.querySelector('.fan-comment-target')?.classList.remove('fan-comment-target')
    // Only Waline object IDs, never article headings or other anchors.
    if (!/^#[a-f\d]{24}$/i.test(location.hash)) return
    if (location.pathname === '/' || location.pathname === '/index.html') {
      location.replace('/comments/' + location.search + location.hash)
      return
    }
    waitForWaline('#' + CSS.escape(location.hash.slice(1)), comment => {
      comment.classList.add('fan-comment-target')
      requestAnimationFrame(() => comment.scrollIntoView({ block: 'center', behavior: 'instant' }))
    })
  }

  function fill(input, value) {
    input.value = value
    input.dispatchEvent(new Event('input', { bubbles: true }))
  }

  function editComment(button, editor) {
    if (button.hasAttribute('data-random-nick')) {
      const root = document.getElementById('waline-wrap')
      const nick = root.querySelector('input[name="nick"]')
      if (!nick || nick.disabled || nick.readOnly) return anzhiyu.snackbarShow('登录状态下请使用账号昵称')
      const pick = list => list[Math.floor(Math.random() * list.length)]
      fill(nick, pick(adjectives) + pick(vegetablesAndFruits))
      root.querySelectorAll('input[name="mail"], input[name="link"]').forEach(input => fill(input, ''))
    } else {
      const caption = button.closest('.album-item').querySelector('.datacont').textContent.trim()
      const quote = '> ' + caption.replaceAll('\n', '\n> ') + '\n\n'
      if (!editor.value.startsWith(quote)) fill(editor, quote + editor.value)
    }
    editor.focus({ preventScroll: true })
    editor.setSelectionRange(editor.value.length, editor.value.length)
    editor.scrollIntoView({ block: 'center' })
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-random-nick], button.album-reply')
    if (button) waitForWaline('textarea.wl-editor', editor => editComment(button, editor))

    const link = event.target.closest('#card-newest-comments a[href]')
    if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      anzhiyu.hideConsole()
      if (link.href === location.href) {
        event.preventDefault()
        event.stopPropagation()
        locateComment()
      }
    }
  }, true)

  document.addEventListener('pjax:send', () => cancel?.())
  document.addEventListener('pjax:complete', locateComment)
  window.addEventListener('hashchange', locateComment)
  locateComment()
})()
