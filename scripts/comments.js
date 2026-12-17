'use strict'

// Waline's partial is cached across pages. Change only the rendered guestbook.
hexo.extend.filter.register('after_render:html', (html, locals) => {
  if (locals.path === 'comments/index.html') {
    html = html.replace('path: window.location.pathname,', "path: '/',")
  }
  return html
    // Rewrite both the avatar and the text, including cached recent comments.
    .replaceAll("href='${array[i].url}'", "href='${array[i].url.replace(/^\\/#/, '/comments/#')}'")
    .replace(/<a onclick="anzhiyu\.addRandomCommentInfo\(\)"[^>]*>匿名评论<\/a>/,
      '<button type="button" data-random-nick title="生成昵称并清空邮箱和网址">随机昵称</button>')
    .replace(/<div class="album-reply" onclick="rm\.rightMenuCommentText\([^"]*\)">(.*?)<\/div>/g,
      '<button type="button" class="album-reply" aria-label="引用照片说明并评论">$1</button>')
}, 20)

// The body-end script stays mounted while PJAX replaces the article.
hexo.extend.injector.register('body_end', '<script defer src="/js/fan-comments.js"></script>')
