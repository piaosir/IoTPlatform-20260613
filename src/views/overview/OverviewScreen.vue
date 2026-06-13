<template>
  <div class="screen">
    <!-- 顶栏 -->
    <header class="screen-head">
      <div class="head-left">
        <svg viewBox="0 0 36 36" width="30" height="30">
          <circle cx="18" cy="18" r="6.5" fill="#3b82f6" />
          <ellipse cx="18" cy="18" rx="15" ry="6" fill="none" stroke="#60a5fa" stroke-width="1.6" transform="rotate(-24 18 18)" />
          <circle cx="30.5" cy="12.5" r="2.2" fill="#38bdf8" />
        </svg>
        <div>
          <div class="head-title">物联网综合管理平台 · 业务总览</div>
          <div class="head-sub">IoT INTEGRATED MANAGEMENT PLATFORM</div>
        </div>
      </div>

      <nav class="head-tabs">
        <div
          v-for="tab in tabs"
          :key="tab.id"
          class="tab"
          :class="{ active: activeTab === tab.id }"
          @click="switchTab(tab.id)"
          @dblclick="renameTab(tab)"
          :title="tab.custom ? '双击重命名页签' : ''"
        >
          {{ tab.name }}
          <span v-if="tab.custom" class="tab-close" @click.stop="removeTab(tab.id)">×</span>
        </div>
        <div class="tab add" title="新增自定义页签" @click="openAddTab">＋</div>
      </nav>

      <div class="head-right">
        <span class="clock">{{ now }}</span>
        <button class="ghost-btn" @click="$router.push('/thing-model/list')">
          管理后台 <span style="font-size: 10px">▸</span>
        </button>
      </div>
    </header>

    <!-- 主体 -->
    <div class="screen-body">
      <div ref="mapEl" class="screen-map" v-show="!currentTabIsCustom"></div>

      <!-- 悬停业务卡片 -->
      <div
        class="map-tip site-tip"
        v-show="tip.show && !currentTabIsCustom"
        :style="{ left: tip.x + 'px', top: tip.y + 'px' }"
        v-html="tip.html"
      ></div>

      <!-- 地图样式切换 -->
      <div class="map-style-switch" v-show="!currentTabIsCustom">
        <div
          v-for="s in mapStyles"
          :key="s.key"
          class="ms-btn"
          :class="{ active: mapStyle === s.key }"
          @click="setMapStyle(s.key)"
        >
          <i class="ms-dot" :style="{ background: s.color }"></i>{{ s.label }}
        </div>
      </div>

      <!-- 左面板：综合态势 -->
      <aside class="panel panel-left" v-if="activeTab === 'overall'">
        <div class="mini-stats">
          <div class="mini-stat" v-for="s in overallStats" :key="s.label">
            <div class="mini-num" :style="{ color: s.color }">{{ s.value }}<span class="mini-unit">{{ s.unit }}</span></div>
            <div class="mini-label">{{ s.label }}</div>
          </div>
        </div>
        <section class="block">
          <h3 class="block-title">设备运行状态<span class="en">DEVICE STATUS</span></h3>
          <EchartBox :option="deviceRingOption" height="168px" />
          <div class="type-rows">
            <div class="type-row" v-for="t in typeSummary" :key="t.type">
              <span class="type-name">{{ t.type }}</span>
              <div class="type-bar"><i :style="{ width: (t.online / t.total) * 100 + '%' }"></i></div>
              <span class="type-val">{{ t.online }}/{{ t.total }}</span>
            </div>
          </div>
        </section>
        <section class="block">
          <h3 class="block-title">近30天告警趋势<span class="en">ALARM TREND</span></h3>
          <EchartBox :option="alarmTrendOption" height="170px" />
        </section>
      </aside>

      <!-- 右面板：综合态势 -->
      <aside class="panel panel-right" v-if="activeTab === 'overall'">
        <section class="block">
          <h3 class="block-title">业务类型分布<span class="en">BUSINESS</span></h3>
          <EchartBox :option="bizDistOption" height="172px" />
        </section>
        <section class="block">
          <h3 class="block-title">设备区域分布<span class="en">REGION</span></h3>
          <EchartBox :option="regionDistOption" height="168px" />
        </section>
        <section class="block">
          <h3 class="block-title">告警总览<span class="en">ALARM OVERVIEW</span></h3>
          <div class="alarm-kpis">
            <div class="alarm-kpi"><b>{{ alarmSum.total }}</b><span>事件总数</span></div>
            <div class="alarm-kpi"><b class="c-green">{{ alarmSum.resolved }}</b><span>已处理</span></div>
            <div class="alarm-kpi"><b class="c-red">{{ alarmSum.pending }}</b><span>未处理</span></div>
            <div class="alarm-kpi"><b class="c-cyan">{{ alarmSum.rate }}%</b><span>处理率</span></div>
          </div>
        </section>
        <section class="block grow">
          <h3 class="block-title">实时告警<span class="en">REAL-TIME ALARMS</span></h3>
          <div class="alarm-list">
            <div class="alarm-item" v-for="a in alarms.slice(0, 9)" :key="a.id">
              <span class="lv" :style="{ background: alarmLevelMeta[a.level].color + '26', color: alarmLevelMeta[a.level].color, borderColor: alarmLevelMeta[a.level].color + '66' }">{{ alarmLevelMeta[a.level].label }}</span>
              <div class="alarm-txt">
                <div class="alarm-name">{{ a.type }} · {{ a.device }}</div>
                <div class="alarm-meta">{{ a.site }}</div>
              </div>
              <span class="alarm-time">{{ a.time.slice(11, 16) }}</span>
            </div>
          </div>
        </section>
      </aside>

      <!-- 左面板：卫星网络态势 -->
      <aside class="panel panel-left" v-if="activeTab === 'satellite'">
        <section class="block">
          <h3 class="block-title">卫星网络状态<span class="en">NETWORKS</span></h3>
          <div class="net-cards">
            <div class="net-card" v-for="n in satNetworks" :key="n.name">
              <div class="net-name">
                <span class="dot" :class="n.status === 'normal' ? 'online' : 'warn'"></span>{{ n.name }}（{{ n.band }}）
              </div>
              <div class="net-nums">
                <div><b>{{ n.online }}/{{ n.terminals }}</b><span>终端在线</span></div>
                <div><b>{{ n.bandUsage }}%</b><span>带宽占用</span></div>
              </div>
              <div class="type-bar"><i :style="{ width: n.bandUsage + '%' }"></i></div>
            </div>
          </div>
        </section>
        <section class="block">
          <h3 class="block-title">信号质量分布<span class="en">SIGNAL QUALITY</span></h3>
          <EchartBox :option="signalDistOption" height="160px" />
        </section>
        <section class="block">
          <h3 class="block-title">链路时延对比<span class="en">LATENCY</span></h3>
          <EchartBox :option="delayOption" height="150px" />
        </section>
      </aside>

      <!-- 右面板：卫星网络态势 -->
      <aside class="panel panel-right" v-if="activeTab === 'satellite'">
        <section class="block">
          <h3 class="block-title">终端流量使用 TOP<span class="en">TRAFFIC TOP</span></h3>
          <div class="flow-rows">
            <div class="flow-row" v-for="(s, i) in flowTop" :key="s.id">
              <span class="rank" :class="{ top: i < 3 }">{{ i + 1 }}</span>
              <div class="flow-info">
                <div class="flow-name">{{ s.terminalName }}</div>
                <div class="type-bar"><i :style="{ width: (s.used / s.total) * 100 + '%', background: usageColor(s.used / s.total) }"></i></div>
              </div>
              <span class="flow-val">{{ Math.round((s.used / s.total) * 100) }}%</span>
            </div>
          </div>
        </section>
        <section class="block grow">
          <h3 class="block-title">卫星链路告警<span class="en">LINK ALARMS</span></h3>
          <div class="alarm-list">
            <div class="alarm-item" v-for="a in satAlarms" :key="a.id">
              <span class="lv" :style="{ background: alarmLevelMeta[a.level].color + '26', color: alarmLevelMeta[a.level].color, borderColor: alarmLevelMeta[a.level].color + '66' }">{{ alarmLevelMeta[a.level].label }}</span>
              <div class="alarm-txt">
                <div class="alarm-name">{{ a.type }} · {{ a.device }}</div>
                <div class="alarm-meta">{{ a.site }}</div>
              </div>
              <span class="alarm-time">{{ a.time.slice(5, 16) }}</span>
            </div>
          </div>
        </section>
      </aside>

      <!-- 自定义页签 -->
      <div class="custom-board" v-if="currentTabIsCustom">
        <div class="custom-tip">拖拽卡片可调整布局顺序 · 双击顶部页签名可重命名</div>
        <div class="custom-grid">
          <div
            v-for="(w, idx) in currentCustomTab.widgets"
            :key="w"
            class="panel custom-cell"
            draggable="true"
            @dragstart="dragIdx = idx"
            @dragover.prevent
            @drop="onDrop(idx)"
          >
            <section class="block" style="height: 100%">
              <h3 class="block-title">{{ widgetDefs[w].name }}<span class="en">{{ widgetDefs[w].en }}</span></h3>
              <template v-if="widgetDefs[w].chart">
                <EchartBox :option="widgetDefs[w].chart()" height="240px" />
              </template>
              <template v-else-if="w === 'alarmList'">
                <div class="alarm-list" style="max-height: 250px">
                  <div class="alarm-item" v-for="a in alarms.slice(0, 6)" :key="a.id">
                    <span class="lv" :style="{ background: alarmLevelMeta[a.level].color + '26', color: alarmLevelMeta[a.level].color, borderColor: alarmLevelMeta[a.level].color + '66' }">{{ alarmLevelMeta[a.level].label }}</span>
                    <div class="alarm-txt">
                      <div class="alarm-name">{{ a.type }} · {{ a.device }}</div>
                      <div class="alarm-meta">{{ a.site }}</div>
                    </div>
                    <span class="alarm-time">{{ a.time.slice(11, 16) }}</span>
                  </div>
                </div>
              </template>
              <template v-else-if="w === 'satNet'">
                <div class="net-cards">
                  <div class="net-card" v-for="n in satNetworks" :key="n.name">
                    <div class="net-name"><span class="dot" :class="n.status === 'normal' ? 'online' : 'warn'"></span>{{ n.name }}（{{ n.band }}）</div>
                    <div class="net-nums">
                      <div><b>{{ n.online }}/{{ n.terminals }}</b><span>终端在线</span></div>
                      <div><b>{{ n.bandUsage }}%</b><span>带宽占用</span></div>
                    </div>
                  </div>
                </div>
              </template>
            </section>
          </div>
        </div>
      </div>

      <!-- 底部告警滚动条 -->
      <div class="ticker" v-show="!currentTabIsCustom">
        <span class="ticker-icon">📢</span>
        <div class="ticker-track">
          <div class="ticker-inner">
            <span v-for="a in alarms.slice(0, 6)" :key="a.id" class="ticker-item">
              【{{ alarmLevelMeta[a.level].label }}】{{ a.time.slice(5, 16) }} {{ a.site }} — {{ a.content }}
            </span>
          </div>
        </div>
      </div>

      <!-- 图例 -->
      <div class="legend" v-show="!currentTabIsCustom">
        <template v-if="activeTab === 'overall'">
          <span><i class="lg-dot" style="background: #22c55e"></i>运行正常</span>
          <span><i class="lg-dot" style="background: #f59e0b"></i>存在预警</span>
          <span><i class="lg-dot" style="background: #ef4444"></i>告警中</span>
        </template>
        <template v-else>
          <span><i class="lg-dot" style="background: #22c55e"></i>链路正常</span>
          <span><i class="lg-dot" style="background: #f59e0b"></i>链路降级</span>
          <span><i class="lg-dot" style="background: #ef4444"></i>链路告警</span>
          <span><i class="lg-dot" style="background: #94a3b8"></i>离线</span>
        </template>
      </div>
    </div>

    <!-- 新增页签弹窗 -->
    <el-dialog v-model="addTabVisible" title="新增自定义页签" width="460px" append-to-body class="dark-dialog">
      <el-form label-width="80px">
        <el-form-item label="页签名称">
          <el-input v-model="newTabName" placeholder="如：应急叫应、监控视频" maxlength="10" />
        </el-form-item>
        <el-form-item label="页面组件">
          <el-checkbox-group v-model="newTabWidgets">
            <el-checkbox v-for="(def, key) in widgetDefs" :key="key" :value="key">{{ def.name }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addTabVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAddTab">创建页签</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted, onUnmounted, nextTick } from 'vue'
import L from 'leaflet'
import { ElMessage, ElMessageBox } from 'element-plus'
import EchartBox from '../../components/EchartBox.vue'
import { sites, siteStatusMeta, businessTypes, regions } from '../../mock/sites'
import { satTerminals, satNetworks, satServices, satStatusMeta, signalMeta } from '../../mock/satellite'
import { devices, deviceSummary, summaryByType } from '../../mock/devices'
import { alarms, alarmLevelMeta, alarmSummary, alarmTrend } from '../../mock/alarms'

/* ---------- 页签 ---------- */
const tabs = ref([
  { id: 'overall', name: '综合态势', custom: false },
  { id: 'satellite', name: '卫星网络态势', custom: false }
])
const activeTab = ref('overall')
const currentTabIsCustom = computed(() => !!tabs.value.find((t) => t.id === activeTab.value)?.custom)
const currentCustomTab = computed(() => tabs.value.find((t) => t.id === activeTab.value))

const addTabVisible = ref(false)
const newTabName = ref('')
const newTabWidgets = ref(['deviceStatus', 'alarmTrend'])
let customSeq = 1

function openAddTab() {
  newTabName.value = ''
  newTabWidgets.value = ['deviceStatus', 'alarmTrend']
  addTabVisible.value = true
}

function confirmAddTab() {
  if (!newTabName.value.trim()) return ElMessage.warning('请输入页签名称')
  if (!newTabWidgets.value.length) return ElMessage.warning('请至少选择一个组件')
  const id = 'custom-' + customSeq++
  tabs.value.push({ id, name: newTabName.value.trim(), custom: true, widgets: [...newTabWidgets.value] })
  addTabVisible.value = false
  activeTab.value = id
  ElMessage.success('页签已创建，拖拽卡片可调整布局')
}

function removeTab(id) {
  tabs.value = tabs.value.filter((t) => t.id !== id)
  if (activeTab.value === id) switchTab('overall')
}

function renameTab(tab) {
  if (!tab.custom) return
  ElMessageBox.prompt('输入新的页签名称', '重命名页签', { inputValue: tab.name, confirmButtonText: '确定', cancelButtonText: '取消' })
    .then(({ value }) => {
      if (value && value.trim()) tab.name = value.trim()
    })
    .catch(() => {})
}

const dragIdx = ref(-1)
function onDrop(idx) {
  const t = currentCustomTab.value
  if (!t || dragIdx.value < 0 || dragIdx.value === idx) return
  const arr = t.widgets
  const [moved] = arr.splice(dragIdx.value, 1)
  arr.splice(idx, 0, moved)
  dragIdx.value = -1
}

function switchTab(id) {
  activeTab.value = id
  const tab = tabs.value.find((t) => t.id === id)
  if (!tab?.custom) {
    nextTick(() => renderMarkers())
  }
}

/* ---------- 时钟 ---------- */
const now = ref('')
let clockTimer = null
function tick() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  now.value = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

/* ---------- 统计数据 ---------- */
const devSum = deviceSummary()
const typeSummary = summaryByType()
const alarmSum = alarmSummary()
const satAlarms = alarms.filter((a) => a.deviceType === '卫星通信终端').slice(0, 8)
const flowTop = [...satServices].sort((a, b) => b.used / b.total - a.used / a.total).slice(0, 6)

const overallStats = [
  { label: '业务站点', value: sites.length, unit: '个', color: '#7dd3fc' },
  { label: '接入设备', value: devSum.total, unit: '台', color: '#a5b4fc' },
  { label: '设备在线率', value: devSum.onlineRate, unit: '%', color: '#6ee7b7' },
  { label: '未处理告警', value: alarmSum.pending, unit: '条', color: '#fca5a5' }
]

function usageColor(r) {
  return r > 0.9 ? '#ef4444' : r > 0.75 ? '#f59e0b' : '#38bdf8'
}

/* ---------- 图表配置 ---------- */
const darkAxis = {
  axisLine: { lineStyle: { color: 'rgba(125,165,230,.3)' } },
  axisLabel: { color: '#8fa6cc', fontSize: 10.5 },
  splitLine: { lineStyle: { color: 'rgba(125,165,230,.12)' } }
}

const deviceRingOption = {
  tooltip: { trigger: 'item', backgroundColor: 'rgba(7,22,48,.92)', borderColor: 'rgba(78,158,255,.4)', textStyle: { color: '#dbeafe' } },
  legend: { bottom: 0, textStyle: { color: '#8fa6cc', fontSize: 11 }, itemWidth: 10, itemHeight: 10 },
  series: [{
    type: 'pie',
    radius: ['52%', '72%'],
    center: ['50%', '42%'],
    label: { show: false },
    itemStyle: { borderColor: '#081427', borderWidth: 2 },
    data: [
      { name: '在线', value: devSum.online, itemStyle: { color: '#22c55e' } },
      { name: '离线', value: devSum.offline, itemStyle: { color: '#64748b' } },
      { name: '告警', value: devSum.alarm, itemStyle: { color: '#ef4444' } }
    ]
  }],
  graphic: [{
    type: 'text', left: 'center', top: '34%',
    style: { text: devSum.onlineRate + '%', fill: '#e0f2fe', fontSize: 19, fontWeight: 700, textAlign: 'center' }
  }, {
    type: 'text', left: 'center', top: '50%',
    style: { text: '在线率', fill: '#8fa6cc', fontSize: 11, textAlign: 'center' }
  }]
}

const alarmTrendOption = {
  tooltip: { trigger: 'axis', backgroundColor: 'rgba(7,22,48,.92)', borderColor: 'rgba(78,158,255,.4)', textStyle: { color: '#dbeafe' } },
  grid: { left: 34, right: 8, top: 28, bottom: 22 },
  legend: { top: 0, right: 0, textStyle: { color: '#8fa6cc', fontSize: 10.5 }, itemWidth: 12, itemHeight: 8 },
  xAxis: { type: 'category', data: alarmTrend.dates, ...darkAxis, splitLine: { show: false } },
  yAxis: { type: 'value', ...darkAxis },
  series: [
    {
      name: '事件总数', type: 'bar', data: alarmTrend.totals, barWidth: 7,
      itemStyle: { borderRadius: [3, 3, 0, 0], color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#38bdf8' }, { offset: 1, color: 'rgba(56,189,248,.15)' }] } }
    },
    { name: '已处理', type: 'line', data: alarmTrend.resolved, smooth: true, symbol: 'circle', symbolSize: 4, lineStyle: { color: '#facc15', width: 2 }, itemStyle: { color: '#facc15' } }
  ]
}

// 业务类型分布：统计配置了对应业务标签的设备数量总和
const bizDistOption = {
  tooltip: { trigger: 'item', backgroundColor: 'rgba(7,22,48,.92)', borderColor: 'rgba(78,158,255,.4)', textStyle: { color: '#dbeafe' } },
  grid: { left: 100, right: 38, top: 6, bottom: 6 },
  xAxis: { type: 'value', ...darkAxis, splitLine: { show: false }, axisLabel: { show: false }, axisLine: { show: false } },
  yAxis: {
    type: 'category', inverse: true,
    data: businessTypes,
    axisLine: { show: false }, axisTick: { show: false },
    axisLabel: { color: '#bdd2f2', fontSize: 11.5 }
  },
  series: [{
    type: 'bar',
    data: businessTypes.map((b, i) => ({ value: devices.filter((d) => d.bizType === b).length, itemStyle: { color: ['#38bdf8', '#818cf8', '#34d399', '#fbbf24', '#f472b6', '#22d3ee'][i] } })),
    barWidth: 9,
    itemStyle: { borderRadius: 5 },
    label: { show: true, position: 'right', color: '#dbeafe', fontSize: 11, formatter: '{c} 台' },
    showBackground: true,
    backgroundStyle: { color: 'rgba(125,165,230,.10)', borderRadius: 5 }
  }]
}

// 设备区域分布：按七大区域统计接入设备数量
const regionDistOption = {
  tooltip: { trigger: 'item', backgroundColor: 'rgba(7,22,48,.92)', borderColor: 'rgba(78,158,255,.4)', textStyle: { color: '#dbeafe' }, formatter: '{b}：{c} 台（{d}%）' },
  legend: {
    orient: 'vertical', right: 4, top: 'middle',
    itemWidth: 9, itemHeight: 9, itemGap: 7,
    textStyle: { color: '#bdd2f2', fontSize: 10.5 },
    formatter: (name) => `${name}  ${devices.filter((d) => d.region === name).length} 台`
  },
  series: [{
    type: 'pie',
    radius: ['38%', '66%'],
    center: ['33%', '50%'],
    roseType: 'radius',
    label: { show: false },
    itemStyle: { borderColor: '#081427', borderWidth: 2 },
    data: regions.map((r, i) => ({
      name: r,
      value: devices.filter((d) => d.region === r).length,
      itemStyle: { color: ['#38bdf8', '#818cf8', '#34d399', '#fbbf24', '#f472b6', '#22d3ee', '#a78bfa'][i] }
    }))
  }]
}

const signalDistOption = {
  tooltip: { trigger: 'axis', backgroundColor: 'rgba(7,22,48,.92)', borderColor: 'rgba(78,158,255,.4)', textStyle: { color: '#dbeafe' } },
  grid: { left: 34, right: 10, top: 16, bottom: 22 },
  xAxis: { type: 'category', data: ['优', '良', '中', '差'], ...darkAxis, splitLine: { show: false } },
  yAxis: { type: 'value', ...darkAxis },
  series: [{
    type: 'bar', barWidth: 22,
    data: [
      { value: satTerminals.filter((t) => t.signal === 5).length, itemStyle: { color: '#22c55e' } },
      { value: satTerminals.filter((t) => t.signal === 4).length, itemStyle: { color: '#60d394' } },
      { value: satTerminals.filter((t) => t.signal === 3).length, itemStyle: { color: '#f59e0b' } },
      { value: satTerminals.filter((t) => t.signal <= 2).length, itemStyle: { color: '#ef4444' } }
    ],
    itemStyle: { borderRadius: [4, 4, 0, 0] },
    label: { show: true, position: 'top', color: '#dbeafe', fontSize: 11 }
  }]
}

const delayOption = {
  tooltip: { trigger: 'axis', backgroundColor: 'rgba(7,22,48,.92)', borderColor: 'rgba(78,158,255,.4)', textStyle: { color: '#dbeafe' }, valueFormatter: (v) => v + ' ms' },
  grid: { left: 44, right: 10, top: 16, bottom: 22 },
  xAxis: { type: 'category', data: satNetworks.map((n) => n.name), ...darkAxis, splitLine: { show: false } },
  yAxis: { type: 'value', name: 'ms', nameTextStyle: { color: '#8fa6cc' }, ...darkAxis },
  series: [{
    type: 'bar', barWidth: 26,
    data: [560, 620, 545],
    itemStyle: { borderRadius: [4, 4, 0, 0], color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#818cf8' }, { offset: 1, color: 'rgba(129,140,248,.18)' }] } },
    label: { show: true, position: 'top', color: '#dbeafe', fontSize: 11 }
  }]
}

/* ---------- 自定义页签组件库 ---------- */
const widgetDefs = {
  deviceStatus: { name: '设备运行状态', en: 'DEVICE STATUS', chart: () => deviceRingOption },
  alarmTrend: { name: '近30天告警趋势', en: 'ALARM TREND', chart: () => alarmTrendOption },
  bizDist: { name: '业务类型分布', en: 'BUSINESS', chart: () => bizDistOption },
  regionDist: { name: '设备区域分布', en: 'REGION', chart: () => regionDistOption },
  signalDist: { name: '信号质量分布', en: 'SIGNAL', chart: () => signalDistOption },
  alarmList: { name: '实时告警', en: 'ALARMS', chart: null },
  satNet: { name: '卫星网络状态', en: 'NETWORKS', chart: null }
}

/* ---------- 地图（Leaflet + 高德瓦片） ---------- */
const mapEl = ref(null)
const mapStyle = ref('sat')
let map = null
let markerLayer = null
let satLayer = null
let annoLayer = null
let vecLayer = null

const tip = reactive({ show: false, html: '', x: 0, y: 0 })

const mapStyles = [
  { key: 'sat', label: '卫星影像', color: '#38bdf8' },
  { key: 'dark', label: '深色地图', color: '#64748b' },
  { key: 'normal', label: '标准地图', color: '#a3e635' }
]

function setMapStyle(key) {
  mapStyle.value = key
  applyMapStyle()
}

function applyMapStyle() {
  if (!map) return
  ;[satLayer, annoLayer, vecLayer].forEach((l) => l && map.hasLayer(l) && map.removeLayer(l))
  if (mapStyle.value === 'sat') {
    satLayer.addTo(map)
    annoLayer.addTo(map)
  } else {
    vecLayer.addTo(map)
  }
  const el = mapEl.value
  el.classList.remove('mode-sat', 'mode-dark', 'mode-normal')
  el.classList.add('mode-' + mapStyle.value)
}

function siteTipHtml(s) {
  const meta = siteStatusMeta[s.status]
  return `
  <div class="tip-card">
    <div class="tip-head">
      <span class="tip-name">${s.name}</span>
      <span class="tip-chip" style="color:${meta.color};border-color:${meta.color}66;background:${meta.color}1f">${meta.label}</span>
    </div>
    <div class="tip-rows">
      <div><label>业务类型</label><b>${s.business}</b></div>
      <div><label>所属分组</label><b>${s.business}组 / ${s.name}</b></div>
      <div><label>接入设备</label><b>${s.online}/${s.deviceTotal} 台在线</b></div>
      <div><label>网关 / 卫星终端</label><b>${s.gateway} 台 / ${s.satTerminal} 台</b></div>
      <div><label>当前告警</label><b style="color:${s.alarmCount > 0 ? '#f87171' : '#4ade80'}">${s.alarmCount} 条</b></div>
      <div><label>站点负责人</label><b>${s.owner}</b></div>
    </div>
    <div class="tip-foot">${s.province} · ${s.city} ｜ ${s.id}</div>
  </div>`
}

function satTipHtml(t) {
  const meta = satStatusMeta[t.status]
  const sig = signalMeta[t.signal]
  return `
  <div class="tip-card">
    <div class="tip-head">
      <span class="tip-name">${t.name}</span>
      <span class="tip-chip" style="color:${meta.color};border-color:${meta.color}66;background:${meta.color}1f">${meta.label}</span>
    </div>
    <div class="tip-rows">
      <div><label>所属站点</label><b>${t.site}</b></div>
      <div><label>卫星网络</label><b>${t.network} ${t.band} · ${t.beam}</b></div>
      <div><label>信号质量</label><b style="color:${sig.color}">${sig.label}（${t.rssi} dBm）</b></div>
      <div><label>信噪比 / 时延</label><b>${t.snr} dB / ${t.delay} ms</b></div>
      <div><label>供电状态</label><b>${t.power}</b></div>
    </div>
    <div class="tip-foot">${t.id}</div>
  </div>`
}

const satAnchors = {
  中星6E: { lat: 16.6, lng: 115.5, color: '#38bdf8', name: '中星6E', band: 'Ku频段', orbit: '115.5°E' },
  中星26号: { lat: 13.8, lng: 125, color: '#a78bfa', name: '中星26号', band: 'Ka频段', orbit: '125°E' },
  中星6C: { lat: 17.2, lng: 130, color: '#fbbf24', name: '中星6C', band: 'C频段', orbit: '130°E' }
}

function satIconHtml(a) {
  const c = a.color
  return `
  <div class="sat-anchor" style="--mc:${c}">
    <svg viewBox="0 0 56 24" width="44" height="19">
      <!-- 左帆板 -->
      <rect x="1" y="6.5" width="17" height="11" rx="1.5" fill="${c}" opacity="0.25" stroke="${c}" stroke-width="1.1"/>
      <line x1="6.7" y1="6.5" x2="6.7" y2="17.5" stroke="${c}" stroke-width="0.9" opacity="0.8"/>
      <line x1="12.3" y1="6.5" x2="12.3" y2="17.5" stroke="${c}" stroke-width="0.9" opacity="0.8"/>
      <line x1="18" y1="12" x2="22" y2="12" stroke="${c}" stroke-width="1.5"/>
      <!-- 星体 -->
      <rect x="22" y="6.5" width="12" height="11" rx="2" fill="#0a1832" stroke="${c}" stroke-width="1.3"/>
      <!-- 右帆板 -->
      <line x1="34" y1="12" x2="38" y2="12" stroke="${c}" stroke-width="1.5"/>
      <rect x="38" y="6.5" width="17" height="11" rx="1.5" fill="${c}" opacity="0.25" stroke="${c}" stroke-width="1.1"/>
      <line x1="43.7" y1="6.5" x2="43.7" y2="17.5" stroke="${c}" stroke-width="0.9" opacity="0.8"/>
      <line x1="49.3" y1="6.5" x2="49.3" y2="17.5" stroke="${c}" stroke-width="0.9" opacity="0.8"/>
    </svg>
    <span class="sat-label"><b>${a.name}</b><i>${a.band} · ${a.orbit}</i></span>
  </div>`
}

function showTip(html, latlng) {
  if (!map) return
  const p = map.latLngToContainerPoint(latlng)
  tip.html = html
  tip.x = p.x
  tip.y = p.y
  tip.show = true
}

function hideTip() {
  tip.show = false
}

function makeIcon(color, pulse) {
  return L.divIcon({
    className: '',
    html: `<div class="m-marker${pulse ? ' pulse' : ''}" style="--mc:${color}"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  })
}

function addMarker(latlng, color, pulse, html) {
  const mk = L.marker(latlng, { icon: makeIcon(color, pulse) })
  mk.on('mouseover', () => showTip(html, latlng))
  mk.on('mouseout', hideTip)
  markerLayer.addLayer(mk)
}

function renderMarkers() {
  if (!map) return
  hideTip()
  markerLayer.clearLayers()
  // 视野：综合态势刚好覆盖全部国土；卫星态势额外纳入南侧 GEO 卫星
  const pad = { paddingTopLeft: [378, 16], paddingBottomRight: [378, 58], duration: 0.7 }
  if (activeTab.value === 'satellite') {
    map.flyToBounds([[12.5, 73.5], [53.6, 135.1]], pad)
  } else {
    map.flyToBounds([[18, 73.5], [53.6, 135.1]], pad)
  }
  if (activeTab.value === 'overall') {
    sites.forEach((s) => {
      addMarker([s.lat, s.lng], siteStatusMeta[s.status].color, s.status !== 'normal', siteTipHtml(s))
    })
  } else if (activeTab.value === 'satellite') {
    // 卫星锚点 + 链路线
    Object.values(satAnchors).forEach((a) => {
      const icon = L.divIcon({ className: '', html: satIconHtml(a), iconSize: [120, 40], iconAnchor: [60, 10] })
      markerLayer.addLayer(L.marker([a.lat, a.lng], { icon, interactive: false, zIndexOffset: 200 }))
    })
    satTerminals.forEach((t) => {
      const anchor = satAnchors[t.network]
      if (anchor && t.status !== 'offline') {
        markerLayer.addLayer(
          L.polyline([[t.lat, t.lng], [anchor.lat, anchor.lng]], {
            color: anchor.color,
            weight: 1.1,
            opacity: t.status === 'online' ? 0.34 : 0.55,
            dashArray: '5 9',
            className: 'sat-link',
            interactive: false
          })
        )
      }
      addMarker([t.lat, t.lng], satStatusMeta[t.status].color, t.status === 'alarm' || t.status === 'warn', satTipHtml(t))
    })
  }
}

onMounted(() => {
  tick()
  clockTimer = setInterval(tick, 1000)

  map = L.map(mapEl.value, {
    center: [34.8, 105.2],
    zoom: 5,
    minZoom: 3.5,
    maxZoom: 17,
    zoomSnap: 0.25,
    zoomControl: false,
    attributionControl: false
  })
  L.control.zoom({ position: 'bottomright' }).addTo(map)

  satLayer = L.tileLayer('https://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}', { subdomains: '1234' })
  annoLayer = L.tileLayer('https://wprd0{s}.is.autonavi.com/appmaptile?x={x}&y={y}&z={z}&lang=zh_cn&size=1&scl=1&style=8', { subdomains: '1234', opacity: 0.8 })
  vecLayer = L.tileLayer('https://wprd0{s}.is.autonavi.com/appmaptile?x={x}&y={y}&z={z}&lang=zh_cn&size=1&scl=1&style=7', { subdomains: '1234' })
  applyMapStyle()

  map.on('movestart', hideTip)
  map.on('zoomstart', hideTip)

  // 暗色蒙层（瓦片之上、标记之下）
  const vg = document.createElement('div')
  vg.className = 'map-vignette'
  map.getContainer().appendChild(vg)

  markerLayer = L.layerGroup().addTo(map)
  renderMarkers()
})

onUnmounted(() => {
  clearInterval(clockTimer)
  map && map.remove()
})
</script>

<style scoped>
.screen {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #050d1f;
  overflow: hidden;
}

/* ===== 顶栏 ===== */
.screen-head {
  height: 62px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 22px;
  background: linear-gradient(180deg, rgba(10, 24, 52, 0.95), rgba(7, 17, 38, 0.88));
  border-bottom: 1px solid rgba(64, 130, 240, 0.28);
  box-shadow: 0 1px 18px rgba(20, 80, 220, 0.18);
  position: relative;
  z-index: 30;
}

.head-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 320px;
}

.head-title {
  font-size: 17.5px;
  font-weight: 700;
  letter-spacing: 2px;
  background: linear-gradient(90deg, #e6f2ff, #8ec5ff);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.head-sub {
  font-size: 9px;
  letter-spacing: 2.5px;
  color: #44598a;
  margin-top: 2px;
}

.head-tabs {
  display: flex;
  gap: 6px;
  align-items: center;
}

.tab {
  position: relative;
  padding: 7px 20px;
  font-size: 13.5px;
  color: #9db4dd;
  cursor: pointer;
  border: 1px solid rgba(80, 140, 240, 0.22);
  background: rgba(20, 45, 95, 0.3);
  clip-path: polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
  transition: all 0.2s;
  user-select: none;
}

.tab:hover {
  color: #d8e8ff;
  background: rgba(40, 80, 160, 0.4);
}

.tab.active {
  color: #fff;
  background: linear-gradient(180deg, rgba(37, 99, 235, 0.85), rgba(29, 78, 196, 0.65));
  border-color: rgba(120, 180, 255, 0.55);
  text-shadow: 0 0 12px rgba(120, 180, 255, 0.8);
}

.tab.add {
  padding: 7px 13px;
  font-size: 15px;
  clip-path: none;
  border-radius: 6px;
}

.tab-close {
  margin-left: 6px;
  opacity: 0.6;
}

.tab-close:hover {
  opacity: 1;
  color: #f87171;
}

.head-right {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 320px;
  justify-content: flex-end;
}

.clock {
  font-size: 13px;
  color: #9db4dd;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.5px;
}

.ghost-btn {
  background: rgba(37, 99, 235, 0.16);
  border: 1px solid rgba(96, 160, 250, 0.45);
  color: #bcd6ff;
  font-size: 12.5px;
  padding: 6px 14px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.ghost-btn:hover {
  background: rgba(37, 99, 235, 0.38);
  color: #fff;
}

/* ===== 主体 ===== */
.screen-body {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.screen-map {
  position: absolute;
  inset: 0;
  z-index: 1;
}

.screen-map :deep(.leaflet-tile-pane) {
  transition: filter 0.35s ease;
}

.screen-map.mode-sat :deep(.leaflet-tile-pane) {
  filter: brightness(0.72) saturate(0.88) contrast(1.05);
}

.screen-map.mode-dark :deep(.leaflet-tile-pane) {
  filter: invert(0.93) hue-rotate(196deg) saturate(0.52) brightness(0.92) contrast(1.02);
}

.screen-map.mode-normal :deep(.leaflet-tile-pane) {
  filter: brightness(0.96) saturate(0.96);
}

.screen-map :deep(.map-vignette) {
  position: absolute;
  inset: 0;
  z-index: 399;
  pointer-events: none;
  transition: opacity 0.35s ease;
  background:
    radial-gradient(ellipse 75% 70% at 50% 46%, rgba(5, 13, 31, 0) 32%, rgba(5, 13, 31, 0.5) 100%),
    linear-gradient(180deg, rgba(5, 13, 31, 0.32), rgba(5, 13, 31, 0.06) 30%, rgba(5, 13, 31, 0.1) 75%, rgba(5, 13, 31, 0.45));
}

.screen-map.mode-normal :deep(.map-vignette) {
  opacity: 0.5;
}

/* 地图样式切换 */
.map-style-switch {
  position: absolute;
  left: 380px;
  bottom: 54px;
  z-index: 6;
  display: flex;
  gap: 4px;
  padding: 4px;
  background: rgba(7, 18, 40, 0.82);
  border: 1px solid rgba(72, 134, 244, 0.28);
  border-radius: 8px;
  backdrop-filter: blur(6px);
}

.ms-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  font-size: 11.5px;
  color: #9db4dd;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.18s;
  user-select: none;
}

.ms-btn:hover {
  color: #d8e8ff;
  background: rgba(45, 90, 180, 0.3);
}

.ms-btn.active {
  color: #fff;
  background: linear-gradient(180deg, rgba(37, 99, 235, 0.85), rgba(29, 78, 196, 0.65));
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.4);
}

.ms-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

/* 悬停业务卡片 */
.map-tip {
  position: absolute;
  z-index: 8;
  transform: translate(-50%, calc(-100% - 16px));
  pointer-events: none;
  background: rgba(7, 22, 48, 0.94);
  border: 1px solid rgba(78, 158, 255, 0.45);
  border-radius: 8px;
  color: #dbeafe;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
}

.map-tip::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: -6px;
  transform: translateX(-50%) rotate(45deg);
  width: 10px;
  height: 10px;
  background: rgba(7, 22, 48, 0.94);
  border-right: 1px solid rgba(78, 158, 255, 0.45);
  border-bottom: 1px solid rgba(78, 158, 255, 0.45);
}

/* 标记点 */
.screen-map :deep(.m-marker) {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--mc);
  border: 2px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 0 10px var(--mc), 0 0 22px var(--mc);
  position: relative;
  margin: 2px;
}

.screen-map :deep(.m-marker.pulse)::after {
  content: '';
  position: absolute;
  inset: -7px;
  border-radius: 50%;
  border: 2px solid var(--mc);
  animation: ripple 1.6s ease-out infinite;
}

@keyframes ripple {
  0% { transform: scale(0.5); opacity: 0.9; }
  100% { transform: scale(1.7); opacity: 0; }
}

.screen-map :deep(.sat-anchor) {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  filter: drop-shadow(0 0 6px var(--mc));
  animation: satfloat 3.4s ease-in-out infinite;
}

@keyframes satfloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}

.screen-map :deep(.sat-label) {
  display: flex;
  align-items: baseline;
  gap: 6px;
  white-space: nowrap;
  background: rgba(7, 22, 48, 0.82);
  padding: 2px 9px;
  border-radius: 5px;
  border: 1px solid rgba(120, 170, 250, 0.35);
}

.screen-map :deep(.sat-label b) {
  font-size: 11.5px;
  color: var(--mc);
  font-weight: 600;
  letter-spacing: 0.5px;
}

.screen-map :deep(.sat-label i) {
  font-style: normal;
  font-size: 9.5px;
  color: #8fa6cc;
}

.screen-map :deep(.sat-link) {
  animation: dashflow 1.3s linear infinite;
}

@keyframes dashflow {
  to { stroke-dashoffset: -28; }
}

/* ===== 面板 ===== */
.panel {
  position: absolute;
  top: 14px;
  bottom: 52px;
  width: 348px;
  z-index: 5;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px;
  background: linear-gradient(165deg, rgba(11, 26, 56, 0.88), rgba(6, 14, 33, 0.9));
  border: 1px solid rgba(72, 134, 244, 0.28);
  border-radius: 10px;
  backdrop-filter: blur(8px);
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(140, 190, 255, 0.12);
  overflow-y: auto;
}

.panel-left { left: 14px; }
.panel-right { right: 14px; }

.block {
  flex-shrink: 0;
}

.block.grow {
  flex: 1;
  min-height: 120px;
  display: flex;
  flex-direction: column;
}

.block-title {
  margin: 0 0 10px;
  font-size: 13.5px;
  font-weight: 600;
  color: #dbeafe;
  letter-spacing: 1px;
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding-left: 10px;
  position: relative;
}

.block-title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 2px;
  width: 3px;
  height: 13px;
  background: linear-gradient(180deg, #38bdf8, #2563eb);
  border-radius: 2px;
  box-shadow: 0 0 8px rgba(56, 189, 248, 0.8);
}

.block-title .en {
  font-size: 8.5px;
  letter-spacing: 1.5px;
  color: #44598a;
  font-weight: 400;
}

/* 顶部 mini 统计 */
.mini-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.mini-stat {
  background: rgba(30, 64, 140, 0.18);
  border: 1px solid rgba(80, 140, 240, 0.2);
  border-radius: 8px;
  padding: 10px 6px;
  text-align: center;
}

.mini-num {
  font-size: 19px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  font-family: 'DIN Alternate', 'Bahnschrift', sans-serif;
}

.mini-unit {
  font-size: 10px;
  margin-left: 2px;
  opacity: 0.7;
}

.mini-label {
  font-size: 10.5px;
  color: #8fa6cc;
  margin-top: 3px;
}

/* 类型进度条 */
.type-rows {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-top: 4px;
}

.type-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
}

.type-name {
  width: 76px;
  color: #bdd2f2;
  flex-shrink: 0;
}

.type-bar {
  flex: 1;
  height: 6px;
  background: rgba(125, 165, 230, 0.14);
  border-radius: 3px;
  overflow: hidden;
}

.type-bar i {
  display: block;
  height: 100%;
  border-radius: 3px;
  background: linear-gradient(90deg, #2563eb, #38bdf8);
  box-shadow: 0 0 6px rgba(56, 189, 248, 0.6);
}

.type-val {
  width: 46px;
  text-align: right;
  color: #8fa6cc;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

/* 告警 KPI */
.alarm-kpis {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.alarm-kpi {
  text-align: center;
  background: rgba(30, 64, 140, 0.18);
  border: 1px solid rgba(80, 140, 240, 0.2);
  border-radius: 8px;
  padding: 9px 4px;
}

.alarm-kpi b {
  display: block;
  font-size: 17px;
  color: #e0ecff;
  font-variant-numeric: tabular-nums;
}

.alarm-kpi span {
  font-size: 10px;
  color: #8fa6cc;
}

.c-green { color: #4ade80 !important; }
.c-red { color: #f87171 !important; }
.c-cyan { color: #38bdf8 !important; }

/* 告警列表 */
.alarm-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-right: 2px;
}

.alarm-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 9px;
  background: rgba(30, 64, 140, 0.14);
  border: 1px solid rgba(80, 140, 240, 0.16);
  border-radius: 7px;
  transition: background 0.2s;
}

.alarm-item:hover {
  background: rgba(45, 90, 180, 0.28);
}

.lv {
  flex-shrink: 0;
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 4px;
  border: 1px solid;
}

.alarm-txt {
  flex: 1;
  min-width: 0;
}

.alarm-name {
  font-size: 11.5px;
  color: #dbeafe;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.alarm-meta {
  font-size: 10px;
  color: #708bb8;
  margin-top: 1px;
}

.alarm-time {
  font-size: 10px;
  color: #708bb8;
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}

/* 卫星网络卡片 */
.net-cards {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.net-card {
  background: rgba(30, 64, 140, 0.16);
  border: 1px solid rgba(80, 140, 240, 0.2);
  border-radius: 8px;
  padding: 10px 12px;
}

.net-name {
  font-size: 12.5px;
  color: #dbeafe;
  font-weight: 600;
  margin-bottom: 7px;
}

.net-nums {
  display: flex;
  gap: 22px;
  margin-bottom: 7px;
}

.net-nums b {
  font-size: 15px;
  color: #e0ecff;
  display: block;
  font-variant-numeric: tabular-nums;
}

.net-nums span {
  font-size: 10px;
  color: #8fa6cc;
}

/* 流量 TOP */
.flow-rows {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.flow-row {
  display: flex;
  align-items: center;
  gap: 9px;
}

.rank {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  border-radius: 4px;
  background: rgba(125, 165, 230, 0.16);
  color: #8fa6cc;
  font-size: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rank.top {
  background: linear-gradient(135deg, #f59e0b, #ef4444);
  color: #fff;
}

.flow-info {
  flex: 1;
  min-width: 0;
}

.flow-name {
  font-size: 11.5px;
  color: #bdd2f2;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.flow-val {
  width: 36px;
  text-align: right;
  font-size: 12px;
  color: #dbeafe;
  font-variant-numeric: tabular-nums;
}

/* 自定义页签 */
.custom-board {
  position: absolute;
  inset: 0;
  z-index: 5;
  padding: 18px 20px;
  overflow-y: auto;
  background:
    radial-gradient(ellipse 60% 50% at 50% 0%, rgba(37, 99, 235, 0.12), transparent),
    #050d1f;
}

.custom-tip {
  font-size: 11.5px;
  color: #708bb8;
  margin-bottom: 12px;
}

.custom-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 14px;
}

.custom-cell {
  position: static;
  width: auto;
  cursor: grab;
  overflow: visible;
}

.custom-cell:active {
  cursor: grabbing;
}

/* 底部滚动告警 */
.ticker {
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 10px;
  height: 32px;
  z-index: 6;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  background: linear-gradient(90deg, rgba(11, 26, 56, 0.92), rgba(6, 14, 33, 0.85));
  border: 1px solid rgba(72, 134, 244, 0.25);
  border-radius: 8px;
  overflow: hidden;
}

.ticker-icon {
  font-size: 13px;
  flex-shrink: 0;
}

.ticker-track {
  flex: 1;
  overflow: hidden;
}

.ticker-inner {
  display: inline-flex;
  gap: 60px;
  white-space: nowrap;
  animation: marquee 36s linear infinite;
}

.ticker-item {
  font-size: 11.5px;
  color: #9db4dd;
}

@keyframes marquee {
  0% { transform: translateX(20%); }
  100% { transform: translateX(-100%); }
}

/* 图例 */
.legend {
  position: absolute;
  right: 380px;
  bottom: 54px;
  z-index: 6;
  display: flex;
  gap: 14px;
  padding: 6px 14px;
  background: rgba(7, 18, 40, 0.78);
  border: 1px solid rgba(72, 134, 244, 0.25);
  border-radius: 7px;
  font-size: 11px;
  color: #9db4dd;
}

.lg-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 5px;
}
</style>

<style>
/* 悬停业务卡片（Leaflet tooltip 渲染在组件外，需全局样式） */
.tip-card {
  width: 252px;
  padding: 12px 14px;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.tip-card .tip-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 9px;
}

.tip-card .tip-name {
  font-size: 13px;
  font-weight: 600;
  color: #eaf3ff;
}

.tip-card .tip-chip {
  font-size: 10px;
  padding: 1px 7px;
  border-radius: 4px;
  border: 1px solid;
  flex-shrink: 0;
}

.tip-card .tip-rows {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.tip-card .tip-rows > div {
  display: flex;
  justify-content: space-between;
  font-size: 11.5px;
}

.tip-card .tip-rows label {
  color: #7d96c2;
}

.tip-card .tip-rows b {
  color: #dbeafe;
  font-weight: 500;
}

.tip-card .tip-foot {
  margin-top: 9px;
  padding-top: 7px;
  border-top: 1px dashed rgba(125, 165, 230, 0.25);
  font-size: 10px;
  color: #62799f;
}

/* 大屏内弹窗暗色适配 */
.dark-dialog {
  --el-dialog-bg-color: #0d1b3a;
  --el-text-color-primary: #dbeafe;
  --el-text-color-regular: #9db4dd;
}
</style>
