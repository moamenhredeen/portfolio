<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

type Request = {
  id: number
  query: string
  state: 'pending' | 'aborted' | 'resolved'
  delay: number
  progress: number
}
const requests = ref<Request[]>([])
const result = ref('No result yet')
const cancelPrevious = ref(true)
let controller: AbortController | undefined
let id = 0

function fakeRequest(query: string, delay: number, signal: AbortSignal) {
  const request: Request = { id: ++id, query, state: 'pending', delay, progress: 0 }
  const startedAt = performance.now()
  requests.value.push(request)

  return new Promise<string>((resolve, reject) => {
    const progressTimer = setInterval(() => {
      request.progress = Math.min(100, ((performance.now() - startedAt) / delay) * 100)
    }, 16)
    const timer = setTimeout(() => {
      clearInterval(progressTimer)
      resolve(query)
    }, delay)

    signal.addEventListener('abort', () => {
      clearTimeout(timer)
      clearInterval(progressTimer)
      reject(new DOMException('Aborted', 'AbortError'))
    }, { once: true })
  }).then(value => {
    request.progress = 100
    request.state = 'resolved'
    result.value = value
  }).catch(error => {
    if (error.name === 'AbortError') request.state = 'aborted'
  })
}

function runRace() {
  requests.value = []; result.value = 'Waiting…'; id = 0
  const scenarios = [{ query: 'g', delay: 1000 }, { query: 'ge', delay: 650 }, { query: 'germany', delay: 250 }]
  scenarios.forEach((scenario, index) => setTimeout(() => {
    if (cancelPrevious.value) controller?.abort()
    controller = new AbortController()
    fakeRequest(scenario.query, scenario.delay, controller.signal)
  }, index * 120))
}
onBeforeUnmount(() => controller?.abort())
</script>

<template>
  <div class="race">
    <div class="controls">
      <button type="button" class="primary" @click="runRace">Run request race</button>
      <label><input v-model="cancelPrevious" type="checkbox"> Abort the previous request</label>
    </div>
    <div class="requests">
      <p v-if="!requests.length" class="empty">The first request is the slowest; the last is the fastest.</p>
      <div v-for="request in requests" :key="request.id" class="request" :class="request.state">
        <div class="request__meta">
          <code>{{ request.query }}</code>
          <span>{{ request.delay }} ms</span>
          <span class="state">{{ request.state }}</span>
        </div>
        <div
          class="progress"
          role="progressbar"
          :aria-label="`Request for ${request.query}`"
          :aria-valuenow="Math.round(request.progress)"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <span :style="{ width: `${request.progress}%` }" />
        </div>
      </div>
    </div>
    <p class="result">Rendered result: <strong>{{ result }}</strong></p>
  </div>
</template>

<style scoped>
.race { --pending: var(--prot-color-yellow-fg); --resolved: var(--prot-color-green-fg); }
.controls { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 1.25rem; margin-bottom: 0.75rem; }
.controls label { display: flex; align-items: center; gap: 0.4rem; }
.requests { display: grid; gap: 0.4rem; min-height: 6rem; align-content: start; }
.empty { margin: 0; color: var(--prot-color-base-dim-fg); }
.request { padding: 0.4rem 0.6rem; border-left: 3px solid var(--pending); background: var(--prot-color-base-bg); }
.request__meta { display: grid; grid-template-columns: 1fr 1fr 1fr; margin-bottom: 0.35rem; }
.request__meta code { color: inherit; }
.state { text-align: right; color: var(--pending); }
.progress { height: 0.35rem; overflow: hidden; background: var(--rule); }
.progress span { display: block; height: 100%; background: var(--pending); transition: width 50ms linear; }
.resolved { border-color: var(--resolved); }
.resolved .state { color: var(--resolved); }
.resolved .progress span { background: var(--resolved); }
.aborted { border-color: var(--rule); color: var(--prot-color-base-dim-fg); }
.aborted .request__meta { text-decoration: line-through; }
.aborted .state { color: inherit; }
.aborted .progress span { background: var(--prot-color-base-dim-fg); opacity: 0.5; }
.result { margin: 0.75rem 0 0; }
</style>
