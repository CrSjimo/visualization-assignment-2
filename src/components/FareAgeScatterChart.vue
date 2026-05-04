<script setup lang="ts">
import * as d3 from 'd3'
import { computed } from 'vue'
import type { Passenger } from '../views/DashboardView.vue'

const props = defineProps<{ passengers: Passenger[] }>()

const width = 1160
const height = 430
const margin = { top: 24, right: 34, bottom: 54, left: 64 }

const rows = computed(() => props.passengers.filter((p) => p.age !== null && Number.isFinite(p.fare)))
const maxFare = computed(() => d3.quantile(rows.value.map((d) => d.fare).sort(d3.ascending), 0.98) ?? 520)
const x = d3.scaleLinear([0, 80], [margin.left, width - margin.right])
const y = computed(() => d3.scaleLinear([0, Math.max(60, maxFare.value)], [height - margin.bottom, margin.top]).nice())
const color = d3.scaleOrdinal<number, string>().domain([1, 2, 3]).range(['#f0b429', '#1d6f8f', '#b94e64'])
const xTicks = x.ticks(8)
const yTicks = computed(() => y.value.ticks(6))
</script>

<template>
  <div>
    <div class="section-title">
      <div>
        <h2>票价、年龄与生还结果</h2>
        <p class="muted">颜色表示舱位，实心点表示生还，空心点表示遇难；票价坐标按 98 分位截断以减少极端值挤压。</p>
      </div>
    </div>
    <svg class="chart-svg" :viewBox="`0 0 ${width} ${height}`" role="img">
      <g class="grid">
        <line
          v-for="tick in yTicks"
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
        <text v-for="tick in xTicks" :key="tick" :x="x(tick)" :y="height - margin.bottom + 24" text-anchor="middle">
          {{ tick }}
        </text>
        <text v-for="tick in yTicks" :key="tick" :x="margin.left - 10" :y="y(tick) + 4" text-anchor="end">
          £{{ tick }}
        </text>
        <text :x="width / 2" :y="height - 12" text-anchor="middle">年龄</text>
        <text :x="-height / 2" y="18" transform="rotate(-90)" text-anchor="middle">票价</text>
      </g>
      <circle
        v-for="row in rows"
        :key="row.id"
        :cx="x(row.age ?? 0)"
        :cy="y(Math.min(row.fare, maxFare))"
        :r="row.survived ? 5 : 4"
        :fill="row.survived ? color(row.pclass) : '#ffffff'"
        :stroke="color(row.pclass)"
        :stroke-width="row.survived ? 1 : 2"
        :opacity="row.survived ? 0.78 : 0.55"
      >
        <title>
          {{ row.name }}&#10;{{ row.pclass }}等舱 / {{ row.sex === 'female' ? '女性' : '男性' }} / {{ row.age }}岁 / £{{ row.fare.toFixed(1) }} / {{ row.survived ? '生还' : '遇难' }}
        </title>
      </circle>
      <g class="legend">
        <circle cx="870" cy="24" r="6" fill="#f0b429" />
        <text x="884" y="29">一等舱</text>
        <circle cx="946" cy="24" r="6" fill="#1d6f8f" />
        <text x="960" y="29">二等舱</text>
        <circle cx="1022" cy="24" r="6" fill="#b94e64" />
        <text x="1036" y="29">三等舱</text>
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
