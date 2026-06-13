<template>
  <div class="page">
    <div class="page-header">
      <div>
        <div class="page-title">状态监控</div>
        <div class="page-sub">总览并监控采集设备、网关、卫星通信终端的运行状态，支持实时状态与历史状态查看</div>
      </div>
      <div style="display: flex; align-items: center; gap: 12px">
        <el-radio-group v-model="mode">
          <el-radio-button value="live">实时状态</el-radio-button>
          <el-radio-button value="history">历史状态</el-radio-button>
        </el-radio-group>
        <el-tag v-if="mode === 'live'" type="success" effect="plain"><span class="live-dot"></span>实时监控中 · 上次刷新 {{ lastRefresh }}</el-tag>
      </div>
    </div>

    <!-- 实时状态 -->
    <template v-if="mode === 'live'">
      <div class="stat-row">
        <div class="stat-card" v-for="t in typeCards" :key="t.type">
          <div class="icon-wrap" :style="{ background: t.bg, color: t.color }"><el-icon size="20"><component :is="t.icon" /></el-icon></div>
          <div style="flex: 1">
            <div class="num">{{ t.online }}<span style="font-size: 13px; color: var(--text-secondary)"> / {{ t.total }} 在线</span></div>
            <div class="label">{{ t.type }}</div>
          </div>
          <el-progress type="circle" :percentage="Math.round((t.online / t.total) * 100)" :width="46" :stroke-width="5" :color="t.color" />
        </div>
      </div>

      <div class="card">
        <div class="card-title">设备运行状态实时一览</div>
        <div class="toolbar">
          <el-radio-group v-model="filterType" size="small">
            <el-radio-button value="">全部</el-radio-button>
            <el-radio-button value="采集设备">采集设备</el-radio-button>
            <el-radio-button value="网关设备">网关</el-radio-button>
            <el-radio-button value="卫星通信终端">卫星终端</el-radio-button>
          </el-radio-group>
          <span v-if="filterType === '卫星通信终端' || !filterType" style="font-size: 12px; color: var(--text-secondary)">
            卫星终端含收发信机 / Modem / 天线 / 供电状态字段
          </span>
        </div>
        <el-table :data="monitorRows" stripe size="default" max-height="520">
          <el-table-column prop="name" label="设备" min-width="132" show-overflow-tooltip />
          <el-table-column prop="deviceType" label="类型" width="102">
            <template #default="{ row }"><el-tag size="small" effect="plain">{{ row.deviceType }}</el-tag></template>
          </el-table-column>
          <el-table-column label="运行状态" width="88">
            <template #default="{ row }"><span><i class="dot" :class="row.status"></i>{{ deviceStatusMeta[row.status].label }}</span></template>
          </el-table-column>
          <el-table-column label="实时指标" min-width="180">
            <template #default="{ row }">
              <span class="metric">{{ liveMetric(row) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="收发信机状态" width="106" align="center">
            <template #default="{ row }"><SatTag :state="satField(row, 0)" /></template>
          </el-table-column>
          <el-table-column label="Modem 状态" width="100" align="center">
            <template #default="{ row }"><SatTag :state="satField(row, 1)" /></template>
          </el-table-column>
          <el-table-column label="天线状态" width="96" align="center">
            <template #default="{ row }"><SatTag :state="satField(row, 2)" /></template>
          </el-table-column>
          <el-table-column label="供电状态" width="96" align="center">
            <template #default="{ row }"><SatTag :state="satField(row, 3)" /></template>
          </el-table-column>
          <el-table-column prop="site" label="站点" min-width="140" show-overflow-tooltip />
        </el-table>
      </div>
    </template>

    <!-- 历史状态 -->
    <template v-else>
      <div class="card">
        <div class="card-title" style="display: flex; justify-content: space-between; align-items: center">
          <span>历史状态查看</span>
          <div style="display: flex; gap: 10px">
            <el-select v-model="histType" style="width: 160px" size="small">
              <el-option label="全部设备" value="" />
              <el-option v-for="t in ['采集设备', '网关设备', '卫星通信终端']" :key="t" :label="t" :value="t" />
            </el-select>
            <el-date-picker v-model="histRange" type="daterange" size="small" range-separator="—" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 240px" />
          </div>
        </div>
        <el-row :gutter="16">
          <el-col :span="12">
            <div class="hist-title">设备在线率趋势（近 30 天）</div>
            <EchartBox :option="histOnlineOpt" height="260px" />
          </el-col>
          <el-col :span="12">
            <div class="hist-title">设备告警数量趋势（近 30 天）</div>
            <EchartBox :option="histAlarmOpt" height="260px" />
          </el-col>
        </el-row>
        <el-row :gutter="16" style="margin-top: 8px">
          <el-col :span="12">
            <div class="hist-title">卫星终端平均链路时延（近 7 天，ms）</div>
            <EchartBox :option="histDelayOpt" height="240px" />
          </el-col>
          <el-col :span="12">
            <div class="hist-title">卫星终端状态分布回放（近 7 天）</div>
            <EchartBox :option="histStateOpt" height="240px" />
          </el-col>
        </el-row>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, h, defineComponent } from 'vue'
import EchartBox from '../../components/EchartBox.vue'
import { devices, deviceStatusMeta, summaryByType } from '../../mock/devices'
import { alarmTrend } from '../../mock/alarms'

const mode = ref('live')

const typeSummary = summaryByType()
const typeCards = [
  { ...typeSummary[0], icon: 'Odometer', bg: '#e6f7f1', color: '#10b981' },
  { ...typeSummary[1], icon: 'Connection', bg: '#fef4e6', color: '#f59e0b' },
  { ...typeSummary[2], icon: 'Position', bg: '#f0edfe', color: '#8b5cf6' }
]

const filterType = ref('')
const monitorRows = computed(() => devices.filter((d) => !filterType.value || d.deviceType === filterType.value).slice(0, 40))

const tickSeed = ref(0)
const lastRefresh = ref('')
let timer = null

function refresh() {
  tickSeed.value++
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  lastRefresh.value = `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

function liveMetric(row) {
  if (row.status === 'offline') return '—'
  const j = (row.id.charCodeAt(row.id.length - 1) + tickSeed.value) % 7
  if (row.deviceType === '网关设备') return `CPU ${28 + j * 4}% · 内存 ${41 + j * 3}% · 下挂 ${6 + (j % 3)} 台`
  if (row.deviceType === '卫星通信终端') return `RSSI -${92 + j} dBm · 时延 ${555 + j * 12} ms`
  if (row.subType === '摄像头') return `码流 ${3.2 + j * 0.1} Mbps · 存储 ${60 + j}%`
  return `电量 ${78 - j * 2}% · 上报正常 · 信号 ${4 - (j % 2)} 格`
}

/* 卫星终端四项部件状态（确定性派生，非卫星终端显示 —） */
const satFieldNames = [
  ['收发正常', '收发降功率', '收发告警'],
  ['已锁定', '同步中', '失锁'],
  ['对星正常', '微偏', '未对星'],
  ['主电源', '太阳能', '备用电池']
]

function satField(row, idx) {
  if (row.deviceType !== '卫星通信终端') return null
  if (row.status === 'offline') return { label: idx === 3 ? '断电' : '不可达', level: 'off' }
  const seed = row.id.charCodeAt(row.id.length - 1) + idx * 5
  if (row.status === 'alarm') {
    // 告警设备：其中一项异常
    const faultIdx = row.id.charCodeAt(row.id.length - 2) % 3
    if (idx === faultIdx) return { label: satFieldNames[idx][2], level: 'bad' }
    return { label: satFieldNames[idx][seed % 2], level: seed % 2 ? 'warn' : 'ok' }
  }
  const pick = seed % 7 === 0 ? 1 : 0
  return { label: satFieldNames[idx][pick], level: pick ? 'warn' : 'ok' }
}

const SatTag = defineComponent({
  props: { state: Object },
  setup(props) {
    return () => {
      if (!props.state) return h('span', { style: 'color:#c0c8d4;font-size:12px' }, '—')
      const colorMap = { ok: '#16a34a', warn: '#b45309', bad: '#dc2626', off: '#94a3b8' }
      const bgMap = { ok: '#f0fbf7', warn: '#fef9ef', bad: '#fef1f1', off: '#f4f6f9' }
      return h(
        'span',
        {
          style: `font-size:11.5px;padding:2px 8px;border-radius:5px;color:${colorMap[props.state.level]};background:${bgMap[props.state.level]}`
        },
        props.state.label
      )
    }
  }
})

/* ---------- 历史状态 ---------- */
const histType = ref('')
const histRange = ref([new Date(Date.now() - 29 * 864e5), new Date()])

const histOnlineOpt = computed(() => ({
  tooltip: { trigger: 'axis', valueFormatter: (v) => v + '%' },
  grid: { left: 42, right: 14, top: 18, bottom: 24 },
  xAxis: { type: 'category', data: alarmTrend.dates, axisLabel: { fontSize: 10.5 } },
  yAxis: { type: 'value', min: 80, max: 100, axisLabel: { fontSize: 10.5, formatter: '{value}%' } },
  series: [{
    type: 'line', smooth: true, symbol: 'none',
    data: alarmTrend.dates.map((_, i) => +(93 + Math.sin(i / 2.6) * 2.4 + (i % 3) * 0.7).toFixed(1)),
    lineStyle: { color: '#10b981', width: 2.5 },
    itemStyle: { color: '#10b981' },
    areaStyle: { opacity: 0.1, color: '#10b981' }
  }]
}))

const histAlarmOpt = computed(() => ({
  tooltip: { trigger: 'axis' },
  grid: { left: 36, right: 14, top: 18, bottom: 24 },
  xAxis: { type: 'category', data: alarmTrend.dates, axisLabel: { fontSize: 10.5 } },
  yAxis: { type: 'value', axisLabel: { fontSize: 10.5 } },
  series: [{
    type: 'bar', barWidth: 8, data: alarmTrend.totals,
    itemStyle: { borderRadius: [3, 3, 0, 0], color: '#f59e0b' }
  }]
}))

const weekDays = Array.from({ length: 7 }, (_, i) => {
  const d = new Date(Date.now() - (6 - i) * 864e5)
  return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})

const histDelayOpt = computed(() => ({
  tooltip: { trigger: 'axis', valueFormatter: (v) => v + ' ms' },
  legend: { top: 0, right: 0, textStyle: { fontSize: 11 } },
  grid: { left: 42, right: 14, top: 28, bottom: 24 },
  xAxis: { type: 'category', data: weekDays, axisLabel: { fontSize: 10.5 } },
  yAxis: { type: 'value', axisLabel: { fontSize: 10.5 } },
  series: [
    { name: 'Ku 频段', type: 'line', smooth: true, data: [568, 575, 562, 590, 581, 570, 566], lineStyle: { color: '#2563eb', width: 2 }, itemStyle: { color: '#2563eb' } },
    { name: 'C 频段', type: 'line', smooth: true, data: [622, 631, 618, 640, 628, 620, 615], lineStyle: { color: '#8b5cf6', width: 2 }, itemStyle: { color: '#8b5cf6' } },
    { name: 'Ka 频段', type: 'line', smooth: true, data: [548, 552, 544, 610, 575, 553, 549], lineStyle: { color: '#f59e0b', width: 2 }, itemStyle: { color: '#f59e0b' } }
  ]
}))

const histStateOpt = computed(() => ({
  tooltip: { trigger: 'axis' },
  legend: { top: 0, right: 0, textStyle: { fontSize: 11 } },
  grid: { left: 36, right: 14, top: 28, bottom: 24 },
  xAxis: { type: 'category', data: weekDays, axisLabel: { fontSize: 10.5 } },
  yAxis: { type: 'value', axisLabel: { fontSize: 10.5 } },
  series: [
    { name: '在线', type: 'bar', stack: 's', barWidth: 16, data: [28, 29, 28, 26, 27, 29, 28], itemStyle: { color: '#22c55e' } },
    { name: '降级', type: 'bar', stack: 's', data: [2, 1, 2, 3, 3, 1, 2], itemStyle: { color: '#f59e0b' } },
    { name: '告警/离线', type: 'bar', stack: 's', data: [2, 2, 2, 3, 2, 2, 2], itemStyle: { color: '#ef4444', borderRadius: [3, 3, 0, 0] } }
  ]
}))

onMounted(() => {
  refresh()
  timer = setInterval(refresh, 5000)
})
onUnmounted(() => clearInterval(timer))
</script>

<style scoped>
.live-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #22c55e;
  margin-right: 6px;
  animation: livepulse 1.4s ease-out infinite;
}

@keyframes livepulse {
  0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.5); }
  100% { box-shadow: 0 0 0 7px rgba(34, 197, 94, 0); }
}

.metric {
  font-size: 12px;
  color: #475569;
  font-variant-numeric: tabular-nums;
}

.hist-title {
  font-size: 13px;
  font-weight: 600;
  margin: 6px 0 8px;
}
</style>
