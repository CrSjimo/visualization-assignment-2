<script setup lang="ts">
import * as d3 from 'd3'
import { computed } from 'vue'
import type { Passenger } from '../views/DashboardView.vue'

const props = defineProps<{ passengers: Passenger[] }>()

const width = 560
const height = 360
const margin = { top: 24, right: 24, bottom: 54, left: 54 }

const rows = computed(() => {
  const labels = [
    { key: 'female-1', label: '女性 一等舱', sex: 'female', pclass: 1 },
    { key: 'female-2', label: '女性 二等舱', sex: 'female', pclass: 2 },
    { key: 'female-3', label: '女性 三等舱', sex: 'female', pclass: 3 },
    { key: 'male-1', label: '男性 一等舱', sex: 'male', pclass: 1 },
    { key: 'male-2', label: '男性 二等舱', sex: 'male', pclass: 2 },
    { key: 'male-3', label: '男性 三等舱', sex: 'male', pclass: 3 },
  ] as const

  return labels.map((item) => {
    const group = props.passengers.filter((p) => p.sex === item.sex && p.pclass === item.pclass)
    const survived = d3.sum(group, (p) => p.survived)
    return {
      ...item,
      count: group.length,
      rate: group.length ? survived / group.length : 0,
    }
  })
})

const x = computed(() =>
  d3.scaleBand(rows.value.map((d) => d.label), [margin.left, width - margin.right]).padding(0.22),
)
const y = d3.scaleLinear([0, 1], [height - margin.bottom, margin.top])
const color = d3.scaleOrdinal<string>().domain(['female', 'male']).range(['#b94e64', '#1d6f8f'])
const ticks = y.ticks(5)
</script>

<template>
  <div>
    <div class="section-title">
      <div>
        <h2>性别 × 舱位生还率</h2>
        <p class="muted">柱高表示该组乘客的生还比例。</p>
      </div>
    </div>
    <svg class="chart-svg" :viewBox="`0 0 ${width} ${height}`" role="img">
      <g class="grid">
        <line
          v-for="tick in ticks"
          :key="tick"
          :x1="margin.left"
          :x2="width - margin.right"
          :y1="y(tick)"
          :y2="y(tick)"
        />
      </g>
      <g class="axis">
        <line :x1="margin.left" :x2="margin.left" :y1="margin.top" :y2="height - margin.bottom" />
        <line :x1="margin.left" :x2="width - margin.right" :y1="height - margin.bottom" :y2="height - margin.bottom" />
        <g v-for="tick in ticks" :key="`y-${tick}`">
          <text :x="margin.left - 10" :y="y(tick) + 4" text-anchor="end">{{ d3.format('.0%')(tick) }}</text>
        </g>
        <g v-for="row in rows" :key="row.key">
          <text
            :x="(x(row.label) ?? 0) + x.bandwidth() / 2"
            :y="height - margin.bottom + 20"
            text-anchor="middle"
          >
            {{ row.label.replace(' ', '\n') }}
          </text>
        </g>
      </g>
      <rect
        v-for="row in rows"
        :key="row.key"
        :x="x(row.label)"
        :y="y(row.rate)"
        :width="x.bandwidth()"
        :height="height - margin.bottom - y(row.rate)"
        :fill="color(row.sex)"
        rx="5"
      >
        <title>{{ row.label }}：{{ d3.format('.1%')(row.rate) }}，{{ row.count }} 人</title>
      </rect>
      <text
        v-for="row in rows"
        :key="`label-${row.key}`"
        :x="(x(row.label) ?? 0) + x.bandwidth() / 2"
        :y="y(row.rate) - 8"
        text-anchor="middle"
        class="value-label"
      >
        {{ row.count ? d3.format('.0%')(row.rate) : '-' }}
      </text>
    </svg>
  </div>
</template>

<style scoped>
.value-label {
  fill: #172026;
  font-size: 13px;
  font-weight: 800;
}
</style>
