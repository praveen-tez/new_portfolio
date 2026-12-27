<script setup lang="ts">
// The line chart of visits per day, drawn as SVG in the accent colour. Move the pointer (or a finger) over it to read any day.
const props = defineProps<{ t: any }>()

const pad = 8
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const n = computed(() => props.t.series.length)
const step = computed(() => (props.t.chart.width - 2 * pad) / Math.max(n.value - 1, 1))
function dayLabel(i: number) {
  const [y, m, d] = String(props.t.start).split('-').map(Number)
  const date = new Date(y!, m! - 1, d! + i)
  return date.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }) || `${date.getDate()} ${MONTHS[date.getMonth()]}`
}
const px = (i: number) => ((pad + i * step.value) / props.t.chart.width) * 100
const py = (v: number) => ((props.t.chart.height - pad - (v / props.t.chart.max) * (props.t.chart.height - 2 * pad)) / props.t.chart.height) * 100

// A smooth curve through the points (monotone cubic: soft bends, never dips below zero or overshoots a peak)
const points = computed(() => props.t.series.map((v: number, i: number) => [pad + i * step.value, props.t.chart.height - pad - (v / props.t.chart.max) * (props.t.chart.height - 2 * pad)] as [number, number]))
const curve = computed(() => {
  const p = points.value
  if (p.length < 2) return ''
  const dx = p.slice(1).map((q, i) => q[0] - p[i]![0]), m = p.slice(1).map((q, i) => (q[1] - p[i]![1]) / dx[i]!)
  const t = [m[0]!]
  for (let i = 1; i < m.length; i++) t.push(m[i - 1]! * m[i]! <= 0 ? 0 : (m[i - 1]! + m[i]!) / 2)
  t.push(m[m.length - 1]!)
  for (let i = 0; i < m.length; i++) {
    if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue }
    const a = t[i]! / m[i]!, b = t[i + 1]! / m[i]!, s = a * a + b * b
    if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]!; t[i + 1] = k * b * m[i]! }
  }
  let d = `M${p[0]![0].toFixed(2)},${p[0]![1].toFixed(2)}`
  for (let i = 0; i < p.length - 1; i++) {
    const h = dx[i]! / 3
    d += ` C${(p[i]![0] + h).toFixed(2)},${(p[i]![1] + t[i]! * h).toFixed(2)} ${(p[i + 1]![0] - h).toFixed(2)},${(p[i + 1]![1] - t[i + 1]! * h).toFixed(2)} ${p[i + 1]![0].toFixed(2)},${p[i + 1]![1].toFixed(2)}`
  }
  return d
})
const area = computed(() => curve.value ? `${curve.value} L${points.value.at(-1)![0].toFixed(2)},${props.t.chart.height - pad} L${points.value[0]![0].toFixed(2)},${props.t.chart.height - pad} Z` : '')

const box = ref<HTMLElement>()
const active = ref<number | null>(null)
function move(e: PointerEvent) {
  const r = box.value?.getBoundingClientRect(); if (!r || !n.value) return
  const x = ((e.clientX - r.left) / r.width) * props.t.chart.width
  active.value = Math.max(0, Math.min(n.value - 1, Math.round((x - pad) / step.value)))
}
const leave = () => { active.value = null }
// the tooltip flips to the left side near the right edge so it never leaves the chart
const flip = computed(() => active.value !== null && px(active.value) > 70)
</script>

<template>
  <div class="s-chart">
    <div ref="box" class="s-chart-plot" @pointermove="move" @pointerdown="move" @pointerleave="leave">
      <svg :viewBox="`0 0 ${t.chart.width} ${t.chart.height}`" preserveAspectRatio="none" role="img" :aria-label="`Page views per day, ${t.total} in total`">
        <g class="s-chart-grid">
          <line x1="0" :x2="t.chart.width" y1="8" y2="8" /><line x1="0" :x2="t.chart.width" y1="68" y2="68" />
          <line x1="0" :x2="t.chart.width" y1="132" y2="132" /><line x1="0" :x2="t.chart.width" y1="192" y2="192" />
        </g>
        <g v-if="t.total" class="s-chart-draw">
          <path :d="area" class="s-chart-area" />
          <path :d="curve" class="s-chart-line" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round" />
        </g>
      </svg>
      <template v-if="t.total && active !== null">
        <span class="s-chart-cross" :style="{ left: px(active) + '%' }"></span>
        <span class="s-chart-dot" :style="{ left: px(active) + '%', top: py(t.series[active]) + '%' }"></span>
        <div class="s-chart-tip" :class="{ 'is-flip': flip }" :style="{ left: px(active) + '%' }" role="status">
          <b>{{ t.series[active] }}</b> {{ t.series[active] === 1 ? 'visit' : 'visits' }}<small>{{ dayLabel(active) }}</small>
        </div>
      </template>
    </div>
    <span class="s-chart-max">{{ t.chart.max }}</span>
    <div class="s-chart-x"><span v-for="d in t.labels" :key="d">{{ d }}</span></div>
    <div v-if="!t.total" class="s-chart-empty"><AdminEmpty art="chart" title="No visits counted yet" bare><p>Numbers appear here as people visit your site.</p></AdminEmpty></div>
  </div>
</template>
