<template>
  <div class="page">
    <div class="page-header">
      <div>
        <div class="page-title">告警记录</div>
        <div class="page-sub">总览三类设备告警数量，呈现设备运行、卫星终端供电 / 部组件、网络连接与服务告警</div>
      </div>
      <el-button plain @click="exportList"><el-icon style="margin-right: 4px"><Download /></el-icon>导出记录</el-button>
    </div>

    <div class="stat-row">
      <div class="stat-card" v-for="c in countCards" :key="c.label">
        <div class="icon-wrap" :style="{ background: c.bg, color: c.color }"><el-icon size="20"><component :is="c.icon" /></el-icon></div>
        <div><div class="num">{{ c.count }}</div><div class="label">{{ c.label }}</div></div>
      </div>
    </div>

    <div class="card">
      <div class="toolbar">
        <el-radio-group v-model="cate" size="default">
          <el-radio-button value="">全部告警</el-radio-button>
          <el-radio-button value="device">设备运行</el-radio-button>
          <el-radio-button value="power">供电 / 部组件</el-radio-button>
          <el-radio-button value="net">网络连接 / 服务</el-radio-button>
        </el-radio-group>
        <el-select v-model="filterLevel" placeholder="告警等级" clearable style="width: 130px">
          <el-option v-for="(m, k) in alarmLevelMeta" :key="k" :label="m.label" :value="k" />
        </el-select>
        <el-select v-model="filterStatus" placeholder="处理状态" clearable style="width: 130px">
          <el-option v-for="(m, k) in alarmStatusMeta" :key="k" :label="m.label" :value="k" />
        </el-select>
        <div class="spacer"></div>
        <span style="font-size: 12.5px; color: var(--text-secondary)">共 {{ filtered.length }} 条记录</span>
      </div>

      <el-table :data="filtered" stripe>
        <el-table-column prop="time" label="告警时间" width="158" />
        <el-table-column label="等级" width="82">
          <template #default="{ row }">
            <el-tag size="small" :type="alarmLevelMeta[row.level].tag" effect="dark">{{ alarmLevelMeta[row.level].label }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="告警类型" width="125" />
        <el-table-column prop="device" label="告警设备" min-width="140" show-overflow-tooltip />
        <el-table-column prop="deviceType" label="设备类型" width="110">
          <template #default="{ row }"><el-tag size="small" effect="plain">{{ row.deviceType }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="content" label="告警内容" min-width="250" show-overflow-tooltip />
        <el-table-column prop="site" label="所属站点" min-width="150" show-overflow-tooltip />
        <el-table-column label="状态" width="92">
          <template #default="{ row }">
            <el-tag size="small" :type="alarmStatusMeta[row.status].tag" effect="plain">{{ alarmStatusMeta[row.status].label }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" align="center" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status !== 'resolved'" link type="primary" size="small" @click="resolve(row)">处理</el-button>
            <el-button v-else link size="small" disabled>已闭环</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { alarms, alarmLevelMeta, alarmStatusMeta } from '../../mock/alarms'

const list = ref([...alarms])
const cate = ref('')
const filterLevel = ref('')
const filterStatus = ref('')

const cateMap = {
  device: ['设备离线', '数据超限', '强降雨告警', '烟火识别告警', '数据波动', '存储告警'],
  power: ['供电异常', '部组件故障'],
  net: ['卫星链路中断', '链路降级', '流量达量', '服务临近到期', '数据回传失败', '流量余量不足', '链路切换']
}

const filtered = computed(() =>
  list.value.filter(
    (a) =>
      (!cate.value || cateMap[cate.value].includes(a.type)) &&
      (!filterLevel.value || a.level === filterLevel.value) &&
      (!filterStatus.value || a.status === filterStatus.value)
  )
)

const countCards = computed(() => [
  { label: '采集设备告警', count: list.value.filter((a) => a.deviceType === '采集设备').length, icon: 'Odometer', bg: '#e6f7f1', color: '#10b981' },
  { label: '网关告警', count: list.value.filter((a) => a.deviceType === '网关设备').length, icon: 'Connection', bg: '#fef4e6', color: '#f59e0b' },
  { label: '卫星终端告警', count: list.value.filter((a) => a.deviceType === '卫星通信终端').length, icon: 'Position', bg: '#f0edfe', color: '#8b5cf6' },
  { label: '未处理告警', count: list.value.filter((a) => a.status === 'pending').length, icon: 'BellFilled', bg: '#fdeeee', color: '#ef4444' }
])

function resolve(row) {
  row.status = 'resolved'
  ElMessage.success('告警已处理闭环')
}

function exportList() {
  ElMessage.success('告警记录已导出（alarm-records-20260612.xlsx）')
}
</script>
