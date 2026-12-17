(() => {
  const nav = document.getElementById('nav-music')
  const track = nav?.querySelector('meting-js')
  if (!track) return
  const files = document.currentScript.dataset
  const wide = matchMedia('(min-width: 1201px)')
  const getConsole = () => document.getElementById('console')
  const compact = () => !wide.matches && getConsole()?.classList.contains('show')

  // The stock listeners poll every 16 ms and bind another click handler after each PJAX visit.
  // Attach once to the persistent player, including clicks on paths nested inside the SVG.
  GLOBAL_CONFIG.navMusic = false
  anzhiyu.addEventListenerConsoleMusicList = () => {}
  nav.insertAdjacentHTML('beforeend', '<button type="button" class="fan-player-close" aria-label="关闭音乐面板">×</button><button type="button" class="fan-player-status" aria-live="polite">正在加载歌单…</button>')
  const status = nav.querySelector('.fan-player-status')
  const close = nav.querySelector('.fan-player-close')
  const menu = document.querySelector('#sidebar-menus .darkmode_switchbutton')?.closest('.sidebar-menu-item')
  menu?.insertAdjacentHTML('beforeend', '<button type="button" class="fan-open-player"><i class="anzhiyufont anzhiyu-icon-music"></i>音乐</button>')
  menu?.querySelector('.fan-open-player').addEventListener('click', () => {
    document.getElementById('menu-mask').click()
    anzhiyu.showConsole()
    close.focus()
  })
  close.onclick = () => {
    anzhiyu.hideConsole()
    document.querySelector('#toggle-menu a')?.focus()
  }
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return
    if (compact()) close.click()
    else track.aplayer?.list.hide()
  })

  const resource = (tag, attrs) => new Promise((resolve, reject) => {
    const node = Object.assign(document.createElement(tag), attrs)
    const timer = setTimeout(() => node.onerror(), 12000)
    node.onload = () => { clearTimeout(timer); resolve() }
    node.onerror = () => {
      clearTimeout(timer)
      node.remove()
      reject(new Error('player asset'))
    }
    document.head.append(node)
  })
  let loading = false
  let css, script
  async function load() {
    if (loading || track.aplayer) return
    loading = true
    status.disabled = true
    status.textContent = '正在加载歌单…'
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 12000)
    try {
      const url = (window.meting_api || 'https://api.i-meto.com/meting/api?server=:server&type=:type&id=:id&r=:r')
        .replace(':server', track.getAttribute('server')).replace(':type', 'playlist')
        .replace(':id', track.id).replace(':r', Math.random())
      css ||= resource('link', {rel: 'stylesheet', href: files.css}).catch(error => { css = null; throw error })
      script ||= resource('script', {src: files.js}).catch(error => { script = null; throw error })
      const [songs] = await Promise.all([
        fetch(url, {signal: controller.signal}).then(response => response.ok && response.json()),
        css, script
      ])
      const audio = Array.isArray(songs) ? songs.filter(song => typeof song?.url === 'string' && song.url) : []
      if (!audio.length) throw new Error('empty playlist')
      const container = document.createElement('div')
      track.replaceChildren(container)
      const player = new APlayer({
        container, audio, autoplay: false, preload: 'none', mutex: true, lrcType: 3, listFolded: true,
        order: track.getAttribute('order'), volume: Number(track.getAttribute('volume')),
        theme: track.getAttribute('theme'), storageName: 'metingjs'
      })
      // Start on a known public track while preserving the playlist and shuffle order.
      const first = audio.findIndex(song => song.name === '面包与海' && song.artist === '柳爽')
      if (first >= 0 && first !== player.list.index) player.list.switch(first)
      track.aplayer = player
      status.hidden = true
      const sync = () => {
        const playing = !player.audio.paused
        nav.classList.toggle('playing', playing)
        nav.classList.toggle('stretch', playing)
        document.getElementById('consoleMusic')?.classList.toggle('on', playing)
        document.getElementById('nav-music-hoverTips').textContent = playing ? '暂停音乐' : '播放音乐'
      }
      player.on('play', sync)
      player.on('pause', sync)
      // Intercept before APlayer schedules its own delayed skip on each failure.
      let interrupted = false
      player.audio.addEventListener('error', event => {
        event.stopImmediatePropagation()
        interrupted = true
        player.pause()
        sync()
        if (window.Snackbar) anzhiyu.snackbarShow('这首歌暂时无法播放，请换一首')
      }, true)
      player.on('playing', () => { interrupted = false })
      // During a switch APlayer otherwise calls audio.play() without handling rejections.
      player.on('listswitch', () => {
        if (player.paused && !interrupted) return
        if (player.audio.ended) return player.pause()
        interrupted = false
        player.pause()
        queueMicrotask(() => {
          if (player.paused) player.play()
        })
      })
      const list = nav.querySelector('.aplayer-list')
      list.insertAdjacentHTML('afterbegin', '<button type="button" class="fan-list-close">收起歌单 ↑</button>')
      list.querySelector('.fan-list-close').onclick = () => player.list.hide()
      nav.querySelector('.aplayer-music')?.addEventListener('click', () => anzhiyu.musicTelescopic())
      const labels = {
        back: '上一首', play: '播放或暂停', forward: '下一首',
        menu: '歌单', order: '播放顺序', loop: '循环方式'
      }
      for (const [name, label] of Object.entries(labels)) {
        nav.querySelector('.aplayer-icon-' + name)?.setAttribute('aria-label', label)
      }
    } catch {
      controller.abort()
      status.textContent = '歌单暂不可用，点击重试'
    } finally {
      clearTimeout(timeout)
      status.disabled = false
      loading = false
    }
  }
  status.onclick = load
  anzhiyu.musicToggle = () => {
    if (track.aplayer) track.aplayer.toggle()
    else {
      load()
      if (window.Snackbar) anzhiyu.snackbarShow('正在加载歌单，稍后请再点播放')
    }
  }
  document.addEventListener('click', event => {
    if (!event.target.closest('#nav-music .aplayer-icon-menu,#nav-music .aplayer-list') || event.target.closest('.aplayer-list li')) {
      track.aplayer?.list.hide()
    }
  })

  const activate = () => {
    if (wide.matches || compact()) load()
    else track.aplayer?.list.hide()
  }
  const watcher = new MutationObserver(activate)
  function connect() {
    watcher.disconnect()
    if (getConsole()) watcher.observe(getConsole(), {attributes: true, attributeFilter: ['class']})
    document.getElementById('consoleMusic')?.classList.toggle('on', !!track.aplayer && !track.aplayer.audio.paused)
    activate()
  }
  document.addEventListener('pjax:complete', connect)
  wide.addEventListener('change', activate)
  connect()
})()
