<template>
  <div class="page">
    <div class="page-header">
      <div>
        <div class="page-title">统计报表</div>
        <div class="page-sub">自定义运营报表模板，基于平台数据生成报表并支持导出</div>
      </div>
      <div>
        <el-button plain @click="tplVisible = true"><el-icon style="margin-right: 4px"><SetUp /></el-icon>自定义模板</el-button>
        <el-button type="primary" @click="exportReport"><el-icon style="margin-right: 4px"><Download /></el-icon>导出报表</el-button>
      </div>
    </div>

    <div class="card" style="padding: 14px 20px">
      <div class="toolbar" style="margin-bottom: 0">
        <span style="font-size: 13px; font-weight: 600">报表模板：</span>
        <el-select v-model="activeTpl" style="width: 220px">
          <el-option v-for="t in templates" :key="t.id" :label="t.name" :value="t.id" />
        </el-select>
        <el-date-picker v-model="range" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 260px" />
        <el-button type="primary" plain @click="genMsg">生成报表</el-button>
        <div class="spacer"></div>
        <el-tag effect="plain" type="info">数据截至 2026-06-12 10:00</el-tag>
      </div>
    </div>

    <div class="stat-row">
      <div class="stat-card" v-for="k in kpis" :key="k.label">
        <div class="icon-wrap" :style="{ background: k.bg, color: k.color }"><el-icon size="20"><component :is="k.icon" /></el-icon></div>
        <div style="flex: 1">
          <div class="num">{{ k.value }}</div>
          <div class="label">{{ k.label }}</div>
        </div>
        <span class="trend" :class="k.up ? 'up' : 'down'">{{ k.up ? '▲' : '▼' }} {{ k.delta }}</span>
      </div>
    </div>

    <el-row :gutter="16">
      <el-col :span="14">
        <div class="card">
          <div class="card-title">设备在线率趋势（近 30 天）</div>
          <EchartBox :option="onlineTrendOpt" height="260px" />
        </div>
      </el-col>
      <el-col :span="10">
        <div class="card">
          <div class="card-title">告警分类统计（近 30 天）</div>
          <EchartBox :option="alarmPieOpt" height="260px" />
        </div>
      </el-col>
    </el-row>

    <div class="card">
      <div class="card-title">分站点运营明细</div>
      <el-table :data="siteRows" stripe>
        <el-table-column prop="name" label="站点" min-width="170" />
        <el-table-column prop="business" label="业务类型" width="125" />
        <el-table-column prop="deviceTotal" label="设备数" width="86" align="center" />
        <el-table-column label="在线率" width="150">
          <template #default="{ row }">
            <div style="display: flex; align-items: center; gap: 8px">
              <el-progress :percentage="Math.round((row.online / row.deviceTotal) * 100)" :stroke-width="7" :show-text="false" style="flex: 1" />
              <span style="font-size: 12px">{{ Math.round((row.online / row.deviceTotal) * 100) }}%</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="alarmCount" label="当前告警" width="92" align="center">
          <template #default="{ row }">
            <span :style="{ color: row.alarmCount ? '#ef4444' : '#22c55e', fontWeight: 600 }">{{ row.alarmCount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="月度数据量" width="110" align="center">
          <template #default="{ row }">{{ (row.deviceTotal * 0.42).toFixed(1) }} 万条</template>
        </el-table-column>
        <el-table-column prop="owner" label="负责人" width="100" />
      </el-table>
    </div>

    <!-- 模板自定义 -->
    <el-drawer v-model="tplVisible" title="自定义报表模板" size="430px">
      <el-form label-position="top">
        <el-form-item label="模板名称">
          <el-input v-model="tplName" placeholder="如：月度运营简报" />
        </el-form-item>
        <el-form-item label="报表周期">
          <el-radio-group v-model="tplPeriod">
            <el-radio-button value="日">日报</el-radio-button>
            <el-radio-button value="周">周报</el-radio-button>
            <el-radio-button value="月">月报</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="包含指标（拖选）">
          <el-checkbox-group v-model="tplMetrics">
            <div class="metric-grid">
              <el-checkbox v-for="m in allMetrics" :key="m" :value="m" border size="default">{{ m }}</el-checkbox>
            </div>
          </el-checkbox-group>
        </el-form-item>
        <el-button type="primary" style="width: 100%" @click="saveTpl">保存模板</el-button>
      </el-form>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import EchartBox from '../../components/EchartBox.vue'
import { sites } from '../../mock/sites'

const templates = ref([
  { id: 'T1', name: '月度运营总报表' },
  { id: 'T2', name: '设备健康周报' },
  { id: 'T3', name: '卫星网络用量月报' }
])
const activeTpl = ref('T1')
const range = ref(['2026-05-13', '2026-06-12'])

const kpis = [
  { label: '平均设备在线率', value: '95.2%', delta: '0.8%', up: true, icon: 'Cpu', bg: '#edf3fe', color: '#2563eb' },
  { label: '数据接入总量', value: '286 万条', delta: '12.4%', up: true, icon: 'Coin', bg: '#e6f7f1', color: '#10b981' },
  { label: '告警处理率', value: '97.1%', delta: '1.2%', up: true, icon: 'CircleCheck', bg: '#f0edfe', color: '#8b5cf6' },
  { label: '卫星流量消耗', value: '142 GB', delta: '3.6%', up: false, icon: 'Position', bg: '#fef4e6', color: '#f59e0b' }
]

const days = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(2026, 4, 14 + i)
  return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})
const onlineData = days.map((_, i) => +(93.6 + Math.sin(i / 4) * 1.6 + (i % 5) * 0.18).toFixed(1))

const onlineTrendOpt = {
  tooltip: { trigger: 'axis', valueFormatter: (v) => v + '%' },
  grid: { left: 42, right: 14, top: 20, bottom: 24 },
  xAxis: { type: 'category', data: days, axisLabel: { fontSize: 10.5, color: '#6b7689' }, axisLine: { lineStyle: { color: '#dde5f0' } } },
  yAxis: { type: 'value', min: 90, max: 100, axisLabel: { formatter: '{value}%', color: '#6b7689' }, splitLine: { lineStyle: { color: '#eef1f6' } } },
  series: [{
    type: 'line', data: onlineData, smooth: true, symbol: 'none',
    lineStyle: { color: '#2563eb', width: 2.5 },
    areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(37,99,235,.22)' }, { offset: 1, color: 'rgba(37,99,235,0)' }] } }
  }]
}

const alarmPieOpt = {
  tooltip: { trigger: 'item' },
  legend: { bottom: 0, textStyle: { fontSize: 11, color: '#6b7689' }, itemWidth: 10, itemHeight: 10 },
  series: [{
    type: 'pie', radius: ['42%', '66%'], center: ['50%', '44%'],
    itemStyle: { borderColor: '#fff', borderWidth: 2 },
    label: { fontSize: 11, color: '#475569' },
    data: [
      { name: '设备离线', value: 218, itemStyle: { color: '#94a3b8' } },
      { name: '数据超限', value: 186, itemStyle: { color: '#f97316' } },
      { name: '卫星链路', value: 134, itemStyle: { color: '#8b5cf6' } },
      { name: '供电异常', value: 95, itemStyle: { color: '#f59e0b' } },
      { name: '部组件故障', value: 64, itemStyle: { color: '#ef4444' } },
      { name: '其他', value: 124, itemStyle: { color: '#38bdf8' } }
    ]
  }]
}

const siteRows = [...sites].sort((a, b) => b.deviceTotal - a.deviceTotal).slice(0, 10)

const tplVisible = ref(false)
const tplName = ref('')
const tplPeriod = ref('月')
const allMetrics = ['设备在线率', '告警统计', '数据接入量', '卫星流量用量', '工单处理', '站点明细', '固件版本分布', '服务到期提醒']
const tplMetrics = ref(['设备在线率', '告警统计', '数据接入量'])

function saveTpl() {
  if (!tplName.value.trim()) return ElMessage.warning('请输入模板名称')
  templates.value.push({ id: 'T' + (templates.value.length + 1), name: tplName.value.trim() })
  activeTpl.value = templates.value[templates.value.length - 1].id
  tplVisible.value = false
  ElMessage.success('报表模板已保存')
}

function genMsg() {
  ElMessage.success('报表已基于平台数据重新生成')
}

function exportReport() {
  ElMessage.success('报表导出成功（运营报表-202606.xlsx）')
}
</script>

<style scoped>
.trend {
  font-size: 12px;
  font-weight: 600;
}

.trend.up { color: #16a34a; }
.trend.down { color: #dc2626; }

.metric-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  width: 100%;
}

.metric-grid :deep(.el-checkbox) {
  margin-right: 0;
}
</style>
