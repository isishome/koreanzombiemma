<script setup lang="ts">
import { computed, defineAsyncComponent, ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ScheduleClass, ScheduleData } from '../content'

const props = defineProps<{ schedule: ScheduleData }>()
const { t, locale } = useI18n()

const ContentDialog = defineAsyncComponent(() => import('./ContentDialog.vue'))
const language = computed(() => (locale.value === 'ko' ? 'ko' : 'en'))
const days = computed(() => Object.keys(props.schedule.schedule))
// 시간표는 체육관이 있는 서울의 요일을 기준으로 한다.
const seoulDay = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'Asia/Seoul' })
  .format(new Date())
  .toLowerCase()
const today = days.value.includes(seoulDay) ? seoulDay : undefined
const chosenDay = ref(today ?? days.value[0])
const dayClasses = computed(() => {
  const classes = props.schedule.schedule[chosenDay.value] ?? []
  return [...classes].sort((a, b) =>
    a.start.padStart(5, '0').localeCompare(b.start.padStart(5, '0')),
  )
})
const active = shallowRef<{ item: ScheduleClass; day: string }>()
const trigger = shallowRef<HTMLElement>()
const open = ref(false)
const rows = computed(() =>
  props.schedule.span.map((span) => ({
    start: span.start,
    period: t('timetableRange', { start: `${span.start}:00`, end: `${span.end}:00` }),
    cells: days.value.map((day) => ({
      day,
      items: props.schedule.schedule[day].filter(
        (item) => Number(item.start.split(':')[0]) === span.start,
      ),
    })),
  })),
)

const timeRange = (item: ScheduleClass) =>
  item.fixed || t('timetableRange', { start: item.start, end: item.end })
const showClass = (item: ScheduleClass, day: string, event: MouseEvent) => {
  trigger.value = event.currentTarget as HTMLButtonElement
  active.value = { item, day }
  open.value = true
}
</script>

<template>
  <div>
    <div class="day-agenda">
      <div class="segmented day-tabs" role="group" :aria-label="t('chooseDay')">
        <button
          v-for="day in days"
          :key="day"
          type="button"
          :aria-pressed="chosenDay === day"
          :aria-label="t(`week.${day}`)"
          @click="chosenDay = day"
        >
          {{ t(`weekShort.${day}`) }}
        </button>
      </div>
      <ol class="agenda-classes" :aria-label="t(`week.${chosenDay}`)">
        <li v-for="item in dayClasses" :key="item.start">
          <button
            type="button"
            :aria-label="`${item.program[language]} ${timeRange(item)}`"
            @click="showClass(item, chosenDay, $event)"
          >
            <span class="agenda-hours">
              <time :datetime="item.start">{{ item.start }}</time>
              <span v-if="item.fixed" class="agenda-end">{{ item.fixed }}</span>
              <span v-else class="agenda-end"
                ><time :datetime="item.end">{{ item.end }}</time></span
              >
            </span>
            <strong>{{ item.program[language] }}</strong>
          </button>
        </li>
      </ol>
    </div>
    <table class="schedule-table">
      <caption class="sr-only">
        {{
          t('schedule')
        }}
      </caption>
      <thead>
        <tr>
          <th scope="col">{{ t('timetableTime') }}</th>
          <th
            v-for="day in days"
            :key="day"
            scope="col"
            :aria-current="day === today ? 'date' : undefined"
          >
            {{ t(`week.${day}`) }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.start">
          <th scope="row">{{ row.period }}</th>
          <td v-for="cell in row.cells" :key="cell.day">
            <button
              v-for="item in cell.items"
              :key="item.start"
              type="button"
              @click="showClass(item, cell.day, $event)"
            >
              <strong>{{ item.program[language] }}</strong><span>{{ timeRange(item) }}</span>
            </button>
          </td>
        </tr>
      </tbody>
    </table>
    <ContentDialog
      v-if="active"
      v-model:open="open"
      :title="active.item.program[language]"
      :return-focus="trigger"
    >
      <p>{{ t(`week.${active.day}`) }}</p>
      <p>{{ timeRange(active.item) }}</p>
    </ContentDialog>
  </div>
</template>

<style scoped>
.schedule-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: clamp(0.9rem, 1.06vw, 1.02rem);
}
.schedule-table th,
.schedule-table td {
  border-bottom: 1px solid var(--color-line);
  text-align: left;
  vertical-align: top;
}
.schedule-table thead th {
  padding: 0.85rem 0.5rem;
  border-bottom-color: var(--color-text);
  font-size: clamp(0.95rem, 1.3vw, 1.2rem);
  font-weight: 650;
}
.schedule-table thead th[aria-current='date'] {
  color: var(--color-brand);
  border-bottom-color: var(--color-brand);
}
.schedule-table thead th:first-child {
  width: 12%;
}
.schedule-table tbody th {
  padding: 1rem 0.5rem;
  color: var(--color-muted);
  font-weight: 600;
  line-height: 1.45;
  font-variant-numeric: tabular-nums;
}
.schedule-table td {
  padding: 0.35rem 0.5rem;
}
.schedule-table button {
  display: block;
  width: 100%;
  min-height: var(--control-size);
  padding: 0.5rem 0.1rem;
  text-align: start;
  cursor: pointer;
}
.schedule-table button:hover,
.schedule-table button:focus-visible {
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
.schedule-table strong,
.schedule-table button span {
  display: block;
}
.schedule-table strong {
  font-weight: 700;
  word-break: keep-all;
  overflow-wrap: anywhere;
}
.schedule-table button span {
  margin-top: 0.3rem;
  color: var(--color-muted);
  font-size: 0.9em;
  line-height: 1.4;
  font-variant-numeric: tabular-nums;
}
.day-agenda {
  display: none;
}
@media (max-width: 47.99rem) {
  .schedule-table {
    display: none;
  }
  .day-agenda {
    display: block;
  }
  .day-tabs {
    margin-bottom: 1rem;
  }
  .agenda-classes {
    border-top: 1px solid var(--color-line);
  }
  .agenda-classes li {
    border-bottom: 1px solid var(--color-line);
  }
  .agenda-classes button {
    display: grid;
    grid-template-columns: minmax(7.5rem, 38%) 1fr;
    align-items: center;
    width: 100%;
    min-height: var(--control-size);
    gap: clamp(0.75rem, 4vw, 2rem);
    padding-block: 0.45rem;
    text-align: start;
    cursor: pointer;
  }
  /* 종료 시간을 시작 시간 옆에 두어 한 수업이 한 줄에 들어오게 한다 */
  .agenda-hours {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 0 0.35rem;
    font: 800 clamp(1.4rem, 5.4vw, 1.7rem)/1 var(--font-brand);
    font-variant-numeric: tabular-nums;
  }
  .agenda-end {
    color: var(--color-muted);
    font: 500 0.85rem/1.4 var(--font-sans);
  }
  .agenda-end time::before {
    content: '– ';
  }
  .agenda-classes strong {
    font-size: clamp(0.98rem, 3.8vw, 1.15rem);
    font-weight: 650;
    line-height: 1.4;
    word-break: keep-all;
    overflow-wrap: anywhere;
  }
  .agenda-classes button:is(:hover, :focus-visible) strong {
    text-decoration: underline;
    text-underline-offset: 0.18em;
  }
}
</style>
