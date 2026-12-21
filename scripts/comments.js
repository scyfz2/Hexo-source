'use strict'

const asset = require('../lib/asset')

// Keep AnZhiYu's markup. One persistent loader replaces its two eager scripts
// and coordinates the editor, article counts and newest comments on PJAX.
hexo.extend.filter.register('before_generate', () => {
  const { waline, newest_comments: recent } = hexo.theme.config
  hexo.theme.setView('includes/third-party/comments/waline.pug', '//- See fan-comments.js')
  hexo.theme.setView('includes/third-party/newest-comments/index.pug', '//- See fan-comments.js')
  const server = new URL(waline.serverURL).origin
  hexo.extend.injector.register('body_end',
    '<script defer src="' + asset('js/fan-comments.js') + '" data-server="' + server +
    '" data-limit="' + recent.limit + '" data-minutes="' + recent.storage + '"></script>')
})

hexo.extend.filter.register('after_render:html', html => {
  return html
    .replace(/<a onclick="anzhiyu\.addRandomCommentInfo\(\)"[^>]*>匿名评论<\/a>/,
      '<button type="button" data-random-nick title="生成昵称并清空邮箱和网址">随机昵称</button>')
    .replace(/<div class="album-reply" onclick="rm\.rightMenuCommentText\([^"]*\)">(.*?)<\/div>/g,
      '<button type="button" class="album-reply" aria-label="引用照片说明并评论">$1</button>')
}, 20)
