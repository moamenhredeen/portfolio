<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

const queued = ref(0)
const processed = ref(0)
const status = ref('No work queued')
let handle: number | undefined

type IdleWindow = Window & { requestIdleCallback?: (callback: (deadline: { timeRemaining: () => number; didTimeout: boolean }) => void, options?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void }

function schedule() {
  queued.value += 20
  status.value = 'Waiting for idle time…'
  if (handle !== undefined) return
  const browser = window as IdleWindow

  if (!browser.requestIdleCallback) {
    handle = window.setTimeout(() => process({ timeRemaining: () => 50, didTimeout: true }), 50)
    return
  }
  handle = browser.requestIdleCallback(process, { timeout: 1000 })
}

function process(deadline: { timeRemaining: () => number; didTimeout: boolean }) {
  handle = undefined
  let allowance = Math.max(1, Math.floor(deadline.timeRemaining() / 2))
  while (queued.value > 0 && allowance-- > 0) { queued.value--; processed.value++ }
  status.value = queued.value ? 'Yielded; waiting for another idle period…' : 'Queue complete'
  if (queued.value) scheduleNext()
}

function scheduleNext() {
  const browser = window as IdleWindow
  handle = browser.requestIdleCallback ? browser.requestIdleCallback(process, { timeout: 1000 }) : window.setTimeout(() => process({ timeRemaining: () => 50, didTimeout: true }), 50)
}

function reset() {
  const browser = window as IdleWindow
  if (handle !== undefined) { browser.cancelIdleCallback?.(handle); clearTimeout(handle) }
  handle = undefined; queued.value = 0; processed.value = 0; status.value = 'No work queued'
}
onBeforeUnmount(reset)
</script>

<template>
  <div class="idle">
    <div class="controls">
      <button type="button" class="primary" @click="schedule">Queue 20 tasks</button>
      <button type="button" @click="reset">Reset</button>
    </div>
    <div class="meter"><span :style="{ width: `${processed / Math.max(1, processed + queued) * 100}%` }" /></div>
    <div class="stats">
      <span><strong>{{ processed }}</strong> processed</span>
      <span><strong>{{ queued }}</strong> waiting</span>
      <span class="status">{{ status }}</span>
    </div>
  </div>
</template>

<style scoped>
.controls { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.75rem; }
.meter { height: 0.75rem; border: 1px solid var(--prot-color-base-dim-fg); background: var(--prot-color-base-bg); }
.meter span { display: block; height: 100%; background: var(--prot-color-base-link-fg); transition: width 0.2s; }
.stats { display: flex; flex-wrap: wrap; gap: 0.25rem 1.25rem; margin-top: 0.5rem; }
.stats strong { font-variant-numeric: tabular-nums; }
.status { margin-left: auto; color: var(--prot-color-base-dim-fg); }
@media (max-width: 600px) { .status { width: 100%; margin: 0; } }
</style>
