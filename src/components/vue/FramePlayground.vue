<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

const rawEvents = ref(0)
const renderedFrames = ref(0)
const pointer = ref({ x: 50, y: 50 })
let frame: number | undefined
let latest = { x: 50, y: 50 }

function move(event: PointerEvent) {
  const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect()
  latest = {
    x: ((event.clientX - bounds.left) / bounds.width) * 100,
    y: ((event.clientY - bounds.top) / bounds.height) * 100,
  }
  rawEvents.value++

  if (frame !== undefined) return
  frame = requestAnimationFrame(() => {
    pointer.value = latest
    renderedFrames.value++
    frame = undefined
  })
}

function reset() {
  rawEvents.value = 0
  renderedFrames.value = 0
}

onBeforeUnmount(() => frame !== undefined && cancelAnimationFrame(frame))
</script>

<template>
  <div class="frame">
    <div class="controls">
      <p class="demo-hint">Move your pointer over the grid.</p>
      <button type="button" @click="reset">Reset</button>
    </div>
    <div class="stage" @pointermove="move">
      <span class="cursor" :style="{ left: `${pointer.x}%`, top: `${pointer.y}%` }" />
    </div>
    <div class="stats">
      <p><strong>{{ rawEvents }}</strong> pointer events</p>
      <p><strong>{{ renderedFrames }}</strong> visual updates</p>
      <p><strong>{{ rawEvents - renderedFrames }}</strong> calls coalesced</p>
    </div>
  </div>
</template>

<style scoped>
.controls { display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: 0.75rem; }
.stage {
  position: relative;
  height: 10rem;
  overflow: hidden;
  border: 1px solid var(--rule);
  background:
    repeating-linear-gradient(0deg, transparent 0, transparent 23px, var(--rule) 24px),
    repeating-linear-gradient(90deg, transparent 0, transparent 23px, var(--rule) 24px),
    var(--prot-color-base-bg);
  touch-action: none;
  cursor: crosshair;
}
.cursor {
  position: absolute;
  width: 1rem;
  height: 1rem;
  border: 2px solid var(--prot-color-base-link-fg);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.5rem; margin-top: 0.75rem; }
.stats p { margin: 0; color: var(--prot-color-base-dim-fg); text-align: center; }
.stats strong { display: block; color: var(--prot-color-base-fg); font-size: 1.2em; font-variant-numeric: tabular-nums; }
@media (max-width: 520px) { .stage { height: 8rem; } }
</style>
