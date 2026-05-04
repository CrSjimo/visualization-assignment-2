<script setup lang="ts">
import * as d3 from 'd3'
import { computed } from 'vue'
import type { Passenger } from '../views/DashboardView.vue'

const props = defineProps<{ passengers: Passenger[] }>()

const width = 560
const height = 360
const margin = { top: 24, right: 24, bottom: 46, left: 54 }
const bins = computed(() => {
  const thresholds = d3.range(0, 90, 10)
  return thresholds.slice(0, -1).map((start) => {
    const end = start + 10
    const group = props.passengers.filter((p) => p.age !== null && p.age >= start && p.age < end)
    return {
      label: `${start}-${end}`,
      survived: group.filter((p) => p.survived === 1).length,
      died: group.filter((p) => p.survived === 0).length,
    }
  })
})

const maxTotal = computed(() => d3.max(bins.value, (d) => d.survived + d.died) ?? 1)
const x = computed(() =>
  d3.scaleBand(bins.value.map((d) => d.label), [margin.left, width - margin.right]).padding(0.18),
)
const y = computed(() => d3.scaleLinear([0, maxTotal.value], [height - margin.bottom, margin.top]).nice())
const ticks = computed(() => y.value.ticks(5))
</script>

<template>
  <div>
    <div class="section-title">
      <div>
        <h2>年龄段生还分布</h2>
        <p class="muted">蓝色为生还人数，红色为遇难人数。</p>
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
        <text v-for="tick in ticks" :key="tick" :x="margin.left - 10" :y="y(tick) + 4" text-anchor="end">
          {{ tick }}
        </text>
        <text
          v-for="bin in bins"
          :key="bin.label"
          :x="(x(bin.label) ?? 0) + x.bandwidth() / 2"
          :y="height - margin.bottom + 22"
          text-anchor="middle"
        >
          {{ bin.label }}
        </text>
      </g>
      <g v-for="bin in bins" :key="bin.label">
        <rect
          :x="x(bin.label)"
          :y="y(bin.survived)"
          :width="x.bandwidth()"
          :height="height - margin.bottom - y(bin.survived)"
          fill="#1d6f8f"
          rx="4"
        >
          <title>{{ bin.label }} 岁，生还 {{ bin.survived }} 人</title>
        </rect>
        <rect
          :x="x(bin.label)"
          :y="y(bin.survived + bin.died)"
          :width="x.bandwidth()"
          :height="y(bin.survived) - y(bin.survived + bin.died)"
          fill="#b94e64"
          rx="4"
        >
          <title>{{ bin.label }} 岁，遇难 {{ bin.died }} 人</title>
        </rect>
      </g>
      <g class="legend">
        <rect x="380" y="18" width="12" height="12" fill="#1d6f8f" rx="2" />
        <text x="398" y="29">生还</text>
        <rect x="446" y="18" width="12" height="12" fill="#b94e64" rx="2" />
        <text x="464" y="29">遇难</text>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.legend text {
  fill: #52656b;
  font-size: 13px;
  font-weight: 700;
}
</style>
