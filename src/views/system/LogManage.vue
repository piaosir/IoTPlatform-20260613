<template>
  <div class="page">
    <div class="page-header">
      <div>
        <div class="page-title">日志管理</div>
        <div class="page-sub">平台操作日志与系统运行日志查询</div>
      </div>
      <el-button plain @click="exportLog"><el-icon style="margin-right: 4px"><Download /></el-icon>导出日志</el-button>
    </div>

    <div class="card">
      <div class="toolbar">
        <el-radio-group v-model="logType">
          <el-radio-button value="op">操作日志</el-radio-button>
          <el-radio-button value="sys">系统日志</el-radio-button>
        </el-radio-group>
        <el-input v-model="kw" placeholder="搜索关键字" clearable style="width: 220px" :prefix-icon="Search" />
        <el-date-picker v-model="day" type="date" placeholder="选择日期" style="width: 160px" />
      </div>

      <el-table v-if="logType === 'op'" :data="opLogs" stripe>
        <el-table-column prop="time" label="时间" width="160" />
        <el-table-column prop="user" label="操作人" width="110" />
        <el-table-column prop="module" label="模块" width="130" />
        <el-table-column prop="action" label="操作内容" min-width="300" />
        <el-table-column prop="ip" label="来源 IP" width="130" />
        <el-table-column label="结果" width="86">
          <template #default="{ row }">
            <el-tag size="small" :type="row.ok ? 'success' : 'danger'" effect="plain">{{ row.ok ? '成功' : '失败' }}</el-tag>
          </template>
        </el-table-column>
      </el-table>

      <div v-else class="syslog">
        <div class="syslog-line" v-for="(l, i) in sysLogs" :key="i">
          <span class="sl-time">{{ l.time }}</span>
          <span class="sl-level" :class="l.level">{{ l.level.toUpperCase() }}</span>
          <span class="sl-mod">[{{ l.mod }}]</span>
          <span class="sl-text">{{ l.text }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'

const logType = ref('op')
const kw = ref('')
const day = ref('2026-06-12')

const opLogs = [
  { time: '2026-06-12 10:21:34', user: '系统管理员', module: '远程升级', action: '下发批量升级任务：12 台多要素水文传感器 → V3.2.0', ip: '10.12.8.21', ok: true },
  { time: '2026-06-12 09:58:02', user: '刘思琪', module: '监控告警中心', action: '处理告警 AL-20260612-004（供电异常）并闭环', ip: '10.12.8.36', ok: true },
  { time: '2026-06-12 09:40:17', user: '系统管理员', module: '卫星网络管理', action: '为「卫通终端-连云港01」变更套餐：30GB → 60GB', ip: '10.12.8.21', ok: true },
  { time: '2026-06-12 09:12:55', user: '陈国栋', module: '设备管理', action: '远程控制：卫通终端-怒江01 执行「天线重新对星」', ip: '10.12.9.102', ok: true },
  { time: '2026-06-12 08:47:21', user: '王浩然', module: '物模型管理', action: '修改物模型 TM-001：新增属性 turbidity（浊度）', ip: '10.12.8.44', ok: true },
  { time: '2026-06-12 08:30:09', user: '值班账号-03', module: '系统管理', action: '尝试修改角色权限（无权限）', ip: '10.12.9.88', ok: false },
  { time: '2026-06-11 22:14:43', user: '系统管理员', module: '规则引擎', action: '启用规则「地灾点失联风险」', ip: '10.12.8.21', ok: true },
  { time: '2026-06-11 20:05:11', user: '刘思琪', module: '统计报表', action: '导出报表：运营报表-202606.xlsx', ip: '10.12.8.36', ok: true }
]

const sysLogs = [
  { time: '10:30:12', level: 'info', mod: 'mqtt-broker', text: '当前连接数 1842，消息吞吐 3.2k msg/s' },
  { time: '10:28:55', level: 'warn', mod: 'sat-gateway', text: 'SAT-1013 信噪比低于阈值（7.2dB），链路降级' },
  { time: '10:27:40', level: 'info', mod: 'rule-engine', text: '规则 R1 条件评估 1280 次，触发 0 次' },
  { time: '10:25:18', level: 'error', mod: 'sat-gateway', text: 'SAT-1005 Ku频段链路心跳超时（3 次），标记链路告警' },
  { time: '10:24:02', level: 'info', mod: 'ota-service', text: '升级任务 #2261 完成：DEV-2026-1042 → V3.2.0' },
  { time: '10:21:47', level: 'info', mod: 'data-pipeline', text: '清洗入库 86,420 条遥测数据，异常率 0.03%' },
  { time: '10:18:33', level: 'warn', mod: 'quota-service', text: 'SVC-2024-0127 流量使用达 97%，触发达量预警' },
  { time: '10:15:09', level: 'info', mod: 'auth', text: '用户「系统管理员」登录成功（10.12.8.21）' }
]

function exportLog() {
  ElMessage.success('日志已导出（platform-logs-20260612.zip）')
}
</script>

<style scoped>
.syslog {
  background: #0d1730;
  border-radius: 10px;
  padding: 14px 16px;
  font-family: Consolas, monospace;
  font-size: 12.5px;
}

.syslog-line {
  display: flex;
  gap: 10px;
  line-height: 2;
}

.sl-time { color: #44598a; }

.sl-level { width: 46px; flex-shrink: 0; }
.sl-level.info { color: #38bdf8; }
.sl-level.warn { color: #fbbf24; }
.sl-level.error { color: #f87171; }

.sl-mod { color: #818cf8; }

.sl-text { color: #bcd6ff; }
</style>
