<template>
  <div class="page">
    <div class="page-header">
      <div>
        <div class="page-title">连接状态管理</div>
        <div class="page-sub">按分组展示卫星通信终端连接质量，支持信息查看、轨迹查看与远程调测</div>
      </div>
    </div>

    <div class="card">
      <div class="toolbar">
        <el-input v-model="kw" placeholder="搜索终端名称 / ID" clearable style="width: 220px" :prefix-icon="Search" />
        <el-select v-model="filterGroup" placeholder="一层分组" clearable style="width: 170px">
          <el-option v-for="g in groupNames" :key="g" :label="g" :value="g" />
        </el-select>
        <el-select v-model="filterNet" placeholder="卫星网络" clearable style="width: 140px">
          <el-option v-for="n in ['中星6E', '中星6C', '中星26号']" :key="n" :label="n" :value="n" />
        </el-select>
        <el-select v-model="filterSig" placeholder="信号等级" clearable style="width: 130px">
          <el-option label="优" :value="5" />
          <el-option label="良" :value="4" />
          <el-option label="中" :value="3" />
          <el-option label="差及以下" :value="2" />
        </el-select>
      </div>

      <el-table :data="filtered" stripe>
        <el-table-column prop="groupL1" label="一层分组" width="128" show-overflow-tooltip />
        <el-table-column prop="groupL2" label="二层分组" min-width="150" show-overflow-tooltip />
        <el-table-column prop="name" label="终端名称" min-width="140" show-overflow-tooltip />
        <el-table-column prop="id" label="终端 ID" width="100">
          <template #default="{ row }"><code class="dev-id">{{ row.id }}</code></template>
        </el-table-column>
        <el-table-column label="所在网络-波束" width="138">
          <template #default="{ row }">{{ row.network }}-{{ row.beam }}</template>
        </el-table-column>
        <el-table-column label="地理位置" width="150">
          <template #default="{ row }">
            <div style="line-height: 1.4">
              <div>{{ row.province }} · {{ row.city }}</div>
              <div style="font-size: 10.5px; color: #9aa6b8">{{ row.lng.toFixed(2) }}°E, {{ row.lat.toFixed(2) }}°N</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="信号质量" width="116">
          <template #default="{ row }">
            <div class="sig-cell">
              <div class="sig-bars">
                <i v-for="n in 5" :key="n" :class="{ on: n <= row.signal }" :style="n <= row.signal ? { background: signalMeta[row.signal].color } : {}"></i>
              </div>
              <span :style="{ color: signalMeta[row.signal].color }">{{ signalMeta[row.signal].label }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="下载/上传速率" width="122">
          <template #default="{ row }">
            <span style="font-variant-numeric: tabular-nums">{{ row.downRate }} / {{ row.upRate }} M</span>
          </template>
        </el-table-column>
        <el-table-column prop="delay" label="时延" width="80">
          <template #default="{ row }">{{ row.delay }} ms</template>
        </el-table-column>
        <el-table-column prop="lossRate" label="丢包率" width="80">
          <template #default="{ row }">
            <span :style="{ color: row.lossRate > 3 ? '#ef4444' : 'inherit' }">{{ row.lossRate }}%</span>
          </template>
        </el-table-column>
        <el-table-column label="连接状态" width="96">
          <template #default="{ row }">
            <span :style="{ color: satStatusMeta[row.status].color }">● {{ satStatusMeta[row.status].label }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="196" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openInfo(row)">信息查看</el-button>
            <el-button link type="primary" size="small" @click="openTrack(row)">轨迹查看</el-button>
            <el-button link type="primary" size="small" :disabled="row.status === 'offline'" @click="openTest(row)">远程调测</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="card">
      <div class="card-title">连接状态告警规则</div>
      <el-table :data="alarmRules" stripe>
        <el-table-column prop="name" label="规则名称" min-width="170" />
        <el-table-column prop="condition" label="触发条件" min-width="260" />
        <el-table-column prop="level" label="告警等级" width="110">
          <template #default="{ row }">
            <el-tag size="small" :type="row.level === '紧急' ? 'danger' : row.level === '重要' ? 'warning' : 'info'">{{ row.level }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="notify" label="通知方式" width="140" />
        <el-table-column label="启用" width="80">
          <template #default="{ row }"><el-switch v-model="row.enabled" size="small" /></template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 信息查看：实时 / 历史 -->
    <el-dialog v-model="infoVisible" :title="`信息查看 — ${infoRow?.name || ''}`" width="720px" top="5vh">
      <el-tabs v-model="infoTab">
        <el-tab-pane label="实时信息" name="live">
          <el-descriptions :column="2" border size="default">
            <el-descriptions-item label="终端 ID"><code class="dev-id">{{ infoRow?.id }}</code></el-descriptions-item>
            <el-descriptions-item label="连接状态">
              <span :style="{ color: satStatusMeta[infoRow?.status || 'online'].color }">● {{ satStatusMeta[infoRow?.status || 'online'].label }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="一层分组">{{ infoRow?.groupL1 }}</el-descriptions-item>
            <el-descriptions-item label="二层分组">{{ infoRow?.groupL2 }}</el-descriptions-item>
            <el-descriptions-item label="所在网络-波束">{{ infoRow?.network }}-{{ infoRow?.beam }}（{{ infoRow?.band }}）</el-descriptions-item>
            <el-descriptions-item label="地理位置">{{ infoRow?.province }} · {{ infoRow?.city }}（{{ infoRow?.lng.toFixed(2) }}°E, {{ infoRow?.lat.toFixed(2) }}°N）</el-descriptions-item>
            <el-descriptions-item label="信号强度 RSSI">{{ infoRow?.rssi }} dBm</el-descriptions-item>
            <el-descriptions-item label="信噪比 SNR">{{ infoRow?.snr }} dB</el-descriptions-item>
            <el-descriptions-item label="下载速率">{{ infoRow?.downRate }} Mbps</el-descriptions-item>
            <el-descriptions-item label="上传速率">{{ infoRow?.upRate }} Mbps</el-descriptions-item>
            <el-descriptions-item label="链路时延">{{ infoRow?.delay }} ms</el-descriptions-item>
            <el-descriptions-item label="丢包率">{{ infoRow?.lossRate }}%</el-descriptions-item>
            <el-descriptions-item label="供电状态">{{ infoRow?.power }}</el-descriptions-item>
            <el-descriptions-item label="信号等级">
              <span :style="{ color: signalMeta[infoRow?.signal || 4].color }">{{ signalMeta[infoRow?.signal || 4].label }}（{{ infoRow?.signal }} 级）</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>
        <el-tab-pane label="历史信息" name="history">
          <div class="hist-block">
            <div class="hist-title">近 24 小时链路时延 / 信噪比</div>
            <EchartBox :option="histLinkOpt" height="220px" />
          </div>
          <div class="hist-block">
            <div class="hist-title">近 24 小时下载 / 上传速率（Mbps）</div>
            <EchartBox :option="histRateOpt" height="200px" />
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>

    <!-- 轨迹查看 -->
    <el-dialog v-model="trackVisible" :title="`行动轨迹 — ${trackRow?.name || ''}`" width="760px" top="5vh" @opened="renderTrack" destroy-on-close>
      <div class="track-meta">
        <span>时间范围：近 24 小时</span>
        <span>轨迹点：{{ trackPoints.length }} 个（每 2 小时上报一次定位）</span>
        <span>当前位置：{{ trackRow?.lng.toFixed(3) }}°E, {{ trackRow?.lat.toFixed(3) }}°N</span>
      </div>
      <div ref="trackMapEl" class="track-map"></div>
    </el-dialog>

    <!-- 远程调测 -->
    <el-dialog v-model="testVisible" :title="`远程调测 — ${testRow?.name || ''}`" width="560px" :close-on-click-modal="false">
      <div class="test-box">
        <div class="test-meta">
          <span>目标：{{ testRow?.network }}-{{ testRow?.beam }}</span>
          <span>测试项：连通性 / 时延 / 抖动 / 丢包</span>
        </div>
        <div class="console">
          <div class="console-line" v-for="(l, i) in testLogs" :key="i">{{ l }}</div>
          <div v-if="testing" class="console-line blink">█</div>
        </div>
        <div class="test-result" v-if="testDone">
          <div class="tr-item"><b style="color: #16a34a">可达</b><span>连通性</span></div>
          <div class="tr-item"><b>{{ testRow.delay }} ms</b><span>平均时延</span></div>
          <div class="tr-item"><b>{{ jitterOf(testRow) }} ms</b><span>抖动</span></div>
          <div class="tr-item"><b>{{ testRow.lossRate }}%</b><span>丢包率</span></div>
        </div>
      </div>
      <template #footer>
        <el-button @click="testVisible = false">关闭</el-button>
        <el-button type="primary" :loading="testing" @click="runTest">{{ testDone ? '重新调测' : '开始调测' }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import L from 'leaflet'
import { Search } from '@element-plus/icons-vue'
import EchartBox from '../../components/EchartBox.vue'
import { satTerminals, satStatusMeta, signalMeta } from '../../mock/satellite'
import { sites } from '../../mock/sites'
import { deviceGroups } from '../../mock/devices'

/* 终端数据补全：分组 / 地理位置 / 速率 */
const rows = satTerminals.map((t) => {
  const site = sites.find((s) => s.name === t.site)
  const group = deviceGroups.find((g) => g.business === site?.business)
  const down = +(2 + t.signal * 1.8 + t.snr / 8).toFixed(1)
  return {
    ...t,
    groupL1: group?.name || '未分组',
    groupL2: t.site,
    province: site?.province || '—',
    city: site?.city || '—',
    downRate: t.status === 'offline' ? 0 : down,
    upRate: t.status === 'offline' ? 0 : +(down / 4).toFixed(1)
  }
})

const groupNames = deviceGroups.map((g) => g.name)

const kw = ref('')
const filterGroup = ref('')
const filterNet = ref('')
const filterSig = ref('')

const filtered = computed(() =>
  rows.filter(
    (t) =>
      (!kw.value || t.name.includes(kw.value) || t.id.toLowerCase().includes(kw.value.toLowerCase())) &&
      (!filterGroup.value || t.groupL1 === filterGroup.value) &&
      (!filterNet.value || t.network === filterNet.value) &&
      (filterSig.value === '' || (filterSig.value === 2 ? t.signal <= 2 : t.signal === filterSig.value))
  )
)

const alarmRules = ref([
  { name: '链路中断告警', condition: '终端连续 3 个心跳周期无响应', level: '紧急', notify: '短信 + 平台推送', enabled: true },
  { name: '链路质量降级', condition: '信噪比 < 8dB 或丢包率 > 3%，持续 10 分钟', level: '重要', notify: '平台推送', enabled: true },
  { name: '时延异常', condition: '平均时延超过基准值 50%，持续 15 分钟', level: '次要', notify: '平台推送', enabled: true },
  { name: '服务达量预警', condition: '套餐用量达 90%', level: '重要', notify: '邮件 + 平台推送', enabled: true }
])

function jitterOf(t) {
  return +(4 + t.lossRate * 2.6).toFixed(1)
}

/* ---------- 信息查看 ---------- */
const infoVisible = ref(false)
const infoTab = ref('live')
const infoRow = ref(null)

function openInfo(row) {
  infoRow.value = row
  infoTab.value = 'live'
  infoVisible.value = true
}

// 确定性历史序列（保证演示数据稳定）
function seedSeries(t, base, amp, mod) {
  const seed = t.id.charCodeAt(t.id.length - 1)
  return Array.from({ length: 24 }, (_, h) => +(base + Math.sin((h + seed) / 3.1) * amp + ((h * seed) % mod)).toFixed(1))
}

const histHours = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`)

const histLinkOpt = computed(() => {
  const t = infoRow.value
  if (!t) return {}
  return {
    tooltip: { trigger: 'axis' },
    legend: { top: 0, right: 0, textStyle: { fontSize: 11 } },
    grid: { left: 44, right: 44, top: 30, bottom: 24 },
    xAxis: { type: 'category', data: histHours, axisLabel: { fontSize: 10.5 } },
    yAxis: [
      { type: 'value', name: '时延 ms', nameTextStyle: { fontSize: 10.5 }, axisLabel: { fontSize: 10.5 } },
      { type: 'value', name: 'SNR dB', nameTextStyle: { fontSize: 10.5 }, axisLabel: { fontSize: 10.5 } }
    ],
    series: [
      { name: '链路时延', type: 'line', smooth: true, symbol: 'none', data: seedSeries(t, t.delay, 26, 17), lineStyle: { color: '#2563eb', width: 2 }, itemStyle: { color: '#2563eb' } },
      { name: '信噪比', type: 'line', smooth: true, symbol: 'none', yAxisIndex: 1, data: seedSeries(t, t.snr, 1.6, 3), lineStyle: { color: '#10b981', width: 2 }, itemStyle: { color: '#10b981' } }
    ]
  }
})

const histRateOpt = computed(() => {
  const t = infoRow.value
  if (!t) return {}
  return {
    tooltip: { trigger: 'axis' },
    legend: { top: 0, right: 0, textStyle: { fontSize: 11 } },
    grid: { left: 40, right: 14, top: 30, bottom: 24 },
    xAxis: { type: 'category', data: histHours, axisLabel: { fontSize: 10.5 } },
    yAxis: { type: 'value', axisLabel: { fontSize: 10.5 } },
    series: [
      { name: '下载速率', type: 'line', smooth: true, symbol: 'none', areaStyle: { opacity: 0.12 }, data: seedSeries(t, t.downRate, 2.2, 3), lineStyle: { color: '#38bdf8', width: 2 }, itemStyle: { color: '#38bdf8' } },
      { name: '上传速率', type: 'line', smooth: true, symbol: 'none', areaStyle: { opacity: 0.12 }, data: seedSeries(t, t.upRate, 0.8, 2), lineStyle: { color: '#8b5cf6', width: 2 }, itemStyle: { color: '#8b5cf6' } }
    ]
  }
})

/* ---------- 轨迹查看 ---------- */
const trackVisible = ref(false)
const trackRow = ref(null)
const trackMapEl = ref(null)
let trackMap = null

const trackPoints = computed(() => {
  const t = trackRow.value
  if (!t) return []
  const seed = t.id.charCodeAt(t.id.length - 1)
  const pts = []
  let lng = t.lng - 0.55
  let lat = t.lat - 0.35
  for (let i = 0; i < 12; i++) {
    lng += 0.05 + (((seed + i * 7) % 10) / 100)
    lat += 0.028 + (((seed * 3 + i * 11) % 10) / 160) * (i % 3 === 0 ? -1 : 1)
    pts.push([lat, lng])
  }
  pts.push([t.lat, t.lng])
  return pts
})

function openTrack(row) {
  trackRow.value = row
  trackVisible.value = true
}

function renderTrack() {
  nextTick(() => {
    if (trackMap) {
      trackMap.remove()
      trackMap = null
    }
    trackMap = L.map(trackMapEl.value, { zoomControl: true, attributionControl: false })
    L.tileLayer('https://wprd0{s}.is.autonavi.com/appmaptile?x={x}&y={y}&z={z}&lang=zh_cn&size=1&scl=1&style=7', { subdomains: '1234' }).addTo(trackMap)
    const pts = trackPoints.value
    const line = L.polyline(pts, { color: '#2563eb', weight: 3, opacity: 0.85, dashArray: '1 7', lineCap: 'round' }).addTo(trackMap)
    pts.forEach((p, i) => {
      const isEnd = i === pts.length - 1
      const isStart = i === 0
      L.circleMarker(p, {
        radius: isEnd ? 7 : isStart ? 6 : 3.5,
        color: '#fff',
        weight: 1.5,
        fillColor: isEnd ? '#ef4444' : isStart ? '#16a34a' : '#2563eb',
        fillOpacity: 1
      })
        .bindTooltip(isEnd ? '当前位置' : isStart ? '24h 前' : `${(12 - i) * 2}h 前`, { direction: 'top' })
        .addTo(trackMap)
    })
    trackMap.fitBounds(line.getBounds(), { padding: [30, 30] })
  })
}

/* ---------- 远程调测 ---------- */
const testVisible = ref(false)
const testRow = ref(null)
const testing = ref(false)
const testDone = ref(false)
const testLogs = ref([])
let timers = []

function openTest(row) {
  testRow.value = row
  testLogs.value = []
  testDone.value = false
  testVisible.value = true
}

function runTest() {
  testing.value = true
  testDone.value = false
  testLogs.value = [`> 向 ${testRow.value.id} 发起远程调测 ...`]
  timers.forEach(clearTimeout)
  timers = []
  const steps = [
    `> 建立调测信道（${testRow.value.network}-${testRow.value.beam}）... OK`,
    `> 连通性测试 ... 终端可达（ICMP 10/10）`,
    `> 时延测试：包 1-10 ... 平均 RTT ${testRow.value.delay} ms`,
    `> 抖动测试 ... 抖动 ${jitterOf(testRow.value)} ms / 丢包 ${testRow.value.lossRate}%`,
    '> 调测完成 ✓'
  ]
  steps.forEach((s, i) => {
    timers.push(
      setTimeout(() => {
        testLogs.value.push(s)
        if (i === steps.length - 1) {
          testing.value = false
          testDone.value = true
        }
      }, 650 * (i + 1))
    )
  })
}
</script>

<style scoped>
.dev-id {
  font-family: Consolas, monospace;
  font-size: 11.5px;
  color: #1d4fc4;
  background: #edf3fe;
  padding: 2px 6px;
  border-radius: 5px;
}

.sig-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
}

.sig-bars {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 14px;
}

.sig-bars i {
  width: 4px;
  background: #e2e8f0;
  border-radius: 1px;
}

.sig-bars i:nth-child(1) { height: 4px; }
.sig-bars i:nth-child(2) { height: 6px; }
.sig-bars i:nth-child(3) { height: 8px; }
.sig-bars i:nth-child(4) { height: 11px; }
.sig-bars i:nth-child(5) { height: 14px; }

.hist-block {
  margin-bottom: 14px;
}

.hist-title {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 6px;
}

.track-meta {
  display: flex;
  gap: 22px;
  font-size: 12.5px;
  color: var(--text-secondary);
  margin-bottom: 10px;
}

.track-map {
  height: 440px;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--border-light);
}

.test-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12.5px;
  color: var(--text-secondary);
  margin-bottom: 10px;
}

.console {
  background: #0d1730;
  border-radius: 10px;
  padding: 14px 16px;
  min-height: 150px;
  font-family: Consolas, monospace;
  font-size: 12.5px;
  color: #9fe8ff;
}

.console-line { line-height: 1.9; }

.blink { animation: blink 0.8s step-start infinite; }

@keyframes blink { 50% { opacity: 0; } }

.test-result {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-top: 12px;
}

.tr-item {
  text-align: center;
  background: #f7f9fd;
  border: 1px solid var(--border-light);
  border-radius: 9px;
  padding: 10px;
}

.tr-item b {
  display: block;
  font-size: 16px;
}

.tr-item span {
  font-size: 11px;
  color: var(--text-secondary);
}
</style>
