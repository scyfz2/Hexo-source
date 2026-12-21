'use strict'

const asset = require('../lib/asset')
const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const client = 'vendor/waline/3.8.0/waline.js'
let clientCode

// Waline 3.8 has no avatar renderer option. Adapt its image and editor bindings
// at build time, keeping the distributed client and the global fetch untouched.
function adaptClient(avatars, server) {
  let code = fs.readFileSync(path.join(hexo.source_dir, client), 'utf8')
  const replaceOnce = (from, to) => {
    if (code.split(from).length !== 2) throw new Error('Review Waline avatar adapter: ' + from)
    code = code.replace(from, () => to)
  }
  replaceOnce('e.comment.avatar?(T(),M("img",{key:0,class:"wl-user-avatar",src:e.comment.avatar,',
    'e.comment?(T(),M("img",{key:0,class:"wl-user-avatar",src:fanPortraits.avatarFor(e.comment,wh.value),onError:ev=>fanPortraits.fallback(ev.target,e.comment),')
  replaceOnce('src:K(l).avatar,alt:"avatar"',
    'src:fanPortraits.avatarFor(K(l)),onError:ev=>fanPortraits.fallback(ev.target,K(l)),alt:"头像"')
  // Use the common submit path for top-level comments and replies, after validation.
  replaceOnce('i.value=n.edit.orig', 'i.value=fanPortraits.editText(n.edit)')
  replaceOnce('const R={serverURL:S,lang:q,token:l.value.token,comment:v}',
    'v.comment=fanPortraits.commentText(v.comment,n.edit,l.value.token);const R={serverURL:S,lang:q,token:l.value.token,comment:v}')
  replaceOnce('r("submit",C.data),i.value=""',
    'r("submit",C.data),document.dispatchEvent(new Event("fan:avatar-updated")),i.value=""')
  // Keep authentication in Waline. The dialog never needs to read browser storage.
  if (!code.includes('yh="WALINE_USER",wh=Xt(yh,{})')) throw new Error('Review Waline account binding')
  return `import * as fanPortraits from "${avatars}"\n` +
    code + `\nexport const showChoice = fanPortraits.showChoice\nexport async function openAvatar(root) {
      const { open } = await import("${asset('js/fan-avatar-editor.js')}")
      if (root.isConnected) open(root, wh, "${server}", fanPortraits)
    }\n`
}

hexo.extend.filter.register('after_generate', () => { hexo.route.set(client, clientCode) })

// Keep AnZhiYu's markup. One persistent loader replaces its two eager scripts
// and coordinates the editor, article counts and newest comments on PJAX.
hexo.extend.filter.register('before_generate', () => {
  const { waline, newest_comments: recent } = hexo.theme.config
  hexo.theme.setView('includes/third-party/comments/waline.pug', '//- See fan-comments.js')
  hexo.theme.setView('includes/third-party/newest-comments/index.pug', '//- See fan-comments.js')
  const server = new URL(waline.serverURL).origin
  const avatars = asset('js/fan-avatars.js')
  clientCode = adaptClient(avatars, server)
  const version = createHash('sha256').update(clientCode).digest('hex').slice(0, 12)
  hexo.extend.injector.register('body_end',
    '<script defer src="' + asset('js/fan-comments.js') + '" data-server="' + server +
    '" data-avatars="' + avatars + '" data-version="' + version +
    '" data-limit="' + recent.limit + '" data-minutes="' + recent.storage + '"></script>')
})

hexo.extend.filter.register('after_render:html', html => {
  return html
    .replace(/<a onclick="anzhiyu\.addRandomCommentInfo\(\)"[^>]*>匿名评论<\/a>/,
      '<button type="button" data-random-nick title="生成昵称并清空邮箱和网址">随机昵称</button>' +
      '<button type="button" data-change-avatar aria-haspopup="dialog"><img hidden width="22" height="22" alt="">换头像</button>')
    .replace(/<div class="album-reply" onclick="rm\.rightMenuCommentText\([^"]*\)">(.*?)<\/div>/g,
      '<button type="button" class="album-reply" aria-label="引用照片说明并评论">$1</button>')
}, 20)
