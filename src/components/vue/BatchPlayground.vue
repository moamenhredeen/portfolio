<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

type Batch = { id: number; items: number[] }
const queue = ref<number[]>([])
const batches = ref<Batch[]>([])
let itemId = 0
let batchId = 0
let flushTimer: ReturnType<typeof setTimeout> | undefined
let burstTimer: ReturnType<typeof setInterval> | undefined

function add() {
  queue.value.push(++itemId)
  if (!flushTimer) flushTimer = setTimeout(flush, 700)
}
function flush() {
  if (queue.value.length) batches.value.unshift({ id: ++batchId, items: [...queue.value] })
  queue.value = []
  flushTimer = undefined
}
function burst() {
  let count = 0
  burstTimer = setInterval(() => {
    add()
    if (++count === 10) { clearInterval(burstTimer); burstTimer = undefined }
  }, 70)
}
function reset() {
  if (flushTimer) clearTimeout(flushTimer)
  if (burstTimer) clearInterval(burstTimer)
  flushTimer = burstTimer = undefined
  queue.value = []; batches.value = []; itemId = batchId = 0
}
onBeforeUnmount(reset)
</script>

<template>
  <div class="batch">
    <div class="controls">
      <button type="button" class="primary" @click="add">Add item</button>
      <button type="button" @click="burst">Add 10 quickly</button>
      <button type="button" @click="reset">Reset</button>
    </div>
    <div class="queue">
      <span class="queue__label">Waiting</span>
      <span v-if="!queue.length" class="empty">Queue is empty</span>
      <i v-for="item in queue" :key="item">{{ item }}</i>
    </div>
    <div class="results">
      <p v-if="!batches.length" class="empty">Completed batches will appear here.</p>
      <div v-for="batch in batches.slice(0, 3)" :key="batch.id" class="batch-row">
        <span>Batch {{ batch.id }}</span>
        <span>{{ batch.items.join(' · ') }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.controls { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.75rem; }
.queue {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  min-height: 3rem;
  padding: 0.5rem 0.75rem;
  border: 1px dashed var(--prot-color-base-dim-fg);
  background: var(--prot-color-base-bg);
}
.queue__label { margin-right: 0.5rem; font-weight: 700; }
.queue i {
  display: grid;
  width: 1.65rem;
  height: 1.65rem;
  place-items: center;
  border-radius: 50%;
  color: var(--prot-color-base-bg);
  background: var(--prot-color-base-link-fg);
  font-size: 0.8em;
  font-style: normal;
  animation: arrive 0.2s ease-out;
}
.empty { margin: 0; color: var(--prot-color-base-dim-fg); }
.results { display: grid; gap: 0.35rem; margin-top: 0.75rem; }
.batch-row { display: grid; grid-template-columns: 6rem 1fr; }
.batch-row span:first-child { color: var(--prot-color-base-dim-fg); }
@keyframes arrive { from { transform: scale(0.3); opacity: 0; } }
</style>
