<script setup lang="ts">
import * as d3 from 'd3'
import { computed, onMounted, ref } from 'vue'
import GroupedSurvivalChart from '../components/GroupedSurvivalChart.vue'
import AgeHistogramChart from '../components/AgeHistogramChart.vue'
import FareAgeScatterChart from '../components/FareAgeScatterChart.vue'

export interface Passenger {
  id: number
  survived: 0 | 1
  pclass: 1 | 2 | 3
  name: string
  sex: 'male' | 'female'
  age: number | null
  sibSp: number
  parch: number
  fare: number
  embarked: string
}

const passengers = ref<Passenger[]>([])
const loading = ref(true)
const sexFilter = ref<string[]>(['male', 'female'])
const classFilter = ref<number[]>([1, 2, 3])
const embarkedFilter = ref<string[]>(['C', 'Q', 'S', '未知'])
const ageRange = ref<[number, number]>([0, 80])

const sexOptions = [
  { title: '男性', value: 'male' },
  { title: '女性', value: 'female' },
]

const classOptions = [
  { title: '一等舱', value: 1 },
  { title: '二等舱', value: 2 },
  { title: '三等舱', value: 3 },
]

const embarkedOptions = [
  { title: 'Cherbourg', value: 'C' },
  { title: 'Queenstown', value: 'Q' },
  { title: 'Southampton', value: 'S' },
  { title: '未知', value: '未知' },
]

const filteredPassengers = computed(() => {
  return passengers.value.filter((p) => {
    const ageOk = p.age === null || (p.age >= ageRange.value[0] && p.age <= ageRange.value[1])
    return (
      sexFilter.value.includes(p.sex) &&
      classFilter.value.includes(p.pclass) &&
      embarkedFilter.value.includes(p.embarked) &&
      ageOk
    )
  })
})

const stats = computed(() => {
  const data = filteredPassengers.value
  const survivors = d3.sum(data, (d) => d.survived)
  const knownAge = data.filter((d) => d.age !== null)
  return {
    count: data.length,
    survivalRate: data.length ? survivors / data.length : 0,
    averageAge: knownAge.length ? d3.mean(knownAge, (d) => d.age ?? 0) ?? 0 : 0,
    averageFare: data.length ? d3.mean(data, (d) => d.fare) ?? 0 : 0,
  }
})

const topSurvivorGroup = computed(() => {
  const groups = d3.rollups(
    filteredPassengers.value,
    (v) => d3.sum(v, (d) => d.survived) / v.length,
    (d) => `${d.sex === 'female' ? '女性' : '男性'} / ${d.pclass}等舱`,
  )
  return groups.sort((a, b) => d3.descending(a[1], b[1]))[0]
})

function percent(value: number) {
  return d3.format('.1%')(value)
}

function resetFilters() {
  sexFilter.value = ['male', 'female']
  classFilter.value = [1, 2, 3]
  embarkedFilter.value = ['C', 'Q', 'S', '未知']
  ageRange.value = [0, 80]
}

onMounted(async () => {
  const rows = await d3.csv('./data/Titanic-Dataset.csv')
  passengers.value = rows.map((row) => ({
    id: Number(row.PassengerId),
    survived: Number(row.Survived) as 0 | 1,
    pclass: Number(row.Pclass) as 1 | 2 | 3,
    name: row.Name ?? '',
    sex: row.Sex as 'male' | 'female',
    age: row.Age ? Number(row.Age) : null,
    sibSp: Number(row.SibSp),
    parch: Number(row.Parch),
    fare: Number(row.Fare),
    embarked: row.Embarked || '未知',
  }))
  loading.value = false
})
</script>

<template>
  <main class="page dashboard-page">
    <section class="dashboard-hero">
      <div>
        <p class="eyebrow">Titanic Dataset</p>
        <h1>谁更有可能在泰坦尼克号事故中生还？</h1>
        <p class="hero-copy">
          从性别、舱位、年龄和票价四个角度切分 891 名乘客记录，观察灾难中的结构性差异。
        </p>
        <p class="hero-copy">
          声明：本网站为北京航空航天大学《数据可视化分析技术》课程项目，内容仅供学习交流使用，数据来源于 Kaggle 上公开的 Titanic Dataset。
        </p>
      </div>
      <v-btn color="primary" variant="flat" to="/intro" prepend-icon="mdi-file-document-outline">
        查看项目说明
      </v-btn>
    </section>

    <section class="filters panel">
      <div class="filter-head">
        <div>
          <h2>筛选乘客</h2>
          <p class="muted">所有图表会随筛选条件同步更新。</p>
        </div>
        <v-btn variant="tonal" color="primary" prepend-icon="mdi-restore" @click="resetFilters">
          重置
        </v-btn>
      </div>
      <div class="filter-grid">
        <v-select v-model="sexFilter" :items="sexOptions" label="性别" multiple chips density="comfortable" />
        <v-select v-model="classFilter" :items="classOptions" label="舱位" multiple chips density="comfortable" />
        <v-select v-model="embarkedFilter" :items="embarkedOptions" label="登船港口" multiple chips density="comfortable" />
        <div class="age-filter">
          <label>年龄范围：{{ ageRange[0] }} - {{ ageRange[1] }} 岁</label>
          <v-range-slider v-model="ageRange" :min="0" :max="80" :step="1" color="primary" thumb-label />
        </div>
      </div>
    </section>

    <section class="stat-grid">
      <article class="panel stat-card">
        <span>筛选后乘客</span>
        <strong>{{ stats.count }}</strong>
      </article>
      <article class="panel stat-card">
        <span>总体生还率</span>
        <strong>{{ percent(stats.survivalRate) }}</strong>
      </article>
      <article class="panel stat-card">
        <span>平均年龄</span>
        <strong>{{ stats.averageAge.toFixed(1) }}</strong>
      </article>
      <article class="panel stat-card">
        <span>平均票价</span>
        <strong>£{{ stats.averageFare.toFixed(1) }}</strong>
      </article>
    </section>

    <v-progress-linear v-if="loading" indeterminate color="primary" />

    <section v-else class="insight panel">
      <v-icon color="accent" size="30">mdi-lightbulb-on-outline</v-icon>
      <p>
        当前筛选下，生还率最高的组合是
        <strong>{{ topSurvivorGroup?.[0] ?? '暂无数据' }}</strong>
        <template v-if="topSurvivorGroup">，生还率为 {{ percent(topSurvivorGroup[1]) }}。</template>
        图表显示，女性和高等级舱位通常拥有更高生还率，低票价、三等舱乘客则集中在风险更高的区域。
      </p>
    </section>

    <section v-if="!loading" class="chart-grid">
      <GroupedSurvivalChart class="panel chart-panel" :passengers="filteredPassengers" />
      <AgeHistogramChart class="panel chart-panel" :passengers="filteredPassengers" />
      <FareAgeScatterChart class="panel chart-panel wide" :passengers="filteredPassengers" />
    </section>
  </main>
</template>

<style scoped>
.dashboard-page {
  display: grid;
  gap: 18px;
}

.dashboard-hero {
  min-height: 280px;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 28px;
  padding: 38px;
  color: #fff;
  border-radius: 8px;
  background:
    linear-gradient(90deg, rgba(12, 25, 31, 0.92), rgba(17, 68, 87, 0.48)),
    url('../assets/hero.png') center/cover;
}

.eyebrow {
  margin: 0 0 10px;
  color: #f0b429;
  font-weight: 800;
  letter-spacing: 0;
}

h1 {
  max-width: 740px;
  margin: 0;
  font-size: 42px;
  line-height: 1.12;
  letter-spacing: 0;
}

.hero-copy {
  max-width: 620px;
  margin: 16px 0 0;
  color: #e9f1ee;
  font-size: 17px;
}

.filters {
  padding: 22px;
}

.filter-head {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 18px;
}

.filter-head h2 {
  margin: 0 0 4px;
  font-size: 22px;
}

.filter-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  align-items: start;
}

.age-filter label {
  display: block;
  margin-bottom: 4px;
  color: #506167;
  font-weight: 700;
  font-size: 14px;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.stat-card {
  padding: 20px;
}

.stat-card span {
  color: #64767b;
  font-weight: 700;
}

.stat-card strong {
  display: block;
  margin-top: 8px;
  color: #10242c;
  font-size: 34px;
  line-height: 1;
}

.insight {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 18px 20px;
}

.insight p {
  margin: 0;
  color: #43565c;
  line-height: 1.75;
}

.chart-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.chart-panel {
  padding: 22px;
}

.wide {
  grid-column: 1 / -1;
}

@media (max-width: 980px) {
  .filter-grid,
  .stat-grid,
  .chart-grid {
    grid-template-columns: 1fr;
  }

  .dashboard-hero {
    align-items: flex-start;
    flex-direction: column;
    padding: 28px;
  }

  h1 {
    font-size: 32px;
  }
}
</style>
