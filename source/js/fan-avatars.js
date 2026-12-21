// Store Pokédex numbers, never positions. Reordering the picker won't change a saved choice.
export const pokemon = [
  ['025', '皮卡丘'], ['004', '小火龙'], ['007', '杰尼龟'], ['001', '妙蛙种子'],
  ['054', '可达鸭'], ['039', '胖丁'], ['133', '伊布'], ['143', '卡比兽'],
  ['094', '耿鬼'], ['151', '梦幻'], ['132', '百变怪'], ['149', '快龙'],
  ['393', '波加曼'], ['175', '波克比'], ['052', '喵喵'], ['037', '六尾']
].map(([id, name]) => {
  const src = '/img/pokemon/' + id + '.png'
  return { id, name, src, profile: 'https://www.fan99.online' + src }
})

const byId = id => pokemon.find(entry => entry.id === id)
const guestKey = 'fan-guest-pokemon'
const marker = /^<!--fan-avatar-v1:(\d{3})-->\r?\n\r?\n/
let choice
try { choice = byId(window.localStorage.getItem(guestKey)) } catch { /* Private browsing */ }

export function automatic(nick) {
  let seed = 2166136261
  for (const char of (nick || '匿名').trim().normalize('NFC')) {
    seed = Math.imul(seed ^ char.codePointAt(0), 16777619)
  }
  seed = Math.imul(seed ^ (seed >>> 16), 0x45d9f3b)
  return pokemon[((seed ^ (seed >>> 16)) >>> 0) % pokemon.length]
}

export function guestPreview(root) {
  return choice || automatic(root.querySelector('[name="nick"]')?.value)
}

export function showChoice(root) {
  const icon = root.closest('#post-comment')?.querySelector('[data-change-avatar] img')
  if (icon && choice) {
    icon.src = choice.src
    icon.hidden = false
  }
}

export function saveChoice(root, entry) {
  choice = entry
  try { window.localStorage.setItem(guestKey, entry.id) } catch { /* Keep this visit's selection. */ }
  showChoice(root)
}

// Waline exposes orig on threads, replies and recent comments. This HTML
// comment is omitted from rendered text and never occupies a guest's contact fields.
function commentChoice(person) {
  if (person.user_id || person.type) return
  return byId(marker.exec(person.orig)?.[1])
}

export function editText(person) {
  return commentChoice(person) ? person.orig.replace(marker, '') : person.orig
}

export function commentText(text, edit, token) {
  const entry = edit ? commentChoice(edit) : !token && choice
  return entry ? '<!--fan-avatar-v1:' + entry.id + '-->\n\n' + text : text
}

// Waline ignores an empty profile value. Its no-email URL restores the site default.
const noMail = '/avatar/d41d8cd98f00b204e9800998ecf8427e'
export const defaultAvatar = 'https://seccdn.libravatar.org' + noMail
export const maxLength = 24576
const uploaded = src => typeof src === 'string' && src.length <= maxLength &&
  /^data:image\/(?:webp|jpeg|png);base64,[a-z0-9+/]+=*$/i.test(src)

export function fallback(img, person) {
  const src = automatic(person.nick || person.display_name).src
  if (img.getAttribute('src') !== src) img.src = src
}

export function avatarFor(person, account) {
  const nick = person.nick || person.display_name
  if (!person.user_id && !person.type && !person.token) {
    // Do not use the current browser's choice to draw somebody else's comments.
    return (commentChoice(person) || automatic(nick)).src
  }
  const own = account?.token && account.objectId && account.objectId === person.user_id
  const src = own && account.avatar ? account.avatar : person.avatar
  if (uploaded(src)) return src
  const selected = pokemon.find(entry => src === entry.profile)
  if (selected) return selected.src
  if (person.type === 'administrator') return '/img/avatar.jpg'
  if (typeof src === 'string' && src.startsWith('https://')) {
    try {
      const url = new URL(src)
      if (url.hostname !== 'seccdn.libravatar.org') return url.href
      if (url.pathname !== noMail) {
        url.searchParams.set('d', '404')
        return url.href
      }
    } catch { /* Incomplete profile URL */ }
  }
  return automatic(nick).src
}
