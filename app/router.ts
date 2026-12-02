import {
  createRouter,
  createWebHistory,
  type RouteLocationNormalized,
  type Router,
} from 'vue-router'

// 메뉴와 본문이 함께 따르는 순서: 무엇을 배우고 언제 하며 누가 가르치는지, 어떤 곳이고 왜 믿을 만한지,
// 그다음 대회·영상 소식과 오시는길 순이다.
export const sections = [
  'program',
  'schedule',
  'trainer',
  'gym',
  'legacy',
  'zfn',
  'media',
  'contact',
] as const

let markContentReady: () => void
const firstRender = new Promise<void>((resolve) => {
  markContentReady = resolve
})

export const onContentReady = () => markContentReady()

export const sectionForRoute = (route: RouteLocationNormalized) => {
  if (route.hash) return route.hash.slice(1)
  return typeof route.params.sec === 'string' ? route.params.sec : undefined
}

const loadSiteContent = () => import('./SiteContent.vue')

// 브라우저 기본 부드러운 스크롤은 뒤로 가기로 위치를 복원한 뒤에도 이어질 수 있어 직접 움직이고 멈춘다.
let scrollFrame = 0
const interruptions = ['wheel', 'touchstart', 'keydown']
const stopGliding = () => {
  cancelAnimationFrame(scrollFrame)
  for (const type of interruptions) window.removeEventListener(type, stopGliding)
}
const glideTo = (top: number) => {
  stopGliding()
  const start = window.scrollY
  const distance = top - start
  const startedAt = performance.now()
  const duration = Math.min(900, 300 + Math.abs(distance) * 0.15)
  let placed = start
  const step = (now: number) => {
    // 스크롤바 끌기나 다른 코드가 위치를 바꿨으면 그 위치를 따른다.
    if (Math.abs(window.scrollY - placed) > 2) {
      stopGliding()
      return
    }
    const progress = Math.min(1, (now - startedAt) / duration)
    const eased = 1 - (1 - progress) ** 3
    window.scrollTo(0, start + distance * eased)
    placed = window.scrollY
    if (progress < 1) scrollFrame = requestAnimationFrame(step)
    else stopGliding()
  }
  // 사용자가 직접 스크롤을 시작하면 따라가지 않고 멈춘다.
  for (const type of interruptions) window.addEventListener(type, stopGliding, { passive: true })
  scrollFrame = requestAnimationFrame(step)
}

export const router: Router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'main', component: loadSiteContent },
    { path: '/:sec', name: 'section', component: loadSiteContent },
  ],
  scrollBehavior: async (to, from, savedPosition) => {
    await firstRender
    stopGliding()
    if (router.currentRoute.value.fullPath !== to.fullPath) return false
    if (savedPosition) return savedPosition

    const section = sectionForRoute(to)
    const el = section ? document.getElementById(section.toLowerCase()) : null
    if (el) {
      const headerHeight =
        document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0
      // 첫 진입은 바로 이동하고, 페이지 안에서 메뉴로 옮길 때만 부드럽게 스크롤한다.
      const moving = from.matched.length > 0
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (moving && !reduced) {
        glideTo(window.scrollY + el.getBoundingClientRect().top - headerHeight)
        return false
      }
      return { el, top: headerHeight }
    }
    return { top: 0 }
  },
})
