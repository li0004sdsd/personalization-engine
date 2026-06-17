<template>
  <div>
    <h1>Analytics</h1>
    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-label">Total Deliveries</div>
        <div class="stat-value">{{ overview.totalDeliveries || 0 }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Clicks</div>
        <div class="stat-value">{{ overview.totalClicks || 0 }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Conversions</div>
        <div class="stat-value">{{ overview.totalConversions || 0 }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Overall CTR</div>
        <div class="stat-value">{{ pct(overview.overallCTR) }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Overall CVR</div>
        <div class="stat-value">{{ pct(overview.overallCVR) }}</div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:24px">
      <div class="card">
        <h2>Control vs Variant</h2>
        <div ref="liftChartEl" style="height:240px"></div>
      </div>
      <div class="card">
        <h2>Lift vs Control</h2>
        <div ref="variantChartEl" style="height:240px"></div>
      </div>
    </div>

    <div class="card">
      <h2>Rule Performance</h2>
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

    <div class="card">
      <h2>Variant Performance</h2>
      <table>
        <thead><tr><th>Variant</th><th>Rule ID</th><th>Deliveries</th><th>CTR</th><th>CVR</th></tr></thead>
        <tbody>
          <tr v-for="v in variantStats" :key="`${v.ruleId}-${v.variantId}`">
            <td>{{ v.variantId }}</td>
            <td>{{ v.ruleId || '-' }}</td>
            <td>{{ v.deliveries }}</td>
            <td>{{ pct(v.ctr) }}</td>
            <td>{{ pct(v.cvr) }}</td>
          </tr>
          <tr v-if="!variantStats.length"><td colspan="5" style="text-align:center;color:#a0aec0">No data yet</td></tr>
        </tbody>
      </table>
    </div>

    <div class="card">
      <h2>Delivery Time Series</h2>
      <div ref="timeChartEl" style="height:280px"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { analyticsApi } from '@/api/analytics'

const overview = ref<any>({})
const ruleStats = ref<any[]>([])
const variantStats = ref<any[]>([])
const timeseries = ref<any[]>([])
const liftChartEl = ref<HTMLElement | null>(null)
const variantChartEl = ref<HTMLElement | null>(null)
const timeChartEl = ref<HTMLElement | null>(null)

const pct = (v: number) => v != null ? (v * 100).toFixed(1) + '%' : '-'

onMounted(async () => {
  const [ov, rs, vs, ts] = await Promise.all([
    analyticsApi.getOverview(),
    analyticsApi.getRuleStats(),
    analyticsApi.getVariantStats(),
    analyticsApi.getTimeSeries(),
  ])
  overview.value = ov
  ruleStats.value = rs as any[]
  variantStats.value = vs as any[]
  timeseries.value = ts as any[]
  await nextTick()
  initLiftChart()
  initVariantChart()
  initTimeChart()
})

function initLiftChart() {
  if (!liftChartEl.value) return
  const chart = echarts.init(liftChartEl.value)
  const ov = overview.value
  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['Control', 'Variant'] },
    xAxis: { type: 'category', data: ['CTR', 'CVR'] },
    yAxis: { type: 'value', axisLabel: { formatter: (v: number) => (v * 100).toFixed(1) + '%' } },
    series: [
      { name: 'Control', type: 'bar', data: [ov.control?.ctr || 0, ov.control?.cvr || 0], itemStyle: { color: '#a0aec0' } },
      { name: 'Variant', type: 'bar', data: [ov.variant?.ctr || 0, ov.variant?.cvr || 0], itemStyle: { color: '#6c63ff' } },
    ],
  })
}

function initVariantChart() {
  if (!variantChartEl.value) return
  const chart = echarts.init(variantChartEl.value)
  const lift = overview.value.lift || {}
  chart.setOption({
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: ['CTR Lift', 'CVR Lift'] },
    yAxis: { type: 'value', axisLabel: { formatter: (v: number) => v.toFixed(1) + '%' } },
    series: [{
      type: 'bar',
      data: [
        { value: lift.ctr || 0, itemStyle: { color: (lift.ctr || 0) >= 0 ? '#48bb78' : '#fc8181' } },
        { value: lift.cvr || 0, itemStyle: { color: (lift.cvr || 0) >= 0 ? '#48bb78' : '#fc8181' } },
      ],
    }],
  })
}

function initTimeChart() {
  if (!timeChartEl.value) return
  const chart = echarts.init(timeChartEl.value)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['Deliveries', 'Clicks', 'Conversions'] },
    xAxis: { type: 'category', data: timeseries.value.map((d: any) => d.date) },
    yAxis: { type: 'value' },
    series: [
      { name: 'Deliveries', type: 'bar', stack: 'total', data: timeseries.value.map((d: any) => d.deliveries), itemStyle: { color: '#6c63ff' } },
      { name: 'Clicks', type: 'bar', stack: 'total', data: timeseries.value.map((d: any) => d.clicks), itemStyle: { color: '#48bb78' } },
      { name: 'Conversions', type: 'bar', stack: 'total', data: timeseries.value.map((d: any) => d.conversions), itemStyle: { color: '#f6ad55' } },
    ],
  })
}
</script>
