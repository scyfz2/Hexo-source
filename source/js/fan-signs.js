// A sign's index is saved locally. Keep the order stable for returning visitors.
// Name, suggested activity, two lines of text and its own 100 × 100 emblem.
export const signs = [
  ['愚者', '绕一点远路', '导航说前方偏离路线。', '你说，前面有家面包店。', 'M18 76 44 32l13 23 8-14 22 35ZM44 32V9l24 8-24 7M32 52l11 5 8-10'],
  ['魔术师', '先做个小样', '等灵感排期太慢了。', '写两行，骗它出来。', 'M16 82 64 34l7 7-48 48ZM51 47l7 7M73 6l5 13 13 5-13 5-5 12-5-12-13-5 13-5ZM23 17v22M12 28h22M74 62v20M64 72h20'],
  ['女祭司', '相信直觉', '有个答案一直没说话。', '把群聊静音，再听听。', 'M4 50Q50-7 96 50 50 107 4 50ZM64 50a14 14 0 1 0-28 0 14 14 0 1 0 28 0M50 8v10m0 64v10M22 15l6 9m44 52 6 9m0-70-6 9M28 76l-6 9'],
  ['皇后', '奖励自己', '今天的任务清单里，', '请给冰西瓜留个位置。', 'M15 32 29 45 50 14l21 31 14-13-8 41H23ZM23 82h54M50 42l7 11-7 11-7-11Z'],
  ['皇帝', '守住边界', '今天最值得关掉的，', '是下班后的工作提醒。', 'M20 88v-42l-7-9V17h13v12h15V17h18v12h15V17h13v20l-7 9v42ZM20 46h60M40 88V70a10 10 0 0 1 20 0v18'],
  ['教皇', '请教一句', '遇到看不懂的代码，', '先问问昨天的自己。', 'M50 30Q32 16 8 22v56q22-6 42 7 20-13 42-7V22Q68 16 50 30v55M19 39l18 3m-18 10 18 3m26-13 18-3M63 55l18-3'],
  ['恋人', '说出心里话', '那句想对同事说的话，', '别等到下班。', 'M50 86 15 51C-9 22 29 0 50 31 71 0 109 22 85 51ZM50 41v23m-11-12h22'],
  ['战车', '只做一件事', '十几个标签页都在等你。', '先救最左边那个。', 'M12 83 45 50M26 88l18-18M8 68l20-20M20 27l61-14 6 62-30-14-14-13Z M43 48l38-35M57 61l24-48'],
  ['力量', '松一口气', '电脑卡了你会让它重启。', '人也可以休息一下。', 'M43 46C9 2-9 79 25 73 43 70 58 21 77 27 104 34 86 93 55 53M22 14l-8 1 1-8m70 82-1-8 8-1'],
  ['隐士', '隐身一会儿', '今天的在线状态，', '就写“正在晒太阳”。', 'M31 31h38l7 43H24ZM28 31l22-16 22 16M50 15V7M24 84h52M50 63C33 61 47 48 51 41 65 60 54 63 50 63Z'],
  ['命运之轮', '换个思路', '这个 Bug 还没解决，', '先试试换把椅子。', 'M88 50a38 38 0 1 1-76 0 38 38 0 1 1 76 0ZM62 50a12 12 0 1 1-24 0 12 12 0 1 1 24 0M12 50h26m24 0h26M50 12v26m0 24v26M23 23l18 18m18 18 18 18m0-54L59 41M41 59 23 77'],
  ['正义', '准点下班', '工作和生活都要排期。', '今天把晚饭置顶。', 'M50 9v76M26 86h48M12 28h76M21 28 7 58h28ZM79 28 65 58h28ZM7 58q14 23 28 0m30 0q14 23 28 0'],
  ['倒吊人', '反过来想', '需求写了三页还没说清。', '试着画一张图。', 'M12 15h76M50 15v16M28 31h44q0 24-22 32-22-8-22-32ZM50 63v20m-8-8 8 8 8-8M29 86l-7 3m49-3 7 3'],
  ['新生', '另起一行', '昨天的报错还留在屏幕上。', '今天可以开个新分支。', 'M50 86V46Q18 49 13 17q34 0 37 29M50 63q2-40 40-40-1 38-40 40M23 86q27-9 54 0'],
  ['节制', '少开一个会', '能用三句话说清的事，', '就别约半小时了。', 'M22 14h56M22 86h56M30 14q0 27 20 36 20 10 20 36H30q0-26 20-36 20-9 20-36ZM34 32h32M37 78l13-10 13 10'],
  ['恶魔', '放过自己', '屏幕亮了又暗。', '那条消息，明天再回。', 'M25 32V16q25 0 25 26 0-26 25-26v16M50 42Q9 19 12 60q13 34 38 22 25 12 38-22 3-41-38-18ZM30 55l7 5m26 0 7-5M43 71h14'],
  ['高塔', '记得保存', '今天最浪漫的三个字，', '也可以是“已备份”。', 'M32 42h36l8 43H24ZM44 85V68h12v17M60 5 37 23h14l-7 14 24-19H54ZM17 33l5 5m57 0 5-5M15 85h70'],
  ['星星', '夸一个人', '把那句“写得真好”，', '从心里挪到评论区。', 'M50 6l9 31 28-16-23 25 31 9-32 3 13 30-26-22-26 22 13-30-32-3 31-9-23-25 28 16ZM50 35l5 14-5 8-5-8Z'],
  ['月亮', '早点睡觉', '今天不和月亮比在线时长。', '手机先睡，你也睡。', 'M64 9A41 41 0 1 0 90 65 37 37 0 0 1 64 9ZM74 19l4 12 12 4-12 4-4 12-4-12-12-4 12-4Z'],
  ['太阳', '出门走走', '今天的光线很好。', '值得把自己挪到窗边。', 'M75 50a25 25 0 1 0-50 0 25 25 0 1 0 50 0M50 3v12m0 70v12M3 50h12m70 0h12M17 17l9 9m48 48 9 9m0-66-9 9M26 74l-9 9M43 51q7 8 14 0'],
  ['审判', '删掉待办', '挂了半年的那件小事，', '今天允许它正式退休。', 'M12 74h76Q74 62 74 40a24 24 0 0 0-48 0Q26 62 12 74ZM50 16V8M40 82q10 14 20 0M7 42q0-17 12-27m74 27q0-17-12-27'],
  ['世界', '留个纪念', '快门按下去之前，', '先用自己的眼睛看一会儿。', 'M90 50a40 40 0 1 1-80 0 40 40 0 1 1 80 0ZM50 10Q15 50 50 90 85 50 50 10ZM10 50h80M18 26q32 15 64 0M18 74q32-15 64 0']
]

const numerals = '0 I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI'.split(' ')
const palettes = [['#1c1d4c','#6b468b'], ['#0c2b3c','#26746f'], ['#351e41','#9b4865'], ['#152a58','#3a639d']]

// One self-contained vector print for both the visible sign and the PNG download.
export function signImage(id, day) {
  const [name, action, first, second, symbol] = signs[id]
  const [base, tint] = palettes[id % palettes.length]
  const date = day.replaceAll('-', ' · ')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1750" viewBox="0 0 480 700">
  <defs>
    <radialGradient id="sky" cy="31%" r="66%"><stop stop-color="${tint}"/><stop offset="1" stop-color="${base}"/></radialGradient>
    <path id="spark" d="M0-13Q1-1 9 0 1 1 0 13-1 1-9 0-1-1 0-13" fill="#ffdb93"/>
    <g id="corner" stroke="#efce91" stroke-width="2" fill="none">
      <path d="M29 104V64Q64 64 64 29h51M29 78q49 0 49-49M48 34l-7-7-7 7 7 7Z"/>
    </g>
  </defs>
  <rect width="480" height="700" rx="24" fill="url(#sky)"/>
  <rect x="12" y="12" width="456" height="676" rx="17" fill="none" stroke="#ffdb95" stroke-width="3"/>
  <path d="M92 29h296M92 671h296M29 92v516M451 92v516" stroke="#edd39f" fill="none"/>
  <use href="#corner"/><use href="#corner" transform="translate(480 0) scale(-1 1)"/>
  <use href="#corner" transform="translate(0 700) scale(1 -1)"/><use href="#corner" transform="translate(480 700) scale(-1 -1)"/>
  <g transform="translate(240 209)" stroke="#ffdd99" fill="none">
    <circle r="109" stroke-width="1.5"/><circle r="100" stroke-dasharray="1.7 6.15" stroke-width="6"/>
    <circle r="83" fill="${base}" fill-opacity=".5" stroke-width="1.8"/>
    <path transform="translate(-62 -62)scale(1.24)" d="${symbol}" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-167 0h58m218 0h58m-326-8h30m258 0h30" stroke-width="1.4" opacity=".8"/>
  </g>
  <use href="#spark" x="69" y="209"/><use href="#spark" x="411" y="209"/>
  <use href="#spark" x="125" y="118"/><use href="#spark" x="355" y="300"/>
  <g fill="#ffe6ab"><circle cx="366" cy="122" r="3"/><circle cx="80" cy="255" r="2"/><circle cx="97" cy="299" r="4"/><circle cx="321" cy="101" r="2"/><circle cx="400" cy="282" r="3"/><circle cx="61" cy="151" r="3"/></g>
  <g text-anchor="middle" font-family="PingFang SC, Microsoft Yahei, sans-serif" fill="#fff4da">
    <text x="240" y="79" font-family="Georgia,serif" font-size="30" fill="#f8d699">${numerals[id]}</text>
    <text x="243" y="387" font-family="Songti SC, SimSun, serif" font-size="51" letter-spacing="6" font-weight="bold">${name}</text>
    <text x="240" y="447" fill="#ffde9e" font-size="28" font-weight="500">宜 · ${action}</text>
    <path d="M86 475h129m50 0h129" stroke="#ffdb95" opacity=".6"/>
    <use href="#spark" x="240" y="475"/>
    <text x="240" y="531" font-size="27">${first}</text>
    <text x="240" y="576" font-size="27">${second}</text>
    <text x="240" y="642" font-size="20" fill="#edd8b4">帆的博客　${date}</text>
  </g>
</svg>`
}
