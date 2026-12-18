---
title: 赛博抽签
date: 2026-12-17 17:24:00
description: 每天选一张赛博朋克签牌，收下一句关于写代码、上班和生活的小玩笑。可以把今日签文保存成图片。
type: play
aside: false
top_img: false
comments: false
---
<link rel="stylesheet" href="/css/fan-play.css">
<section id="fan-play" data-game="fortune">
  <div class="fp-top"><time></time>
    <button type="button" class="fp-control" id="fp-save" hidden>
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>
      <span>保存签图</span>
    </button>
  </div>
  <div id="fp-prompt">凭直觉，选一张今天的签。</div>
  <div class="fp-stage">
    <div class="fp-deck" role="group" aria-label="三选一">
      <button type="button" aria-label="选左边的签" disabled><span></span></button>
      <button type="button" aria-label="选中间的签" disabled><span></span></button>
      <button type="button" aria-label="选右边的签" disabled><span></span></button>
    </div>
    <div id="fp-result" role="status" tabindex="-1" hidden></div>
  </div>
  <div class="fp-hint" id="fp-card-hint">每天一张，点击翻开。</div>
  <div class="fp-foot"><span data-storage>签文仅供娱乐 · 本机保存</span><a href="/merit/">去敲木鱼 <span aria-hidden="true">→</span></a></div>
</section>
