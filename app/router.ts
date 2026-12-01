import {
  createRouter,
  createWebHistory,
  type RouteLocationNormalized,
  type Router,
} from 'vue-router'

export const sections = [
  'gym',
  'program',
  'trainer',
  'schedule',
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

export const router: Router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'main', component: loadSiteContent },
    { path: '/:sec', name: 'section', component: loadSiteContent },
  ],
  scrollBehavior: async (to, from, savedPosition) => {
    await firstRender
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
      return { el, top: headerHeight, behavior: moving && !reduced ? 'smooth' : 'auto' }
    }
    return { top: 0 }
  },
})
