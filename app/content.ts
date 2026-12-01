import { queryOptions } from '@tanstack/vue-query'
import { assetUrl } from './shared'

export type ContentLocale = 'ko' | 'en'
export type LocalizedText = Record<ContentLocale, string>
export type MainContent = Record<
  | 'title'
  | 'name'
  | 'koreanzombie'
  | 'gymDesc'
  | 'trainerDesc'
  | 'programDesc'
  | 'scheduleDesc'
  | 'address'
  | 'phone'
  | 'email',
  LocalizedText
>
export interface GalleryImage {
  src: string
  srcset?: string
  thumbnailSrcset?: string
  desc: LocalizedText
}
export interface TrainerProfile {
  src: string
  srcset?: string
  thumbnailSrcset?: string
  framing?: {
    width: number
    left: number
    top: number
    mask?: string
    saturation?: number
  }
  name: LocalizedText
  height: LocalizedText
  weight: LocalizedText
  style: LocalizedText
  job: LocalizedText
  youtube?: string
  instagram?: string
  facebook?: string
  twitter?: string
}
export interface Award {
  desc: LocalizedText
  src?: string
}
export interface Program {
  name: LocalizedText
  desc: LocalizedText
  icon: string
  photo?: {
    prefix: string
    webpPrefix?: string
    portrait?: boolean
    caption: LocalizedText
  }
}
export interface ScheduleClass {
  start: string
  end: string
  fixed?: string
  program: LocalizedText
  bgColor: string
}
export interface ScheduleData {
  span: { start: number; end: number }[]
  schedule: Record<string, ScheduleClass[]>
}
export interface Notice {
  id: string
  start?: string
  end?: string
  img?: string
  link?: string
  title: LocalizedText
  contents?: LocalizedText
  color?: string
}

export interface FightNight {
  title: LocalizedText
  edition: string
  day: string
  venue: LocalizedText
  status: string
  officialUrl: string
  keyVisual?: {
    landscape: string
    landscapeSrcset: string
    portrait: string
  }
  artwork?: {
    thumbnail?: string
    src: string
    srcset: string
    alt: LocalizedText
    source: string
  }
  mainBout?: {
    division: LocalizedText
    fighters: [string, string]
  }
  ticketLinks: { name: LocalizedText; url: string }[]
}

interface DataFiles {
  main: MainContent
  master: { gallery: GalleryImage[] }
  awards: { awards: Award[] }
  gym: { gallery: GalleryImage[] }
  trainer: { gallery: TrainerProfile[] }
  program: { program: Program[] }
  schedule: ScheduleData
  notice: { notice: Notice[] }
  zfn: FightNight
}
declare global {
  interface Window {
    kzSiteData: {
      progress: () => { completed: number; total: number; fraction: number }
      readAll: () => Promise<DataFiles>
      retryFailed: () => void
      prepareShell: () => Promise<void>
      finishView: () => void
    }
  }
}

export const siteContentQuery = queryOptions({
  queryKey: ['site-content'],
  retry: false,
  retryOnMount: false,
  staleTime: Infinity,
  networkMode: 'always',
  queryFn: async () => {
    const files = await window.kzSiteData.readAll()
    return {
      main: files.main,
      master: files.master.gallery,
      awards: files.awards.awards,
      gym: files.gym.gallery,
      trainers: files.trainer.gallery,
      programs: files.program.program,
      schedule: files.schedule,
      notices: files.notice.notice,
      event: files.zfn,
    }
  },
})

export const assetSrcset = (srcset?: string): string | undefined =>
  srcset
    ?.split(',')
    .map((entry) => {
      const [path, width] = entry.trim().split(/\s+/)
      return width ? `${assetUrl(path)} ${width}` : assetUrl(path)
    })
    .join(', ')

export const bannerSrcset = (prefix: string): string =>
  [400, 800, 1200, 1600]
    .map((width) => `${assetUrl(`${prefix}_${width}.jpg`)} ${width}w`)
    .join(', ')

export const noticeIsActive = (notice: Notice, now: number): boolean => {
  if (!notice.id || (!notice.start && !notice.end)) return false
  // 원본 JSON의 시간대가 없는 날짜는 체육관 현지 시간(서울)이다.
  const timestamp = (value: string): number => {
    const iso = value.trim().replace(' ', 'T')
    if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return Date.parse(`${iso}T00:00:00+09:00`)
    return Date.parse(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(iso) ? iso : `${iso}+09:00`)
  }
  const start = notice.start ? timestamp(notice.start) : -Infinity
  const end = notice.end ? timestamp(notice.end) : Infinity
  return now >= start && now <= end
}
