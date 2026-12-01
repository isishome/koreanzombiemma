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
    <label class="day-select"
      >{{ t('chooseDay') }}
      <select v-model="chosenDay">
        <option v-for="day in days" :key="day" :value="day">{{ t(`week.${day}`) }}</option>
      </select>
    </label>
    <table class="schedule-table">
      <caption class="sr-only">
        {{
          t('schedule')
        }}
      </caption>
      <thead>
        <tr>
          <th scope="col">{{ t('timetableTime') }}</th>
          <th v-for="day in days" :key="day" scope="col" :data-active="chosenDay === day">
            {{ t(`week.${day}`) }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.start">
          <th scope="row">{{ row.period }}</th>
          <td v-for="cell in row.cells" :key="cell.day" :data-active="chosenDay === cell.day">
            <button
              v-for="item in cell.items"
              :key="item.start"
              type="button"
              :style="{ borderInlineStartColor: item.bgColor }"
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
  font-size: clamp(0.825rem, 1vw, 0.95rem);
}
.schedule-table th,
.schedule-table td {
  border-bottom: 1px solid var(--color-border);
  text-align: left;
  vertical-align: top;
}
.schedule-table thead th {
  padding: 0.85rem 0.5rem;
  background: var(--color-ink);
  color: var(--color-paper);
  font-weight: 750;
}
.schedule-table tbody th {
  padding: 1rem 0.45rem;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  white-space: normal;
}
.schedule-table td {
  padding: 0.3rem 0.2rem;
}
.schedule-table button {
  display: block;
  width: 100%;
  min-height: var(--control-size);
  padding: 0.52rem 0.38rem;
  text-align: start;
  border-inline-start: 3px solid;
}
.schedule-table button:hover,
.schedule-table button:focus-visible {
  background: color-mix(in srgb, var(--color-brand) 18%, var(--color-paper));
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
  margin-top: 0.22rem;
  font-size: 0.83em;
  font-variant-numeric: tabular-nums;
}
.day-select {
  display: none;
}
@media (max-width: 47.99rem) {
  .day-select {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 0.8rem;
    font-size: 0.95rem;
    font-weight: 650;
  }
  .day-select select {
    min-height: var(--control-size);
    border: 1px solid currentColor;
    padding-inline: 0.75rem;
  }
  .schedule-table {
    font-size: 1rem;
  }
  .schedule-table thead th:first-child {
    width: 36%;
  }
  .schedule-table [data-active='false'] {
    display: none;
  }
  .schedule-table td {
    padding: 0.25rem 0.35rem;
  }
}
</style>
