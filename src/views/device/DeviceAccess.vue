<template>
  <div class="page">
    <div class="page-header">
      <div>
        <div class="page-title">设备接入</div>
        <div class="page-sub">基于物模型添加可接入设备，自动生成设备唯一编码 ID，支持启停与增删改查</div>
      </div>
      <el-button type="primary" @click="openAdd"><el-icon style="margin-right: 5px"><Plus /></el-icon>接入设备</el-button>
    </div>

    <div class="card">
      <div class="toolbar">
        <el-input v-model="keyword" placeholder="搜索设备名称 / 编码 ID" clearable style="width: 250px" :prefix-icon="Search" />
        <el-select v-model="filterType" placeholder="设备类型" clearable style="width: 150px">
          <el-option v-for="t in deviceTypes" :key="t" :label="t" :value="t" />
        </el-select>
        <el-select v-model="filterEnable" placeholder="启停状态" clearable style="width: 130px">
          <el-option label="已启用" :value="true" />
          <el-option label="已停用" :value="false" />
        </el-select>
        <div class="spacer"></div>
        <el-button :disabled="!selected.length" type="danger" plain @click="batchDelete">批量删除（{{ selected.length }}）</el-button>
      </div>

      <el-table :data="paged" stripe @selection-change="(v) => (selected = v)">
        <el-table-column type="selection" width="44" />
        <el-table-column prop="id" label="设备编码 ID" width="150">
          <template #default="{ row }"><code class="dev-id">{{ row.id }}</code></template>
        </el-table-column>
        <el-table-column prop="name" label="设备名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="modelName" label="所属物模型" min-width="140" show-overflow-tooltip />
        <el-table-column prop="deviceType" label="设备类型" width="110">
          <template #default="{ row }"><el-tag size="small" effect="plain">{{ row.deviceType }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="protocol" label="接入协议" width="105" />
        <el-table-column prop="bizType" label="业务标签" width="124">
          <template #default="{ row }">
            <el-tag v-if="row.bizType && row.bizType !== '未配置'" size="small" type="success" effect="plain">{{ row.bizType }}</el-tag>
            <span v-else style="color: #9aa6b8; font-size: 12px">未配置</span>
          </template>
        </el-table-column>
        <el-table-column prop="site" label="所属站点" min-width="160" show-overflow-tooltip />
        <el-table-column label="运行状态" width="92">
          <template #default="{ row }">
            <span><i class="dot" :class="row.status"></i>{{ deviceStatusMeta[row.status].label }}</span>
          </template>
        </el-table-column>
        <el-table-column label="启/停用" width="84">
          <template #default="{ row }">
            <el-switch v-model="row.enabled" size="small" @change="onToggle(row)" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="148" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openEdit(row)">编辑</el-button>
            <el-button link type="primary" size="small" @click="$router.push('/device/detail')">详情</el-button>
            <el-popconfirm title="确认删除该设备？" @confirm="remove(row)">
              <template #reference><el-button link type="danger" size="small">删除</el-button></template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <div style="display: flex; justify-content: flex-end; margin-top: 14px">
        <el-pagination v-model:current-page="pageNo" :page-size="pageSize" :total="filtered.length" layout="total, prev, pager, next" background />
      </div>
    </div>

    <!-- 接入/编辑设备 -->
    <el-dialog v-model="dlgVisible" :title="editRow ? '编辑设备' : '接入设备'" width="540px">
      <el-form :model="form" label-width="92px">
        <el-form-item label="所属物模型" required>
          <el-select v-model="form.modelId" style="width: 100%" :disabled="!!editRow" placeholder="基于物模型创建设备">
            <el-option v-for="m in thingModels" :key="m.id" :label="`${m.name}（${m.deviceType}）`" :value="m.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="设备名称" required>
          <el-input v-model="form.name" placeholder="录入设备名称" />
        </el-form-item>
        <el-form-item label="设备编码 ID">
          <el-input :model-value="editRow ? editRow.id : nextId" disabled>
            <template #append>系统自动生成</template>
          </el-input>
        </el-form-item>
        <el-form-item label="所属站点">
          <el-select v-model="form.site" style="width: 100%" filterable>
            <el-option v-for="s in sites" :key="s.id" :label="s.name" :value="s.name" />
          </el-select>
        </el-form-item>
        <el-form-item label="业务标签">
          <el-select v-model="form.bizType" style="width: 100%" placeholder="从已有业务类型中选择" clearable>
            <el-option v-for="t in bizTypes" :key="t.id" :label="t.name" :value="t.name" />
          </el-select>
          <div style="font-size: 11.5px; color: #9aa6b8; line-height: 1.6; margin-top: 2px">综合态势中的业务类型分布按该标签统计设备数量</div>
        </el-form-item>
        <el-form-item label="初始状态">
          <el-radio-group v-model="form.enabled">
            <el-radio :value="true">启用</el-radio>
            <el-radio :value="false">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dlgVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmSave">{{ editRow ? '保存' : '接入' }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { devices, deviceStatusMeta } from '../../mock/devices'
import { thingModels, deviceTypes } from '../../mock/thingModels'
import { sites } from '../../mock/sites'
import { bizTypes } from '../../mock/bizTypes'

const list = ref([...devices])
const keyword = ref('')
const filterType = ref('')
const filterEnable = ref('')
const selected = ref([])
const pageNo = ref(1)
const pageSize = 10

const filtered = computed(() =>
  list.value.filter(
    (d) =>
      (!keyword.value || d.name.includes(keyword.value) || d.id.toLowerCase().includes(keyword.value.toLowerCase())) &&
      (!filterType.value || d.deviceType === filterType.value) &&
      (filterEnable.value === '' || d.enabled === filterEnable.value)
  )
)

const paged = computed(() => filtered.value.slice((pageNo.value - 1) * pageSize, pageNo.value * pageSize))

const nextId = computed(() => 'DEV-2026-' + String(1000 + list.value.length + 1))

const dlgVisible = ref(false)
const editRow = ref(null)
const form = reactive({ modelId: '', name: '', site: '', bizType: '', enabled: true })

function openAdd() {
  editRow.value = null
  Object.assign(form, { modelId: '', name: '', site: sites[0].name, bizType: '', enabled: true })
  dlgVisible.value = true
}

function openEdit(row) {
  editRow.value = row
  Object.assign(form, { modelId: row.modelId, name: row.name, site: row.site, bizType: row.bizType === '未配置' ? '' : row.bizType, enabled: row.enabled })
  dlgVisible.value = true
}

function confirmSave() {
  if (!form.name.trim()) return ElMessage.warning('请录入设备名称')
  if (editRow.value) {
    Object.assign(editRow.value, { name: form.name, site: form.site, bizType: form.bizType || '未配置', enabled: form.enabled })
    ElMessage.success('设备信息已更新')
  } else {
    if (!form.modelId) return ElMessage.warning('请选择物模型')
    const m = thingModels.find((x) => x.id === form.modelId)
    list.value.unshift({
      id: nextId.value, name: form.name, modelId: m.id, modelName: m.name,
      deviceType: m.deviceType, subType: m.subType, protocol: m.accessProtocol,
      site: form.site, bizType: form.bizType || '未配置', group: '未分组', enabled: form.enabled, status: 'offline',
      firmware: 'V1.0.0', lastOnline: '—', activateDate: '2026-06-12'
    })
    ElMessage.success(`设备接入成功，编码 ID：${list.value[0].id}`)
  }
  dlgVisible.value = false
}

function onToggle(row) {
  ElMessage.success(`设备「${row.name}」已${row.enabled ? '启用' : '停用'}`)
}

function remove(row) {
  list.value = list.value.filter((d) => d.id !== row.id)
  ElMessage.success('设备已删除')
}

function batchDelete() {
  const ids = new Set(selected.value.map((d) => d.id))
  list.value = list.value.filter((d) => !ids.has(d.id))
  ElMessage.success(`已批量删除 ${ids.size} 台设备`)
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
</style>
