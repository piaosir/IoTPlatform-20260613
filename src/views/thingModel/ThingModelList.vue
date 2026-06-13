<template>
  <div class="page">
    <div class="page-header">
      <div>
        <div class="page-title">物模型管理</div>
        <div class="page-sub">创建物模型模板，定义设备的属性、事件与服务（对标 OneNet 物模型规范）</div>
      </div>
      <el-button type="primary" @click="openCreate"><el-icon style="margin-right: 5px"><Plus /></el-icon>创建物模型</el-button>
    </div>

    <div class="stat-row">
      <div class="stat-card">
        <div class="icon-wrap" style="background: #edf3fe; color: #2563eb"><el-icon><Box /></el-icon></div>
        <div><div class="num">{{ models.length }}</div><div class="label">物模型总数</div></div>
      </div>
      <div class="stat-card" v-for="t in typeStats" :key="t.type">
        <div class="icon-wrap" :style="{ background: t.bg, color: t.color }"><el-icon><component :is="t.icon" /></el-icon></div>
        <div><div class="num">{{ t.count }}</div><div class="label">{{ t.type }}模型</div></div>
      </div>
    </div>

    <div class="card">
      <div class="toolbar">
        <el-input v-model="keyword" placeholder="搜索模型名称 / ID" clearable style="width: 240px" :prefix-icon="Search" />
        <el-select v-model="filterType" placeholder="设备类型" clearable style="width: 160px">
          <el-option v-for="t in deviceTypes" :key="t" :label="t" :value="t" />
        </el-select>
        <div class="spacer"></div>
        <span style="font-size: 12.5px; color: var(--text-secondary)">共 {{ filtered.length }} 个模型</span>
      </div>

      <div class="model-grid">
        <div class="model-card" v-for="m in filtered" :key="m.id" @click="$router.push('/thing-model/detail/' + m.id)">
          <div class="model-head">
            <div class="model-icon" :style="{ background: typeColor(m.deviceType) + '1a', color: typeColor(m.deviceType) }">
              <el-icon size="20"><component :is="typeIcon(m.deviceType)" /></el-icon>
            </div>
            <div class="model-name-wrap">
              <div class="model-name">{{ m.name }}</div>
              <div class="model-id">{{ m.id }} · {{ m.accessProtocol }}</div>
            </div>
            <el-tag size="small" effect="plain">{{ m.deviceType }}{{ m.subType !== '—' ? ' / ' + m.subType : '' }}</el-tag>
          </div>
          <div class="model-desc">{{ m.desc }}</div>
          <div class="model-meta">
            <div class="meta-item"><b>{{ m.properties.length }}</b><span>属性</span></div>
            <div class="meta-item"><b>{{ m.events.length }}</b><span>事件</span></div>
            <div class="meta-item"><b>{{ m.services.length }}</b><span>服务(控制指令)</span></div>
            <div class="meta-item"><b>{{ m.deviceCount }}</b><span>接入设备</span></div>
          </div>
          <div class="model-foot">
            <span>数据协议：{{ m.dataProtocol }}</span>
            <span class="link">查看功能定义 ▸</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 创建物模型 -->
    <el-dialog v-model="createVisible" title="创建物模型" width="560px">
      <el-form :model="form" label-width="92px">
        <el-form-item label="设备类型" required>
          <el-radio-group v-model="form.deviceType">
            <el-radio-button v-for="t in deviceTypes" :key="t" :value="t">{{ t }}</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="采集类别" v-if="form.deviceType === '采集设备'">
          <el-radio-group v-model="form.subType">
            <el-radio value="传感器">传感器</el-radio>
            <el-radio value="摄像头">摄像头</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="设备名称" required>
          <el-input v-model="form.name" placeholder="如：多要素水文传感器" />
        </el-form-item>
        <el-form-item label="接入协议" required>
          <el-select v-model="form.accessProtocol" style="width: 100%">
            <el-option v-for="p in ['MQTT', 'CoAP', 'LwM2M', 'GB/T 28181', 'TCP 透传', 'DVB-S2X', '卫星专网透传']" :key="p" :label="p" :value="p" />
          </el-select>
        </el-form-item>
        <el-form-item label="数据协议" required>
          <el-select v-model="form.dataProtocol" style="width: 100%">
            <el-option v-for="p in ['标准物模型 JSON', '自定义二进制', 'Modbus RTU 透传', '视频流 + 物模型 JSON']" :key="p" :label="p" :value="p" />
          </el-select>
        </el-form-item>
        <el-form-item label="模型描述">
          <el-input v-model="form.desc" type="textarea" :rows="2" placeholder="简要说明该物模型的用途" />
        </el-form-item>
        <el-alert type="info" :closable="false" show-icon title="创建后可在详情页继续添加属性、事件、服务（控制指令）等功能定义" />
      </el-form>
      <template #footer>
        <el-button @click="createVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmCreate">创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { thingModels, deviceTypes } from '../../mock/thingModels'

const models = ref([...thingModels])
const keyword = ref('')
const filterType = ref('')

const filtered = computed(() =>
  models.value.filter(
    (m) =>
      (!filterType.value || m.deviceType === filterType.value) &&
      (!keyword.value || m.name.includes(keyword.value) || m.id.toLowerCase().includes(keyword.value.toLowerCase()))
  )
)

const typeStats = computed(() => [
  { type: '采集设备', count: models.value.filter((m) => m.deviceType === '采集设备').length, icon: 'Odometer', bg: '#e6f7f1', color: '#10b981' },
  { type: '网关设备', count: models.value.filter((m) => m.deviceType === '网关设备').length, icon: 'Connection', bg: '#fef4e6', color: '#f59e0b' },
  { type: '卫星通信终端', count: models.value.filter((m) => m.deviceType === '卫星通信终端').length, icon: 'Position', bg: '#f0edfe', color: '#8b5cf6' }
])

function typeColor(t) {
  return { 采集设备: '#10b981', 网关设备: '#f59e0b', 卫星通信终端: '#8b5cf6' }[t] || '#2563eb'
}
function typeIcon(t) {
  return { 采集设备: 'Odometer', 网关设备: 'Connection', 卫星通信终端: 'Position' }[t] || 'Box'
}

const createVisible = ref(false)
const form = reactive({ deviceType: '采集设备', subType: '传感器', name: '', accessProtocol: 'MQTT', dataProtocol: '标准物模型 JSON', desc: '' })

function openCreate() {
  form.name = ''
  form.desc = ''
  createVisible.value = true
}

function confirmCreate() {
  if (!form.name.trim()) return ElMessage.warning('请输入设备名称')
  models.value.unshift({
    id: 'TM-' + String(100 + models.value.length),
    name: form.name,
    deviceType: form.deviceType,
    subType: form.deviceType === '采集设备' ? form.subType : '—',
    accessProtocol: form.accessProtocol,
    dataProtocol: form.dataProtocol,
    deviceCount: 0,
    createTime: '2026-06-12 10:00:00',
    desc: form.desc || '暂无描述',
    properties: [],
    events: [],
    services: []
  })
  createVisible.value = false
  ElMessage.success('物模型已创建，可进入详情页添加功能定义')
}
</script>

<style scoped>
.model-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(370px, 1fr));
  gap: 14px;
}

.model-card {
  border: 1px solid var(--border-light);
  border-radius: 10px;
  padding: 16px 18px;
  cursor: pointer;
  transition: all 0.2s;
  background: #fff;
}

.model-card:hover {
  border-color: #b9cdf7;
  box-shadow: 0 6px 22px rgba(37, 99, 235, 0.1);
  transform: translateY(-2px);
}

.model-head {
  display: flex;
  align-items: center;
  gap: 11px;
}

.model-icon {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.model-name-wrap {
  flex: 1;
  min-width: 0;
}

.model-name {
  font-size: 14.5px;
  font-weight: 600;
}

.model-id {
  font-size: 11.5px;
  color: var(--text-secondary);
  margin-top: 2px;
}

.model-desc {
  font-size: 12.5px;
  color: var(--text-secondary);
  margin: 11px 0;
  line-height: 1.5;
  min-height: 36px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.model-meta {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  padding: 10px 0;
  border-top: 1px dashed var(--border-light);
  border-bottom: 1px dashed var(--border-light);
}

.meta-item {
  text-align: center;
}

.meta-item b {
  font-size: 16px;
  color: var(--text-main);
  display: block;
}

.meta-item span {
  font-size: 11px;
  color: var(--text-secondary);
}

.model-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
  font-size: 11.5px;
  color: var(--text-secondary);
}

.model-foot .link {
  color: var(--el-color-primary);
}
</style>
