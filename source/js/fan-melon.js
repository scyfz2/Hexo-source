;(() => {
  if (document.getElementById('fan-melon-style')) return

  // The theme normally shrinks the avatar to zero on hover. Keep its hit area
  // stable and show the same motto in the gap above it.
  const style = document.createElement('style')
  style.id = 'fan-melon-style'
  style.textContent = `
    .author-info-avatar, .fan-intro img { touch-action: manipulation; user-select: none; }
    #aside-content .card-info:hover .author-info-avatar { opacity: 1; transform: none; }
    #aside-content .card-info .author-info__description { top: 50px; padding: 0; text-align: center; }
  `
  document.head.append(style)

  function drop(avatar) {
    const rect = avatar.getBoundingClientRect()
    const center = rect.left + rect.width / 2
    const x = Math.max(90, Math.min(innerWidth - 90, center))
    const y = Math.max(10, Math.min(innerHeight - 118, rect.bottom - 71))
    const fall = Math.min(y, 118)
    const note = document.createElement('div')
    note.id = 'fan-melon'
    note.setAttribute('role', 'status')
    note.style.cssText = `position:fixed;left:${x}px;top:${y}px;transform:translateX(-50%);pointer-events:none;user-select:none;z-index:9999;text-align:center;white-space:nowrap`
    note.innerHTML = `
      <svg aria-hidden="true" viewBox="0 0 112 80" width="96" height="68" style="position:relative;left:${center - x}px;display:block;margin:0 auto 4px;transform-origin:50% 95%;filter:drop-shadow(0 4px 4px #0b443239)">
        <defs>
          <linearGradient id="fan-flesh" x2=".3" y2="1">
            <stop stop-color="#ff9284"/><stop offset="1" stop-color="#fb3856"/>
          </linearGradient>
        </defs>
        <path fill="#127a58" stroke="#fff" stroke-width="3" d="M5 35 52 6q4-3 8 0l47 29Q97 76 56 76T5 35Z"/>
        <path fill="#52cd80" d="M7 35 56 6l49 29Q92 71 56 71T7 35Z"/>
        <path fill="#ecffd1" d="M10 33 56 6l46 27Q89 65 56 65T10 33Z"/>
        <path fill="url(#fan-flesh)" d="M14 31 52 8q4-3 8 0l38 23Q86 59 56 59T14 31Z"/>
        <path fill="#4d2033" d="M32 31q1 11-5 7t5-7m13 8q3 12-4 9t4-9m11-17q7 10 0 10t0-10m11 17q-3 12 4 9t-4-9m13-8q-1 11 5 7t-5-7"/>
        <path stroke="#ffe3cb" stroke-width="3" stroke-linecap="round" d="m38 22 10-6m-16 10 1-.6"/>
        <path fill="#b6f9ff" stroke="#fff" stroke-linejoin="round" stroke-width="2" d="m19 3 2 7 7 2-7 2-2 7-2-7-7-2 7-2zm78 6 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>
      </svg>
      <span style="display:block;border-radius:20px;background:#f3fffa;color:#125a45;box-shadow:0 3px 14px #073b3433;padding:4px 13px;font:600 14px/22px system-ui,sans-serif">就像抱着一个冰西瓜！</span>`
    document.body.append(note)
    setTimeout(() => note.remove(), 2450)
    if (!note.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // Accelerate on the way down and shorten each successive bounce.
    const frame = (offset, height, angle, easing = 'ease-in') => ({
      offset, easing, transform: `translateY(-${height}px) rotate(${angle}deg)`
    })
    note.firstElementChild.animate([
      frame(0, fall, -24), frame(.44, 0, 8, 'ease-out'),
      frame(.62, fall * .23, -5), frame(.8, 0, 3, 'ease-out'),
      frame(.9, fall * .06, -2), frame(1, 0, 0)
    ], 880)
    note.lastElementChild.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 350, duration: 180, fill: 'backwards' })
    note.animate([{ opacity: 1 }, { opacity: 0 }], { delay: 2130, duration: 300, fill: 'forwards' })
  }

  let target, timer, count = 0
  function reset() {
    clearTimeout(timer)
    target = null
    count = 0
  }

  document.addEventListener('click', event => {
    const avatar = event.target.closest('.author-info-avatar, .fan-intro img')
    if (!avatar || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return reset()
    if (target !== avatar) reset()
    target = avatar
    clearTimeout(timer)
    // Only defer clicks on the image. Keyboard activation and replay target
    // the wrapping link directly and reach Fancybox immediately.
    const link = avatar.closest('a')
    if (link) {
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    if (++count === 5 && !document.getElementById('fan-melon')) drop(avatar)
    timer = setTimeout(() => {
      const openLink = count < 5 && link?.isConnected
      reset()
      if (openLink) link.click()
    }, 400)
  }, true)

  document.addEventListener('pjax:send', () => {
    reset()
    document.getElementById('fan-melon')?.remove()
  })
})()
