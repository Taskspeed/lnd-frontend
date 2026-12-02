<template>
  <div class="ec">
    <!-- HEADER -->
    <header class="ec-head">
      <h2 class="ec-title">Calendar</h2>

      <div class="ec-tools">
        <span v-if="loadError" class="ec-error">{{ loadError }}</span>

        <q-btn-toggle v-model="mode" no-caps unelevated dense class="ec-toggle" toggle-color="white"
          toggle-text-color="dark" color="grey-2" text-color="grey-7" :options="[
            { label: 'Default', value: 'default' },
            { label: 'Heat map', value: 'heat' },
          ]" />
        <q-btn outline no-caps dense class="ec-today" label="Today" @click="goToday" />

        <!-- BAGO: fullscreen button -->
        <!-- <q-btn flat round dense icon="fullscreen" class="ec-full" aria-label="Open fullscreen calendar"
          @click="openBoard">
          <q-tooltip>Fullscreen</q-tooltip>
        </q-btn> -->
      </div>
    </header>

    <div class="ec-body">
      <!-- SIDEBAR (desktop/tablet lang) -->
      <aside v-if="!isMobile" class="ec-side">
                <!-- BAGO: fullscreen button -->
<q-btn outline no-caps dense color="green-7" class="ec-today" label="Overview" @click="openBoard" />
        <q-date v-model="selectedDate" mask="YYYY-MM-DD" minimal flat first-day-of-week="1" color="green-7"
          :events="eventDatesForPicker" event-color="green-5" class="ec-mini" @navigation="onMiniNavigate" />

        <div class="ec-filter-title">Status</div>
        <div v-for="s in statuses" :key="s.value" class="ec-filter">
          <q-checkbox v-model="activeStatuses" :val="s.value" dense color="green-7" />
          <span class="ec-chip" :style="{ color: s.color, borderColor: s.color }">
            {{ s.label }}
          </span>
        </div>
      </aside>

      <!-- MAIN CALENDAR -->
      <section class="ec-main">
        <!-- MOBILE: month nav + status filters -->
        <template v-if="isMobile">
          <div class="ec-m-nav">
            <q-btn flat round dense icon="chevron_left" @click="shiftMonth(-1)" />
            <div class="ec-m-month">{{ monthTitle }}</div>
            <q-btn flat round dense icon="chevron_right" @click="shiftMonth(1)" />
          </div>

          <div class="ec-m-filters">
            <span v-for="s in statuses" :key="s.value" class="ec-chip ec-chip--btn"
              :class="{ 'ec-chip--off': !activeStatuses.includes(s.value) }"
              :style="{ color: s.color, borderColor: s.color }" role="button" tabindex="0"
              @click="toggleStatus(s.value)" @keydown.enter="toggleStatus(s.value)">
              {{ s.label }}
            </span>
          </div>
        </template>

        <q-calendar-month ref="calendar" v-model="selectedDate" bordered :weekdays="[1, 2, 3, 4, 5, 6, 0]"
          :day-min-height="isMobile ? 56 : 120" :short-weekday-label="isMobile" :day-style="dayStyle"
          locale="en-PH" @click-day="onClickDay">
          <template #day="{ scope: { timestamp, outside } }">
            <!-- HEAT MAP -->
            <div v-if="mode === 'heat'" class="ec-heat" :class="{ 'ec-dim': outside }">
              <template v-if="countFor(timestamp.date)">
                <span class="ec-heat-label">Events</span>
                <span class="ec-heat-value">{{ countFor(timestamp.date) }}</span>
              </template>
            </div>
            <!-- MOBILE: dots lang -->
            <div v-else-if="isMobile" class="ec-dots" :class="{ 'ec-dim': outside }">
              <span v-for="(st, i) in dotsFor(timestamp.date)" :key="i" class="ec-dot ec-dot--sm"
                :style="{ background: colorOf(st) }"></span>
            </div>
            <!-- DESKTOP: spacer para kasya ang mga bar -->
            <div v-else :style="{ height: spacerHeight(timestamp) }"></div>
          </template>

          <!-- DESKTOP: tuloy-tuloy na bar para sa multi-day events -->
          <template #week="{ scope: { week } }">
            <div v-if="mode === 'default' && !isMobile" class="ec-week">
              <template v-for="layout in [weekLayout(week.map((d) => d.date))]" :key="layout.first">
                <div v-for="bar in layout.bars" :key="bar.seg.key" class="ec-bar"
                  :class="{ 'ec-bar--cl': bar.contLeft, 'ec-bar--cr': bar.contRight }" :style="{
                    gridColumn: `${bar.from + 1} / ${bar.to + 2}`,
                    gridRow: bar.lane + 1,
                    background: colorOf(bar.seg.status),
                  }" :title="bar.seg.tooltip" role="button" tabindex="0" @click.stop="openEvent(bar.seg)"
                  @keydown.enter.stop="openEvent(bar.seg)">
                  {{ bar.seg.title }}
                </div>
                <div v-for="m in layout.more" :key="`more-${m.idx}`" class="ec-more"
                  :style="{ gridColumn: m.idx + 1, gridRow: MAX_LANES + 1 }" role="button" tabindex="0"
                  @click.stop="openDay(layout.dates[m.idx])" @keydown.enter.stop="openDay(layout.dates[m.idx])">
                  +{{ m.count }} more
                </div>
              </template>
            </div>
          </template>
        </q-calendar-month>

        <!-- MOBILE: agenda ng napiling araw -->
        <div v-if="isMobile" class="ec-agenda">
          <div class="ec-agenda-title">{{ fmtLong(selectedDate) }}</div>

          <div v-if="!agendaSegments.length" class="ec-agenda-empty">No events on this day</div>

          <div v-for="seg in agendaSegments" :key="seg.key" class="ec-agenda-item"
            :style="{ borderLeftColor: colorOf(seg.status) }" role="button" tabindex="0" @click="openEvent(seg)"
            @keydown.enter="openEvent(seg)">
            <div class="ec-agenda-name">{{ seg.title }}</div>
            <div v-if="seg.venue" class="ec-agenda-meta">
              <q-icon name="place" size="14px" /> {{ seg.venue }}
            </div>
            <div v-if="timesOn(seg, selectedDate)" class="ec-agenda-meta">
              <q-icon name="schedule" size="14px" /> {{ timesOn(seg, selectedDate) }}
            </div>
            <span class="ec-chip" :style="{ color: colorOf(seg.status), borderColor: colorOf(seg.status) }">
              {{ statusLabel(seg.status) }}
            </span>
          </div>
        </div>

        <q-inner-loading :showing="pending > 0" color="green-7" />
      </section>
    </div>

    <!-- DIALOG: detalye ng event / listahan ng events sa isang araw -->
    <q-dialog v-model="dialogOpen" @hide="resetDialog">
      <q-card class="ec-dialog">
        <q-card-section class="ec-dialog-head">
          <q-btn v-if="activeSeg && dayDate" flat round dense icon="arrow_back" @click="activeSeg = null" />
          <div class="ec-dialog-title">
            {{ activeSeg ? activeSeg.title : fmtLong(dayDate) }}
          </div>
          <q-space />
          <q-btn flat round dense icon="close" @click="dialogOpen = false" />
        </q-card-section>

        <!-- DETALYE -->
        <q-card-section v-if="activeSeg" class="ec-dialog-body">
          <span class="ec-chip" :style="{ color: colorOf(activeSeg.status), borderColor: colorOf(activeSeg.status) }">
            {{ statusLabel(activeSeg.status) }}
          </span>

          <div class="ec-info">
            <q-icon name="place" size="18px" />
            <span>{{ activeSeg.venue || 'No venue' }}</span>
          </div>
          <div class="ec-info">
            <q-icon name="event" size="18px" />
            <span>{{ rangeLabel(activeSeg) }}</span>
          </div>

          <div class="ec-days">
            <div v-for="d in activeSeg.days" :key="d.date" class="ec-day-row">
              <strong>{{ fmtLong(d.date) }}</strong>
              <span v-if="d.am">Time In: {{ d.am }}</span>
              <span v-if="d.pm">Time Out: {{ d.pm }}</span>
            </div>
          </div>
        </q-card-section>

        <!-- LISTAHAN NG EVENTS SA ISANG ARAW -->
        <q-list v-else separator>
          <q-item v-for="seg in daySegments" :key="seg.key" clickable @click="openEvent(seg)">
            <q-item-section avatar>
              <span class="ec-dot" :style="{ background: colorOf(seg.status) }"></span>
            </q-item-section>
            <q-item-section>
              <q-item-label>{{ seg.title }}</q-item-label>
              <q-item-label caption>{{ seg.venue }}</q-item-label>
            </q-item-section>
          </q-item>
        </q-list>

        <!-- ACTIONS (detalye lang) -->
        <q-card-actions v-if="activeSeg" align="right" class="ec-dialog-actions">
          <q-btn unelevated no-caps color="green-7" label="View Details" @click="viewEvent" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- =====================================================
         BAGO: FULLSCREEN BOARD
         Kaliwa: mini calendar. Kanan: isang column bawat status,
         ang mga event ay naka-grupo ayon sa petsa.
    ====================================================== -->
    <q-dialog v-model="boardOpen" maximized transition-show="fade" transition-hide="fade" @hide="boardDay = null">
      <div class="ecb">
        <header class="ecb-head">
          <div>
            <h2 class="ecb-title">{{ monthTitle }}</h2>
            <p class="ecb-sub">{{ boardDay ? fmtLong(boardDay) : 'All events this month' }}</p>
          </div>

          <q-space />

          <q-btn v-if="boardDay" outline no-caps dense class="ecb-btn" label="Show whole month"
            @click="boardDay = null" />
          <q-btn outline no-caps dense class="ecb-btn" label="Today" @click="goToday" />
<q-btn outline no-caps dense color="red-7" class="ecb-btn" label="Back to Calendar" @click="closeBoard" />
        </header>

        <div class="ecb-body">
          <!-- ISANG loading lang para sa buong board habang nagfe-fetch -->
         <div v-if="pending > 0 || transitioning" class="ecb-loading">
  <LoadingStatePage :message="transitionMessage" />
</div>

          <!-- KALIWA: Total Events + mini calendar -->
          <div class="ecb-col ecb-col--side">
            <div class="ecb-stat">
              <div class="ecb-stat-icon" :style="{ background: totalCard.gradient }">
                <q-icon :name="totalCard.icon" size="26px" />
              </div>

              <div class="ecb-stat-content">
                <div class="ecb-stat-label">Total Events</div>
                <div class="ecb-stat-value">{{ boardTotal }}</div>
                <div class="ecb-stat-change">
                  <q-icon name="calendar_month" size="13px" />
                  {{ monthTitle }}
                </div>
              </div>

              <button type="button" class="ecb-stat-arrow"
                :style="{ color: totalCard.arrow, background: totalCard.arrowBg }" aria-label="View all events"
                @click="goToStatus(totalCard.link)">
                <q-icon name="north_east" size="17px" />
              </button>
            </div>

            <div class="ecb-picker">
              <q-date ref="boardPicker" :model-value="boardDay" mask="YYYY-MM-DD" minimal flat first-day-of-week="1"
                color="green-7" :default-year-month="selectedDate.slice(0, 7).replace('-', '/')"
                :events="eventDatesForBoard" event-color="green-5" class="ecb-mini"
                @update:model-value="onBoardPick" @navigation="onMiniNavigate" />

              <p class="ecb-hint">Click a date to see only that day. Click it again to go back to the whole month.</p>
            </div>
          </div>

          <!-- STATUS COLUMNS: stat card sa taas, listahan sa ilalim -->
          <div v-for="col in boardColumns" :key="col.value" class="ecb-col" :style="{ '--c': col.color }">
            <div class="ecb-stat">
              <div class="ecb-stat-icon" :style="{ background: col.gradient }">
                <q-icon :name="col.icon" size="26px" />
              </div>

              <div class="ecb-stat-content">
                <div class="ecb-stat-label">{{ col.label }}</div>
                <div class="ecb-stat-value">{{ col.count }}</div>
              </div>

              <button type="button" class="ecb-stat-arrow" :style="{ color: col.arrow, background: col.arrowBg }"
                :aria-label="`View ${col.label.toLowerCase()} events`" @click="goToStatus(col.link)">
                <q-icon name="north_east" size="17px" />
              </button>
            </div>

            <div class="ecb-col-body">
              <p v-if="!col.groups.length" class="ecb-empty">
                No {{ col.label.toLowerCase() }} events {{ boardDay ? 'on this day' : `in ${monthTitle}` }}
              </p>

              <div v-for="g in col.groups" :key="g.key" class="ecb-group">
                <!-- Wed 2 ... thru 3 -->
                <div class="ecb-date" :class="{ 'ecb-date--range': g.multi }">
                  <div class="ecb-date-pt">
                    <span class="ecb-wd">{{ g.weekday }}</span>
                    <span class="ecb-dn">{{ g.day }}</span>
                  </div>

                  <template v-if="g.multi">
                    <span class="ecb-rail"></span>
                    <div class="ecb-date-pt">
                      <span class="ecb-wd">thru{{ g.endMonth ? ` ${g.endMonth}` : '' }}</span>
                      <span class="ecb-dn ecb-dn--end">{{ g.endDay }}</span>
                    </div>
                  </template>
                </div>

                <div class="ecb-items">
                  <article v-for="e in g.items" :key="e.key" class="ecb-card" role="button" tabindex="0"
                    @click="goToEvent(e)" @keydown.enter="goToEvent(e)">
                    <h3 class="ecb-card-title">{{ e.title }}</h3>
                    <div v-if="e.venue" class="ecb-meta">
                      <q-icon name="place" size="14px" />
                      <span>{{ e.venue }}</span>
                    </div>
                    <div class="ecb-times">
                      <div v-for="t in e.times" :key="t.key" class="ecb-time-row">
                        <span v-if="t.label" class="ecb-time-day">{{ t.label }}</span>
                        <span><b>Time In</b> {{ t.am }}</span>
                        <span><b>Time Out</b> {{ t.pm }}</span>
                      </div>
                    </div>
                  </article>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </q-dialog>
  </div>
</template>

<script setup>
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import { useQuasar } from 'quasar'
import { QCalendarMonth } from '@quasar/quasar-ui-qcalendar'
import '@quasar/quasar-ui-qcalendar/dist/index.css'
// Ayusin ang path kung iba ang lokasyon ng store mo
import { useDashboardStore } from 'src/stores/administrator/dashboard/dashboardStore'
// Ayusin ang path kung iba ang lokasyon ng LoadingStatePage mo

import LoadingStatePage from 'src/components/LoadingStatePage.vue'

const $q = useQuasar()
const store = useDashboardStore()

// Lumalabas kapag may na-click na event (para magamit ng parent, hal. router.push)
const emit = defineEmits(['event-click', 'view-event', 'month-change', 'status-click'])

// Cellphone = lapad na mas maliit sa 600px
const isMobile = computed(() => $q.screen.lt.sm)

const calendar = ref(null)
const selectedDate = ref(new Date().toLocaleDateString('en-CA')) // YYYY-MM-DD (local)
const mode = ref('default') // 'default' | 'heat'

/* ---------- STATUS FILTERS ---------- */
const statuses = [
  { value: 'upcoming', label: 'Up-coming', color: '#b8860b' },
  { value: 'ongoing', label: 'On-going', color: '#087c42' },
  { value: 'completed', label: 'Complete', color: '#2b6cb0' },
]
const activeStatuses = ref(statuses.map((s) => s.value))
const colorOf = (status) => statuses.find((s) => s.value === status)?.color

// Mobile: i-tap ang chip para i-on/off ang status
const toggleStatus = (value) => {
  const i = activeStatuses.value.indexOf(value)
  if (i > -1) activeStatuses.value.splice(i, 1)
  else activeStatuses.value.push(value)
}

// computedStatus mula sa API ("complete", atbp.) -> value ng filter
const normalizeStatus = (raw) => {
  const v = String(raw || '').toLowerCase()
  if (v.startsWith('complete')) return 'completed'
  if (v.includes('going')) return 'ongoing'
  return 'upcoming'
}
const timeOrDefault = (value) =>
  value === null || value === undefined || value === '' ? '00:00' : value

/* ---------- DATE HELPERS ---------- */
const pad = (n) => String(n).padStart(2, '0')

// "YYYY-MM-DD" + n araw -> "YYYY-MM-DD"
const addDays = (iso, n) => {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(y, m - 1, d + n)
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`
}
const fmtLong = (iso) =>
  iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-PH', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
    : ''
const fmtShort = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })

const MONTHS = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
  july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
}

// "September 10, 2026" -> "2026-09-10"
const toIso = (str) => {
  const s = String(str || '').trim()
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10)
  const m = /^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/.exec(s)
  if (m) {
    const mon = MONTHS[m[1].toLowerCase()]
    if (mon) return `${m[3]}-${pad(mon)}-${pad(m[2])}`
  }
  return null
}

// Pamagat ng buwan para sa mobile nav at sa fullscreen board
const monthTitle = computed(() =>
  new Date(`${selectedDate.value.slice(0, 7)}-01T00:00:00`).toLocaleDateString('en-PH', {
    month: 'long',
    year: 'numeric',
  })
)

/* ---------- EVENTS (mula sa API) ---------- */
const eventMap = ref({}) // key: `${scheduleId}-${dateTimeId}` -> iwas duplicate
const events = computed(() => Object.values(eventMap.value))

const pending = ref(0)
const loadError = ref('')
const loadedKeys = new Set() // mga buwang na-fetch na ('YYYY-MM')

const loadMonth = async (year, month) => {
  const key = `${year}-${pad(month)}`
  if (loadedKeys.has(key)) return
  loadedKeys.add(key)

  pending.value++
  const res = await store.fetchCalendar(year, month)
  pending.value--

  if (!res.success) {
    loadedKeys.delete(key) // para ma-retry sa susunod
    loadError.value = res.message || 'Failed to load events'
    return
  }
  loadError.value = ''

  const next = { ...eventMap.value }
  const schedules = res.data || []
  schedules.forEach((s) => {
    const days = s.schedule_date_time || []
    days.forEach((d) => {
      const date = toIso(d.schedule_date)
      if (!date) return
      const title = s.event?.title_name || ' '
      const key = `${s.scheduleId}-${d.schedule_date_time_id}`
      next[key] = {
        id: key,
        scheduleId: s.scheduleId,
        title,
        date,
        status: normalizeStatus(s.computedStatus),
        eventId: s.event_id,
        venue: s.venue_name || '',
        am: `${timeOrDefault(d.time_in_from)} - ${timeOrDefault(d.time_in_to)}`,
        pm: `${timeOrDefault(d.time_out_from)} - ${timeOrDefault(d.time_out_to)}`,
      }
    })
  })
  eventMap.value = next
}

const viewEvent = () => {
  if (!activeSeg.value) return
  emit('view-event', activeSeg.value)
  dialogOpen.value = false
}

// Kukunin ang buwan na nakikita. Naka-cache, kaya bago lang ang ifi-fetch.
watch(
  () => selectedDate.value.slice(0, 7),
  () => {
    const [y, m] = selectedDate.value.split('-').map(Number)
    loadMonth(y, m)
    emit('month-change', { year: y, month: m })
  },
  { immediate: true }
)

const visibleEvents = computed(() =>
  events.value.filter((e) => activeStatuses.value.includes(e.status))
)

const eventsFor = (date) => visibleEvents.value.filter((e) => e.date === date)
const countFor = (date) => eventsFor(date).length

// Mobile: hanggang 3 dots bawat araw, kulay ayon sa status
const dotsFor = (date) =>
  eventsFor(date)
    .slice(0, 3)
    .map((e) => e.status)

const eventDatesForPicker = computed(() =>
  visibleEvents.value.map((e) => e.date.replace(/-/g, '/'))
)

/* ---------- MULTI-DAY BARS ----------
   Ang magkakasunod na araw ng iisang schedule ay ginagawang ISANG bar. */
const MAX_LANES = 3 // ilang bar ang nakikita bawat linggo, ang iba ay "+n more"

// Pinagsasama ang magkakasunod na araw ng iisang schedule bilang ISANG "run"
const makeRuns = (source) => {
  const groups = {}
  source.forEach((e) => {
    if (!groups[e.scheduleId]) groups[e.scheduleId] = []
    groups[e.scheduleId].push(e)
  })

  const runs = []
  Object.values(groups).forEach((list) => {
    const sorted = [...list].sort((a, b) => a.date.localeCompare(b.date))
    let run = null
    sorted.forEach((e) => {
      if (run && (e.date === run.end || e.date === addDays(run.end, 1))) {
        run.end = e.date
        if (!run.days.some((d) => d.date === e.date)) run.days.push(e)
      } else {
        run = {
          key: `${e.scheduleId}-${e.date}`,
          scheduleId: e.scheduleId,
          eventId: e.eventId,
          title: e.title,
          status: e.status,
          venue: e.venue,
          start: e.date,
          end: e.date,
          days: [e],
        }
        runs.push(run)
      }
    })
  })

  return runs
}

const segments = computed(() =>
  makeRuns(visibleEvents.value).map((r) => ({
    ...r,
    tooltip: [
      r.title,
      r.venue,
      r.start === r.end ? fmtShort(r.start) : `${fmtShort(r.start)} - ${fmtShort(r.end)}`,
      'Click for details',
    ]
      .filter(Boolean)
      .join('\n'),
  }))
)

// dates = 7 na petsa (YYYY-MM-DD) ng isang linggo, Lunes-Linggo
const weekLayout = (dates) => {
  const first = dates[0]
  const last = dates[dates.length - 1]

  const items = []
  segments.value.forEach((seg) => {
    if (seg.end < first || seg.start > last) return
    const from = dates.findIndex((d) => d >= seg.start)
    const to = dates.reduce((acc, d, i) => (d <= seg.end ? i : acc), -1)
    items.push({ seg, from, to, contLeft: seg.start < first, contRight: seg.end > last })
  })

  items.sort(
    (a, b) =>
      a.from - b.from ||
      b.to - b.from - (a.to - a.from) ||
      a.seg.title.localeCompare(b.seg.title)
  )

  const laneEnds = []
  items.forEach((it) => {
    let lane = laneEnds.findIndex((end) => end < it.from)
    if (lane === -1) lane = laneEnds.length
    laneEnds[lane] = it.to
    it.lane = lane
  })

  const bars = items.filter((it) => it.lane < MAX_LANES)
  const counts = dates.map(() => 0)
  items
    .filter((it) => it.lane >= MAX_LANES)
    .forEach((it) => {
      for (let i = it.from; i <= it.to; i++) counts[i]++
    })
  const more = counts.map((count, idx) => ({ idx, count })).filter((m) => m.count > 0)
  const laneCount = bars.reduce((mx, b) => Math.max(mx, b.lane + 1), 0)

  return { first, dates, bars, more, laneCount }
}

// Ang 7 petsa ng linggo (Lunes-Linggo) na kinabibilangan ng isang araw
const weekDatesOf = (timestamp) => {
  const offset = (Number(timestamp.weekday) + 6) % 7
  const monday = addDays(timestamp.date, -offset)
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

// Taas na nire-reserve sa ilalim ng petsa para kasya ang mga bar
const spacerHeight = (timestamp) => {
  const layout = weekLayout(weekDatesOf(timestamp))
  const rows = layout.laneCount + (layout.more.length ? 1 : 0)
  return rows ? `${rows * 24 + 6}px` : '0px'
}

/* ---------- CLICK / DIALOG ---------- */
const dialogOpen = ref(false)
const activeSeg = ref(null) // napiling event (detalye)
const dayDate = ref(null) // napiling araw (listahan ng events)

const statusLabel = (status) => statuses.find((s) => s.value === status)?.label || status
const rangeLabel = (seg) =>
  seg.start === seg.end ? fmtLong(seg.start) : `${fmtLong(seg.start)} - ${fmtLong(seg.end)}`

const segmentsOn = (date) =>
  date ? segments.value.filter((seg) => seg.start <= date && seg.end >= date) : []

const daySegments = computed(() => segmentsOn(dayDate.value))

// Mobile agenda: events ng napiling araw
const agendaSegments = computed(() => segmentsOn(selectedDate.value))

// Oras ng event sa isang partikular na araw (para sa agenda)
const timesOn = (seg, date) => {
  const d = seg.days.find((x) => x.date === date)
  if (!d) return ''
  return [d.am && `AM ${d.am}`, d.pm && `PM ${d.pm}`].filter(Boolean).join('  •  ')
}

const openEvent = (seg) => {
  activeSeg.value = seg
  dialogOpen.value = true
  emit('event-click', seg)
}
const openDay = (date) => {
  activeSeg.value = null
  dayDate.value = date
  dialogOpen.value = true
}
const resetDialog = () => {
  activeSeg.value = null
  dayDate.value = null
}

// Mobile: i-tap ang araw para makita ang events niya sa ilalim
const onClickDay = (payload) => {
  if (!isMobile.value) return
  const ts = payload?.scope?.timestamp ?? payload?.timestamp
  if (ts?.date) selectedDate.value = ts.date
}

/* ---------- FULLSCREEN BOARD ---------- */
// Naka-save sa sessionStorage para hindi mawala ang fullscreen kapag nag-refresh ang browser
const FS_KEY = 'eventCalendar.fullscreen'
const readFullscreen = () => {
  try {
    return sessionStorage.getItem(FS_KEY) === '1'
  } catch {
    return false
  }
}
const writeFullscreen = (on) => {
  try {
    if (on) sessionStorage.setItem(FS_KEY, '1')
    else sessionStorage.removeItem(FS_KEY)
  } catch {
    /* private mode, atbp. - hayaan lang */
  }
}

const boardOpen = ref(readFullscreen()) // buksan agad kung fullscreen ang huli
watch(boardOpen, writeFullscreen)

// Kapag umalis sa dashboard (hal. nag-click ng event card), i-reset para
// hindi mag-fullscreen agad pagbalik sa dashboard.
// Hindi ito tatakbo sa refresh, kaya ito ang nagpapanatili ng fullscreen.
onBeforeUnmount(() => writeFullscreen(false))
const boardDay = ref(null) // null = buong buwan, 'YYYY-MM-DD' = isang araw lang
const boardPicker = ref(null)

const transitioning = ref(false)
const transitionMessage = ref('Loading events...')
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

const openBoard = async () => {
  boardDay.value = null
  transitionMessage.value = 'Loading events...'
  transitioning.value = true
  boardOpen.value = true
  await wait(600) // sandaling loading bago ipakita ang board
  transitioning.value = false
}

const closeBoard = async () => {
  transitionMessage.value = 'Returning to calendar...'
  transitioning.value = true
  await wait(500)
  boardOpen.value = false
  transitioning.value = false
}

// Pumili ng petsa sa mini calendar. Kapag ni-click ulit ang napili (null), balik sa buong buwan.
const onBoardPick = (val) => {
  if (!val) {
    boardDay.value = null
    return
  }
  boardDay.value = val
  selectedDate.value = val
}

// Sa board, lahat ng status ay ipinapakita (ang column na mismo ang filter)
const eventDatesForBoard = computed(() => events.value.map((e) => e.date.replace(/-/g, '/')))

const weekdayOf = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-PH', { weekday: 'short' })

// Itsura ng stat card ng bawat column (kapareho ng stat cards sa dashboard)
// link = value na tinatanggap ng goToEvents(status) sa DashboardPage
const CARD_META = {
  total: {
    icon: 'event',
    gradient: 'linear-gradient(135deg, #11998E, #38EF7D)',
    arrow: '#15a64b',
    arrowBg: '#effaf1',
    link: undefined,
  },
  upcoming: {
    icon: 'upcoming',
    gradient: 'linear-gradient(135deg, #ffbe35, #f4a900)',
    arrow: '#e5a000',
    arrowBg: '#fff8e8',
    link: 'up-coming',
  },
  ongoing: {
    icon: 'pending_actions',
    gradient: 'linear-gradient(135deg, #12a34a, #12a34a)',
    arrow: '#8248d5',
    arrowBg: '#f6f0ff',
    link: 'ongoing',
  },
  completed: {
    icon: 'task_alt',
    gradient: 'linear-gradient(135deg, #159bf0, #0879d8)',
    arrow: '#158de0',
    arrowBg: '#eef8ff',
    link: 'complete',
  },
}
const totalCard = CARD_META.total

const monthShort = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-PH', { month: 'short' })

// Oras ng event. Kung pareho ang oras sa lahat ng araw, isang beses lang ipapakita.
const timeRows = (seg) => {
  const first = seg.days[0]
  const same = seg.days.every((d) => d.am === first.am && d.pm === first.pm)
  if (same) return [{ key: 'all', label: '', am: first.am, pm: first.pm }]
  return seg.days.map((d) => ({
    key: d.date,
    label: `${weekdayOf(d.date)} ${Number(d.date.slice(8))}`,
    am: d.am,
    pm: d.pm,
  }))
}

const boardColumns = computed(() => {
  const month = selectedDate.value.slice(0, 7)
  const day = boardDay.value

  return statuses.map((s) => {
    // ISANG card bawat schedule (hindi bawat araw), kahit multi-day
    const runs = makeRuns(events.value.filter((e) => e.status === s.value))
      .filter((r) =>
        day ? r.start <= day && r.end >= day : r.start.slice(0, 7) <= month && r.end.slice(0, 7) >= month
      )
      .sort(
        (a, b) =>
          a.start.localeCompare(b.start) || a.end.localeCompare(b.end) || a.title.localeCompare(b.title)
      )

    // i-grupo ang mga card na pareho ang simula at dulo ng petsa
    const groups = []
    runs.forEach((r) => {
      const key = `${r.start}|${r.end}`
      let g = groups[groups.length - 1]
      if (!g || g.key !== key) {
        g = {
          key,
          weekday: weekdayOf(r.start),
          day: Number(r.start.slice(8)),
          multi: r.end !== r.start,
          endDay: Number(r.end.slice(8)),
          // ipakita ang buwan ng dulo kung iba sa buwan ng simula
          endMonth: r.end.slice(0, 7) !== r.start.slice(0, 7) ? monthShort(r.end) : '',
          items: [],
        }
        groups.push(g)
      }
      g.items.push({ ...r, times: timeRows(r) })
    })

    return {
      ...s,
      ...CARD_META[s.value],
      groups,
      count: new Set(runs.map((r) => r.scheduleId)).size,
    }
  })
})

const boardTotal = computed(
  () =>
    new Set(
      boardColumns.value.flatMap((c) => c.groups.flatMap((g) => g.items.map((e) => e.scheduleId)))
    ).size
)

// Arrow ng stat card: ang parent ang magbubukas ng listahan ng events (goToEvents sa DashboardPage)
const goToStatus = async (link) => {
  transitionMessage.value = 'Opening events...'
  transitioning.value = true
  await wait(400)
  emit('status-click', link)
  boardOpen.value = false
  transitioning.value = false
}

const goToEvent = async (e) => {
  transitionMessage.value = 'Opening event...'
  transitioning.value = true
  await wait(400)
  emit('view-event', e)
  boardOpen.value = false
  transitioning.value = false
}

/* ---------- HEAT MAP ---------- */
const maxCount = computed(() => {
  const counts = {}
  visibleEvents.value.forEach((e) => (counts[e.date] = (counts[e.date] || 0) + 1))
  return Math.max(1, ...Object.values(counts))
})

const heatColor = (date) => {
  const n = countFor(date)
  if (!n) return 'transparent'
  const alpha = 0.12 + (n / maxCount.value) * 0.5
  return `rgba(22, 184, 77, ${alpha.toFixed(2)})`
}

// Ipinapasa sa QCalendar para ang BUONG cell ang makulayan, hindi lang ang loob
const dayStyle = ({ scope }) => {
  const date = scope.timestamp.date
  const style = {}
  if (mode.value === 'heat') style.background = heatColor(date)
  // Mobile: may outline ang napiling araw
  if (isMobile.value && date === selectedDate.value) {
    style.boxShadow = 'inset 0 0 0 2px #16b84d'
  }
  return style
}

/* ---------- NAVIGATION ---------- */
// Lilipat sa ibang buwan, pinapanatili ang araw kung kaya
// (hal. 31 -> 30 kapag 30 lang ang araw ng buwan)
const moveToMonth = (year, month) => {
  const d = Number(selectedDate.value.split('-')[2])
  const lastDay = new Date(year, month, 0).getDate()
  selectedDate.value = `${year}-${pad(month)}-${pad(Math.min(d, lastDay))}`
}

// Kapag nag-next/prev ng buwan sa mini calendar, lilipat din ang malaking calendar
const onMiniNavigate = ({ year, month }) => {
  const [y, m] = selectedDate.value.split('-').map(Number)
  if (y === year && m === month) return // walang pagbabago, iwas loop
  moveToMonth(year, month)
  boardDay.value = null // lumipat ng buwan, kaya balik sa buong buwan
}

// Mobile: prev/next buwan
const shiftMonth = (n) => {
  const [y, m] = selectedDate.value.split('-').map(Number)
  const dt = new Date(y, m - 1 + n, 1)
  moveToMonth(dt.getFullYear(), dt.getMonth() + 1)
}

const goToday = () => {
  const today = new Date().toLocaleDateString('en-CA')
  selectedDate.value = today
  boardDay.value = null
  // ilipat din ang view ng mini calendar sa fullscreen board
  const [y, m] = today.split('-').map(Number)
  boardPicker.value?.setCalendarTo(y, m)
}
</script>

<style scoped>
.ec {
  --ec-accent: #16b84d;
  --ec-border: #e8edea;
  --ec-text: #243b4c;
  --ec-muted: #8a969c;

  padding: 16px 20px 20px;
  color: var(--ec-text);
}

/* HEADER */
.ec-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.ec-title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
}

.ec-tools {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ec-error {
  color: #c62828;
  font-size: 12px;
}

.ec-toggle {
  border: 1px solid var(--ec-border);
  border-radius: 8px;
}

.ec-today {
  width: 100%;
  margin-bottom: 12px;
  border-radius: 8px;
}

/* .ec-full {
  color: var(--ec-text);
} */

/* LAYOUT */
.ec-body {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

/* SIDEBAR */
.ec-side {
  border: 1px solid var(--ec-border);
  border-radius: 12px;
  padding: 12px;
  height: 100%;
}

/* q-date may minimum na 290px ang lapad, kaya 320px ang sidebar */
.ec-mini {
  width: 100%;
  max-width: 100%;
  box-shadow: none;
}

.ec-filter-title {
  margin: 14px 0 8px;
  padding-top: 12px;
  border-top: 1px solid var(--ec-border);
  font-weight: 600;
  font-size: 13px;
}

.ec-filter {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.ec-chip {
  display: inline-block;
  padding: 2px 10px;
  border: 1px solid;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
}

/* MAIN */
.ec-main {
  position: relative;
  /* para sa q-inner-loading */
  min-width: 0;
}

/* DAY CONTENT */
.ec-week {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  grid-auto-rows: 22px;
  row-gap: 2px;
  padding: 2px 0 4px;
}

.ec-bar {
  margin: 0 3px;
  padding: 0 8px;
  border-radius: 6px;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  line-height: 22px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
  transition: filter 0.15s;
}

.ec-bar:hover,
.ec-bar:focus-visible {
  filter: brightness(1.12);
  outline: none;
}

/* tuloy ang bar mula/papunta sa kalapit na linggo */
.ec-bar--cl {
  margin-left: 0;
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
}

.ec-bar--cr {
  margin-right: 0;
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}

.ec-more {
  align-self: center;
  padding-left: 8px;
  color: var(--ec-muted);
  font-size: 10px;
  cursor: pointer;
}

.ec-more:hover {
  color: var(--ec-text);
  text-decoration: underline;
}

/* DIALOG */
.ec-dialog {
  width: 750px;
  max-width: 92vw;
  color: #243b4c;
}

.ec-dialog-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 4px;
}

.ec-dialog-title {
  font-size: 16px;
  font-weight: 700;
  line-height: 1.3;
}

.ec-dialog-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-start;
}

.ec-info {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13px;
}

.ec-days {
  width: 100%;
  border-top: 1px solid #e8edea;
  padding-top: 8px;
}

.ec-day-row {
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 6px 0;
  font-size: 12px;
}

.ec-day-row span {
  color: #687a83;
}

.ec-dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.ec-heat {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  height: 100%;
  min-height: 70px;
  padding: 4px 8px 8px;
}

.ec-heat-label {
  color: var(--ec-muted);
  font-size: 10px;
}

.ec-heat-value {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.1;
}

.ec-dim {
  opacity: 0.45;
}

/* QCalendar overrides */
.ec-main :deep(.q-calendar-month) {
  border-radius: 12px;
  overflow: hidden;
  color: var(--ec-text);
}

.ec-main :deep(.q-calendar-month__day--label) {
  font-size: 12px;
}

/* RESPONSIVE */
@media (max-width: 1000px) {
  .ec-body {
    grid-template-columns: 1fr;
  }

  .ec-side {
    max-width: 320px;
  }
}

/* ---------- MOBILE CALENDAR ---------- */
.ec-m-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 0 8px;
}

.ec-m-month {
  font-size: 16px;
  font-weight: 700;
}

.ec-m-filters {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 10px;
}

.ec-chip--btn {
  cursor: pointer;
  white-space: nowrap;
  user-select: none;
}

.ec-chip--off {
  opacity: 0.4;
}

.ec-dots {
  display: flex;
  justify-content: center;
  gap: 3px;
  min-height: 10px;
  padding-top: 2px;
}

.ec-dot--sm {
  width: 6px;
  height: 6px;
}

.ec-agenda {
  margin-top: 14px;
}

.ec-agenda-title {
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 700;
}

.ec-agenda-empty {
  padding: 18px 0;
  color: var(--ec-muted);
  font-size: 13px;
  text-align: center;
}

.ec-agenda-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-start;
  margin-bottom: 8px;
  padding: 10px 12px;
  border: 1px solid var(--ec-border);
  border-left: 4px solid;
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
}

.ec-agenda-item:active {
  background: #f5faf6;
}

.ec-agenda-name {
  font-size: 13px;
  font-weight: 700;
}

.ec-agenda-meta {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #687a83;
  font-size: 12px;
}

@media (max-width: 599px) {
  .ec {
    padding: 10px 10px 16px;
  }

  .ec-head {
    flex-wrap: wrap;
    gap: 8px;
  }

  .ec-title {
    font-size: 18px;
  }

  .ec-heat {
    min-height: 36px;
    padding: 2px 4px 4px;
    align-items: center;
    justify-content: center;
  }

  .ec-heat-label {
    display: none;
  }

  .ec-heat-value {
    font-size: 14px;
  }

  .ec-main :deep(.q-calendar-month__day--label) {
    font-size: 11px;
  }

  .ec-dialog {
    max-width: 94vw;
  }
}

/* =========================================================
   FULLSCREEN BOARD
   Naka-teleport ang q-dialog sa labas ng .ec, kaya dito
   nakadeklara ang sariling CSS variables.
========================================================= */
.ecb {
  --b-border: #dfe7e2;
  --b-text: #243b4c;
  --b-muted: #74848c;
  --b-panel: #eaf0ec;
  --b-shadow: 0 3px 12px rgba(30, 70, 42, 0.055);

  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: #f6f8f7;
  color: var(--b-text);
}

/* HEADER */
.ecb-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 18px 24px 14px;
}

.ecb-title {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  line-height: 1.1;
}

.ecb-sub {
  margin: 4px 0 0;
  color: var(--b-muted);
  font-size: 13px;
}

.ecb-btn {
  border-color: var(--b-border);
  border-radius: 8px;
  padding: 0 12px;
  background: #fff;
}

/* BODY: 320px (calendar) + 3 status columns */
.ecb-body {
  position: relative; /* para sa .ecb-loading overlay */
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 320px repeat(3, minmax(0, 1fr));
  gap: 16px;
  padding: 0 24px 24px;
}

.ecb-col {
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* STAT CARD (kapareho ng dashboard) */
.ecb-stat {
  position: relative;
  flex: none;
  min-height: 116px;
  display: flex;
  align-items: center;
  padding: 18px;
  border-radius: 13px;
  background: #ffffff;
  box-shadow: var(--b-shadow);
}

.ecb-stat-icon {
  width: 62px;
  height: 62px;
  min-width: 62px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 13px;
  color: #ffffff;
}

.ecb-stat-content {
  margin-left: 15px;
}

.ecb-stat-label {
  color: #687a83;
  font-size: 12px;
}

.ecb-stat-value {
  margin-top: 2px;
  color: #14283b;
  font-size: 27px;
  line-height: 1.1;
  font-weight: 750;
  font-variant-numeric: tabular-nums;
}

.ecb-stat-change {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-top: 5px;
  color: #12a34a;
  font-size: 10px;
}

.ecb-stat-arrow {
  position: absolute;
  right: 15px;
  bottom: 15px;
  width: 29px;
  height: 29px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: 50%;
  cursor: pointer;
}

.ecb-stat-arrow:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

/* MINI CALENDAR
   q-date may minimum na 290px ang lapad: 320 - 2 * 12 padding = 296px */
.ecb-picker {
  padding: 12px;
  border-radius: 13px;
  background: #fff;
  box-shadow: var(--b-shadow);
}

.ecb-mini {
  width: 100%;
  max-width: 100%;
  box-shadow: none;
}

.ecb-hint {
  margin: 10px 4px 2px;
  color: var(--b-muted);
  font-size: 12px;
  line-height: 1.4;
}

/* LOADING: tinatakpan ang buong board (LoadingStatePage component) */
.ecb-loading {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f6f8f7;
}

/* LISTAHAN SA IBABA NG STAT CARD */
.ecb-col-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 4px 10px 10px;
  border-radius: 13px;
  background: var(--b-panel);
}

.ecb-empty {
  margin: 28px 8px;
  color: var(--b-muted);
  font-size: 13px;
  text-align: center;
}

/* petsa sa kaliwa, mga card sa kanan */
.ecb-group {
  display: grid;
  grid-template-columns: 42px minmax(0, 1fr);
  gap: 10px;
  padding: 12px 0 4px;
}

.ecb-group+.ecb-group {
  border-top: 1px solid var(--b-border);
}

.ecb-date {
  position: sticky;
  top: 8px;
  align-self: start;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* multi-day: buong taas ng group, may linya mula simula hanggang dulo */
.ecb-date--range {
  position: static;
  align-self: stretch;
  padding-bottom: 8px;
}

.ecb-date-pt {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.ecb-rail {
  flex: 1;
  width: 2px;
  min-height: 14px;
  margin: 6px 0;
  border-radius: 2px;
  background: var(--c);
  opacity: 0.35;
}

.ecb-dn--end {
  font-size: 18px;
}

.ecb-wd {
  color: var(--b-muted);
  font-size: 11px;
  font-weight: 600;
}

.ecb-dn {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}

.ecb-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-bottom: 8px;
}

.ecb-card {
  padding: 10px 12px;
  border: 1px solid var(--b-border);
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
  transition: border-color 0.15s;
}

.ecb-card:hover {
  border-color: var(--c);
}

.ecb-card:focus-visible {
  outline: 2px solid var(--c);
  outline-offset: 2px;
}

.ecb-card-title {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.35;
}

.ecb-meta {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 6px;
  color: var(--b-muted);
  font-size: 12px;
}

.ecb-times {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px dashed var(--b-border);
  color: var(--b-muted);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.ecb-time-row {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ecb-time-day {
  color: var(--b-text);
  font-weight: 600;
}

.ecb-times b {
  display: inline-block;
  min-width: 64px;
  white-space: nowrap;
  color: var(--c);
  font-weight: 700;
}

/* BOARD RESPONSIVE */
@media (max-width: 1100px) {
  .ecb-body {
    grid-template-columns: repeat(3, minmax(260px, 1fr));
    align-content: start;
    overflow: auto;
  }

  .ecb-col--side {
    grid-column: 1 / -1;
    max-width: 320px;
  }

  .ecb-col-body {
    max-height: 60vh;
  }
}

@media (max-width: 700px) {
  .ecb-head {
    padding: 12px 14px 10px;
  }

  .ecb-title {
    font-size: 20px;
  }

  .ecb-body {
    grid-template-columns: minmax(0, 1fr);
    padding: 0 14px 16px;
  }
}
</style>