// One small, local record for each game. A private window can still play
// even when persistent storage is disabled.
const memory = new Map()
function record(name, panel) {
  const key = 'fan99.play.' + name + '.v1'
  function fallback(data) {
    memory.set(key, data)
    panel.querySelector('[data-storage]').textContent = '仅本次浏览有效'
    return data
  }
  return {
    read() {
      if (memory.has(key)) return fallback(memory.get(key))
      try { return JSON.parse(localStorage.getItem(key)) || {} }
      catch { return fallback({}) }
    },
    write(value) {
      if (memory.has(key)) return fallback(value)
      try { localStorage.setItem(key, JSON.stringify(value)) }
      catch { fallback(value) }
    }
  }
}

function today() {
  const d = new Date()
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-')
}

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function animate(node, frames, timing) {
  if (!node?.animate || reduced()) return
  node.getAnimations().forEach(animation => animation.cancel())
  return node.animate(frames, timing)
}

// A brief, woody attack with four differently damped resonances.
// No audio context exists before a deliberate tap.
let audio
function knock() {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)()
    if (audio.state === 'suspended') audio.resume().catch(() => {})
    const time = audio.currentTime
    const pitch = 0.98 + Math.random() * 0.04
    for (const [hz, volume, duration] of [[506, .18, .28], [1108, .09, .105], [1749, .055, .058], [3238, .032, .024]]) {
      const tone = audio.createOscillator()
      const envelope = audio.createGain()
      tone.frequency.setValueAtTime(hz * pitch, time)
      envelope.gain.setValueAtTime(0, time)
      envelope.gain.linearRampToValueAtTime(volume, time + .0015)
      envelope.gain.exponentialRampToValueAtTime(.0001, time + duration)
      tone.connect(envelope).connect(audio.destination)
      tone.start(time)
      tone.stop(time + duration + .01)
    }
  } catch { return false }
  return true
}

function merit(panel, store) {
  const strike = panel.querySelector('#fp-strike')
  const toggle = panel.querySelector('#fp-sound')
  const notes = panel.querySelector('.fp-notes')
  const message = panel.querySelector('#fp-thought')
  const phrases = ['焦虑 −1', '灵感 +1', 'Bug −1', '好运 +1', '睡眠 +1', '内耗 −1', '专注 +1', '需求变更 −1']
  const thoughts = [
    '轻敲木鱼，攒点功德。', '今天的烦恼，先敲掉一个。', '代码可以重构，午觉不能回滚。',
    '想不通的事，交给明早的自己。', '佛说，先把改动保存了。', '歇一会儿，CPU 也要散热。',
    '功德已到账，周报请自己写。', '不用敲得很快，慢一点也算数。', '敲到这里，记得喝口水。'
  ]
  const milestones = { 10: '十全十美，今天的你值得一块冰西瓜。', 66: '六六大顺，愿你一次编译通过。', 108: '一百零八响，今天就放过自己吧。' }
  function state() {
    const day = today()
    const last = store.read()
    return {
      day, sound: last.sound !== false,
      count: last.day === day && Number.isSafeInteger(last.count) ? last.count : 0,
      total: Number.isSafeInteger(last.total) ? last.total : 0
    }
  }
  function paint(s = state()) {
    panel.querySelector('#fp-today').textContent = s.count.toLocaleString()
    panel.querySelector('#fp-total').textContent = s.total.toLocaleString()
    message.textContent = milestones[s.count] || thoughts[Math.floor(s.count / 4) % thoughts.length]
    toggle.setAttribute('aria-pressed', s.sound)
    toggle.querySelector('span').textContent = s.sound ? '音效开' : '音效关'
  }
  toggle.disabled = strike.disabled = false
  toggle.onclick = () => {
    const s = state()
    s.sound = !s.sound
    store.write(s)
    paint(s)
  }
  function float(text, offset, delay) {
    const note = document.createElement('span')
    note.textContent = text
    note.style.left = (50 + offset) + '%'
    notes.append(note)
    if (reduced() || !note.animate) {
      note.style.transform = 'translate(-50%, -100%)'
      setTimeout(() => note.remove(), 440)
      return
    }
    const motion = note.animate([
      { transform: 'translate(-50%, 0) scale(.8)', opacity: 0 },
      { transform: 'translate(-50%, -28px)', opacity: 1, offset: .22 },
      { transform: 'translate(-50%, -69px)', opacity: 1, offset: .68 },
      { transform: 'translate(-50%, -97px)', opacity: 0 }
    ], { duration: 940, delay, fill: 'both', easing: 'ease-out' })
    motion.onfinish = () => note.remove()
  }
  strike.onclick = () => {
    const s = state()
    s.count++
    s.total++
    if (s.sound && !knock()) s.sound = false
    store.write(s)
    paint(s)
    animate(panel.querySelector('#mallet'), [
      { transform: 'rotate(0)' }, { transform: 'rotate(-10deg)', offset: .21 },
      { transform: 'rotate(4deg)', offset: .62 }, { transform: 'rotate(0)' }
    ], { duration: 295, easing: 'ease-out' })
    animate(panel.querySelector('#fish'), [
      { transform: 'scale(1)' }, { transform: 'scale(1.025,.945)', offset: .19 },
      { transform: 'scale(.994,1.014)', offset: .58 }, { transform: 'scale(1)' }
    ], { duration: 280, easing: 'ease-out' })
    animate(panel.querySelector('.fp-aura'), [
      { transform: 'translate(-50%,-50%) scale(.95)', opacity: 1 },
      { transform: 'translate(-50%,-50%) scale(1.11)', opacity: .35 },
      { transform: 'translate(-50%,-50%)', opacity: 1 }
    ], 450)
    if (reduced()) notes.replaceChildren()
    float('功德 +1', [0, -11, 11][s.count % 3], 0)
    if (s.count % 3 === 0 && !reduced()) float(phrases[(s.count / 3 - 1) % phrases.length], 21, 100)
  }
  return () => paint()
}

export async function mount(panel, signal, deckURL) {
  // A homepage already open during deployment may still run the old loader.
  if (!deckURL && panel.dataset.started) return
  const kind = panel.dataset.game
  const store = record(kind, panel)
  const time = panel.querySelector('time')
  const deck = kind === 'fortune' ? await import(deckURL || '/js/fan-signs.js') : null
  if (signal.aborted) return
  const update = deck ? fortune(panel, store, signal, deck) : merit(panel, store)
  let timer
  function refresh() {
    const now = new Date()
    time.dateTime = today()
    time.textContent = now.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'short' })
    update()
    const midnight = new Date(now)
    midnight.setHours(24, 0, 0, 50)
    clearTimeout(timer)
    timer = setTimeout(refresh, midnight - now)
  }
  signal.addEventListener('abort', () => clearTimeout(timer))
  document.addEventListener('visibilitychange', refresh, { signal })
  window.addEventListener('storage', refresh, { signal })
  window.addEventListener('pageshow', refresh, { signal })
  refresh()
}

function artViewer(panel) {
  const view = panel.querySelector('#fp-view')
  const dialog = panel.querySelector('#fp-art')
  // A cached page can still have the previous fortune markup.
  if (!view || !dialog) return null
  const frame = dialog.querySelector('.fp-art-frame')
  const zoom = dialog.querySelector('#fp-zoom')
  const title = dialog.querySelector('#fp-art-title')

  function toggleZoom(event) {
    const art = frame.firstElementChild
    const point = event.target === art
    const x = point ? event.offsetX / art.clientWidth : .5
    const y = point ? event.offsetY / art.clientHeight : .5
    const full = frame.classList.toggle('is-full')
    zoom.textContent = full ? '还原' : '放大'
    if (full) {
      frame.scrollLeft = x * art.clientWidth - frame.clientWidth / 2
      frame.scrollTop = y * art.clientHeight - frame.clientHeight / 2
    }
  }

  zoom.onclick = toggleZoom
  dialog.querySelector('#fp-close').onclick = () => dialog.close()
  dialog.onclick = event => {
    if (event.target === dialog) dialog.close()
  }
  view.onclick = () => {
    if (!dialog.showModal) return window.open(frame.firstElementChild.src, '_blank', 'noopener')
    frame.classList.remove('is-full')
    zoom.textContent = '放大'
    dialog.showModal()
  }

  return {
    bind(name, art, image) {
      title.textContent = name + ' · 原画'
      art.alt = '《' + name + '》完整原画'
      art.className = 'nolazyload no-lightbox'
      art.onclick = toggleZoom
      frame.replaceChildren(art)
      view.hidden = false
      const card = document.createElement('button')
      card.type = 'button'
      card.className = 'fp-print'
      card.setAttribute('aria-haspopup', 'dialog')
      card.setAttribute('aria-controls', dialog.id)
      card.setAttribute('aria-label', image.alt + ' 查看原画')
      card.onclick = view.onclick
      card.append(image)
      return card
    },
    clear() {
      if (dialog.open) dialog.close()
      frame.replaceChildren()
      view.hidden = true
    }
  }
}

function fortune(panel, store, signal, { signs, loadArt, signImage }) {
  const deck = panel.querySelector('.fp-deck')
  const options = Array.from(deck.querySelectorAll('button'))
  const result = panel.querySelector('#fp-result')
  const save = panel.querySelector('#fp-save')
  const prompt = panel.querySelector('#fp-prompt')
  const hint = panel.querySelector('#fp-card-hint')
  const viewer = artViewer(panel)
  let drawing = false
  let displayed = ''
  let choices = []
  let dealtOn
  let printURL

  function clearPrint() {
    viewer?.clear()
    if (printURL) URL.revokeObjectURL(printURL)
    printURL = null
    save.hidden = true
    save.onclick = null
    result.replaceChildren()
  }
  signal.addEventListener('abort', clearPrint)

  function deal(day, previous) {
    const pool = signs.map((_, id) => id).filter(id => id !== previous)
    choices = options.map(() => pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
    dealtOn = day
    displayed = ''
    result.hidden = true
    clearPrint()
    deck.hidden = false
    options.forEach(button => { button.disabled = false })
    prompt.textContent = '凭直觉，选一张今天的签。'
    hint.textContent = '每天一张，点击翻开。'
  }

  function refresh(selected, art) {
    if (drawing) return
    const day = today()
    const { day: savedDay, id } = store.read()
    if (savedDay !== day || !Number.isInteger(id) || !signs[id]) {
      if (dealtOn !== day || displayed) deal(day, id)
      return
    }
    if (displayed === day + id) return
    displayed = day + id
    clearPrint()
    deck.hidden = true
    result.hidden = false
    prompt.textContent = '你的今日签'
    hint.textContent = '今天的签收好啦，明天再来。'
    showPrint(id, day, selected === id ? art : undefined)
  }

  async function showPrint(id, day, art = loadArt(id)) {
    const [name, action, first, second] = signs[id]
    const text = name + '签，宜' + action + '。' + first + second
    const current = () => !signal.aborted && displayed === day + id
    result.textContent = '正在加载签图…'
    try {
      const print = await signImage(id, day, art)
      if (!current()) return
      const image = new Image()
      image.alt = text
      image.className = 'nolazyload no-lightbox'
      printURL = URL.createObjectURL(print)
      image.src = printURL
      result.replaceChildren(viewer?.bind(name, art, image) ?? image)
      save.hidden = false
      save.onclick = () => {
        const download = document.createElement('a')
        download.href = printURL
        download.download = '今日签-' + day + '-' + name + '.png'
        download.click()
      }
    } catch {
      if (!current()) return
      const retry = document.createElement('button')
      retry.type = 'button'
      retry.className = 'fp-control'
      retry.textContent = '重新加载签图'
      retry.onclick = () => showPrint(id, day)
      result.replaceChildren(text, retry)
    }
  }

  options.forEach((button, index) => {
    button.onclick = async () => {
      if (drawing || deck.hidden) return
      const day = today()
      const last = store.read()
      if (last.day === day && signs[last.id]) return refresh()
      if (dealtOn !== day) deal(day, last.id)
      drawing = true
      const id = choices[index]
      store.write({ day, id })
      // Fetch only this card while its back flips over.
      const art = loadArt(id)
      for (const other of options) {
        other.disabled = true
        if (other !== button) animate(other, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' })
      }
      const bounds = deck.getBoundingClientRect()
      const card = button.getBoundingClientRect()
      const shift = bounds.left + bounds.width / 2 - card.left - card.width / 2
      const flip = animate(button, [
        { transform: getComputedStyle(button).transform },
        { transform: 'translateX(' + shift + 'px) scale(1.1)', offset: .57 },
        { transform: 'translateX(' + shift + 'px) scale(1.1) rotateY(90deg)' }
      ], { duration: 490, easing: 'ease-in-out', fill: 'forwards' })
      if (flip) await flip.finished.catch(() => {})
      if (signal.aborted) return
      drawing = false
      options.forEach(option => option.getAnimations().forEach(animation => animation.cancel()))
      refresh(id, art)
      if (result.hidden) return
      result.focus({ preventScroll: true })
    }
  })
  return refresh
}
