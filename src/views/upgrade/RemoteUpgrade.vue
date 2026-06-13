<template>
  <div :class="embedded ? 'embedded' : 'page'">
    <div class="page-header" v-if="!embedded">
      <div>
        <div class="page-title">远程升级</div>
        <div class="page-sub">记录所有设备运行版本，上传升级包，支持单个或批量远程升级</div>
      </div>
      <el-button type="primary" @click="uploadVisible = true"><el-icon style="margin-right: 4px"><UploadFilled /></el-icon>上传升级包</el-button>
    </div>
    <div class="embed-bar" v-else>
      <span class="embed-sub">记录所有设备运行版本，上传升级包，支持单个或批量远程升级</span>
      <el-button type="primary" @click="uploadVisible = true"><el-icon style="margin-right: 4px"><UploadFilled /></el-icon>上传升级包</el-button>
    </div>

    <el-row :gutter="16">
      <el-col :span="8">
        <div class="card">
          <div class="card-title">升级包仓库</div>
          <div class="pkg-item" v-for="p in packages" :key="p.version" :class="{ active: selectedPkg === p.version }" @click="selectedPkg = p.version">
            <div class="pkg-icon"><el-icon size="18"><Files /></el-icon></div>
            <div class="pkg-info">
              <div class="pkg-name">{{ p.model }} <el-tag size="small" type="primary" effect="plain">{{ p.version }}</el-tag></div>
              <div class="pkg-meta">{{ p.size }} · {{ p.date }} · MD5 已校验</div>
              <div class="pkg-note">{{ p.note }}</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-title">固件版本分布</div>
          <EchartBox :option="versionOpt" height="200px" />
        </div>
      </el-col>

      <el-col :span="16">
        <div class="card">
          <div class="card-title" style="display: flex; justify-content: space-between">
            <span>设备运行版本记录</span>
            <el-button type="primary" size="small" :disabled="!selected.length" @click="startUpgrade">
              批量升级（已选 {{ selected.length }} 台）
            </el-button>
          </div>
          <div class="toolbar">
            <el-input v-model="kw" placeholder="搜索设备" clearable style="width: 220px" :prefix-icon="Search" />
            <el-select v-model="filterFw" placeholder="当前版本" clearable style="width: 140px">
              <el-option v-for="v in fwList" :key="v" :label="v" :value="v" />
            </el-select>
          </div>
          <el-table :data="paged" stripe @selection-change="(v) => (selected = v)" max-height="430">
            <el-table-column type="selection" width="42" :selectable="(row) => row.status !== 'offline' && !progress[row.id]" />
            <el-table-column prop="name" label="设备" min-width="135" show-overflow-tooltip />
            <el-table-column prop="deviceType" label="类型" width="105">
              <template #default="{ row }"><el-tag size="small" effect="plain">{{ row.deviceType }}</el-tag></template>
            </el-table-column>
            <el-table-column prop="firmware" label="当前版本" width="92" />
            <el-table-column label="升级状态" min-width="190">
              <template #default="{ row }">
                <template v-if="progress[row.id] !== undefined">
                  <div style="display: flex; align-items: center; gap: 8px">
                    <el-progress :percentage="progress[row.id]" :stroke-width="8" style="flex: 1" :status="progress[row.id] === 100 ? 'success' : ''" />
                  </div>
                </template>
                <span v-else-if="row.status === 'offline'" style="color: #94a3b8; font-size: 12px">设备离线，暂不可升级</span>
                <span v-else style="color: #6b7689; font-size: 12px">待升级 → 目标 {{ selectedPkg }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="92" align="center">
              <template #default="{ row }">
                <el-button link type="primary" size="small" :disabled="row.status === 'offline' || progress[row.id] !== undefined" @click="upgradeOne(row)">单台升级</el-button>
              </template>
            </el-table-column>
          </el-table>
          <div style="display: flex; justify-content: flex-end; margin-top: 12px">
            <el-pagination v-model:current-page="pageNo" :page-size="pageSize" :total="filtered.length" layout="total, prev, pager, next" background small />
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 上传升级包 -->
    <el-dialog v-model="uploadVisible" title="上传升级包" width="480px">
      <el-upload drag :auto-upload="false" :on-change="onPick" accept=".bin,.zip,.pkg">
        <el-icon size="44" color="#a8b8d0"><UploadFilled /></el-icon>
        <div style="font-size: 13px; color: #6b7689; margin-top: 6px">拖拽固件包到此处，或 <em style="color: #2563eb">点击选择文件</em></div>
        <div style="font-size: 11px; color: #9aa6b8; margin-top: 4px">支持 .bin / .zip / .pkg，上传后自动校验 MD5</div>
      </el-upload>
      <el-form label-width="86px" style="margin-top: 14px">
        <el-form-item label="适用物模型">
          <el-select v-model="uploadModel" style="width: 100%">
            <el-option v-for="m in thingModels" :key="m.id" :label="m.name" :value="m.name" />
          </el-select>
        </el-form-item>
        <el-form-item label="版本号"><el-input v-model="uploadVersion" placeholder="如 V3.2.0" /></el-form-item>
        <el-form-item label="版本说明"><el-input v-model="uploadNote" type="textarea" :rows="2" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="uploadVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmUpload">上传入库</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { ElMessage, ElNotification } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import EchartBox from '../../components/EchartBox.vue'
import { devices } from '../../mock/devices'
import { thingModels } from '../../mock/thingModels'

defineProps({ embedded: { type: Boolean, default: false } })

const packages = ref([
  { model: '多要素水文传感器', version: 'V3.2.0', size: '2.4 MB', date: '2026-06-08', note: '优化低温环境采样稳定性，修复上报周期漂移' },
  { model: '智能边缘网关', version: 'V4.1.2', size: '18.6 MB', date: '2026-06-02', note: '新增断点续传压缩算法，降低卫星流量消耗 23%' },
  { model: '卫通Ku频段通信终端', version: 'V2.8.0', size: '9.1 MB', date: '2026-05-26', note: '提升弱信号下的链路保持能力，新增功放温度保护' }
])
const selectedPkg = ref('V3.2.0')

const kw = ref('')
const filterFw = ref('')
const pageNo = ref(1)
const pageSize = 9
const fwList = [...new Set(devices.map((d) => d.firmware))].sort()

const filtered = computed(() =>
  devices.filter((d) => (!kw.value || d.name.includes(kw.value) || d.id.includes(kw.value)) && (!filterFw.value || d.firmware === filterFw.value))
)
const paged = computed(() => filtered.value.slice((pageNo.value - 1) * pageSize, pageNo.value * pageSize))

const selected = ref([])
const progress = reactive({})

function simulate(row) {
  progress[row.id] = 0
  const t = setInterval(() => {
    progress[row.id] = Math.min(100, progress[row.id] + 8 + Math.round(Math.random() * 10))
    if (progress[row.id] >= 100) {
      clearInterval(t)
      row.firmware = selectedPkg.value
      setTimeout(() => delete progress[row.id], 2200)
    }
  }, 420)
}

function upgradeOne(row) {
  ElMessage.success(`已下发升级任务：${row.name} → ${selectedPkg.value}`)
  simulate(row)
}

function startUpgrade() {
  ElNotification({ title: '批量升级任务已创建', message: `共 ${selected.value.length} 台设备，目标版本 ${selectedPkg.value}，按 20% 灰度分批下发`, type: 'success' })
  selected.value.forEach((row, i) => setTimeout(() => simulate(row), i * 350))
}

const versionOpt = {
  tooltip: { trigger: 'item' },
  series: [{
    type: 'pie', radius: ['40%', '64%'],
    label: { fontSize: 11, color: '#475569', formatter: '{b}\n{c} 台' },
    itemStyle: { borderColor: '#fff', borderWidth: 2 },
    data: fwList.map((v, i) => ({
      name: v, value: devices.filter((d) => d.firmware === v).length,
      itemStyle: { color: ['#2563eb', '#38bdf8', '#8b5cf6', '#10b981', '#f59e0b', '#94a3b8'][i % 6] }
    }))
  }]
}

const uploadVisible = ref(false)
const uploadModel = ref('多要素水文传感器')
const uploadVersion = ref('')
const uploadNote = ref('')
let pickedName = ''

function onPick(file) {
  pickedName = file.name
  const m = file.name.match(/V?\d+\.\d+\.\d+/i)
  if (m) uploadVersion.value = m[0].toUpperCase().startsWith('V') ? m[0].toUpperCase() : 'V' + m[0]
}

function confirmUpload() {
  if (!uploadVersion.value.trim()) return ElMessage.warning('请填写版本号')
  packages.value.unshift({
    model: uploadModel.value, version: uploadVersion.value, size: '6.8 MB',
    date: '2026-06-12', note: uploadNote.value || (pickedName ? `升级包 ${pickedName}` : '常规功能更新')
  })
  selectedPkg.value = uploadVersion.value
  uploadVisible.value = false
  ElMessage.success('升级包上传成功，MD5 校验通过，已入库')
}
</script>

<style scoped>
.embed-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.embed-sub {
  font-size: 12.5px;
  color: var(--text-secondary);
}

.pkg-item {
  display: flex;
  gap: 11px;
  padding: 12px;
  border: 1px solid var(--border-light);
  border-radius: 10px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: all 0.15s;
}

.pkg-item:hover { background: #f7fafe; }
.pkg-item.active { border-color: #b9cdf7; background: #f3f7fe; }

.pkg-icon {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  background: #edf3fe;
  color: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.pkg-info { flex: 1; min-width: 0; }

.pkg-name {
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 7px;
}

.pkg-meta {
  font-size: 11px;
  color: var(--text-secondary);
  margin: 3px 0;
}

.pkg-note {
  font-size: 11.5px;
  color: #475569;
  line-height: 1.5;
}
</style>
