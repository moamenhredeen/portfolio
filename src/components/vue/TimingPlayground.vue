<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'

type Lane = 'event' | 'throttle' | 'debounce'
type Mark = { id: number; lane: Lane; label: string }

const wait = ref(500)
const marks = ref<Mark[]>([])
const running = ref(false)
const counts = ref<Record<Lane, number>>({ event: 0, throttle: 0, debounce: 0 })

let sequence = 0
let lastThrottleCall = 0
let throttleTimer: ReturnType<typeof setTimeout> | undefined
let debounceTimer: ReturnType<typeof setTimeout> | undefined
let burstTimer: ReturnType<typeof setInterval> | undefined
let latestLabel = ''

const lanes: { id: Lane; name: string; note: string }[] = [
  { id: 'event', name: 'No control', note: 'Runs for every event' },
  { id: 'throttle', name: 'Throttle', note: 'At most once per interval' },
  { id: 'debounce', name: 'Debounce', note: 'After the events stop' },
]

const intervalLabel = computed(() => `${wait.value} ms`)

function addMark(lane: Lane, label: string) {
  const id = ++sequence
  marks.value.push({ id, lane, label })
  counts.value[lane]++

  window.setTimeout(() => {
    marks.value = marks.value.filter(mark => mark.id !== id)
  }, 3600)
}

function runThrottle(label: string) {
  latestLabel = label
  const remaining = wait.value - (performance.now() - lastThrottleCall)

  if (remaining <= 0) {
    if (throttleTimer) clearTimeout(throttleTimer)
    throttleTimer = undefined
    lastThrottleCall = performance.now()
    addMark('throttle', label)
    return
  }

  if (!throttleTimer) {
    throttleTimer = setTimeout(() => {
      lastThrottleCall = performance.now()
      throttleTimer = undefined
      addMark('throttle', latestLabel)
    }, remaining)
  }
}

function runDebounce(label: string) {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => addMark('debounce', label), wait.value)
}

function emitEvent(label = String(counts.value.event + 1)) {
  addMark('event', label)
  runThrottle(label)
  runDebounce(label)
}

function runBurst() {
  if (running.value) return

  running.value = true
  let emitted = 0
  emitEvent(String(++emitted))

  burstTimer = setInterval(() => {
    emitEvent(String(++emitted))
    if (emitted === 12) {
      clearInterval(burstTimer)
      burstTimer = undefined
      running.value = false
    }
  }, 100)
}

function reset() {
  if (throttleTimer) clearTimeout(throttleTimer)
  if (debounceTimer) clearTimeout(debounceTimer)
  if (burstTimer) clearInterval(burstTimer)

  throttleTimer = undefined
  debounceTimer = undefined
  burstTimer = undefined
  lastThrottleCall = 0
  running.value = false
  marks.value = []
  counts.value = { event: 0, throttle: 0, debounce: 0 }
}

onBeforeUnmount(reset)
</script>

<template>
  <div class="timing">
    <p class="demo-hint">Run a burst of 12 events, 100 ms apart. Each moving dot is a function call.</p>

    <div class="controls">
      <button type="button" class="primary" :disabled="running" @click="runBurst">
        {{ running ? 'Burst running…' : 'Run event burst' }}
      </button>
      <button type="button" @click="emitEvent()">Emit one</button>
      <button type="button" @click="reset">Reset</button>
      <label>
        Interval
        <input v-model.number="wait" type="range" min="200" max="1000" step="100">
        <output>{{ intervalLabel }}</output>
      </label>
    </div>

    <div class="legend" aria-hidden="true">
      <span>now</span>
      <span>3 seconds ago</span>
    </div>

    <div class="lanes" aria-live="polite">
      <div v-for="lane in lanes" :key="lane.id" class="lane">
        <div class="lane__label">
          <strong>{{ lane.name }}</strong>
          <span>{{ lane.note }}</span>
        </div>
        <div class="track">
          <i
            v-for="mark in marks.filter(item => item.lane === lane.id)"
            :key="mark.id"
            class="mark"
            :class="`mark--${lane.id}`"
            :title="`Call ${mark.label}`"
          >{{ mark.label }}</i>
        </div>
        <output class="count">{{ counts[lane.id] }}</output>
      </div>
    </div>
  </div>
</template>

<style scoped>
.controls { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin: 0.75rem 0 1rem; }
label { display: flex; align-items: center; gap: 0.5rem; margin-left: auto; color: var(--prot-color-base-dim-fg); }
label output { min-width: 4.5em; color: var(--prot-color-base-fg); text-align: right; font-variant-numeric: tabular-nums; }
input { width: 8rem; }

.legend { display: flex; justify-content: space-between; margin: 0 2.5rem 0.25rem 9rem; color: var(--prot-color-base-dim-fg); font-size: 0.85em; }
.lanes { border-block: 1px solid var(--rule); }
.lane { display: grid; grid-template-columns: 8.5rem 1fr 2rem; gap: 0.5rem; align-items: center; min-height: 3.5rem; }
.lane + .lane { border-top: 1px solid var(--rule); }
.lane__label { display: flex; flex-direction: column; line-height: 1.3; }
.lane__label span { color: var(--prot-color-base-dim-fg); font-size: 0.85em; }
.track {
  position: relative;
  height: 2.15rem;
  overflow: hidden;
  border-left: 1px solid var(--prot-color-base-dim-fg);
  background: repeating-linear-gradient(90deg, transparent 0, transparent calc(25% - 1px), var(--rule) 25%), var(--prot-color-base-bg);
}
.mark {
  position: absolute;
  top: 0.3rem;
  right: -0.9rem;
  display: grid;
  place-items: center;
  width: 1.55rem;
  height: 1.55rem;
  border-radius: 50%;
  color: var(--prot-color-base-bg);
  background: var(--prot-color-base-dim-fg);
  font-size: 0.7em;
  font-style: normal;
  font-weight: 700;
  animation: travel 3.5s linear forwards;
}
.mark--throttle { background: var(--prot-color-base-link-fg); }
.mark--debounce { background: var(--prot-color-magenta-fg); }
.count { font-weight: 700; text-align: right; font-variant-numeric: tabular-nums; }

@keyframes travel { to { transform: translateX(calc(-100% - 30rem)); opacity: 0.15; } }

@media (max-width: 600px) {
  label { width: 100%; margin: 0.25rem 0 0; }
  input { flex: 1; }
  .legend { margin-left: 6.5rem; }
  .lane { grid-template-columns: 6rem 1fr 1.5rem; }
}
</style>
