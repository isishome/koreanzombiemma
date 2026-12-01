export const assetUrl = (path: string): string =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`

export const getCookie = (name: string): string | undefined => {
  const prefix = `${encodeURIComponent(name)}=`
  const entry = document.cookie.split('; ').find((item) => item.startsWith(prefix))
  if (entry === undefined) return undefined
  try {
    return decodeURIComponent(entry.slice(prefix.length))
  } catch {
    return undefined
  }
}

export const setCookie = (name: string, value: string, days: number): void => {
  const lifetime = days * 24 * 60 * 60
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Path=${import.meta.env.BASE_URL}; Max-Age=${lifetime}; SameSite=Lax`
}

export const phoneLink = (number: string): string =>
  `tel:+82${number.replace(/\D/g, '').replace(/^0/, '')}`
