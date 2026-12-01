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
        call: '입관 상담',
        events: 'ZFN 공식 일정',
        gym: '코리안좀비',
        select: '훈련 장면 선택',
        pads: { label: '미트 훈련', alt: '미트를 향해 레프트 훅을 연습하는 정찬성' },
        wraps: { label: '손 감기', alt: '훈련을 앞두고 손에 붕대를 감는 정찬성' },
        rest: { label: '라운드 사이', alt: '케이지 안에 앉아 휴식을 취하는 정찬성' },
      },
      nav: { menu: '메뉴', close: '닫기', home: '홈', skip: '본문으로 이동' },
    },
    en: {
      ...en,
      ...contentMessages.en,
      brand,
      ...eventMessages.en,
      hero: {
        call: 'Call the gym',
        events: 'ZFN official calendar',
        gym: 'Korean Zombie',
        select: 'Choose a training scene',
        pads: { label: 'Pad work', alt: 'Chan Sung Jung practicing a left hook on the pads' },
        wraps: { label: 'Hand wraps', alt: 'Chan Sung Jung wrapping his hands before training' },
        rest: { label: 'Between rounds', alt: 'Chan Sung Jung taking a break inside the cage' },
      },
      nav: { menu: 'Menu', close: 'Close', home: 'Home', skip: 'Skip to content' },
    },
  },
})
