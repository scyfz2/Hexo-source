(() => {
  'use strict'

  const { server: serverURL, limit, minutes, avatars, version } = document.currentScript.dataset
  const recentKey = 'fan-waline-recent-v3'
  // The guestbook and this renamed article predate their current permalinks.
  // Read and write the original threads, and invert the mapping for links.
  const threads = new Map([
    ['/comments/', '/'],
    ['/2024/09/22/我的第一篇博客/', '/2024/09/21/我的第一篇博客/']
  ])
  const pages = new Map([...threads].map(([page, path]) => [path, page]))
  const client = '/vendor/waline/3.8.0/'
  const isComment = () => /^#[a-f\d]{24}$/i.test(location.hash)
  let stylesheet, current, recentRequest

  function decode(path) {
    try { return decodeURI(path) } catch { return path }
  }

  function loadStyle() {
    if (!stylesheet) stylesheet = new Promise((resolve, reject) => {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = client + 'waline.css'
      link.onload = resolve
      link.onerror = () => {
        link.remove()
        stylesheet = null
        reject(new Error('Waline CSS unavailable'))
      }
      document.head.append(link)
    })
    return stylesheet
  }

  async function mount() {
    const view = current
    if (!view?.root || view.loading || view.instance) return
    view.observer?.disconnect()
    view.loading = true
    const root = view.root
    root.setAttribute('aria-busy', 'true')
    root.textContent = '正在加载评论…'
    try {
      const [{ init, openAvatar, showChoice }] = await Promise.all([import(client + 'waline.js?v=' + version), loadStyle()])
      if (view !== current || !root.isConnected) return
      showChoice(root)
      view.openAvatar = openAvatar
      view.instance = init({
        el: root, serverURL, path: view.path, dark: 'html[data-theme="dark"]',
        emoji: ['/vendor/waline/emojis@1.1.0/weibo'],
        imageUploader: true, comment: false, pageview: false
      })
    } catch {
      if (view !== current) return
      cancel?.()
      const retry = document.createElement('button')
      retry.type = 'button'
      retry.textContent = '重新加载'
      retry.onclick = mount
      root.replaceChildren('评论暂时无法加载。', retry)
    } finally {
      view.loading = false
      root.removeAttribute('aria-busy')
    }
  }

  // Only the small count endpoint is needed at the top of an article.
  async function query(params, signal) {
    const url = serverURL + '/api/comment?' + new URLSearchParams(params)
    const response = await fetch(url, { signal })
    if (!response.ok) throw new Error(response.status)
    const { data, errno } = await response.json()
    if (errno || !Array.isArray(data)) throw new Error('Waline unavailable')
    return data
  }

  function recentItem(item, portraits) {
    const path = decode(item.url)
    if (!path.startsWith('/') || !item.objectId) return null
    const href = new URL(location.origin)
    href.pathname = pages.get(path) || path
    href.hash = item.objectId
    const row = document.createElement('div')
    row.className = 'aside-list-item'
    row.innerHTML = '<a class="thumbnail"><img loading="lazy" alt=""></a>' +
      '<div class="content"><a class="comment"></a><div class="name"><span></span><time></time></div></div>'
    row.querySelectorAll('a').forEach(a => { a.href = href.href })
    const avatar = row.querySelector('img')
    avatar.onerror = () => portraits.fallback(avatar, item)
    avatar.src = item.avatar
    const link = row.querySelector('.comment')
    const text = document.createElement('textarea')
    text.innerHTML = item.comment.replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, '[代码]')
      .replace(/<img\b[^>]*>/gi, '[图片]').replace(/<[^>]*>/g, '')
    link.textContent = link.title = text.value.trim().slice(0, 150)
    row.querySelector('span').textContent = item.nick + ' / '
    const time = row.querySelector('time')
    time.dateTime = item.time || item.insertedAt
    time.textContent = anzhiyu.diffDate(time.dateTime, true)
    return row
  }

  async function showRecent(list) {
    const key = recentKey
    try {
      const portraits = await import(avatars)
      let rows
      try { rows = saveToLocal.get(key) } catch { /* Private browsing */ }
      if (!rows) {
        recentRequest ??= query({ type: 'recent', count: limit })
          .then(items => items.map(item => {
            const { url, objectId, nick, comment, time, insertedAt } = item
            return { url, objectId, nick, avatar: portraits.avatarFor(item), comment, time, insertedAt }
          }))
          .finally(() => { recentRequest = null })
        rows = await recentRequest
        try { saveToLocal.set(key, rows, Number(minutes) / 1440) } catch { /* Cache optional */ }
      }
      if (!list.isConnected) return
      const items = rows.map(item => recentItem(item, portraits)).filter(Boolean)
      list.replaceChildren(...(items.length ? items : ['暂无评论']))
      window.pjax?.refresh(list)
    } catch {
      list.textContent = '暂时无法加载最新评论'
    }
  }

  function start() {
    // Vercel also serves directory pages without a trailing slash.
    const page = decode(location.pathname).replace(/\/(?:index\.html)?$/, '') + '/'
    // Historical notification links can arrive on the site's 404 document.
    if (page !== '/' && pages.has(page)) {
      location.replace(pages.get(page) + location.search + location.hash)
      return
    }
    const root = document.getElementById('waline-wrap')
    const view = current = { root, path: threads.get(page) || page }
    const panel = document.getElementById('console')
    const list = panel?.querySelector('#card-newest-comments .aside-list')
    if (list) {
      const check = () => {
        if (panel.classList.contains('show')) showRecent(list)
      }
      view.panel = new MutationObserver(check)
      view.panel.observe(panel, { attributes: true, attributeFilter: ['class'] })
      check()
    }
    if (root) {
      const count = document.querySelector('.waline-comment-count')
      if (count) {
        view.request = new AbortController()
        query({ type: 'count', url: view.path, lang: navigator.language }, view.request.signal)
          .then(([n]) => { count.textContent = n ?? '–' })
          .catch(() => { count.textContent = '–' })
      }
      if (page === '/comments/' || !window.IntersectionObserver) {
        mount()
      } else {
        view.observer = new IntersectionObserver(entries => {
          if (view === current && entries.some(e => e.isIntersecting)) mount()
        }, { rootMargin: '800px 0px' })
        view.observer.observe(document.getElementById('post-comment'))
      }
    }
    locateComment()
  }

  function stop() {
    cancel?.()
    current?.observer?.disconnect()
    current?.panel?.disconnect()
    current?.request?.abort()
    current?.instance?.destroy()
    current = null
  }

  // Only one pending action may target the asynchronously mounted Waline widget.
  let cancel
  function waitForWaline(selector, action) {
    cancel?.()
    const root = document.getElementById('waline-wrap')
    if (!root) return
    mount()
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
    if (location.hash === '#post-comment') mount()
    if (!isComment()) return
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
    if (event.target.closest('a[href$="#post-comment"]')) mount()
    if (event.target.closest('[data-change-avatar]')) {
      waitForWaline('textarea.wl-editor', () => {
        current.openAvatar(current.root).catch(() => anzhiyu.snackbarShow('暂时无法打开头像设置，请重试'))
      })
    }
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

  document.addEventListener('fan:avatar-updated', () => {
    try { localStorage.removeItem(recentKey) } catch { /* Private browsing */ }
  })
  document.addEventListener('pjax:send', stop)
  document.addEventListener('pjax:complete', start)
  window.addEventListener('hashchange', locateComment)
  start()
})()
