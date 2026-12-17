'use strict'

// Keep the click counter outside the content replaced by PJAX.
hexo.extend.injector.register('body_end', '<script defer src="/js/fan-melon.js"></script>')
