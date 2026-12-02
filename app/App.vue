<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Menu, X } from '@lucide/vue'
import { useQuery } from '@tanstack/vue-query'
import BrandHero from './BrandHero.vue'
import EventBanner from './components/EventBanner.vue'
import { siteContentQuery } from './content'
import gymSnapshot from '../public/data/main.json'
import creditLogo from './assets/seras.svg'
import zfnWordmark from './assets/zfn-wordmark.png'
import { failEntrance, finishEntrance, loadingContent } from './entry-loader'
import { onContentReady, sectionForRoute, sections } from './router'
import { prepareFirstView } from './first-view'
import { assetUrl, setCookie } from './shared'
import { useContactLink } from './contact'
import { useUpcomingEvent } from './event'
import type { SiteLocale } from './i18n'

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()
const { data, refetch } = useQuery(siteContentQuery)
const { upcoming, endsAt } = useUpcomingEvent()
const { href: contactHref, label: contactLabel } = useContactLink(
  computed(() => data.value?.main ?? gymSnapshot),
)

const menuOpen = ref(false)
const retryUrl = ref('')
const drawer = ref<HTMLDialogElement>()
// 넓은 화면의 상단 메뉴는 폭이 좁아 수강 판단에 필요한 구간과 대회만 보여 준다.
const mainLinks = ['program', 'schedule', 'trainer', 'gym', 'zfn'] as const
const languages: SiteLocale[] = ['ko', 'en']
const currentSection = ref('')
let sectionObserver: IntersectionObserver | undefined
const gym = computed(() => data.value?.main ?? gymSnapshot)
// 모바일 헤더에 지금 보고 있는 구간 이름을 보여 준다.
const sectionLabel = computed(() => {
  const section = sections.find((item) => item === currentSection.value)
  return section ? t(section) : ''
})
const socialLinks = [
  { name: 'youtube', url: 'https://www.youtube.com/channel/UCc7o0OkR2BDFN4TCgPChjEw' },
  { name: 'instagram', url: 'https://www.instagram.com/koreanzombiemma' },
  { name: 'facebook', url: 'https://www.facebook.com/koreanzombieMMA' },
  { name: 'twitter', url: 'https://twitter.com/KoreanZombieMMA' },
]

const changeLanguage = (value: SiteLocale) => {
  locale.value = value
  setCookie('kz.lang', value, 365)
  menuOpen.value = false
}

// 화면 가운데를 지나는 구간을 헤더 메뉴에 표시한다.
const watchSections = () => {
  sectionObserver?.disconnect()
  sectionObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) currentSection.value = entry.target.id
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  )
  document
    .querySelectorAll('#koreanzombie, .site-content > section')
    .forEach((section) => sectionObserver?.observe(section))
}
const revealContent = async () => {
  retryUrl.value = ''
  if (document.getElementById('site-loader')) {
    try {
      await window.kzSiteData.prepareShell()
      await prepareFirstView(sectionForRoute(route))
      window.kzSiteData.finishView()
    } catch {
      failEntrance(() => window.location.reload())
      return
    }
  }
  await finishEntrance()
  onContentReady()
  watchSections()
}

const removeErrorHandler = router.onError((_error, to) => {
  retryUrl.value = router.resolve(to).href
  failEntrance(() => window.location.reload())
})
const retryContent = () => {
  window.kzSiteData.retryFailed()
  void refetch()
}
const showLoadError = () => failEntrance(retryContent)

watch(menuOpen, (open) => {
  if (open) drawer.value?.showModal()
  else drawer.value?.close()
})

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  },
)
watchEffect(() => {
  document.documentElement.lang = locale.value
  const section = sections.find((item) => item === route.params.sec)
  document.title = section ? `${t('brand.title')} - ${t(section)}` : t('brand.title')
})

onMounted(() => loadingContent(t('contentLoading')))
onBeforeUnmount(() => {
  removeErrorHandler()
  sectionObserver?.disconnect()
})
</script>

<template>
  <a class="skip-link" href="#site-main">{{ t('nav.skip') }}</a>
  <div class="site-top">
    <EventBanner v-if="upcoming" :key="upcoming.day" :event="upcoming" :ends-at="endsAt" />
    <header class="site-header">
      <div class="header-inner">
        <RouterLink :to="{ name: 'main' }" class="site-title" :aria-label="t('brand.title')">
          <img :src="assetUrl('images/main/logosss.png')" alt="" width="50" height="57" />
          <span lang="en">{{ t('brand.title') }}</span>
        </RouterLink>
        <span v-if="sectionLabel" class="header-section" aria-hidden="true">{{
          sectionLabel
        }}</span>
        <nav class="desktop-nav" :aria-label="t('nav.menu')">
          <RouterLink
            v-for="section in mainLinks"
            :key="section"
            :to="{ name: 'section', params: { sec: section } }"
            :class="{ 'is-current': currentSection === section }"
          >
            <img
              v-if="section === 'zfn'"
              class="zfn-wordmark"
              :src="zfnWordmark"
              :alt="t('event.navigation')"
              width="183"
              height="72"
            />
            <template v-else>{{ t(section) }}</template>
          </RouterLink>
        </nav>
        <a
          class="call-action header-call"
          :href="contactHref"
          :aria-label="`${t('hero.call')} ${contactLabel}`"
        >
          {{ t('hero.call') }}
        </a>
        <button
          type="button"
          class="menu-button"
          :aria-label="t('nav.menu')"
          aria-haspopup="dialog"
          :aria-expanded="menuOpen"
          aria-controls="site-menu"
          @click="menuOpen = true"
        >
          <Menu aria-hidden="true" />
        </button>
      </div>
    </header>
  </div>
  <dialog
    id="site-menu"
    ref="drawer"
    class="site-menu"
    aria-labelledby="site-menu-title"
    @close="menuOpen = false"
    @click.self="menuOpen = false"
  >
    <div class="menu-body">
      <div class="menu-heading">
        <h2 id="site-menu-title">{{ t('nav.menu') }}</h2>
        <button
          type="button"
          class="menu-button"
          :aria-label="t('nav.close')"
          @click="menuOpen = false"
        >
          <X aria-hidden="true" />
        </button>
      </div>
      <RouterLink :to="{ name: 'main' }" :aria-label="t('nav.home')" @click="menuOpen = false">
        <img :src="assetUrl('images/main/logosss.png')" alt="" class="menu-logo" />
      </RouterLink>
      <nav :aria-label="t('nav.menu')">
        <RouterLink
          v-for="section in sections"
          :key="section"
          :to="{ name: 'section', params: { sec: section } }"
          @click="menuOpen = false"
        >
          <img
            v-if="section === 'zfn'"
            class="zfn-wordmark"
            :src="zfnWordmark"
            :alt="t('event.navigation')"
            width="183"
            height="72"
          />
          <template v-else>{{ t(section) }}</template>
        </RouterLink>
      </nav>
      <div class="language-picker">
        <span id="language-label">{{ t('language') }}</span>
        <div class="segmented" role="group" aria-labelledby="language-label">
          <button
            v-for="(language, index) in languages"
            :key="language"
            type="button"
            :lang="language"
            :aria-pressed="locale === language"
            @click="changeLanguage(language)"
          >
            {{ t(`locales[${index}].label`) }}
          </button>
        </div>
      </div>
    </div>
  </dialog>
  <main id="site-main" tabindex="-1">
    <BrandHero
      :title="gym.title"
      :name="gym.name"
      :contact-href="contactHref"
      :contact-label="contactLabel"
    />
    <div v-if="retryUrl" role="alert" class="offline-contact">
      <p>{{ t('contentFailed') }}</p>
      <a :href="retryUrl" class="event-action">{{ t('contentRetry') }}</a>
    </div>
    <RouterView v-slot="{ Component }">
      <component
        :is="Component"
        @ready="revealContent"
        @load-error="showLoadError"
        @retry="retryContent"
      />
    </RouterView>
  </main>
  <nav class="bottom-bar" :aria-label="t('bottomBar')">
    <RouterLink class="ghost-action" :to="{ name: 'section', params: { sec: 'schedule' } }">
      {{ t('viewSchedule') }}
    </RouterLink>
    <a class="call-action" :href="contactHref">{{ t('hero.call') }}</a>
  </nav>
  <footer class="site-footer">
    <div class="footer-inner">
      <RouterLink class="footer-brand" :to="{ name: 'main' }" lang="en">
        {{ t('brand.title') }}
      </RouterLink>
      <div class="social-links">
        <a
          v-for="social in socialLinks"
          :key="social.name"
          :href="social.url"
          :aria-label="t(`socialNames.${social.name}`)"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            :src="assetUrl(`images/${social.name}-brands.svg`)"
            loading="lazy"
            alt=""
            width="26"
            height="26"
          />
        </a>
      </div>
      <div class="site-credit">
        <span>{{ t('bottom1') }}</span>
        <a href="https://serasome.com" target="_blank" rel="noopener noreferrer">
          <img :src="creditLogo" loading="lazy" alt="" width="18" height="12" />
          {{ t('brand.credit') }}
        </a>
        <span>{{ t('bottom2') }}</span>
      </div>
    </div>
  </footer>
</template>
