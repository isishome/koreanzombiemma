<script setup lang="ts">
import { computed, defineAsyncComponent, ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ScheduleClass, ScheduleData } from '../content'

const props = defineProps<{ schedule: ScheduleData }>()
const { t, locale } = useI18n()

const ContentDialog = defineAsyncComponent(() => import('./ContentDialog.vue'))
const language = computed(() => (locale.value === 'ko' ? 'ko' : 'en'))
const days = computed(() => Object.keys(props.schedule.schedule))
const chosenDay = ref(days.value[0])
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
      <label class="day-select">
        {{ t('chooseDay') }}
        <select v-model="chosenDay">
          <option v-for="day in days" :key="day" :value="day">{{ t(`week.${day}`) }}</option>
        </select>
      </label>
      <ol :key="chosenDay" class="agenda-classes" :aria-label="t(`week.${chosenDay}`)">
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
          <th v-for="day in days" :key="day" scope="col">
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
  border-bottom: 1px solid color-mix(in srgb, currentColor 20%, transparent);
  text-align: left;
  vertical-align: top;
}
.schedule-table thead th {
  padding: 0.85rem 0.5rem;
  border-bottom-color: currentColor;
  color: var(--color-ink);
  font-size: clamp(0.95rem, 1.3vw, 1.2rem);
  font-weight: 600;
}
.schedule-table thead th:first-child {
  width: 12%;
}
.schedule-table tbody th {
  padding: 1rem 0.5rem;
  color: var(--floor-green);
  font: 600 clamp(0.92rem, 1.2vw, 1.12rem)/1.45 var(--font-sans);
  font-variant-numeric: tabular-nums;
  white-space: normal;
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
  color: var(--color-muted-ink);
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
  .day-select {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
    padding-bottom: 0.4rem;
    border-bottom: 2px solid var(--color-ink);
    font-size: 0.95rem;
    font-weight: 650;
  }
  .day-select select {
    min-height: var(--control-size);
    color: var(--floor-green);
    font-size: 1.2rem;
    font-weight: 700;
    cursor: pointer;
  }
  .agenda-classes li {
    border-bottom: 1px solid var(--color-border);
  }
  .agenda-classes button {
    display: grid;
    grid-template-columns: minmax(5.5rem, 27%) 1fr;
    align-items: center;
    width: 100%;
    min-height: var(--control-size);
    gap: clamp(0.75rem, 4vw, 2rem);
    padding-block: 0.8rem;
    text-align: start;
    cursor: pointer;
  }
  .agenda-hours {
    display: grid;
    gap: 0.17rem;
    color: var(--floor-green);
    font-size: clamp(1.55rem, 5.8vw, 2rem);
    font-weight: 600;
    line-height: 1.05;
    letter-spacing: -0.055em;
    font-variant-numeric: tabular-nums;
  }
  .agenda-end {
    color: var(--color-muted-ink);
    font-size: 0.85rem;
    font-weight: 500;
    line-height: 1.4;
    letter-spacing: normal;
  }
  .agenda-end time::before {
    content: '– ';
  }
  .agenda-classes strong {
    font-size: clamp(1.05rem, 4.1vw, 1.35rem);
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
@media (max-width: 47.99rem) and (prefers-reduced-motion: no-preference) {
  .agenda-classes {
    animation: change-day 200ms ease-out;
  }
  @keyframes change-day {
    from {
      opacity: 0.6;
      transform: translateY(0.25rem);
    }
  }
}
</style>
