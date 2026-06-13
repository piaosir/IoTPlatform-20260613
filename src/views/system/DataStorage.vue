<template>
  <div class="page">
    <div class="page-header">
      <div>
        <div class="page-title">数据存储</div>
        <div class="page-sub">遥测数据存储策略与容量管理</div>
      </div>
      <el-button type="primary" @click="save"><el-icon style="margin-right: 4px"><Check /></el-icon>保存策略</el-button>
    </div>

    <div class="stat-row">
      <div class="stat-card">
        <div class="icon-wrap" style="background: #edf3fe; color: #2563eb"><el-icon size="20"><Coin /></el-icon></div>
        <div><div class="num">4.83 TB</div><div class="label">已用存储 / 共 12 TB</div></div>
      </div>
      <div class="stat-card">
        <div class="icon-wrap" style="background: #e6f7f1; color: #10b981"><el-icon size="20"><DataLine /></el-icon></div>
        <div><div class="num">286 万条/月</div><div class="label">遥测数据增量</div></div>
      </div>
      <div class="stat-card">
        <div class="icon-wrap" style="background: #f0edfe; color: #8b5cf6"><el-icon size="20"><VideoCamera /></el-icon></div>
        <div><div class="num">1.92 TB</div><div class="label">视频抓拍存储占用</div></div>
      </div>
      <div class="stat-card">
        <div class="icon-wrap" style="background: #fef4e6; color: #f59e0b"><el-icon size="20"><Calendar /></el-icon></div>
        <div><div class="num">约 14 个月</div><div class="label">按当前策略可用时长</div></div>
      </div>
    </div>

    <el-row :gutter="16">
      <el-col :span="13">
        <div class="card">
          <div class="card-title">存储占用趋势</div>
          <EchartBox :option="storageOpt" height="250px" />
        </div>
      </el-col>
      <el-col :span="11">
        <div class="card">
          <div class="card-title">数据保留策略</div>
          <el-table :data="policies" stripe>
            <el-table-column prop="type" label="数据类型" min-width="130" />
            <el-table-column label="保留时长" width="160">
              <template #default="{ row }">
                <el-select v-model="row.keep" size="small" style="width: 130px">
                  <el-option v-for="k in ['3 个月', '6 个月', '12 个月', '24 个月', '永久']" :key="k" :label="k" :value="k" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="到期处理" width="140">
              <template #default="{ row }">
                <el-select v-model="row.expire" size="small" style="width: 116px">
                  <el-option label="归档冷存储" value="归档冷存储" />
                  <el-option label="自动删除" value="自动删除" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="size" label="当前占用" width="92" align="right" />
          </el-table>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import EchartBox from '../../components/EchartBox.vue'

const policies = ref([
  { type: '设备遥测数据', keep: '12 个月', expire: '归档冷存储', size: '2.36 TB' },
  { type: '告警与事件记录', keep: '24 个月', expire: '归档冷存储', size: '0.31 TB' },
  { type: '视频抓拍图片', keep: '6 个月', expire: '自动删除', size: '1.92 TB' },
  { type: '操作与系统日志', keep: '12 个月', expire: '归档冷存储', size: '0.18 TB' },
  { type: '升级包文件', keep: '永久', expire: '归档冷存储', size: '0.06 TB' }
])

const months = ['25-01', '25-03', '25-05', '25-07', '25-09', '25-11', '26-01', '26-03', '26-05']
const storageOpt = {
  tooltip: { trigger: 'axis', valueFormatter: (v) => v + ' TB' },
  grid: { left: 44, right: 14, top: 30, bottom: 24 },
  legend: { top: 0, textStyle: { fontSize: 11, color: '#6b7689' } },
  xAxis: { type: 'category', data: months, axisLabel: { fontSize: 10.5, color: '#6b7689' }, axisLine: { lineStyle: { color: '#dde5f0' } } },
  yAxis: { type: 'value', axisLabel: { formatter: '{value} TB', color: '#6b7689' }, splitLine: { lineStyle: { color: '#eef1f6' } } },
  series: [
    { name: '遥测数据', type: 'bar', stack: 't', barWidth: 18, data: [0.9, 1.1, 1.3, 1.5, 1.7, 1.9, 2.0, 2.2, 2.36], itemStyle: { color: '#2563eb', borderRadius: [0, 0, 0, 0] } },
    { name: '视频图片', type: 'bar', stack: 't', data: [0.6, 0.8, 1.0, 1.2, 1.3, 1.5, 1.6, 1.8, 1.92], itemStyle: { color: '#38bdf8' } },
    { name: '其他', type: 'bar', stack: 't', data: [0.2, 0.25, 0.3, 0.34, 0.4, 0.43, 0.47, 0.51, 0.55], itemStyle: { color: '#c7d6ef', borderRadius: [4, 4, 0, 0] } }
  ]
}

function save() {
  ElMessage.success('数据保留策略已保存')
}
</script>
