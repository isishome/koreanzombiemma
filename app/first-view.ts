import { nextTick } from 'vue'

// 라우터가 진입 화면을 열고 스크롤할 위치를 현재 문서 좌표로 구한다.
const entryViewport = (section?: string) => {
  const target = section ? document.getElementById(section.toLowerCase()) : null
  const header = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  const scroll = target ? window.scrollY + target.getBoundingClientRect().top - header : 0
  const top = Math.max(0, Math.min(scroll, maxScroll)) - window.scrollY
  return { top: top + header, bottom: top + window.innerHeight }
}

export const prepareFirstView = async (section?: string): Promise<void> => {
  const content = document.querySelector('.site-content')
  if (!content) return
  const viewport = entryViewport(section)
  const inView = (element: Element) => {
    const box = element.getBoundingClientRect()
    if (!box.width || !box.height || box.top >= viewport.bottom || box.bottom <= viewport.top)
      return false
    const rail = element.closest('.gallery-viewport')?.getBoundingClientRect()
    const left = Math.max(0, rail?.left ?? 0)
    const right = Math.min(window.innerWidth, rail?.right ?? window.innerWidth)
    return box.left < right && box.right > left
  }

  // 아직 스크롤하지 않은 갤러리도 화면에 들어올 사진만 원래 picture로 마운트한다.
  const pending = new Set<Promise<void>>()
  document.dispatchEvent(new CustomEvent('prepare-entry-notice', { detail: pending }))
  for (const button of content.querySelectorAll<HTMLElement>('[data-photo]')) {
    if (inView(button))
      button.dispatchEvent(new CustomEvent('prepare-entry-photo', { detail: pending }))
  }
  await nextTick()

  const images = Array.from(
    document.querySelectorAll<HTMLImageElement>('.site-content img, .site-footer img'),
  ).filter(
    (image) =>
      inView(image.closest('[data-photo]') ?? image) || image.matches('.training-photo img'),
  )
  for (const image of images) {
    image.loading = 'eager'
    pending.add(image.decode())
  }
  await Promise.all([...pending, document.fonts.ready])
}
