(() => {
  'use strict'

  const root = document.getElementById('local-search')
  const dialog = root.querySelector('.search-dialog')
  const input = dialog.querySelector('input')
  const closeButton = dialog.querySelector('.search-close-button')
  const results = document.getElementById('local-search-results')
  const status = document.getElementById('loading-status')
  dialog.setAttribute('role', 'dialog')
  dialog.setAttribute('aria-modal', 'true')
  dialog.setAttribute('aria-label', '站内搜索')
  closeButton.setAttribute('aria-label', '关闭搜索')
  status.setAttribute('role', 'status')
  input.type = 'search'
  input.placeholder = '搜索标题、正文、分类或标签'
  input.setAttribute('aria-label', input.placeholder)
  input.maxLength = 100

  let index, pending, trigger, previousOverflow, submitWhenReady
  const normalize = text => text.toLowerCase().normalize('NFKC')
  const element = (tag, text) => {
    const node = document.createElement(tag)
    node.textContent = text
    return node
  }

  function highlight(node, text, words) {
    const normalized = normalize(text)
    let start = 0
    while (start < text.length) {
      const match = words.find(word => normalized.startsWith(word, start))
      if (match) {
        node.append(element('mark', text.slice(start, start + match.length)))
        start += match.length
      } else {
        const next = words.map(word => normalized.indexOf(word, start)).filter(i => i > start)
        const end = Math.min(text.length, ...next)
        node.append(text.slice(start, end))
        start = end
      }
    }
    return node
  }

  function render() {
    if (!index) return
    const words = [...new Set(normalize(input.value.trim()).split(/\s+/).filter(Boolean))]
    const hits = []
    for (const article of index) {
      const { title, labels, text } = article
      const fields = [title, labels.join(' '), text].map(normalize)
      const weights = words.map(word => [6, 3, 1][fields.findIndex(field => field.includes(word))])
      if (!weights.every(Boolean)) continue
      const first = Math.min(...words.map(word => fields[2].indexOf(word)).filter(pos => pos >= 0))
      const from = Number.isFinite(first) ? Math.max(0, first - 24) : 0
      const excerpt = (from ? '…' : '') + text.slice(from, from + 104) + (text.length > from + 104 ? '…' : '')
      hits.push({ article, excerpt, score: weights.reduce((sum, weight) => sum + weight, 0) })
      if (!words.length && hits.length === 5) break
    }
    hits.sort((a, b) => b.score - a.score)
    results.replaceChildren()
    status.textContent = words.length ? `${hits.length} 条结果` : '最近发布'
    if (!hits.length) results.append(element('p', '没有找到匹配的内容。试试更短的关键词，或用空格分开搜索。'))
    for (const { article, excerpt } of hits) {
      const link = document.createElement('a')
      link.href = article.path
      link.append(highlight(element('strong', ''), article.title, words))
      if (article.labels.length) link.append(highlight(element('small', ''), article.labels.join(' · '), words))
      link.append(highlight(element('span', ''), excerpt, words))
      results.append(link)
    }
    results.scrollTop = 0
    window.pjax?.refresh(results)
  }

  async function load() {
    if (index) return render()
    if (pending) return
    pending = true
    status.textContent = '正在加载…'
    results.replaceChildren()
    try {
      const response = await fetch('/search.json')
      if (!response.ok) throw new Error()
      index = await response.json()
    } catch {
      status.textContent = '加载失败'
      const retry = element('button', '重新加载')
      retry.addEventListener('click', load)
      results.append(retry)
    } finally {
      pending = false
    }
    render()
    if (submitWhenReady && index) results.querySelector('a')?.click()
    submitWhenReady = false
  }

  function close() {
    submitWhenReady = false
    if (!root.classList.contains('is-open')) return
    root.classList.remove('is-open')
    document.body.style.overflow = previousOverflow
    trigger?.focus({ preventScroll: true })
  }

  document.addEventListener('click', event => {
    const open = event.target.closest('#search-button, [data-open-search]')
    if (open) {
      event.preventDefault()
      trigger = open.querySelector('a') || open
      previousOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      root.classList.add('is-open')
      input.focus()
      input.select()
      load()
    } else if (event.target.closest('#search-mask, .search-close-button, #local-search-results a')) {
      close()
    }
  })
  document.addEventListener('pjax:send', close)
  input.addEventListener('input', () => {
    submitWhenReady = false
    render()
  })
  document.addEventListener('keydown', event => {
    if (!root.classList.contains('is-open')) return
    if (event.key === 'Escape') close()
    if (event.key === 'Enter' && event.target === input && !event.isComposing) {
      if (pending) submitWhenReady = true
      else results.querySelector('a')?.click()
    }
    if (event.key !== 'Tab') return
    const last = Array.from(dialog.querySelectorAll('a, button, input')).pop()
    if (event.shiftKey && event.target === closeButton) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && event.target === last) {
      event.preventDefault()
      closeButton.focus()
    }
  })
})()
