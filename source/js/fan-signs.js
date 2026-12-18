// IDs are persisted in this order. Each key is the original stem in the 2077 album.
// The last value positions the portrait inside the print without distorting it.
export const signs = [
  ['愚者', '绕一点远路', '导航说前方偏离路线。', '你说，前面有家面包店。', 'THE FOOL', '67af1f3ed0e0a243d4ff39ac', 0.24],
  ['魔术师', '先做个小样', '等灵感排期太慢了。', '写两行，骗它出来。', 'THE MAGICIAN', '67af1f40d0e0a243d4ff39af', 0.09],
  ['女祭司', '相信直觉', '有个答案一直没说话。', '把群聊静音，再听听。', 'THE HIGH PRIESTESS', '67af1f40d0e0a243d4ff39b0', 0.09],
  ['皇后', '奖励自己', '今天的任务清单里，', '请给冰西瓜留个位置。', 'THE EMPRESS', '67af214dd0e0a243d4ff3a7b', 0.13],
  ['皇帝', '守住边界', '今天最值得关掉的，', '是下班后的工作提醒。', 'THE EMPEROR', '67af214dd0e0a243d4ff3a7c', 0.12],
  ['教皇', '请教一句', '遇到看不懂的代码，', '先问问昨天的自己。', 'THE HIEROPHANT', '67af214ed0e0a243d4ff3a7e', 0.05],
  ['恋人', '说出心里话', '那句想对同事说的话，', '别等到下班。', 'THE LOVERS', '67af214ed0e0a243d4ff3a7f', 0.36],
  ['战车', '只做一件事', '十几个标签页都在等你。', '先救最左边那个。', 'THE CHARIOT', '67af214fd0e0a243d4ff3a80', 0],
  ['力量', '松一口气', '电脑卡了你会让它重启。', '人也可以休息一下。', 'STRENGTH', '67af21bdd0e0a243d4ff3ae5', 0.1],
  ['隐士', '隐身一会儿', '今天的在线状态，', '就写“正在晒太阳”。', 'THE HERMIT', '67af21bed0e0a243d4ff3ae6', 0.26],
  ['命运之轮', '换个思路', '这个 Bug 还没解决，', '先试试换把椅子。', 'WHEEL OF FORTUNE', '67af21bed0e0a243d4ff3ae7', 0.21],
  ['正义', '准点下班', '工作和生活都要排期。', '今天把晚饭置顶。', 'JUSTICE', '67af21bfd0e0a243d4ff3ae8', 0.05],
  ['倒吊人', '反过来想', '需求写了三页还没说清。', '试着画一张图。', 'THE HANGED MAN', '67af21bfd0e0a243d4ff3ae9', 1],
  ['新生', '另起一行', '昨天的报错还留在屏幕上。', '今天可以开个新分支。', 'REBIRTH', '67af221dd0e0a243d4ff3afc', 0.1],
  ['节制', '少开一个会', '能用三句话说清的事，', '就别约半小时了。', 'TEMPERANCE', '67af221dd0e0a243d4ff3afd', 0.22],
  ['恶魔', '放过自己', '屏幕亮了又暗。', '那条消息，明天再回。', 'THE DEVIL', '67af221ed0e0a243d4ff3afe', 0.05],
  ['高塔', '记得保存', '今天最浪漫的三个字，', '也可以是“已备份”。', 'THE TOWER', '67af221ed0e0a243d4ff3aff', 0.23],
  ['星星', '夸一个人', '把那句“写得真好”，', '从心里挪到评论区。', 'THE STAR', '67af221fd0e0a243d4ff3b00', 0.18],
  ['月亮', '早点睡觉', '今天不和月亮比在线时长。', '手机先睡，你也睡。', 'THE MOON', '67af2255d0e0a243d4ff3b0d', 0],
  ['太阳', '出门走走', '今天的光线很好。', '值得把自己挪到窗边。', 'THE SUN', '67af2256d0e0a243d4ff3b0e', 0.06],
  ['审判', '删掉待办', '挂了半年的那件小事，', '今天允许它正式退休。', 'JUDGEMENT', '67af2254d0e0a243d4ff3b0b', 0.02],
  ['世界', '留个纪念', '快门按下去之前，', '先用自己的眼睛看一会儿。', 'THE WORLD', '67af2255d0e0a243d4ff3b0c', 0]
]

const numerals = '0 I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI'.split(' ')
const ink = '#080f1a'
const yellow = '#eaff35'
const cyan = '#4cf6f0'
const pink = '#ff3565'
const sans = '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
const mono = 'Menlo,Consolas,monospace'

export function loadArt(id) {
  const art = new Image()
  art.src = '/img/play/arcana/' + signs[id][5] + '.webp'
  return art
}

// Compose only the chosen print. A single PNG serves both display and download.
export async function signImage(id, day, art = loadArt(id)) {
  const [name, action, first, second, title, , focus] = signs[id]
  await art.decode()

  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 1750
  const ctx = canvas.getContext('2d', { alpha: false })
  function fill(path, color) {
    ctx.fillStyle = color
    ctx.fill(new Path2D(path))
  }
  function line(path, color, width = 4) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke(new Path2D(path))
  }

  // Keep the artwork at its own aspect ratio and fade the lower edge into the type.
  ctx.fillStyle = ink
  ctx.fillRect(0, 0, 1200, 1750)
  const height = art.naturalHeight * 1136 / art.naturalWidth
  ctx.save()
  ctx.clip(new Path2D('M32 32H1100L1168 100V1240H32Z'))
  ctx.drawImage(art, 32, 32 - (height - 1060) * focus, 1136, height)
  const fade = ctx.createLinearGradient(0, 790, 0, 1240)
  fade.addColorStop(0, '#080f1a00')
  fade.addColorStop(.55, '#080f1ae6')
  fade.addColorStop(1, ink)
  ctx.fillStyle = fade
  ctx.fillRect(32, 790, 1136, 450)
  ctx.restore()

  // Registration marks, plate number and cut corners.
  line('M20 220V20H1106L1180 94V1730H92L20 1658V220', '#26747d')
  line('M978 20H1106L1180 94V190M20 1550V1658L92 1730H245', cyan, 9)
  fill('M16 16H320L258 142H16Z M340 16H366L304 142H278Z', yellow)
  ctx.fillStyle = ink
  ctx.font = '900 88px Arial,sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(numerals[id], 150, 111, 208)
  ctx.textAlign = 'left'
  line('M995 105H1073V183M80 735V813H158', '#f7ffff', 7)
  line('M1100 343V514M1100 530V558', pink, 10)

  ctx.fillStyle = cyan
  ctx.font = 'bold 50px ' + mono
  ctx.fillText(title, 82, 1038)
  ctx.font = '900 136px ' + sans
  ctx.fillStyle = pink
  ctx.fillText(name, 81, 1206)
  ctx.fillStyle = cyan
  ctx.fillText(name, 69, 1200)
  ctx.fillStyle = '#f8ffff'
  ctx.fillText(name, 75, 1202)

  fill('M697 1090H1120V1172L1090 1202H667V1120Z', yellow)
  ctx.textAlign = 'center'
  ctx.font = 'bold 52px ' + sans
  ctx.fillStyle = ink
  ctx.fillText('宜 / ' + action, 893, 1163, 403)
  ctx.textAlign = 'left'
  line('M80 1268H620L638 1250H1120', '#37636f')
  line('M80 1268H260', pink, 10)

  ctx.fillStyle = '#f0f6fc'
  ctx.font = '500 65px ' + sans
  ctx.fillText(first, 80, 1385, 1040)
  ctx.fillText(second, 80, 1484, 1040)

  line('M80 1557H1120', '#284557')
  ctx.font = 'bold 45px ' + sans
  ctx.fillStyle = cyan
  ctx.fillText('帆的博客', 80, 1660)
  ctx.font = 'bold 47px ' + mono
  ctx.fillStyle = '#b6cbd5'
  ctx.fillText('// ' + day.replaceAll('-', '.'), 300, 1660)
  ctx.fillStyle = cyan
  for (const [i, bit] of Array.from('1011010001101010110011001').entries()) {
    ctx.fillRect(810 + i * 12, 1611, bit === '1' ? 8 : 3, 54)
  }

  return new Promise((resolve, reject) => canvas.toBlob(blob => {
    if (blob) resolve(blob)
    else reject(new Error('PNG export failed'))
  }, 'image/png'))
}
