// Loaded only on demand. Encode a fresh bitmap, never the source file or its metadata.
async function thumbnail(file, maxLength) {
  if (file.size > 8 * 1024 * 1024) throw new Error('图片超过 8 MB，请换一张小一点的。')
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const start = String.fromCharCode(...bytes)
  const type = start.startsWith('\xff\xd8\xff') ? 'image/jpeg'
    : start.startsWith('\x89PNG\r\n\x1a\n') ? 'image/png'
      : start.startsWith('RIFF') && start.slice(8) === 'WEBP' ? 'image/webp' : ''
  if (!type) throw new Error('请选择 JPG、PNG 或 WebP 图片。')
  const image = new Image()
  const temp = URL.createObjectURL(file.slice(0, file.size, type))
  try {
    image.src = temp
    await image.decode()
    const { naturalWidth: w, naturalHeight: h } = image
    if (!w || !h || w * h > 40000000) throw new Error()
    const size = Math.min(w, h)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 128
    const ctx = canvas.getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(image, (w - size) / 2, (h - size) / 2, size, size, 0, 0, 128, 128)
    // Browsers without WebP encoding return PNG. Keep transparency if it fits.
    const preview = canvas.toDataURL('image/webp', .86)
    if (preview.startsWith('data:image/') && preview.length <= maxLength) return preview
    ctx.globalCompositeOperation = 'destination-over'
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, 128, 128)
    for (const quality of [.8, .6, .4]) {
      const jpeg = canvas.toDataURL('image/jpeg', quality)
      if (jpeg.startsWith('data:image/jpeg') && jpeg.length <= maxLength) return jpeg
    }
  } catch { /* Report the same actionable message for decode and canvas failures. */ }
  finally { URL.revokeObjectURL(temp) }
  throw new Error('无法处理这张图片，请换一张尺寸小一些的图片。')
}

export function open(root, session, server, { avatarFor, fallback, defaultAvatar, maxLength }) {
  if (document.querySelector('.fan-avatar-dialog[open]')) return
  const dialog = document.createElement('dialog')
  dialog.className = 'fan-avatar-dialog'
  dialog.setAttribute('aria-labelledby', 'fan-avatar-title')
  dialog.innerHTML = `
    <h2 id="fan-avatar-title">更换头像</h2>
    <img width="112" height="112" alt="头像预览" referrerpolicy="no-referrer">
    <div class="fan-avatar-tools" hidden>
      <input type="file" accept="image/jpeg,image/png,image/webp" hidden>
      <button type="button" data-pick>选择图片</button>
      <button type="button" data-reset>用默认头像</button>
    </div>
    <p></p>
    <small>图片将居中裁剪。保存后，该账号的新旧评论都会公开显示新头像。</small>
    <div role="status" aria-live="polite"></div>
    <footer>
      <button type="button" data-close>取消</button>
      <button type="button" data-save>登录换头像</button>
    </footer>`
  const find = selector => dialog.querySelector(selector)
  const preview = find('img')
  const pick = find('[data-pick]')
  const reset = find('[data-reset]')
  const file = find('input')
  const save = find('[data-save]')
  const close = find('[data-close]')
  const status = find('[role="status"]')
  let account, pending, saving = false
  const dismiss = () => dialog.close()
  const loginWatcher = new MutationObserver(() => {
    if (session.value?.token && root.querySelector('.wl-login-info')) refresh()
  })

  function refresh() {
    account = session.value
    pending = null
    const signedIn = !!account?.token
    const person = signedIn ? account : { nick: root.querySelector('[name="nick"]')?.value || '匿名' }
    preview.onerror = () => fallback(preview, person)
    preview.src = avatarFor(person)
    find('.fan-avatar-tools').hidden = !signedIn
    find('small').hidden = !signedIn
    find('p').textContent = signedIn
      ? '支持 JPG、PNG、WebP，最大 8 MB。'
      : '没有个人头像时，会根据昵称生成小动物头像。登录后可以上传自己的图片。'
    save.textContent = signedIn ? '保存头像' : '登录换头像'
    save.disabled = signedIn
    status.textContent = ''
    if (signedIn) loginWatcher.disconnect()
    else loginWatcher.observe(root, { childList: true, subtree: true })
  }

  function select(avatar) {
    pending = avatar
    preview.src = avatarFor({ ...account, avatar })
    status.textContent = ''
    save.disabled = pending === account.avatar
  }

  pick.onclick = () => file.click()
  file.onchange = async () => {
    const image = file.files[0]
    if (!image) return
    file.value = ''
    pick.disabled = reset.disabled = save.disabled = true
    status.textContent = '正在处理图片…'
    try {
      const thumbnailUrl = await thumbnail(image, maxLength)
      if (dialog.open) select(thumbnailUrl)
    } catch (error) {
      pending = null
      preview.src = avatarFor(account)
      status.textContent = error.message
    } finally {
      pick.disabled = reset.disabled = false
    }
  }
  // Waline ignores blank profile values. Its no-email URL selects the local default.
  reset.onclick = () => select(defaultAvatar)
  save.onclick = async () => {
    if (saving) return
    if (session.value?.token !== account?.token) return refresh()
    if (!account?.token) {
      status.textContent = '请在新窗口登录。若窗口未打开，请允许弹窗后重试。'
      root.querySelector('.wl-info button.wl-btn:not(.primary)')?.click()
      return
    }
    if (!pending) return
    saving = pick.disabled = reset.disabled = close.disabled = save.disabled = true
    status.textContent = '正在保存…'
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)
    try {
      const response = await fetch(server + '/api/user?lang=zh-CN', {
        method: 'PUT', redirect: 'error', signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + account.token },
        body: JSON.stringify({ avatar: pending })
      })
      if (!response.ok || (await response.json()).errno !== 0) {
        status.textContent = '保存失败，请重新登录后再试。'
        return
      }
      if (session.value?.token === account.token) session.value = { ...session.value, avatar: pending }
      document.dispatchEvent(new Event('fan:avatar-updated'))
      dismiss()
      anzhiyu.snackbarShow('头像已更新')
    } catch {
      status.textContent = '暂时无法连接评论服务，请稍后重试。'
    } finally {
      clearTimeout(timeout)
      saving = pick.disabled = reset.disabled = close.disabled = save.disabled = false
    }
  }
  close.onclick = dismiss
  dialog.oncancel = event => { if (saving) event.preventDefault() }
  dialog.onclose = () => {
    loginWatcher.disconnect()
    document.removeEventListener('pjax:send', dismiss)
    dialog.remove()
  }
  document.addEventListener('pjax:send', dismiss)
  refresh()
  document.body.append(dialog)
  dialog.showModal()
}
