import { createI18n } from 'vue-i18n'
import { contentMessages } from './content-messages'
import { eventMessages } from './event-messages'
import en from './locales/en.json'
import ko from './locales/ko.json'
import { getCookie } from './shared'

export type SiteLocale = 'ko' | 'en'

const initialLocale = (): SiteLocale => {
  const saved = getCookie('kz.lang')
  if (saved === 'ko' || saved === 'en') return saved
  return navigator.language.toLowerCase().startsWith('en') ? 'en' : 'ko'
}

const brand = {
  title: 'Korean Zombie MMA',
  wordmark: 'Korean Zombie',
  lines: ['Korean', 'Zombie', 'MMA'],
  credit: 'SERASOME',
}

export const i18n = createI18n({
  legacy: false,
  locale: initialLocale(),
  fallbackLocale: 'ko',
  messages: {
    ko: {
      ...ko,
      ...contentMessages.ko,
      brand,
      ...eventMessages.ko,
      hero: {
        location: '서울 강남 · 종합격투기 체육관',
        call: '입관 상담',
        events: 'ZFN 공식 일정',
        training: '정찬성의 미트 훈련',
        photo: '미트를 향해 레프트 훅을 연습하는 정찬성',
      },
      nav: { menu: '메뉴', close: '닫기', home: '홈', skip: '본문으로 이동' },
    },
    en: {
      ...en,
      ...contentMessages.en,
      brand,
      ...eventMessages.en,
      hero: {
        location: 'Mixed martial arts gym · Gangnam, Seoul',
        call: 'Call the gym',
        events: 'ZFN official calendar',
        training: 'Chan Sung Jung in training',
        photo: 'Chan Sung Jung practicing a left hook on the pads',
      },
      nav: { menu: 'Menu', close: 'Close', home: 'Home', skip: 'Skip to content' },
    },
  },
})
