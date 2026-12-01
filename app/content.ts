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
  desc: LocalizedText
}
export interface TrainerProfile {
  src: string
  srcset?: string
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

const readJson = async <T>(name: string, signal: AbortSignal): Promise<T> => {
  const response = await fetch(assetUrl(`data/${name}.json`), { signal })
  if (!response.ok) throw new Error(`${name}.json: HTTP ${response.status}`)
  return response.json() as Promise<T>
}

export const siteContentQuery = queryOptions({
  queryKey: ['site-content'],
  queryFn: async ({ signal }) => {
    const [main, master, awards, gym, trainer, program, schedule] = await Promise.all([
      readJson<MainContent>('main', signal),
      readJson<{ gallery: GalleryImage[] }>('master', signal),
      readJson<{ awards: Award[] }>('awards', signal),
      readJson<{ gallery: GalleryImage[] }>('gym', signal),
      readJson<{ gallery: TrainerProfile[] }>('trainer', signal),
      readJson<{ program: Program[] }>('program', signal),
      readJson<ScheduleData>('schedule', signal),
    ])
    return {
      main,
      master: master.gallery,
      awards: awards.awards,
      gym: gym.gallery,
      trainers: trainer.gallery,
      programs: program.program,
      schedule,
    }
  },
})

export const noticesQuery = queryOptions({
  queryKey: ['notices'],
  queryFn: async ({ signal }) => (await readJson<{ notice: Notice[] }>('notice', signal)).notice,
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
