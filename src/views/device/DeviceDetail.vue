<template>
  <div class="page">
    <div class="page-header">
      <div>
        <div class="page-title">设备详情</div>
        <div class="page-sub">整体列表基于设备分组呈现，支持单个 / 批量搜索，单台设备以卡片呈现全部信息与运行状态</div>
      </div>
      <el-radio-group v-model="view" size="default">
        <el-radio-button value="table"><el-icon><Grid /></el-icon></el-radio-button>
        <el-radio-button value="card"><el-icon><Postcard /></el-icon></el-radio-button>
      </el-radio-group>
    </div>

    <el-row :gutter="16">
      <!-- 左侧：设备分组导航 -->
      <el-col :span="6">
        <div class="card" style="min-height: 600px">
          <div class="card-title">设备分组</div>
          <div class="group-nav" :class="{ active: !activeNode }" @click="activeNode = null">
            <el-icon style="color: #2563eb"><Menu /></el-icon>全部设备
            <span class="nav-count">{{ devices.length }}</span>
          </div>
          <div v-for="g in groupTree" :key="g.id">
            <div class="group-nav l1" :class="{ active: activeNode?.type === 'l1' && activeNode.name === g.name }" @click="pickL1(g)">
              <el-icon class="nav-expand" :class="{ open: navOpen.has(g.id) }" @click.stop="toggleNav(g.id)"><CaretRight /></el-icon>
              <el-icon style="color: #2563eb"><FolderOpened /></el-icon>
              <span class="nav-name">{{ g.name }}</span>
              <span class="nav-count">{{ countL1(g) }}</span>
            </div>
            <template v-if="navOpen.has(g.id)">
              <div
                v-for="s in g.children"
                :key="s.id"
                class="group-nav l2"
                :class="{ active: activeNode?.type === 'l2' && activeNode.id === s.id }"
                @click="pickL2(s)"
              >
                <el-icon style="color: #8b5cf6; font-size: 13px"><LocationFilled /></el-icon>
                <span class="nav-name">{{ s.name }}</span>
                <span class="nav-count">{{ s.deviceCount }}</span>
              </div>
            </template>
          </div>
        </div>
      </el-col>

      <el-col :span="18">
        <div class="card">
          <div class="toolbar">
            <el-input
              v-model="keyword"
              placeholder="支持批量搜索：多个设备 ID 用逗号 / 空格分隔"
              clearable
              style="width: 320px"
              :prefix-icon="Search"
            />
            <el-select v-model="filterType" placeholder="按设备类型搜索" clearable style="width: 150px">
              <el-option v-for="t in deviceTypes" :key="t" :label="t" :value="t" />
            </el-select>
            <el-select v-model="filterStatus" placeholder="运行状态" clearable style="width: 120px">
              <el-option label="在线" value="online" />
              <el-option label="离线" value="offline" />
              <el-option label="告警" value="alarm" />
            </el-select>
            <div class="spacer"></div>
            <span style="font-size: 12.5px; color: var(--text-secondary)">共 {{ filtered.length }} 台设备</span>
          </div>

          <!-- 列表视图 -->
          <template v-if="view === 'table'">
            <el-table :data="paged" stripe>
              <el-table-column prop="id" label="设备编码 ID" width="142">
                <template #default="{ row }"><code class="dev-id">{{ row.id }}</code></template>
              </el-table-column>
              <el-table-column prop="name" label="设备名称" min-width="135" show-overflow-tooltip />
              <el-table-column prop="groupL1" label="一层分组" min-width="120" show-overflow-tooltip />
              <el-table-column prop="groupL2" label="二层站点" min-width="150" show-overflow-tooltip />
              <el-table-column prop="deviceType" label="设备类型" width="112">
                <template #default="{ row }"><el-tag size="small" effect="plain">{{ row.deviceType }}</el-tag></template>
              </el-table-column>
              <el-table-column prop="firmware" label="固件版本" width="90" />
              <el-table-column label="运行状态" width="90">
                <template #default="{ row }"><span><i class="dot" :class="row.status"></i>{{ deviceStatusMeta[row.status].label }}</span></template>
              </el-table-column>
              <el-table-column label="操作" width="90" align="center" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" size="small" @click="showCard(row)">卡片详情</el-button>
                </template>
              </el-table-column>
            </el-table>
            <div style="display: flex; justify-content: flex-end; margin-top: 14px">
              <el-pagination v-model:current-page="pageNo" :page-size="pageSize" :total="filtered.length" layout="total, prev, pager, next" background />
            </div>
          </template>

          <!-- 卡片视图 -->
          <template v-else>
            <div class="dev-grid">
              <div class="dev-card" v-for="d in filtered.slice(0, 24)" :key="d.id" @click="showCard(d)">
                <div class="dev-card-head">
                  <span><i class="dot" :class="d.status"></i><b>{{ d.name }}</b></span>
                  <el-tag size="small" effect="plain">{{ d.deviceType }}</el-tag>
                </div>
                <div class="dev-card-id">{{ d.id }}</div>
                <div class="dev-card-rows">
                  <span>{{ d.groupL1 }} / {{ d.groupL2 }}</span>
                  <span>{{ d.modelName }} · {{ d.firmware }}</span>
                </div>
              </div>
            </div>
          </template>
        </div>
      </el-col>
    </el-row>

    <!-- 单设备完整卡片 -->
    <el-drawer v-model="cardVisible" size="500px" :title="current?.name">
      <template v-if="current">
        <div class="big-card">
          <div class="big-head">
            <div class="big-icon"><el-icon size="26"><Cpu /></el-icon></div>
            <div>
              <div class="big-name">{{ current.name }}</div>
              <code class="dev-id">{{ current.id }}</code>
            </div>
            <el-tag :type="deviceStatusMeta[current.status].tag" effect="dark" style="margin-left: auto">
              {{ deviceStatusMeta[current.status].label }}
            </el-tag>
          </div>

          <el-descriptions :column="1" border size="default" style="margin-top: 16px">
            <el-descriptions-item label="设备类型">{{ current.deviceType }}{{ current.subType !== '—' ? '（' + current.subType + '）' : '' }}</el-descriptions-item>
            <el-descriptions-item label="所属物模型">{{ current.modelName }}（{{ current.modelId }}）</el-descriptions-item>
            <el-descriptions-item label="接入协议">{{ current.protocol }}</el-descriptions-item>
            <el-descriptions-item label="业务标签">
              <el-tag size="small" type="success" effect="plain">{{ current.bizType }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="一层分组">{{ current.groupL1 }}</el-descriptions-item>
            <el-descriptions-item label="二层站点">{{ current.groupL2 }}</el-descriptions-item>
            <el-descriptions-item label="固件版本">{{ current.firmware }}</el-descriptions-item>
            <el-descriptions-item label="启停状态">
              <el-tag size="small" :type="current.enabled ? 'success' : 'info'">{{ current.enabled ? '已启用' : '已停用' }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="激活日期">{{ current.activateDate }}</el-descriptions-item>
            <el-descriptions-item label="最后在线">{{ current.lastOnline }}</el-descriptions-item>
          </el-descriptions>

          <div class="run-block">
            <div class="run-title"><span class="live-dot" v-if="current.status !== 'offline'"></span>运行状态信息</div>
            <div class="run-rows">
              <div class="run-row" v-for="m in runMetrics(current)" :key="m.label">
                <span class="run-label">{{ m.label }}</span>
                <b :style="{ color: m.color || 'inherit' }">{{ m.value }}</b>
              </div>
            </div>
          </div>

          <!-- 页内远程控制（不跳转） -->
          <div class="upg-block" v-if="ctrlState.active">
            <div class="run-title">远程控制 · 可用控制指令（与物模型服务定义一致）</div>
            <div class="ctrl-list">
              <div class="ctrl-row" v-for="s in currentServices" :key="s.identifier">
                <div class="ctrl-info">
                  <div class="ctrl-name">{{ s.name }}<el-tag size="small" :type="s.callType === 'sync' ? 'success' : 'primary'" effect="plain" style="margin-left: 6px">{{ s.callType === 'sync' ? '同步' : '异步' }}</el-tag></div>
                  <code class="ctrl-ident">{{ s.identifier }}</code>
                </div>
                <el-input
                  v-if="s.inputs !== '—'"
                  v-model="ctrlParams[s.identifier]"
                  size="small"
                  :placeholder="'参数：' + s.inputs"
                  style="width: 150px"
                />
                <el-button type="primary" size="small" plain :loading="ctrlState.sending === s.identifier" @click="sendCmd(s)">下发</el-button>
              </div>
            </div>
            <div class="ctrl-log" v-if="ctrlState.logs.length">
              <div class="ctrl-log-line" v-for="(l, i) in ctrlState.logs.slice(0, 4)" :key="i">
                <span class="cl-time">{{ l.time }}</span>
                <span :class="l.ok ? 'cl-ok' : 'cl-send'">{{ l.ok ? '✓' : '↑' }}</span>
                <span class="cl-text">{{ l.text }}</span>
              </div>
            </div>
          </div>

          <!-- 页内远程升级（不跳转） -->
          <div class="upg-block" v-if="upgState.active">
            <div class="run-title">远程升级 · 目标版本 {{ upgState.target }}</div>
            <el-progress :percentage="upgState.percent" :stroke-width="10" :status="upgState.percent === 100 ? 'success' : ''" />
            <div class="upg-tip">{{ upgState.percent === 100 ? '升级完成，设备已运行新版本' : '升级包下发中，请保持设备在线…' }}</div>
          </div>

          <div class="big-ops">
            <el-button type="primary" plain :disabled="current.status === 'offline'" @click="ctrlState.active = !ctrlState.active">
              {{ ctrlState.active ? '收起远程控制' : '远程控制' }}
            </el-button>
            <el-button plain :disabled="current.status === 'offline' || upgState.active" @click="upgradeInPlace">
              {{ upgState.active && upgState.percent < 100 ? '升级中…' : '远程升级' }}
            </el-button>
          </div>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { devices, deviceStatusMeta, buildGroupTree } from '../../mock/devices'
import { deviceTypes, thingModels } from '../../mock/thingModels'

const view = ref('table')
const keyword = ref('')
const filterType = ref('')
const filterStatus = ref('')
const pageNo = ref(1)
const pageSize = 10

/* 分组导航 */
const groupTree = buildGroupTree()
const navOpen = ref(new Set())
const activeNode = ref(null)

function toggleNav(id) {
  navOpen.value.has(id) ? navOpen.value.delete(id) : navOpen.value.add(id)
  navOpen.value = new Set(navOpen.value)
}

function pickL1(g) {
  activeNode.value = { type: 'l1', name: g.name, business: g.business }
  if (!navOpen.value.has(g.id)) toggleNav(g.id)
  pageNo.value = 1
}

function pickL2(s) {
  activeNode.value = { type: 'l2', id: s.id, name: s.name }
  pageNo.value = 1
}

function countL1(g) {
  return devices.filter((d) => d.groupL1 === g.name).length
}

const filtered = computed(() => {
  const kws = keyword.value.split(/[,，\s]+/).filter(Boolean).map((k) => k.toLowerCase())
  return devices.filter((d) => {
    const kwOk = !kws.length || kws.some((k) => d.name.toLowerCase().includes(k) || d.id.toLowerCase().includes(k))
    const nodeOk =
      !activeNode.value ||
      (activeNode.value.type === 'l1' ? d.groupL1 === activeNode.value.name : d.siteId === activeNode.value.id)
    return kwOk && nodeOk && (!filterType.value || d.deviceType === filterType.value) && (!filterStatus.value || d.status === filterStatus.value)
  })
})

const paged = computed(() => filtered.value.slice((pageNo.value - 1) * pageSize, pageNo.value * pageSize))

const cardVisible = ref(false)
const current = ref(null)

function showCard(d) {
  current.value = d
  Object.assign(upgState, { active: false, percent: 0, target: '' })
  Object.assign(ctrlState, { active: false, sending: '', logs: [] })
  cardVisible.value = true
}

/* 运行状态信息（演示用确定性指标） */
function runMetrics(d) {
  if (d.status === 'offline') return [{ label: '设备离线', value: '最后在线 ' + d.lastOnline, color: '#94a3b8' }]
  const j = d.id.charCodeAt(d.id.length - 1) % 7
  if (d.deviceType === '网关设备') {
    return [
      { label: 'CPU 占用', value: `${28 + j * 4}%` },
      { label: '内存占用', value: `${41 + j * 3}%` },
      { label: '下挂设备', value: `${6 + (j % 3)} 台` },
      { label: '数据吞吐', value: `${(1.2 + j * 0.3).toFixed(1)} MB/h` }
    ]
  }
  if (d.deviceType === '卫星通信终端') {
    return [
      { label: '信号强度 RSSI', value: `-${92 + j} dBm` },
      { label: '链路时延', value: `${555 + j * 12} ms` },
      { label: '收发信机', value: '工作正常', color: '#16a34a' },
      { label: '供电状态', value: j % 3 === 0 ? '太阳能供电' : '主电源供电' }
    ]
  }
  if (d.subType === '摄像头') {
    return [
      { label: '实时码流', value: `${(3.2 + j * 0.1).toFixed(1)} Mbps` },
      { label: '存储占用', value: `${60 + j}%` },
      { label: '云台状态', value: '正常', color: '#16a34a' }
    ]
  }
  return [
    { label: '电池电量', value: `${78 - j * 2}%` },
    { label: '信号格数', value: `${4 - (j % 2)} 格` },
    { label: '数据上报', value: '周期上报正常', color: '#16a34a' }
  ]
}

/* 页内远程控制（不做跳转） */
const ctrlState = reactive({ active: false, sending: '', logs: [] })
const ctrlParams = reactive({})

const currentServices = computed(() => thingModels.find((m) => m.id === current.value?.modelId)?.services || [])

function nowStr() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

function sendCmd(svc) {
  ctrlState.sending = svc.identifier
  const param = ctrlParams[svc.identifier]
  ctrlState.logs.unshift({ time: nowStr(), ok: false, text: `${svc.identifier}${param ? `(${param})` : '()'} 已下发` })
  setTimeout(() => {
    ctrlState.logs.unshift({
      time: nowStr(), ok: true,
      text: `「${svc.name}」执行成功${svc.callType === 'sync' ? '（同步返回 code=0）' : '（异步任务已受理）'}`
    })
    ctrlState.sending = ''
    ElMessage.success(`指令「${svc.name}」下发成功`)
  }, 900)
}

/* 页内远程升级（不做跳转） */
const upgState = reactive({ active: false, percent: 0, target: '' })
let upgTimer = null

function upgradeInPlace() {
  const fw = current.value.firmware
  const next = fw.replace(/(\d+)$/, (m) => String(Number(m) + 1))
  Object.assign(upgState, { active: true, percent: 0, target: next })
  ElMessage.success(`已下发升级任务：${current.value.name} → ${next}`)
  clearInterval(upgTimer)
  upgTimer = setInterval(() => {
    upgState.percent = Math.min(100, upgState.percent + 9 + Math.round(Math.random() * 8))
    if (upgState.percent >= 100) {
      clearInterval(upgTimer)
      current.value.firmware = next
    }
  }, 450)
}
</script>

<style scoped>
.dev-id {
  font-family: Consolas, monospace;
  font-size: 12px;
  color: #1d4fc4;
  background: #edf3fe;
  padding: 2px 7px;
  border-radius: 5px;
}

/* 分组导航 */
.group-nav {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 9px 10px;
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
  border: 1px solid transparent;
  margin-bottom: 3px;
}

.group-nav:hover { background: #f5f8fe; }
.group-nav.active { background: #edf3fe; border-color: #c2d4fa; }
.group-nav.l2 { margin-left: 26px; padding: 7px 10px; font-size: 12.5px; }

.nav-expand {
  color: #9aa6b8;
  font-size: 12px;
  transition: transform 0.18s;
}

.nav-expand.open { transform: rotate(90deg); }

.nav-name {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nav-count {
  font-size: 11px;
  color: var(--text-secondary);
  background: #f1f4f9;
  border-radius: 9px;
  padding: 1px 8px;
  margin-left: auto;
}

.dev-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(252px, 1fr));
  gap: 12px;
}

.dev-card {
  border: 1px solid var(--border-light);
  border-radius: 10px;
  padding: 13px 15px;
  cursor: pointer;
  transition: all 0.18s;
}

.dev-card:hover {
  border-color: #b9cdf7;
  box-shadow: 0 5px 18px rgba(37, 99, 235, 0.1);
  transform: translateY(-2px);
}

.dev-card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}

.dev-card-id {
  font-family: Consolas, monospace;
  font-size: 11.5px;
  color: var(--text-secondary);
  margin: 6px 0 8px;
}

.dev-card-rows {
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 11.5px;
  color: var(--text-secondary);
}

.big-head {
  display: flex;
  align-items: center;
  gap: 13px;
}

.big-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  background: #edf3fe;
  color: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
}

.big-name {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
}

/* 运行状态块 */
.run-block {
  margin-top: 16px;
  border: 1px solid var(--border-light);
  border-radius: 10px;
  padding: 13px 15px;
  background: #fafcff;
}

.run-title {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 7px;
}

.live-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #22c55e;
  animation: livepulse 1.4s ease-out infinite;
}

@keyframes livepulse {
  0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.5); }
  100% { box-shadow: 0 0 0 7px rgba(34, 197, 94, 0); }
}

.run-rows {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px 16px;
}

.run-row {
  display: flex;
  justify-content: space-between;
  font-size: 12.5px;
}

.run-label {
  color: var(--text-secondary);
}

.upg-block {
  margin-top: 14px;
  border: 1px solid #c2d4fa;
  border-radius: 10px;
  padding: 13px 15px;
  background: #f3f7fe;
}

.ctrl-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ctrl-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 11px;
  background: #fff;
  border: 1px solid var(--border-light);
  border-radius: 8px;
}

.ctrl-info {
  flex: 1;
  min-width: 0;
}

.ctrl-name {
  font-size: 12.5px;
  font-weight: 600;
  display: flex;
  align-items: center;
}

.ctrl-ident {
  font-family: Consolas, monospace;
  font-size: 11px;
  color: #1d4fc4;
  background: #edf3fe;
  border-radius: 4px;
  padding: 1px 6px;
}

.ctrl-log {
  margin-top: 10px;
  background: #0d1730;
  border-radius: 8px;
  padding: 9px 12px;
  font-family: Consolas, monospace;
  font-size: 11.5px;
}

.ctrl-log-line {
  display: flex;
  gap: 8px;
  line-height: 1.8;
}

.cl-time { color: #44598a; }
.cl-send { color: #ffd479; }
.cl-ok { color: #4ade80; }
.cl-text { color: #bcd6ff; flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.upg-tip {
  font-size: 11.5px;
  color: var(--text-secondary);
  margin-top: 7px;
}

.big-ops {
  display: flex;
  gap: 8px;
  margin-top: 18px;
}
</style>
