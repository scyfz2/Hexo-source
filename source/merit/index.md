---
title: 赛博功德箱
keywords: [敲木鱼, 电子木鱼]
date: 2026-12-17 17:24:00
description: 敲敲电子木鱼，听一声清脆的木鱼响，看看今天攒了多少功德。也许还能敲出一条程序员的心声。
type: play
aside: false
top_img: false
comments: false
---
<link rel="stylesheet" href="/css/fan-play.css">
<section id="fan-play" data-game="merit">
  <div class="fp-top"><time></time>
    <button type="button" class="fp-control" id="fp-sound" aria-label="木鱼音效" aria-pressed="true" disabled>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="fp-wave" d="M16 9q3 3 0 6m3-9q6 6 0 12"/><path class="fp-mute" d="m16 10 5 5m0-5-5 5"/></svg>
      <span>音效开</span>
    </button>
  </div>
  <div class="fp-score"><div>今日功德<b id="fp-today">0</b></div><div>累计功德<b id="fp-total">0</b></div></div>
  <div class="fp-stage">
    <button id="fp-strike" type="button" aria-label="敲木鱼，功德加一" disabled><span class="fp-aura"></span><span data-woodblock></span></button>
    <div class="fp-notes" aria-hidden="true"></div>
  </div>
  <div class="fp-hint" id="fp-thought" role="status">轻敲木鱼，攒点功德。</div>
  <div class="fp-foot"><span data-storage>计数保存在本机</span><a href="/fortune/">去抽一签 <span aria-hidden="true">→</span></a></div>
</section>
