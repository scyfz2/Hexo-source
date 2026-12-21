import { guestAvatar } from './fan-animals.js'

// Waline 1.32 uses the digest of the empty address for guests without email.
const noMail = '/avatar/d41d8cd98f00b204e9800998ecf8427e'
export const defaultAvatar = 'https://seccdn.libravatar.org' + noMail
export const maxLength = 24576
const uploaded = src => typeof src === 'string' && src.length <= maxLength &&
  /^data:image\/(?:webp|jpeg|png);base64,[a-z0-9+/]+=*$/i.test(src)

export function fallback(img, person) {
  if (!img.src.startsWith('data:image/svg+xml')) img.src = guestAvatar(person.nick || person.display_name)
}

export function avatarFor(person, account) {
  // Only match account-bound comments. A nickname never grants the author portrait.
  const own = account?.token && account.objectId && account.objectId === person.user_id
  const src = own && account.avatar ? account.avatar : person.avatar
  if (uploaded(src)) return src
  if (person.type === 'administrator') return '/img/avatar.jpg'
  if (typeof src === 'string' && src.startsWith('https://')) {
    try {
      const url = new URL(src)
      if (url.hostname !== 'seccdn.libravatar.org') return url.href
      if (url.pathname !== noMail) {
        // A missing portrait should use the same local animal as an anonymous comment.
        url.searchParams.set('d', '404')
        return url.href
      }
    } catch { /* Incomplete profile URL */ }
  }
  return guestAvatar(person.nick || person.display_name)
}
