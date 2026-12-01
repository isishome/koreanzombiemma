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
        heading: '코리안좀비 MMA · 서울 강남 역삼',
        speaker: '{name} · 관장',
        photo: '경기장에서 위를 올려다보는 정찬성',
        pauseAwards: '경력 띠 멈추기',
        playAwards: '경력 띠 다시 흐르게',
        stats: {
          record: '17-7-0',
          recordLabel: '프로 전적(승-패-무)',
          knockout: '7초',
          knockoutLabel: 'UFC 역대 최단 KO승(2011)',
          rank: '3위',
          rankLabel: 'UFC 페더급 랭킹',
        },
      },
      bottomBar: '빠른 연락',
      nav: { menu: '메뉴', close: '닫기', home: '홈', skip: '본문으로 이동' },
    },
    en: {
      ...en,
      ...contentMessages.en,
      brand,
      ...eventMessages.en,
      hero: {
        call: 'Call the gym',
        heading: 'Korean Zombie MMA · Yeoksam, Seoul',
        speaker: '{name} · Head coach',
        photo: 'Chan Sung Jung looking up in the arena',
        pauseAwards: 'Pause career highlights',
        playAwards: 'Play career highlights',
        stats: {
          record: '17-7-0',
          recordLabel: 'Pro record (W-L-D)',
          knockout: '7 sec',
          knockoutLabel: 'Fastest KO in UFC history (2011)',
          rank: '#3',
          rankLabel: 'UFC featherweight ranking',
        },
      },
      bottomBar: 'Quick contact',
      nav: { menu: 'Menu', close: 'Close', home: 'Home', skip: 'Skip to content' },
    },
  },
})
