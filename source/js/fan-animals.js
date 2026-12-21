// Local, self-contained portraits. Only the palette and drawing choices depend on the name.
const palettes = [
  ['#cde8ff', '#5275dc'], ['#ffe1bb', '#ee724d'], ['#d3f2e9', '#259f93'],
  ['#e5dcff', '#8964cc'], ['#ffe1ed', '#dc6087'], ['#fff0ae', '#3692c4']
]
const ink = '#30334b'
const cream = '#fff9eb'
const pink = '#ff9c98'
const path = (d, fill = 'none') => `<path d="${d}" fill="${fill}"/>`
const oval = (x, y, rx, ry, fill, stroke = 'none') =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}"/>`
const pair = shape => shape + `<g transform="translate(100 0) scale(-1 1)">${shape}</g>`
const head = fur => path('M13 59C13 39 28 25 50 25S87 39 87 59Q87 84 50 84T13 59Z', fur)
const muzzle = oval(50, 64, 14, 11, cream)
const nose = path('M46 60Q50 58 54 60Q54 63 50 64Q46 63 46 60Z', ink)
const bunnyNose = path('M48 60H52L50 62Z', pink)
const bill = path('M39 61Q50 51 61 61Q61 70 50 70T39 61Z', '#ffab43')
const roundEars = color => pair(oval(25, 31, 13, 13, color, ink) + oval(25, 31, 7, 7, '#faab92'))

// Each portrait supplies its own head, mouth, and eye height. Ears sit behind the head.
const animals = [
  { // tabby
    face: pair(path('M16 49Q12 6 24 17L42 32Z', '#ffbb60') + path('M21 37L22 24L33 34Z', pink)) +
      head('#ffca73') + pair(path('M35 30L38 40M9 59L20 61M12 69L21 66')) +
      path('M50 28V38') + muzzle,
    mouth: nose
  },
  { // bear
    face: roundEars('#c88455') + head('#e9a469') + muzzle, mouth: nose
  },
  { // rabbit
    face: pair(path('M29 46C-1 7 36 -5 42 34Z', cream) + oval(30, 23, 4, 9, pink)) + head(cream),
    mouth: bunnyNose
  },
  { // puppy
    face: head('#fff1d7') + oval(34, 50, 12, 15, '#efb271') +
      pair(path('M35 29C23 19 4 39 8 57C9 65 20 68 26 50Z', '#bb744d')) + muzzle,
    mouth: nose
  },
  { // panda
    face: roundEars(ink) + head('#fffefa') + pair(oval(33, 53, 12, 13, '#84849c')) + muzzle,
    mouth: nose
  },
  { // chick
    face: path('M46 32Q24 9 53 24Q68 6 60 32Z', '#ffb835') + head('#ffdf67'), mouth: bill
  },
  { // frog
    face: path('M12 59Q12 48 19 42C15 18 39 11 48 30H52C61 11 85 18 81 42Q88 48 88 59Q88 84 50 84T12 59Z', '#8bdba7') +
      pair(oval(34, 37, 12, 12, cream)) + oval(50, 70, 24, 11, '#ddf6af'),
    eyes: 37, mouth: path('M37 55Q50 66 63 55')
  },
  { // penguin
    face: head('#525e89') + path('M20 60C20 37 37 29 50 44C63 29 80 37 80 60Q80 82 50 82T20 60Z', cream),
    mouth: bill
  }
]

export function guestAvatar(nick) {
  let seed = 2166136261
  for (const char of String(nick ?? '').trim().normalize('NFC')) {
    seed = Math.imul(seed ^ char.codePointAt(0), 16777619)
  }
  seed = Math.imul(seed ^ (seed >>> 16), 0x45d9f3b)
  seed = (seed ^ (seed >>> 16)) >>> 0
  const { face, mouth, eyes = 52 } = animals[seed % animals.length]
  const [sky, scarf] = palettes[(seed >>> 4) % palettes.length]
  const eye = oval(34, eyes, 5, 6, ink) + oval(35, eyes - 2, 1.8, 1.8, '#fff')
  const wink = path(`M29 ${eyes + 1}q5 -8 10 0`)
  const gaze = [pair(eye), pair(wink), wink + `<g transform="translate(32 0)">${eye}</g>`, pair(eye)][seed >>> 30]
  const smile = mouth === nose || mouth === bunnyNose
    ? path(seed & 256 ? 'M44 65Q50 72 56 65' : 'M42 65Q46 71 50 65Q54 71 58 65') : ''
  const tilt = ((seed >>> 10) % 5 - 2) * 4
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" fill="${sky}"/>
    <g stroke="${ink}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      ${path('M18 110Q21 76 50 76T82 110Z', scarf)}
      ${path('M27 78Q50 87 73 78V87Q50 96 27 87Z', cream)}
      <g transform="rotate(${tilt} 50 58)">
        ${face}${gaze}
        ${pair(oval(27, eyes + 11, 6, 3.6, pink))}
        <g stroke-width="2.8">${smile}${mouth}</g>
      </g>
    </g>
  </svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}
