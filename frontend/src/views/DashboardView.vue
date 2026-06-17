<template>
  <div>
    <h1>Dashboard</h1>
    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-label">Total Users</div>
        <div class="stat-value">{{ stats.users }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Active Rules</div>
        <div class="stat-value">{{ stats.rules }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Deliveries</div>
        <div class="stat-value">{{ overview.totalDeliveries || 0 }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Overall CTR</div>
        <div class="stat-value">{{ pct(overview.overallCTR) }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Overall CVR</div>
        <div class="stat-value">{{ pct(overview.overallCVR) }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">CTR Lift vs Control</div>
        <div class="stat-value" :style="{ color: (overview.lift?.ctr || 0) >= 0 ? '#276749' : '#9b2c2c' }">
          {{ liftStr(overview.lift?.ctr) }}
        </div>
      </div>
    </div>

    <div class="card">
      <h2>Delivery Trend (Last 30 Days)</h2>
      <div ref="chartEl" style="height:260px"></div>
    </div>

    <div class="card">
      <h2>Top Rules by Hit Rate</h2>
      <table>
        <thead><tr><th>Rule</th><th>Deliveries</th><th>Hit Rate</th><th>CTR</th><th>CVR</th></tr></thead>
        <tbody>
          <tr v-for="r in ruleStats" :key="r.ruleId">
            <td>{{ r.ruleName }}</td>
            <td>{{ r.deliveries }}</td>
            <td>{{ pct(r.hitRate) }}</td>
            <td>{{ pct(r.ctr) }}</td>
            <td>{{ pct(r.cvr) }}</td>
          </tr>
          <tr v-if="!ruleStats.length"><td colspan="5" style="text-align:center;color:#a0aec0">No data yet</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { usersApi } from '@/api/users'
import { rulesApi } from '@/api/rules'
import { analyticsApi } from '@/api/analytics'

const chartEl = ref<HTMLElement | null>(null)
const stats = ref({ users: 0, rules: 0 })
const overview = ref<any>({})
const ruleStats = ref<any[]>([])
const timeseries = ref<any[]>([])

const pct = (v: number) => v != null ? (v * 100).toFixed(1) + '%' : '-'
const liftStr = (v: number) => v != null ? (v >= 0 ? '+' : '') + v.toFixed(1) + '%' : '-'

onMounted(async () => {
  const [users, rules, ov, rs, ts] = await Promise.all([
    usersApi.getAll(),
    rulesApi.getAll(),
    analyticsApi.getOverview(),
    analyticsApi.getRuleStats(),
    analyticsApi.getTimeSeries(),
  ])
  stats.value.users = (users as any[]).length
  stats.value.rules = (rules as any[]).filter((r: any) => r.isActive).length
  overview.value = ov
  ruleStats.value = (rs as any[]).sort((a: any, b: any) => b.hitRate - a.hitRate).slice(0, 5)
  timeseries.value = ts as any[]
  await nextTick()
  initChart()
})

function initChart() {
  if (!chartEl.value) return
  const chart = echarts.init(chartEl.value)
  const dates = timeseries.value.map((d: any) => d.date)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['Deliveries', 'Clicks', 'Conversions'] },
    xAxis: { type: 'category', data: dates },
    yAxis: { type: 'value' },
    series: [
      { name: 'Deliveries', type: 'line', smooth: true, data: timeseries.value.map((d: any) => d.deliveries), itemStyle: { color: '#6c63ff' } },
      { name: 'Clicks', type: 'line', smooth: true, data: timeseries.value.map((d: any) => d.clicks), itemStyle: { color: '#48bb78' } },
      { name: 'Conversions', type: 'line', smooth: true, data: timeseries.value.map((d: any) => d.conversions), itemStyle: { color: '#f6ad55' } },
    ],
  })
}
</script>
